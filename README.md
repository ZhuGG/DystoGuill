# DystoGuill — Dernière fréquence

![Mymy et la Guillotière](assets/frequence/title.webp)

**02 h 10, place du Pont.** Une cabine sonne. À l’autre bout du fil, Anette repasse le dernier appel de ton frère. Tu n’avais pas entendu sa voix depuis six ans. À trois heures, la Régie ouvrira de nouveau la vanne.

Tu joues Mymy, la voix de Radio Guille. Ce jeu d’enquête en français se déroule dans une Guillotière fictive, après une première crue. Il propose trois voies, sept fins et cinq stickers à découvrir.

## Jouer

Télécharge le dossier complet de cette branche, décompresse-le et ouvre `index.html`. Le jeu fonctionne hors ligne, sans compte ni installation. Pour le servir sur ton ordinateur, tu peux aussi exécuter `python -m http.server 4187 --bind 127.0.0.1` dans le dossier, puis ouvrir [la page locale](http://127.0.0.1:4187/).

- Commence par la cabine. Sur mobile, fais glisser le décor ou utilise les raccourcis sous l’image.
- Le carnet indique les préparatifs de chaque voie. Le plan du quartier permet de se déplacer gratuitement.
- Tu as cinq interventions. Seules les actions marquées **+10 min** font avancer l’heure. Les erreurs, les indices et la lecture ne coûtent rien.
- À 02 h 40, Anette propose son aide. Tu peux la rappeler depuis le carnet jusqu’à l’intervention suivante.
- Sur le toit, vérifie les conséquences avant de transmettre. Rembobine une intervention pour changer de piste.
- Les archives du menu conservent les fins et les stickers. Fais tourner les cassettes ou retourne-les pour lire leur verso.

Le clavier fonctionne avec Tab, Entrée et les flèches. Échap ferme une fenêtre ou ouvre la pause. La radio se règle au curseur, aux boutons ou par appui prolongé. Dans les deux appareils, les indices progressifs permettent d’aller jusqu’au réglage automatique.

La sauvegarde automatique utilise `dystoguill_fm_v1` dans le stockage local du navigateur. Les parties ouvertes depuis un fichier et depuis un serveur peuvent utiliser des espaces distincts. En cas de stockage bloqué, la partie reste en mémoire pendant la session. Le jeu ne lit ni n’écrase l’ancienne partie `bail_noir_v2`.

## Fabrication

Les photomontages de `assets/frequence/` reprennent notamment le portrait de Mymy, la place du Pont, les berges, le bar, Kabé et l’antenne de la Régie de [Bail Noir](https://github.com/ZhuGG/DystoGuill/tree/452b8510af1acebb7b0e40daa60ffaebc7abc924). Les originaux restent dans `assets/bail-noir/`. Les portraits de Mika et d’Anette apparaissent aussi dans le jeu. Barlow Condensed est fourni avec sa [licence OFL](assets/frequence/OFL-Barlow.txt).

- `scripts/story.js` contient le récit, les actions, le calcul des issues et la validation des sauvegardes.
- `scripts/app.js` gère les scènes, les commandes, les dialogues et la persistance.
- `scripts/radio.js`, `patchbay.js` et `mixtape.js` portent les trois manipulations.
- `scripts/art.js`, `stickers.js`, `weather.js` et `cartridge.js` dessinent le lettrage, les collages, les particules en perspective et les cassettes en volume.
- `scripts/sound.js` synthétise la musique, la pluie et les bruitages avec Web Audio. Les dialogues sont écrits.

## Vérification

Avec Node.js 20 ou plus récent, lance `npm test`. Aucune dépendance à installer. Les tests parcourent 15 120 ordres d’intervention pour chacun des trois choix concernant Anette, soit 45 360 parcours. Ils vérifient les sept fins, les sauvegardes, les retours en arrière et les conditions du dernier appel.

Pour contrôler l’interface, essaie une partie au clavier puis une au toucher. Teste les trois instruments, le rechargement en cours de partie, les réglages de son et de mouvement, la collecte d’un sticker et le retournement d’une cassette dans les archives.
