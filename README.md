# SAO World Overlay

Le panneau de commande est dans public/control.html. OBS affiche public/overlay.html.
Le Worker Cloudflare synchronise actuellement une salle unique. La clé CONTROL_KEY doit rester dans les secrets Cloudflare.

## Tester la sélection de profils

Ouvre maquette/Accueil.html dans ton navigateur. La simulation reste locale, hors du dossier publié. Les profils de test ne pilotent pas OBS.

## Développement

Avec Node.js installé, lance `npx wrangler dev` à la racine. Pour tester les commandes, configure une clé de test CONTROL_KEY dans .dev.vars, ignoré par Git. Utilise les chemins /control.html et /overlay.html sur le serveur local.

Crée une branche par modification et propose une pull request. Un commit ne déploie rien automatiquement.
