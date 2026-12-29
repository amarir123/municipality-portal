# Mise en ligne du site et du relais (VPS OVH)

Même VPS que shajara et LRSMF : `ubuntu@51.75.161.73`, clé `~/.ssh/id_ed25519_lrsmf_vps`, Caddy `kmt-proxy`
(un fichier `.caddy` par site, certificat HTTPS automatique).

- `/opt/stack/projects/municipality/` : `docker-compose.yml`, `apache-site.conf`, `php.ini` d'ici ; le site dans `site/`.
  Conteneur `municipality-web` (php:8.3-apache) sur `127.0.0.1:8160`.
- Le relais garde sa base et les pièces jointes dans `relais-donnees/` (hors du site, propriétaire www-data).
- Le jeton du relais est créé **sur le serveur** à la première mise en ligne (`site/relais/config.php`), puis gardé.
  Le jour où Tagrawt est installé à la commune : `sudo cat /opt/stack/projects/municipality/site/relais/config.php`,
  et le même jeton dans `ERP_RELAIS_JETON`.
- `/opt/stack/proxy/sites/municipality.caddy` : le nom choisi → `127.0.0.1:8160`.
- En `noindex` (en-tête + robots.txt) : visible avec le lien, pas dans les moteurs de recherche.
- `admin.html` n'est pas servi : le back-office actuel garde tout dans le navigateur (identifiants compris),
  il ne publie rien pour les visiteurs.

## Mettre en ligne

1. Une seule fois : DNS, enregistrement A `<nom>` → `51.75.161.73`.
2. Commiter, puis depuis Git Bash : `sh deploy/deploy.sh <nom>.kmt-service.com`.
   Seul le commit courant part (`git archive HEAD`) ; `version.txt` en ligne donne le commit.
3. Le script affiche les vérifications : accueil 200, admin.html 403, config.php 403, relais 401 sans jeton et 200 avec.
