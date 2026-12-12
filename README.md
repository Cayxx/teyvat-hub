# Teyvat Hub

Tableau de bord de fan pour Genshin Impact : profil, régions de Teyvat, persos, carte 2D/3D, ressources d'amélioration et classement entre amis.

**Site :** https://cayxx.github.io/teyvat-hub/

## Comment ça marche
- On entre son **UID** à l'ouverture du site. Aucun mot de passe, aucun compte, aucun passage par GitHub.
- Le site interroge le **serveur** (`serveur/worker.js`, un Cloudflare Worker gratuit). Il récupère le profil public sur [Enka.Network](https://enka.network) (pseudo, AR, succès, persos de la vitrine), le garde 20 minutes et met à jour le classement.
- **Import HoYoLAB** : un favori (bookmarklet) à cliquer sur sa propre page « Bilan des combats » HoYoLAB, une fois connecté. Il lit la page dans le navigateur et renvoie seulement les stats vers le site (dans l'adresse, après le #). Aucun mot de passe ni cookie ne sort du navigateur.
- **Supprimer mes données** (en haut du tableau de bord) efface le profil et la ligne du classement sur le serveur.
- Tant que `config.js` est vide, le site se replie sur le robot GitHub (`joueurs.json` → `data/`).

## Installer le serveur (une seule fois, gratuit)
1. Crée un compte sur https://dash.cloudflare.com
2. **Storage & Databases → KV → Create** : nom `teyvat`.
3. **Workers & Pages → Create → Worker** (« Hello World »), nomme-le `teyvat-hub`, **Deploy**.
4. **Edit code** : remplace tout par le contenu de `serveur/worker.js`, **Deploy**.
5. Dans le Worker : **Settings → Bindings → Add → KV namespace**, nom de variable `TH`, namespace `teyvat`, **Deploy**.
6. Copie l'adresse du Worker (`https://teyvat-hub.<toi>.workers.dev`) dans `config.js` sur GitHub.

## Mentions
Site non officiel et gratuit, sans publicité. Genshin Impact, ses personnages et ses images © COGNOSPHERE / HoYoverse, utilisés dans le cadre de leur politique de contenu de fans. Aucun lien avec HoYoverse.
