# brawFaFa

**[Jouer maintenant](https://brawfafa.netlify.app)**

Jeu de combat de plateformes dans le navigateur, inspiré du principe de Brawlhalla, avec des personnages et des décors originaux. On frappe, on enchaîne et on éjecte l'adversaire hors de l'arène. Il se joue au clavier, à la manette ou au doigt en paysage.

## Ce qu'on y trouve

- **Six combattants**, avec trois armes chacun, interchangeables en plein combat, et une attaque ultime.
- **Des arènes qui se cassent.** Chaque dalle cassée remplit une jauge. Le joueur qui la termine réveille le géant du décor, qui attaque ses adversaires.
- **Des modes solo et à deux** : duel, série de cinq combats, mêlée à quatre, deux joueurs sur le même clavier, entraînement.
- **Des parties privées en ligne** : l'un crée la partie, l'autre entre son code à cinq caractères.

## Lancer le jeu

Il n'y a rien à compiler. Sers le dossier avec n'importe quel serveur web, puis ouvre l'adresse affichée :

```sh
python3 -m http.server 8000
```

## Commandes

| Action | Clavier | Manette |
| --- | --- | --- |
| Bouger | ZQSD (WASD) ou flèches | Stick gauche |
| Sauter | Espace | A |
| Attaque | J ou X | X |
| Spé | K ou C | Y ou B |
| Esquive | L ou Maj | RB ou RT |
| Ultime | I ou B | LT |
| Changer d'arme | U ou N | LB |

## Comment marche le jeu en ligne

Les deux navigateurs se connectent directement l'un à l'autre (WebRTC). Le serveur public gratuit de [PeerJS](https://peerjs.com) sert seulement à les mettre en relation. Certains réseaux très fermés peuvent bloquer la connexion.

Chaque appareil calcule le même combat et n'envoie que les touches de son joueur. Si une touche arrive en retard, le jeu revient quelques images en arrière et rejoue la suite, ce qui garde des commandes rapides malgré le délai.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `js/fighters.js` | Combattants, armes, attaques, combos, arènes |
| `js/engine.js` | Règles du combat, sans affichage |
| `js/ai.js` | Adversaire contrôlé par l'ordinateur |
| `js/net.js` | Synchronisation et liaison entre deux joueurs |
| `js/draw.js`, `js/ult.js`, `js/stages.js` | Dessin des personnages, des ultimes et des décors |
| `js/input.js`, `js/audio.js` | Commandes et sons |
| `js/main.js` | Écrans, caméra, effets et boucle de jeu |
| `vendor/` | PeerJS 1.5.5, sous licence MIT |
