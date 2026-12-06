<?php
// Copier ce fichier en config.php (sur l'hébergement seulement : config.php n'est jamais dans git).
return [
    // Jeton partagé avec Idarati (ERP_RELAIS_JETON dans le .env du serveur de la commune). 32 caractères au moins.
    // Pour en créer un : php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
    'jeton' => '',

    // Dossier des données (base SQLite et pièces jointes). Le mieux : HORS de la racine du site,
    // par ex. '/home/compte/relais-donnees'. Sinon, le dossier donnees/ ci-contre est protégé par son .htaccess (Apache).
    'dossier_donnees' => __DIR__ . '/donnees',

    'fichier_max_mo' => 5,
    // Limites par adresse IP.
    'depots_par_heure' => 5,
    'suivis_par_10min' => 20,
];
