#!/bin/sh
# Mise en ligne du site d'UNE commune et de son relais sur le VPS OVH (derrière le Caddy « kmt-proxy »).
#   sh deploy/deploy.sh <commune>              ex. : sh deploy/deploy.sh massa    ou   sh deploy/deploy.sh biougra
#   sh deploy/deploy.sh <nom> [autres noms]    ancienne forme, pour Massa seulement.
# Le dossier, le port et les noms viennent de communes/<commune>/commune.json (« deploiement »).
# Chaque commune a son dossier, son conteneur, son port, son jeton et sa base SQLite : rien n'est partagé.
# Avant la première fois : enregistrement DNS A de chaque nom → 51.75.161.73.
# Seuls les fichiers commités partent. Le jeton du relais est créé sur le serveur et y reste.
set -eu

: "${1:?Donner la commune, ex. : sh deploy/deploy.sh massa}"
DEST=ubuntu@51.75.161.73
KEY="$HOME/.ssh/id_ed25519_lrsmf_vps"
SSH="ssh -i $KEY -o BatchMode=yes $DEST"
cd "$(dirname "$0")/.."

case "$*" in *[!a-z0-9.\ -]*|.*|-*) echo "Nom refusé : $*"; exit 1 ;; esac
COMMUNE=massa
case "$1" in
  *.*) ;;
  *) COMMUNE=$1; shift ;;
esac
FICHE=communes/$COMMUNE/commune.json
[ -f "$FICHE" ] || { echo "Commune inconnue : $FICHE n'existe pas."; exit 1; }
lire() { node -p "const c=require('./$FICHE'); const d=c.deploiement||{}; $1"; }
NOM=$(lire "d.dossier||''")
PORT=$(lire "d.port||''")
# Réseau Docker propre à la commune : le VPS n'en a plus d'automatique à donner (plages par défaut toutes prises).
RESEAU=$(lire "d.reseau||''")
case "$RESEAU" in *[!0-9./]*) echo "Réseau refusé : $RESEAU"; exit 1 ;; esac
BASE=$(lire "c.base?1:0")
[ $# -gt 0 ] || set -- $(lire "[d.domaine,...(d.autres||[])].filter(Boolean).join(' ')")
[ -n "$NOM" ] && [ -n "$PORT" ] && [ $# -gt 0 ] || { echo "Remplir « deploiement » (dossier, port, domaine) dans $FICHE."; exit 1; }
case "$NOM" in *[!a-z0-9-]*) echo "Nom de dossier refusé : $NOM"; exit 1 ;; esac
# Deux communes ne partagent jamais un dossier, un port, un réseau ou un nom.
node -e "
const fs=require('fs');const vus={};
for(const c of fs.readdirSync('communes')){const f='communes/'+c+'/commune.json';if(!fs.existsSync(f))continue;
 const d=JSON.parse(fs.readFileSync(f,'utf8')).deploiement||{};
 for(const v of [d.dossier,d.port,d.reseau,d.domaine,...(d.autres||[])].filter(Boolean)){if(vus[v]){console.error('« '+v+' » est à la fois à '+vus[v]+' et à '+c);process.exit(1)}vus[v]=c}}"
HOTE=$1
NOMS=$(echo "$*" | sed 's/ \+/, /g')
DIR=/opt/stack/projects/$NOM

REV=$(git rev-parse --short HEAD)
if [ -n "$(git status --porcelain -- . ':!deploy' ':!BRIEF-AUDIT-IGAT.md' ':!.claude')" ]; then
  [ "$BASE" = 1 ] || { echo "Des changements ne sont pas commités : commiter d'abord."; exit 1; }
  echo "Attention : des changements ne sont pas commités ; seul $REV part."
fi

# 1. Le site : Massa tel qu'il est commité, une autre commune telle que outils/commune.mjs la produit (et la contrôle).
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/site"
if [ "$BASE" = 1 ]; then
  git archive --format=tar HEAD | tar -C "$TMP/site" -xf -
else
  node outils/commune.mjs "$COMMUNE" --controle
  tar -C "_sites/$COMMUNE" -cf - . | tar -C "$TMP/site" -xf -
fi
rm -rf "$TMP/site/deploy" "$TMP/site/branding" "$TMP/site/communes" "$TMP/site/outils" "$TMP/site/relais/donnees" "$TMP/site/relais/LISEZMOI.md" "$TMP/site/relais/config.php"
find "$TMP/site" -maxdepth 1 \( -name '*.md' -o -name '*.docx' -o -name '*.mp4' \) -exec rm -f {} +
cp deploy/robots.txt "$TMP/site/robots.txt"
echo "$REV" > "$TMP/site/version.txt"
[ -f "$TMP/site/relais/.htaccess" ] || { echo "relais/.htaccess manque : config.php ne serait pas protégé."; exit 1; }
echo "Commune $COMMUNE : $DIR, port $PORT, $NOMS"
# ESSAI=1 : tout préparer et contrôler, sans rien envoyer.
[ -z "${ESSAI:-}" ] || { (cd "$TMP/site" && find . -type f | wc -l && ls); exit 0; }

# 2. Port libre à la première installation (les autres projets du VPS en prennent).
$SSH "test -f $DIR/docker-compose.yml || ! ss -ltn | grep -q ':$PORT '" || { echo "Le port $PORT est déjà pris sur le VPS : changer « port » dans $FICHE."; exit 1; }

# 3. Envoi.
$SSH "mkdir -p $DIR && rm -rf $DIR/site.new && mkdir $DIR/site.new"
tar -C "$TMP/site" -cf - . | $SSH "tar -C $DIR/site.new -xf -"
scp -q -i "$KEY" deploy/docker-compose.yml deploy/apache-site.conf deploy/php.ini "$DEST:$DIR/"
if [ -n "$RESEAU" ]; then
  printf 'networks:\n  default:\n    ipam:\n      config:\n        - subnet: %s\n' "$RESEAU" | $SSH "cat > $DIR/docker-compose.override.yml"
fi

# 4. Sur le serveur : jeton du relais (créé une fois, gardé ensuite), bascule, Caddy.
$SSH "NOMS='$NOMS' DIR='$DIR' PORT='$PORT' NOM='$NOM' sh -s" <<'DISTANT'
set -eu
cd "$DIR"
printf 'PORT=%s\nNOM=%s\n' "$PORT" "$NOM" > .env
sudo mkdir -p relais-donnees && sudo chown 33:33 relais-donnees && sudo chmod 700 relais-donnees
if [ -f site/relais/config.php ]; then
  cp -p site/relais/config.php site.new/relais/config.php
else
  JETON=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')
  cat > site.new/relais/config.php <<EOF
<?php
// Créé sur le serveur par deploy.sh. Le jeton est aussi ERP_RELAIS_JETON dans le .env de Tagrawt (serveur de la commune).
return [
    'jeton' => '$JETON',
    'dossier_donnees' => '/var/relais-donnees',
    'fichier_max_mo' => 5,
    'depots_par_heure' => 5,
    'suivis_par_10min' => 20,
];
EOF
  echo "Jeton du relais créé : sudo cat $DIR/site/relais/config.php (à mettre dans Tagrawt le jour de l'installation)."
fi
sudo chown "$(id -u)":33 site.new/relais/config.php && chmod 640 site.new/relais/config.php
# Première version (nginx, dossier app/) : gardée une fois de côté, sans copie supplémentaire ensuite.
if [ -d app ] && [ ! -d app.ancien-nginx ]; then mv app app.ancien-nginx; rm -f nginx.conf; fi
rm -rf site.old
[ -d site ] && mv site site.old
mv site.new site
sudo docker compose up -d --force-recreate --quiet-pull
rm -rf site.old

# Caddy : un fichier par site, certificat automatique.
CADDY=/opt/stack/proxy/sites/$NOM.caddy
NOUVEAU=$(printf '# Site de la commune + relais (deploy/deploy.sh du dépôt municipality)\n%s {\n\tencode gzip\n\treverse_proxy 127.0.0.1:%s\n}\n' "$NOMS" "$PORT")
if [ "$(cat "$CADDY" 2>/dev/null)" != "$NOUVEAU" ]; then
  ANCIEN=$(sudo cat "$CADDY" 2>/dev/null || true)
  printf '%s\n' "$NOUVEAU" | sudo tee "$CADDY" > /dev/null
  # Valider avant de recharger : une erreur ici ne doit jamais faire tomber les autres sites du VPS.
  if ! sudo docker exec kmt-proxy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile > /dev/null 2>&1; then
    if [ -n "$ANCIEN" ]; then printf '%s\n' "$ANCIEN" | sudo tee "$CADDY" > /dev/null; else sudo rm -f "$CADDY"; fi
    echo "Config Caddy refusée : rien n'est rechargé, l'ancien fichier est remis."; exit 1
  fi
  sudo docker exec kmt-proxy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
fi

sleep 3
# Vérifications (le jeton est lu ici, sur le serveur, et n'est pas affiché).
J=$(sudo sed -n "s/.*'jeton' => '\([0-9a-f]*\)'.*/\1/p" site/relais/config.php)
L="http://127.0.0.1:$PORT"
c() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
echo "accueil              $(c "$L/") (200 attendu)"
echo "admin.html           $(c "$L/admin.html") (403)"
echo "relais/config.php    $(c "$L/relais/config.php") (403)"
echo "relais sans jeton    $(c "$L/relais/api.php?action=ping") (401)"
echo "relais avec jeton    $(c -H "Authorization: Bearer $J" "$L/relais/api.php?action=ping") (200)"
echo "noindex              $(curl -sI "$L/" | grep -ci '^x-robots-tag: noindex') (1)"
DISTANT

echo "OK $REV -> https://$HOTE/   (relais : https://$HOTE/relais/api.php)"
