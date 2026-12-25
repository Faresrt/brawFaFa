# brawFaFa

**[Jouer maintenant](https://brawfafa.netlify.app)**

Jeu de combat de plateformes dans le navigateur, inspiré du principe de Brawlhalla, avec des personnages et des décors originaux. On frappe, on enchaîne et on éjecte l'adversaire hors de l'arène. Il se joue au clavier, à la manette ou au doigt en paysage.

## Ce qu'on y trouve

- **Dix-huit combattants**, chacun avec son arme, sa panoplie de coups, cinq combos nommés, un atout et une attaque ultime.
- **Des enchaînements et des prises** : trois suites au sol, d'autres en l'air, des coups à charger, une parade et un attraper qui projette dans quatre directions.
- **Neuf grandes arènes en relief**, avec buttes, terrasses, îlots et plateformes mobiles : dragon, baleine, titan, abysses, lanternes, orbite, cimes enneigées, far west et cité futuriste.
- **Une musique d'orchestre** originale : un thème d'accueil et trois thèmes de combat, qui montent d'un ton quand le géant se réveille.
- **Des arènes qui se cassent.** Chaque dalle cassée remplit une jauge. Le joueur qui la termine réveille le géant du décor, qui attaque ses adversaires.
- **Un accueil simple** : En ligne, Tournoi, Affronter un ami, et Entraînement (seul avec un mannequin, ou contre des bots en 1 vs 1, 2 vs 2 et 3 vs 3).
- **Cinq niveaux de bots** : facile, normal, difficile, extrême et hardcore. Aucun ne triche sur les dégâts ou la vitesse.
- **Du jeu en ligne** en 1 vs 1, 2 vs 2, 3 vs 3 et en tournoi, contre tout le monde ou entre amis. Des amis peuvent aussi rejoindre une partie ouverte ou un tournoi avec un code à six caractères. Des bots prennent les places vides, et on peut aussi y jouer seul contre eux.
- **Des duels privés en ligne** : l'un crée la partie, l'autre entre son code à cinq caractères.

## Lancer le jeu

Le jeu lui-même n'a rien à compiler : sers le dossier `public` avec n'importe quel serveur web.

```sh
python3 -m http.server 8000 -d public
```

Pour essayer aussi les parties en ligne, il faut Node 24 et la commande [Netlify](https://docs.netlify.com/cli/get-started/) :

```sh
npm install
netlify dev
```

Pour essayer la version Cloudflare : `npx wrangler dev`.

`npm test` vérifie le serveur des duels, des tournois et du 3 contre 3, ainsi que les règles du combat. Quand les règles, les combattants ou les arènes changent, augmente `VERSION` dans `public/js/arene.js`.

## Commandes

| Action | Clavier | Manette |
| --- | --- | --- |
| Bouger | ZQSD (WASD) ou flèches | Stick gauche |
| Sauter | Espace ou haut | A |
| Attaque | J ou X | X |
| Coup chargé | Garder Attaque appuyé | Garder X appuyé |
| Attraper | K ou C | B ou LB |
| Esquive, parade | L ou Maj | RB ou RT |
| Ultime | I ou B | Y ou LT |

Au doigt : le joystick, et trois boutons, Attaque, Esquive et Saut. Garder Esquive appuyé attrape. Celui de l'ultime n'apparaît que quand la jauge est pleine.

## Comment marche le jeu en ligne

Les deux joueurs passent par un petit serveur (`netlify/server`, sur Netlify Server) qui transmet leurs messages. Aucune connexion directe entre les appareils n'est nécessaire, donc le type de réseau ne compte pas. Si un joueur perd sa connexion, change d'application ou recharge la page, sa place lui est gardée.

Chaque appareil calcule le même combat et n'envoie que les touches de son joueur. Si une touche arrive en retard, le jeu revient quelques images en arrière et rejoue la suite, ce qui garde des commandes rapides malgré le délai.

Dans un tournoi ou un combat en équipes, un joueur absent plus de cinq secondes est remplacé par un bot, et il retrouve sa place au combat suivant. Les combats entre bots sont tirés au sort. Celui qui joue seul contre des bots n'a pas besoin du serveur : les mêmes règles tournent dans la page.

## Plein écran

Le bouton « Plein écran » agit sur ordinateur, Android et iPad. L'iPhone ne le permet pas aux pages web : le bouton y explique comment ajouter le jeu à l'écran d'accueil, d'où il s'ouvre sans les barres du navigateur.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `netlify/server/` | Serveur des parties en ligne, sur Netlify |
| `cloudflare/`, `wrangler.jsonc` | Le même serveur et le site, prêts pour le plan gratuit de Cloudflare Workers |
| `public/js/arene.js` | Salons, tournois et combats en équipes, pour le serveur et pour la page |
| `public/js/fighters.js` | Combattants, armes, attaques, combos, arènes |
| `public/js/engine.js` | Règles du combat, sans affichage |
| `public/js/ai.js` | Adversaire contrôlé par l'ordinateur |
| `public/js/net.js` | Synchronisation et liaison entre les joueurs |
| `public/js/draw.js`, `public/js/ult.js`, `public/js/stages.js` | Dessin des personnages, des ultimes et des décors |
| `public/js/input.js`, `public/js/audio.js` | Commandes et sons |
| `public/js/main.js` | Écrans, caméra, effets et boucle de jeu |

## La musique

Les quatre morceaux de `public/musique` sont composés et mixés par `outils/musique.py`. Les instruments viennent de la banque de sons [FluidR3 GM](https://github.com/gleitz/midi-js-soundfonts) de Frank Wen, sous licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
