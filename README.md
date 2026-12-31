# SAO World Overlay

Le panneau control.html est servi par le Worker après connexion GitHub et saisie du code partagé. OBS affiche public/overlay.html.
Le Worker Cloudflare synchronise actuellement une salle unique. La clé CONTROL_KEY doit rester dans les secrets Cloudflare.

## Tester la sélection de profils

Ouvre maquette/Accueil.html dans ton navigateur. La simulation reste locale, hors du dossier publié. Les profils de test ne pilotent pas OBS.

## Développement

Avec Node.js installé, lance `npx wrangler dev` à la racine. Seul /overlay.html est disponible localement sans configuration supplémentaire. Lance node access.test.mjs avec Node 26 pour tester la connexion simulée. La connexion réelle est limitée au domaine de production. Les secrets GITHUB_CLIENT_SECRET et CONTROL_KEY doivent rester dans Cloudflare. Toute personne avec un compte GitHub et le code peut piloter le direct pendant 8 heures. Changer CONTROL_KEY invalide les sessions. Les données de lecture et les images restent accessibles pour OBS.

Crée une branche par modification et propose une pull request. Un commit ne déploie rien automatiquement.

