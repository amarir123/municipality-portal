<?php
/**
 * Relais des réclamations entre le site public de la commune et Idarati (l'ERP installé chez la commune).
 *
 * Le site est chez l'hébergeur, l'ERP est sur le serveur de la commune, qui n'est pas ouvert sur Internet.
 * Le citoyen dépose ici sa réclamation et la suit ici ; l'ERP vient chercher les nouvelles réclamations
 * (appel sortant, avec un jeton) et renvoie leur état et la réponse. Rien n'entre sur le serveur de la commune.
 *
 * Données personnelles (loi 09-08) : dès que l'ERP a récupéré une réclamation, le relais efface le nom, le téléphone,
 * l'e-mail, la CIN, le message, le lieu et la pièce jointe ; il ne garde que de quoi afficher le suivi. Les dossiers
 * clos depuis un an sont effacés.
 *
 * Appels :
 *   citoyen  POST ?action=deposer   (formulaire)             → {ok, numero, code}
 *   citoyen  POST ?action=suivre    (numero, code)           → {ok, reclamation}
 *   ERP      GET  ?action=ping                               → {ok}
 *   ERP      GET  ?action=a_recuperer                        → {reclamations: [...]}
 *   ERP      POST ?action=accuser   {recues: [{numero, numero_erp}]}
 *   ERP      POST ?action=etat      {numero, statut, reponse, date_reponse, etapes}
 * Les appels de l'ERP portent l'en-tête « Authorization: Bearer <jeton> » (le jeton de config.php).
 *
 * Compatible PHP 7.4+ avec PDO SQLite (présent chez la plupart des hébergeurs).
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: same-origin');

const CATEGORIES = ['voirie', 'eclairage', 'proprete', 'assainissement', 'espaces_verts', 'urbanisme', 'administratif', 'autre'];
const STATUTS = ['nouvelle', 'en_cours', 'traitee', 'rejetee'];
const MIMES = ['application/pdf' => 'pdf', 'image/jpeg' => 'jpg', 'image/png' => 'png'];
// Sans 0/O ni 1/I/L : le code se recopie sans erreur.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function repondre(int $code, array $corps): void
{
    http_response_code($code);
    echo json_encode($corps, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function erreur(int $code, string $cle, array $champs = []): void
{
    repondre($code, ['ok' => false, 'erreur' => $cle] + ($champs ? ['champs' => $champs] : []));
}

$fichierConfig = __DIR__ . '/config.php';
if (!is_file($fichierConfig)) {
    erreur(503, 'relais_non_configure');
}
$config = require $fichierConfig;
$config += ['dossier_donnees' => __DIR__ . '/donnees', 'fichier_max_mo' => 5, 'depots_par_heure' => 5, 'suivis_par_10min' => 20];
if (strlen((string) ($config['jeton'] ?? '')) < 32) {
    erreur(503, 'relais_non_configure');
}

$dossier = rtrim((string) $config['dossier_donnees'], '/\\');
if (!is_dir($dossier . '/fichiers') && !mkdir($dossier . '/fichiers', 0750, true) && !is_dir($dossier . '/fichiers')) {
    erreur(500, 'stockage_indisponible');
}

$db = new PDO('sqlite:' . $dossier . '/relais.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$db->exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
$db->exec('CREATE TABLE IF NOT EXISTS reclamations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero TEXT NOT NULL UNIQUE, annee INTEGER NOT NULL, sequence INTEGER NOT NULL, code_hash TEXT NOT NULL,
    nom TEXT, telephone TEXT, email TEXT, cin TEXT, categorie TEXT NOT NULL, objet TEXT NOT NULL, message TEXT, localisation TEXT,
    fichier TEXT, fichier_nom TEXT, fichier_mime TEXT, ip TEXT, consentement_le TEXT NOT NULL, cree_le TEXT NOT NULL,
    recupere_le TEXT, numero_erp TEXT, statut TEXT NOT NULL DEFAULT "nouvelle", reponse TEXT, date_reponse TEXT,
    etapes TEXT NOT NULL DEFAULT "[]", maj_le TEXT NOT NULL
)');
$db->exec('CREATE TABLE IF NOT EXISTS limites (cle TEXT NOT NULL, moment INTEGER NOT NULL)');
$db->exec('CREATE INDEX IF NOT EXISTS limites_cle ON limites (cle, moment)');

$action = (string) ($_GET['action'] ?? '');
$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
$maintenant = gmdate('Y-m-d\TH:i:s\Z');

/** Limite le nombre d'appels d'une adresse sur une période (protection contre les robots et les essais de codes). */
function limiter(PDO $db, string $cle, int $max, int $secondes): void
{
    $db->prepare('DELETE FROM limites WHERE moment < ?')->execute([time() - 86400]);
    $q = $db->prepare('SELECT COUNT(*) FROM limites WHERE cle = ? AND moment > ?');
    $q->execute([$cle, time() - $secondes]);
    if ((int) $q->fetchColumn() >= $max) {
        erreur(429, 'trop_de_demandes');
    }
    $db->prepare('INSERT INTO limites (cle, moment) VALUES (?, ?)')->execute([$cle, time()]);
}

function texte(string $cle, int $max, bool $requis = true): ?string
{
    $v = trim((string) ($_POST[$cle] ?? ''));
    if ($v === '') {
        return $requis ? null : '';
    }
    return mb_substr($v, 0, $max);
}

function code(): string
{
    $c = '';
    for ($i = 0; $i < 8; $i++) {
        $c .= ALPHABET[random_int(0, strlen(ALPHABET) - 1)];
    }
    return $c;
}

function erp(array $config): void
{
    $entete = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (!preg_match('/^Bearer\s+(.+)$/', $entete, $m) || !hash_equals((string) $config['jeton'], trim($m[1]))) {
        erreur(401, 'jeton_invalide');
    }
}

function corpsJson(): array
{
    $d = json_decode((string) file_get_contents('php://input'), true);
    return is_array($d) ? $d : [];
}

/** Efface les données personnelles d'une réclamation récupérée par l'ERP (et sa pièce jointe). */
function purger(PDO $db, string $dossier, array $r): void
{
    if ($r['fichier'] && is_file($dossier . '/fichiers/' . $r['fichier'])) {
        @unlink($dossier . '/fichiers/' . $r['fichier']);
    }
    $db->prepare('UPDATE reclamations SET nom = NULL, telephone = NULL, email = NULL, cin = NULL, message = NULL,
        localisation = NULL, fichier = NULL, fichier_nom = NULL, fichier_mime = NULL, ip = NULL WHERE id = ?')->execute([$r['id']]);
}

switch ($action) {
    // ── Citoyen : déposer ─────────────────────────────────────────────
    case 'deposer':
        if ($methode !== 'POST') {
            erreur(405, 'methode');
        }
        // Champ caché « site_web » : seul un robot le remplit. Réponse banale, rien n'est gardé.
        if (trim((string) ($_POST['site_web'] ?? '')) !== '') {
            repondre(200, ['ok' => true, 'numero' => null, 'code' => null]);
        }
        limiter($db, 'depot:' . $ip, (int) $config['depots_par_heure'], 3600);

        $d = [
            'nom' => texte('nom', 150), 'telephone' => texte('telephone', 20), 'email' => texte('email', 150, false),
            'cin' => texte('cin', 20, false), 'categorie' => texte('categorie', 30), 'objet' => texte('objet', 200),
            'message' => texte('message', 5000), 'localisation' => texte('localisation', 255, false),
        ];
        $manquants = array_keys(array_filter($d, function ($v) { return $v === null; }));
        if ($d['telephone'] !== null && !preg_match('/^[0-9+ ().-]{9,20}$/', $d['telephone'])) {
            $manquants[] = 'telephone';
        }
        if ($d['email'] !== '' && $d['email'] !== null && !filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
            $manquants[] = 'email';
        }
        if ($d['categorie'] !== null && !in_array($d['categorie'], CATEGORIES, true)) {
            $manquants[] = 'categorie';
        }
        if ($d['message'] !== null && mb_strlen($d['message']) < 10) {
            $manquants[] = 'message';
        }
        if (empty($_POST['consentement'])) {
            $manquants[] = 'consentement';
        }

        // Pièce jointe : PDF, JPG ou PNG, type vérifié sur le contenu (pas sur le nom).
        $piece = null;
        if (isset($_FILES['fichier']) && ($_FILES['fichier']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $f = $_FILES['fichier'];
            $mime = $f['error'] === UPLOAD_ERR_OK ? (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']) : null;
            if ($f['error'] !== UPLOAD_ERR_OK || $f['size'] > (int) $config['fichier_max_mo'] * 1048576 || !isset(MIMES[$mime])) {
                $manquants[] = 'fichier';
            } else {
                $piece = ['tmp' => $f['tmp_name'], 'nom' => mb_substr(basename((string) $f['name']), 0, 150), 'mime' => $mime];
            }
        }
        if ($manquants) {
            erreur(422, 'champs_invalides', array_values(array_unique($manquants)));
        }

        $code = code();
        $db->beginTransaction();
        $annee = (int) gmdate('Y');
        $q = $db->prepare('SELECT COALESCE(MAX(sequence), 0) FROM reclamations WHERE annee = ?');
        $q->execute([$annee]);
        $sequence = (int) $q->fetchColumn() + 1;
        $numero = sprintf('TKT-%d-%05d', $annee, $sequence);
        $nomFichier = null;
        if ($piece) {
            $nomFichier = bin2hex(random_bytes(16)) . '.' . MIMES[$piece['mime']];
            if (!move_uploaded_file($piece['tmp'], $dossier . '/fichiers/' . $nomFichier)) {
                $db->rollBack();
                erreur(500, 'stockage_indisponible');
            }
        }
        $etapes = json_encode([['date' => substr($maintenant, 0, 10), 'statut' => 'nouvelle', 'commentaire' => null]]);
        $db->prepare('INSERT INTO reclamations (numero, annee, sequence, code_hash, nom, telephone, email, cin, categorie, objet, message,
            localisation, fichier, fichier_nom, fichier_mime, ip, consentement_le, cree_le, etapes, maj_le)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')->execute([
            $numero, $annee, $sequence, password_hash($code, PASSWORD_DEFAULT), $d['nom'], $d['telephone'], $d['email'] ?: null,
            $d['cin'] ?: null, $d['categorie'], $d['objet'], $d['message'], $d['localisation'] ?: null, $nomFichier,
            $piece['nom'] ?? null, $piece['mime'] ?? null, $ip, $maintenant, $maintenant, $etapes, $maintenant,
        ]);
        $db->commit();
        repondre(201, ['ok' => true, 'numero' => $numero, 'code' => $code]);

    // ── Citoyen : suivre ──────────────────────────────────────────────
    case 'suivre':
        if ($methode !== 'POST') {
            erreur(405, 'methode');
        }
        limiter($db, 'suivi:' . $ip, (int) $config['suivis_par_10min'], 600);
        $numero = strtoupper(trim((string) ($_POST['numero'] ?? '')));
        $code = strtoupper(trim((string) ($_POST['code'] ?? '')));
        $q = $db->prepare('SELECT * FROM reclamations WHERE numero = ?');
        $q->execute([$numero]);
        $r = $q->fetch();
        // Même réponse que le numéro existe ou non : on ne révèle rien sans le bon code.
        if (!$r || $code === '' || !password_verify($code, $r['code_hash'])) {
            erreur(404, 'introuvable');
        }
        repondre(200, ['ok' => true, 'reclamation' => [
            'numero' => $r['numero'], 'objet' => $r['objet'], 'categorie' => $r['categorie'], 'statut' => $r['statut'],
            'date' => substr($r['cree_le'], 0, 10), 'reponse' => $r['reponse'], 'date_reponse' => $r['date_reponse'],
            'etapes' => json_decode($r['etapes'], true) ?: [],
        ]]);

    // ── ERP ───────────────────────────────────────────────────────────
    case 'ping':
        erp($config);
        repondre(200, ['ok' => true, 'version' => 1]);

    case 'a_recuperer':
        erp($config);
        // Par petits lots : une pièce jointe de 5 Mo pèse ~7 Mo en base64.
        $lignes = $db->query('SELECT * FROM reclamations WHERE recupere_le IS NULL ORDER BY id LIMIT 5')->fetchAll();
        $sortie = [];
        foreach ($lignes as $r) {
            $fichier = null;
            if ($r['fichier'] && is_file($dossier . '/fichiers/' . $r['fichier'])) {
                $fichier = ['nom' => $r['fichier_nom'], 'mime' => $r['fichier_mime'], 'contenu' => base64_encode((string) file_get_contents($dossier . '/fichiers/' . $r['fichier']))];
            }
            $sortie[] = [
                'numero' => $r['numero'], 'nom' => $r['nom'], 'telephone' => $r['telephone'], 'email' => $r['email'], 'cin' => $r['cin'],
                'categorie' => $r['categorie'], 'objet' => $r['objet'], 'message' => $r['message'], 'localisation' => $r['localisation'],
                'ip' => $r['ip'], 'consentement_le' => $r['consentement_le'], 'cree_le' => $r['cree_le'], 'fichier' => $fichier,
            ];
        }
        repondre(200, ['ok' => true, 'reclamations' => $sortie]);

    case 'accuser':
        erp($config);
        $n = 0;
        foreach ((array) (corpsJson()['recues'] ?? []) as $recue) {
            $q = $db->prepare('SELECT * FROM reclamations WHERE numero = ? AND recupere_le IS NULL');
            $q->execute([(string) ($recue['numero'] ?? '')]);
            if ($r = $q->fetch()) {
                $db->prepare('UPDATE reclamations SET recupere_le = ?, numero_erp = ?, maj_le = ? WHERE id = ?')
                    ->execute([$maintenant, mb_substr((string) ($recue['numero_erp'] ?? ''), 0, 30), $maintenant, $r['id']]);
                purger($db, $dossier, $r);
                $n++;
            }
        }
        repondre(200, ['ok' => true, 'accusees' => $n]);

    case 'etat':
        erp($config);
        $d = corpsJson();
        if (!in_array($d['statut'] ?? null, STATUTS, true)) {
            erreur(422, 'statut');
        }
        $etapes = [];
        foreach ((array) ($d['etapes'] ?? []) as $e) {
            $etapes[] = [
                'date' => mb_substr((string) ($e['date'] ?? ''), 0, 10),
                'statut' => in_array($e['statut'] ?? null, STATUTS, true) ? $e['statut'] : 'en_cours',
                'commentaire' => isset($e['commentaire']) ? mb_substr((string) $e['commentaire'], 0, 2000) : null,
            ];
        }
        $q = $db->prepare('UPDATE reclamations SET statut = ?, reponse = ?, date_reponse = ?, etapes = ?, maj_le = ? WHERE numero = ?');
        $q->execute([
            $d['statut'], isset($d['reponse']) ? mb_substr((string) $d['reponse'], 0, 5000) : null,
            isset($d['date_reponse']) ? mb_substr((string) $d['date_reponse'], 0, 10) : null,
            json_encode($etapes, JSON_UNESCAPED_UNICODE), $maintenant, (string) ($d['numero'] ?? ''),
        ]);
        // Ménage : dossiers clos depuis plus d'un an.
        $db->prepare("DELETE FROM reclamations WHERE statut IN ('traitee', 'rejetee') AND maj_le < ?")
            ->execute([gmdate('Y-m-d\TH:i:s\Z', time() - 365 * 86400)]);
        if ($q->rowCount() === 0) {
            erreur(404, 'introuvable');
        }
        repondre(200, ['ok' => true]);

    default:
        erreur(404, 'action_inconnue');
}
