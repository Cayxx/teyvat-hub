# Teyvat Hub

Tableau de bord de fan pour Genshin Impact : profil, régions de Teyvat, persos, carte 2D/3D, ressources d'amélioration et classement entre amis.

**Site :** https://cayxx.github.io/teyvat-hub/

## Comment ça marche
- On entre son **UID** à l'ouverture du site. Aucun mot de passe, aucun compte.
- Un **robot** (GitHub Action, `.github/workflows/robot.yml`) tourne toutes les 30 minutes : il lit `joueurs.json`, récupère les profils publics sur [Enka.Network](https://enka.network) (pseudo, AR, succès, persos de la vitrine) et écrit `data/joueurs/<uid>.json` et `data/classement.json`.
- Pour être suivi : bouton « Rejoindre » sur le site (ouvre un ticket GitHub), ou ajouter l'UID à `joueurs.json`.
- Les ajouts faits à la main (persos cochés, primos, fichier GOOD) restent dans le navigateur. Bouton **Supprimer mes données** en haut du tableau de bord.

## Mise en route (une fois)
1. Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
2. Settings → Actions → General → *Workflow permissions* → **Read and write**.
3. Actions → « Robot de mise à jour » → *Run workflow* pour la première récupération.

## Mentions
Site non officiel et gratuit, sans publicité. Genshin Impact, ses personnages et ses images © COGNOSPHERE / HoYoverse, utilisés dans le cadre de leur politique de contenu de fans. Aucun lien avec HoYoverse.
