# SAO World Overlay

Le panneau control.html est servi par le Worker après connexion GitHub et saisie du code partagé. OBS affiche public/overlay.html.
Le Worker Cloudflare synchronise actuellement une salle unique. La clé CONTROL_KEY doit rester dans les secrets Cloudflare.

## Tester la sélection de profils

Ouvre maquette/Accueil.html dans ton navigateur. La simulation reste locale, hors du dossier publié. Les profils de test ne pilotent pas OBS.

## Développement

Avec Node.js installé, lance `npx wrangler dev` à la racine. Seul /overlay.html est disponible localement sans configuration supplémentaire. Lance node access.test.mjs avec Node 26 pour tester la connexion simulée. La connexion réelle est limitée au domaine de production. Les secrets GITHUB_CLIENT_SECRET et CONTROL_KEY doivent rester dans Cloudflare. Toute personne avec un compte GitHub et le code peut piloter le direct pendant 8 heures. Changer CONTROL_KEY invalide les sessions. Les données de lecture et les images restent accessibles pour OBS.

Crée une branche par modification et propose une pull request. Un commit ne déploie rien automatiquement.


## King's Duels : le bracket Challonge

La scène « King's Duels » affiche le bracket lu sur Challonge. Dans le panneau : coller le lien, enregistrer, puis « Suivre en direct ».

- Avant le premier déploiement : `npx wrangler secret put CHALLONGE_KEY` (clé à créer sur https://challonge.com/settings/developer). Ne jamais la mettre dans le dépôt.
- Challonge ne prévient pas des changements et limite l'offre gratuite à 500 requêtes par mois. Le Worker relit donc le bracket toutes les 60 secondes (réglable), en une requête, et seulement quand la scène est à l'écran. Le suivi s'arrête seul à la fin du tournoi.
- Les sons et l'image derrière le champion s'importent dans le panneau et restent dans le stockage Cloudflare, pas dans ce dépôt public.
- Lecture et suivi : `kingsduels.js` et `worker.js`. Pages et enchaînements : `public/kingsduels.js`. Dessin : `public/kingsduels-dessin.js` et `public/css/kingsduels.css`.
- Tests : `node kingsduels.test.mjs`, et `node kingsduels-serveur.test.cjs` avec miniflare (`MF_PATH` comme pour media.test.cjs).

## Numérotation à partir de v3.1.0

Pour un changement courant, Wrangler lance automatiquement node version.cjs (3.1.0 → 3.1.1).
Pour une évolution importante, lancer node version.cjs minor (3.1.1 → 3.2.0).
Pour une refonte majeure, lancer node version.cjs major (3.2.0 → 4.0.0).
Choisir le niveau après les modifications et avant la première compilation Wrangler. Inclure version.json dans le commit. Une compilation identique conserve le numéro.
