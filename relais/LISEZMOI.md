# Relais des réclamations (site public ↔ Tagrawt)

Le site public est chez l'hébergeur ; Tagrawt (l'ERP) est installé sur le serveur de la commune, qui n'est pas ouvert
sur Internet. Ce relais fait le lien sans rien ouvrir chez la commune :

1. le citoyen dépose sa réclamation sur le site → elle est gardée ici, il reçoit un **numéro** (`TKT-2026-00001`)
   et un **code de suivi** (8 caractères) ;
2. toutes les 5 minutes, Tagrawt vient chercher les nouvelles réclamations (appel sortant, avec un jeton) ;
   dès qu'il les a, le relais **efface les données personnelles** (nom, téléphone, e-mail, CIN, message, lieu, pièce jointe) ;
3. quand la commune avance ou répond dans Tagrawt, l'état et la réponse reviennent ici ; le citoyen les lit sur le site
   avec son numéro et son code. Seules les étapes marquées « visibles du citoyen » sortent ; jamais les notes internes.

Les dossiers clos depuis un an sont effacés.

## Installation chez l'hébergeur

Il faut PHP 7.4 ou plus récent avec PDO SQLite (présent chez presque tous les hébergeurs) et Apache (pour les `.htaccess`).

1. Envoyer le dossier `relais/` avec le site.
2. Copier `config.exemple.php` en `config.php` et y mettre :
   - `jeton` : une longue clé aléatoire (`php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"`) ;
   - `dossier_donnees` : de préférence un dossier **hors de la racine web** (sinon `donnees/`, protégé par son `.htaccess`).
3. Vérifier : `https://<site>/relais/api.php?action=ping` doit répondre `{"ok":false,"erreur":"jeton_invalide"}`
   (c'est normal sans jeton) ; `https://<site>/relais/config.php` doit être refusé (403).
4. HTTPS obligatoire (les données des citoyens passent par là).

## Côté Tagrawt (serveur de la commune)

Dans le `.env` :

```
ERP_RELAIS_URL=https://<site>/relais/api.php
ERP_RELAIS_JETON=<le même jeton que dans config.php>
```

Le planificateur Laravel doit tourner (`php artisan schedule:run` chaque minute) ; essai à la main : `php artisan erp:relais`.

## Appels

| Qui | Appel | Rôle |
|---|---|---|
| citoyen | `POST ?action=deposer` | dépôt (formulaire, pièce jointe PDF/JPG/PNG ≤ 5 Mo, accord loi 09-08, champ piège `site_web`) ; 5 par heure et par IP |
| citoyen | `POST ?action=suivre` | numéro + code → état, réponse, étapes ; 20 essais par 10 minutes et par IP |
| Tagrawt | `GET ?action=ping` | vérifier le jeton |
| Tagrawt | `GET ?action=a_recuperer` | nouvelles réclamations (par 5, pièces jointes en base64) |
| Tagrawt | `POST ?action=accuser` | accusé de réception → effacement des données personnelles |
| Tagrawt | `POST ?action=etat` | état, réponse et étapes visibles |

Les appels de Tagrawt portent `Authorization: Bearer <jeton>`.

## En local

`python -m http.server` ne lance pas PHP : le formulaire répondra « الخدمة غير متاحة حاليا ». Pour essayer :
`php -S 127.0.0.1:8000` à la racine du site (avec un `relais/config.php` d'essai).
