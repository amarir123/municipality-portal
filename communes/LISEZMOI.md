# Un dossier par commune

La racine du dépôt est le site de **Massa** et sert de base. Les autres communes en partent sans jamais la modifier.

```
communes/_commun/        styles et script partagés par les nouvelles communes
communes/massa/          réglages de déploiement (le site est à la racine)
communes/biougra/        tout ce qui est propre à Biougra
  commune.json           réglages : couleurs, sections retirées, corrections, déploiement
  contenus/              actualités, projets, élus, documents… (JSON)
  blocs/                 morceaux de pages (HTML)
  textes/                traductions fr et zgh (zgh = brouillon à faire relire)
  images/                logo et photos de la commune
_sites/<commune>/        le site fabriqué (jamais commité, réécrit à chaque fois)
```

## Fabriquer et voir un site

    node outils/commune.mjs biougra

Le script s'arrête s'il reste une trace d'une autre commune, une image manquante ou un lien mort.

## Ce qui est séparé sur le serveur

| | Massa | Biougra |
|---|---|---|
| Site (dossier, conteneur) | `municipality` | `municipality-biougra` |
| Port | 8113 | 8115 |
| Réseau Docker | automatique | 10.232.15.0/24 |
| Base des réclamations (SQLite) et jeton | dans son dossier `relais-donnees/` | dans le sien |
| ERP Tagrawt (dossier) | `idarati` | `tagrawt-biougra` |
| Base MySQL et utilisateur | `idarati` | `tagrawt_biougra` |

Mise en ligne du site : `sh deploy/deploy.sh biougra` (ou `massa`). `ESSAI=1` devant : tout vérifier sans rien envoyer.
Mise en ligne de l'ERP, dans le dépôt erp : `bash deploy/vps/deployer.sh biougra` (sans argument : la démo actuelle).

## Ajouter une commune

1. Copier `communes/biougra` sous le nom de la commune et remplacer contenus, textes, images et couleurs.
2. Dans `commune.json` : `deploiement` (dossier, port libre, réseau `10.232.<n>.0/24` libre, domaine) et `controle` (mots interdits : les autres communes).
3. Dans le dépôt erp : `deploy/vps/communes/<commune>.env`.
