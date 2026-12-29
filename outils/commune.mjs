#!/usr/bin/env node
/*
 * Fabrique le site d'une commune : base commune (racine du dépôt) + communes/<slug>/.
 *
 *   node outils/commune.mjs biougra            fabrique _sites/biougra et le contrôle
 *   node outils/commune.mjs biougra --controle contrôle seulement
 *
 * La racine du dépôt est le site de Massa et sert de base aux autres : ce script ne la modifie jamais.
 * Tout ce qui est propre à une commune reste dans son dossier. Voir communes/LISEZMOI.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!/^[a-z0-9-]+$/.test(slug || '')) arret('Usage : node outils/commune.mjs <commune> [--controle]');
const SOURCE = path.join(RACINE, 'communes', slug);
const SORTIE = path.join(RACINE, '_sites', slug);
if (!fs.existsSync(path.join(SOURCE, 'commune.json'))) arret(`communes/${slug}/commune.json est introuvable.`);
const C = lireJson(path.join(SOURCE, 'commune.json'));
if (C.slug !== slug) arret(`Le slug de commune.json (« ${C.slug} ») n'est pas celui du dossier (« ${slug} »).`);
if (C.base) arret(`« ${slug} » est la base commune : son site est la racine du dépôt, il n'y a rien à fabriquer.`);

const TEXTE = /\.(html|css|js|mjs|json|php|txt|svg|webmanifest)$/i;

function arret(m) { console.error('ERREUR : ' + m); process.exit(1); }
function lireJson(f) {
    try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { arret(`${path.relative(RACINE, f)} : ${e.message}`); }
}
function fichiers(dossier) {
    return fs.readdirSync(dossier, { withFileTypes: true }).flatMap(d => {
        const p = path.join(dossier, d.name);
        return d.isDirectory() ? fichiers(p) : [p];
    });
}

/* Début et fin d'un élément HTML : on compte les balises du même nom, sans regarder les commentaires ni les scripts. */
function etendue(html, ouverture) {
    const nom = /^<([a-z0-9]+)/i.exec(html.slice(ouverture))[1].toLowerCase();
    const jetons = /<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<\/?([a-z0-9]+)\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi;
    jetons.lastIndex = ouverture;
    let profondeur = 0, m;
    while ((m = jetons.exec(html))) {
        if (!m[1] || m[1].toLowerCase() !== nom || m[0].endsWith('/>')) continue;
        profondeur += m[0].startsWith('</') ? -1 : 1;
        if (profondeur === 0) return [ouverture, jetons.lastIndex];
    }
    arret(`balise <${nom}> non fermée`);
}
/* Sélecteur simple : « #id », « .classe », « [attribut="valeur"] » ou « balise » (premier élément trouvé). */
function trouver(html, sel, page) {
    const sans = html.replace(/<!--[\s\S]*?-->/g, c => ' '.repeat(c.length));
    const motif = sel[0] === '#' ? `<[a-z0-9]+\\b[^>]*\\bid="${sel.slice(1)}"`
        : sel[0] === '.' ? `<[a-z0-9]+\\b[^>]*\\bclass="(?:[^"]*\\s)?${sel.slice(1)}(?:\\s[^"]*)?"`
            : sel[0] === '[' ? `<[a-z0-9]+\\b[^>]*\\b${sel.slice(1, -1).replace(/[.*+?^${}()|\\]/g, '\\$&')}`
                : `<${sel}\\b`;
    const m = new RegExp(motif, 'i').exec(sans);
    if (!m) arret(`${page} : « ${sel} » est introuvable (la base a peut-être changé).`);
    return etendue(html, m.index);
}
function remplacer(html, sel, contenu, page) {
    const [a, b] = trouver(html, sel, page);
    return html.slice(0, a) + contenu + html.slice(b);
}
const bloc = nom => fs.readFileSync(path.join(SOURCE, 'blocs', nom), 'utf8').trimEnd();

/* Données d'exemple remplacées par celles de la commune : « const X = … ; » ou ce que rend « getDefaultData() ». */
function injecter(js, variable, valeur, fichier) {
    const m = (variable === 'getDefaultData()' ? /getDefaultData\(\) \{\s*return / : new RegExp(`const ${variable} = `)).exec(js);
    if (!m) arret(`${fichier} : « ${variable} » est introuvable.`);
    const de = m.index + m[0].length;
    let i = de, prof = 0, chaine = null;
    for (; i < js.length; i++) {
        const c = js[i];
        if (chaine) { if (c === '\\') i++; else if (c === chaine) chaine = null; continue; }
        if (c === '"' || c === "'" || c === '`') { chaine = c; continue; }
        if (c === '/' && js[i + 1] === '/') { i = js.indexOf('\n', i); continue; }
        if ('[{('.includes(c)) prof++;
        if (']})'.includes(c) && --prof === 0) { i++; break; }
    }
    return js.slice(0, de) + JSON.stringify(valeur, null, 4) + js.slice(i);
}

/* Les « ? » et la casse des couleurs varient dans la base : on compare sans tenir compte de la casse. */
function appliquerTextes(t) {
    for (const [de, vers] of C.remplacements) t = t.split(de).join(vers);
    for (const [de, vers] of Object.entries(C.couleurs || {})) {
        t = t.replace(new RegExp(de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/, ?/g, ',\\s*') + (de[0] === '#' ? '(?![0-9a-f])' : ''), 'gi'), vers);
    }
    return t;
}

function fabriquer() {
    // On ne vide que le dossier fabriqué de cette commune.
    if (path.dirname(SORTIE) !== path.join(RACINE, '_sites')) arret('dossier de sortie inattendu');
    fs.rmSync(SORTIE, { recursive: true, force: true });
    fs.mkdirSync(SORTIE, { recursive: true });

    // 1. Fichiers communs (liste fermée : rien de nouveau ne part sans être écrit ici ou dans commune.json).
    const partages = ['app.js', 'db.js', 'fetes.js', 'i18n.js', 'pages.js', 'style.css', 'moroccan-suite.css', 'pages.css',
        'index.html', 'data/calendrier.json', 'js', 'relais/api.php', 'relais/.htaccess', 'assets'];
    const exclus = new Set(C.exclure || []);
    const surs = C.garderAssets.map(a => 'assets/' + a);
    for (const p of partages) {
        const src = path.join(RACINE, p);
        const liste = fs.statSync(src).isDirectory() ? fichiers(src) : [src];
        for (const f of liste) {
            const rel = path.relative(RACINE, f).replaceAll('\\', '/');
            if (exclus.has(rel) || (rel.startsWith('assets/') && !surs.includes(rel))) continue;
            const but = path.join(SORTIE, rel);
            fs.mkdirSync(path.dirname(but), { recursive: true });
            fs.copyFileSync(f, but);
        }
    }

    // 2. Pages : sections retirées ou remplacées, puis sous-pages bâties sur le même cadre (en-tête, pied).
    const accueil = path.join(SORTIE, 'index.html');
    let h = fs.readFileSync(accueil, 'utf8');
    for (const sel of C.accueil.retirer) h = remplacer(h, sel, '', 'index.html');
    // Zones remplies par le script au chargement : on enlève les exemples de la base, on garde le cadre.
    for (const sel of C.accueil.vider || []) {
        const [a, b] = trouver(h, sel, 'index.html');
        h = h.slice(0, h.indexOf('>', a) + 1) + h.slice(h.lastIndexOf('</', b - 1), h.length);
    }
    for (const [sel, f] of Object.entries(C.accueil.blocs)) h = remplacer(h, sel, bloc(f), 'index.html');
    for (const marque of C.accueil.retirerScripts || []) {
        const avant = h.length;
        h = h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, s => s.includes(marque) ? '' : s);
        if (h.length === avant) arret(`index.html : aucun script ne contient « ${marque} ».`);
    }
    fs.writeFileSync(accueil, h);

    const cadre = fs.readFileSync(path.join(RACINE, 'contact.html'), 'utf8');
    for (const [nom, p] of Object.entries(C.pages)) {
        let t = cadre;
        for (const sel of ['#topBar', '#mainHeader']) t = remplacer(t, sel, '', nom);
        t = remplacer(t, '.subpage-hero', `<section class="subpage-hero">
        <div class="container subpage-hero-content">
            <h1 class="subpage-hero-title">${p.titre}</h1>${p.intro ? `\n            <p class="cm-intro">${p.intro}</p>` : ''}
        </div>
    </section>`, nom);
        t = remplacer(t, 'main', `<main class="container cm-page">\n${bloc(p.bloc)}\n    </main>`, nom);
        t = remplacer(t, '.pg-pied', bloc(C.pied), nom);
        t = t.replace(/<script>\s*\/\/ Form Validation[\s\S]*?<\/script>/, '');
        t = t.replace(/<title>[\s\S]*?<\/title>/, `<title>${p.titre} | ${C.nomPortail}</title>`)
            .replace(/(<meta name="description" content=")[^"]*/, `$1${p.description}`);
        fs.writeFileSync(path.join(SORTIE, nom), t);
    }

    // Petites corrections, fichier par fichier : on s'arrête si le texte attendu n'est plus dans la base.
    for (const [nom, paires] of Object.entries(C.correctifs || {})) {
        const f = path.join(SORTIE, nom);
        let t = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
        for (const [de, vers] of paires) {
            if (!t.includes(de)) arret(`${nom} : « ${de.slice(0, 80)} » est introuvable (correctif à revoir).`);
            t = t.split(de).join(vers);
        }
        fs.writeFileSync(f, t);
    }

    // 3. Contenus de la commune à la place des données de la base.
    for (const [modele, d] of Object.entries(C.donnees)) {
        const f = path.join(SORTIE, modele.includes('.') ? modele : `js/models/${modele}.js`);
        const valeur = d.fichier ? lireJson(path.join(SOURCE, 'contenus', d.fichier)) : d.valeur;
        let js = fs.readFileSync(f, 'utf8');
        js = injecter(js, d.variable, valeur, path.basename(f));
        if (d.reseaux) js = js.replace(/static SOCIAL = \{[\s\S]*?\};/, `static SOCIAL = ${JSON.stringify(d.reseaux)};`);
        fs.writeFileSync(f, js);
    }

    // 4. Noms, couleurs et clés de stockage.
    for (const f of fichiers(SORTIE).filter(f => TEXTE.test(f))) {
        const t = fs.readFileSync(f, 'utf8'), n = appliquerTextes(t);
        if (n !== t) fs.writeFileSync(f, n);
    }

    // 5. Images, styles et script propres aux communes.
    for (const f of fichiers(path.join(SOURCE, 'images'))) {
        const but = path.join(SORTIE, 'assets', path.relative(path.join(SOURCE, 'images'), f));
        fs.mkdirSync(path.dirname(but), { recursive: true });
        fs.copyFileSync(f, but);
    }
    for (const f of ['commune.css', 'commune.js']) fs.copyFileSync(path.join(RACINE, 'communes/_commun', f), path.join(SORTIE, f));
    for (const f of fichiers(SORTIE).filter(f => f.endsWith('.html'))) {
        let t = fs.readFileSync(f, 'utf8');
        t = t.replace('</head>', `    <meta name="robots" content="noindex, nofollow">\n    <link rel="stylesheet" href="commune.css?v=1">\n</head>`)
            .replace('</body>', `    <script src="commune.js?v=1" defer></script>\n</body>`);
        // Une version par fabrication : les navigateurs ne mélangent pas deux versions des fichiers.
        fs.writeFileSync(f, t);
    }
    fs.writeFileSync(path.join(SORTIE, 'robots.txt'), 'User-agent: *\nDisallow: /\n');

    // 6. Traductions : celles de la base qui servent encore, puis celles de la commune.
    const contenu = fichiers(SORTIE).filter(f => /\.(html|js)$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
    const plat = contenu.replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/[0-9]+/g, '#');
    const sansFormat = plat.replace(/<[^>]+>/g, '');
    fs.mkdirSync(path.join(SORTIE, 'data/i18n'), { recursive: true });
    for (const langue of ['fr', 'zgh']) {
        const base = lireJson(path.join(RACINE, 'data/i18n', langue + '.json'));
        const propres = lireJson(path.join(SOURCE, 'textes', langue + '.json')).textes;
        const textes = {};
        for (const [ar, tr] of Object.entries(base.textes)) {
            const k = appliquerTextes(ar), v = appliquerTextes(tr);
            const cle = k.replace(/\s+/g, ' ').replace(/[0-9]+/g, '#');
            if (!(plat.includes(cle) || sansFormat.includes(cle))) continue;
            if (interdits(k + ' ' + v).length) continue;
            textes[k] = v;
        }
        Object.assign(textes, propres);
        fs.writeFileSync(path.join(SORTIE, 'data/i18n', langue + '.json'),
            JSON.stringify({ _note: base._note && appliquerTextes(base._note), _statut: base._statut, textes }, null, 1));
    }
}

/* Mots des autres communes encore présents. Les expressions de « tolerer » (nom de la région) sont ôtées avant. */
function interdits(t) {
    for (const ok of C.controle.tolerer) t = t.split(ok).join('');
    return C.controle.interdits.filter(m => new RegExp(m, 'i').test(t));
}

function controler() {
    const erreurs = [];
    const tous = fichiers(SORTIE).map(f => path.relative(SORTIE, f).replaceAll('\\', '/'));
    const set = new Set(tous);
    for (const rel of tous) {
        if (interdits(rel).length) erreurs.push(`${rel} : nom de fichier d'une autre commune`);
        if (!TEXTE.test(rel)) continue;
        const t = fs.readFileSync(path.join(SORTIE, rel), 'utf8');
        t.split('\n').forEach((l, i) => {
            const m = interdits(l);
            if (m.length) erreurs.push(`${rel}:${i + 1} : « ${m.join(' », « ')} » → ${l.trim().slice(0, 110)}`);
        });
        // Images et fichiers cités qui n'existent pas.
        for (const m of t.matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp|svg|pdf|docx)/g)) {
            if (!set.has(m[0])) erreurs.push(`${rel} : ${m[0]} n'existe pas dans le site`);
        }
        if (rel.endsWith('.html')) {
            for (const m of t.matchAll(/href="([a-z0-9-]+\.html)/g)) {
                if (!set.has(m[1])) erreurs.push(`${rel} : lien vers ${m[1]}, absent`);
            }
        }
    }
    const uniques = [...new Set(erreurs)];
    if (uniques.length) {
        console.error(`\n${uniques.length} problème(s), le site de ${slug} n'est pas prêt :`);
        uniques.slice(0, 60).forEach(e => console.error('  - ' + e));
        process.exit(1);
    }
    const poids = tous.reduce((s, f) => s + fs.statSync(path.join(SORTIE, f)).size, 0);
    console.log(`${C.nom} : ${tous.length} fichiers, ${(poids / 1048576).toFixed(1)} Mo. Aucune trace d'une autre commune, aucun fichier manquant.`);
    console.log(`→ ${path.relative(RACINE, SORTIE)}`);
}

if (!process.argv.includes('--controle')) fabriquer();
controler();
