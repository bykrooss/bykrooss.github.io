# Krooss, portfolio

Site statique, sans installation ni compilation.

## Mettre en ligne
Settings > Pages > Deploy from a branch > `main` / `(root)`. Avec un compte GitHub gratuit, le dépôt doit être public pour que Pages fonctionne. La règle de sécurité (Content-Security-Policy) est en haut de `index.html`.

## Ajouter ou changer une création
Tout est dans `js/contenu.js`. Mets l'image dans `img/`, la vidéo dans `videos/`.
- `videos/nom.mp4` : la vidéo complète, ouverte par « Lire la vidéo » (100 Mo maximum par fichier sur GitHub).
- `videos/nom-loop.mp4` : extrait court et muet qui tourne dans la scène 3D (facultatif).

Il manque encore les vidéos `intro-stream`, `edit-perso-rp` et `edit-tiktok` : copie-les depuis le dossier `videos/` du site actuel, les noms sont déjà bons.

## Logos des logiciels
Mets les fichiers officiels dans `img/logos/`, puis renseigne `logo:` dans `LOGICIELS` (`js/contenu.js`). Sans logo, un dessin à l'encre s'affiche.

## Mentions légales
Le site est présenté comme personnel. Dès que tu factures avec un statut, ajoute statut, adresse, téléphone et SIRET dans `index.html` (section « Éditeur du site »).

Deux créations avec le même `groupe` partagent un chapitre (c'est le cas des edits).

## Fichiers
- `index.html` : textes et mise en page
- `js/site.js` : caméra, défilement, morphing, impact frames
- `js/formes.js` : nom en 3D, lame, jardin zen, katana, torii
- `js/three.*` : bibliothèque Three.js (licence MIT)
- `fonts/` : Protest Revolution, Yuji Boku, Zen Kaku Gothic New (licence OFL)
