# AkwabaMAPS

Application web interactive pour repérer des lieux utiles dans les communes de Cocody et de Yopougon, à Abidjan. Le projet utilise HTML, CSS, JavaScript, Leaflet, OpenStreetMap et un fichier JSON chargé dans le navigateur.

## Lancer le projet

Le navigateur doit charger `data/lieux.json` avec `fetch()`. Il faut donc démarrer un serveur HTTP local, et non ouvrir directement `index.html`.

Dans VS Code, ouvrez `index.html`, puis cliquez sur **Go Live** si l’extension Live Server est installée. La page s’ouvre alors dans le navigateur.

## Fonctionnalités

- Carte Leaflet centrée sur Abidjan, zoom et déplacement, fond OpenStreetMap avec attribution visible.
- Un marqueur par lieu ; chaque fiche présente son nom, sa catégorie et sa commune.
- Recherche par nom et filtres par commune et catégorie, utilisables ensemble.
- Liste synchronisée avec les marqueurs ; sélectionner un résultat centre la carte et ouvre sa fiche.
- Message explicite lorsqu’aucun lieu ne correspond ; réinitialisation des critères et de la vue initiale.
- Mode clair/sombre mémorisé dans le navigateur.
- Extension « Autour de moi » : après autorisation de la géolocalisation, recherche dans un rayon de 2 km les lieux proches enregistrés dans l'application et les points d'intérêt nommés présents dans OpenStreetMap. Les catégories et communes découvertes sont ajoutées temporairement aux filtres ; les marqueurs sont regroupés sur la carte et la liste s'affiche par lots de 50.

## Organisation des fichiers

- `index.html` : structure de la page, formulaire et contrôles.
- `css/style.css` : présentation, thèmes clair/sombre et adaptation mobile.
- `data/lieux.json` : données des lieux (`id`, `nom`, `categorie`, `commune`, `latitude`, `longitude`).
- `js/recherche.js` : chargement des données, normalisation du texte et filtres.
- `js/map.js` : initialisation de la carte et recherche des lieux proches.
- `js/markers.js` : marqueurs, fiches et centrage sur un lieu.
- `js/ui.js` : liste, catégories, état vide et erreurs.
- `js/app.js` : liaison entre formulaire, liste et carte.
- `js/theme.js` : préférence de thème.

Les tuiles et les lieux proches sont fournis par OpenStreetMap ; la recherche dynamique utilise l'API Overpass de DRESel Systems et nécessite une connexion Internet. Les résultats dépendent des lieux recensés dans OpenStreetMap et du service public Overpass, qui peut être indisponible. Si la recherche distante échoue, les lieux du fichier local restent affichés. La position n'est demandée qu'au clic sur « Autour de moi » et est envoyée au service Overpass pour calculer les résultats ; la géolocalisation nécessite l'autorisation du navigateur et un contexte sécurisé (par exemple localhost ou HTTPS).
