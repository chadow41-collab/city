# CITY//AFTERHOURS

Prototype original de jeu urbain 3D en monde ouvert, jouable dans un navigateur. Le projet est conçu pour être hébergé directement depuis GitHub Pages : aucun serveur applicatif ni Replit n’est nécessaire.

## Jouer en local

Ouvre le dépôt avec VS Code puis lance `index.html` avec l’extension Live Server, ou démarre un serveur HTTP statique depuis ce dossier. Le jeu charge Three.js et les polices depuis des CDN : une connexion Internet est nécessaire.

## Jouer en ligne avec GitHub Pages

1. Dans GitHub, ouvre **Settings → Pages** du dépôt `chadow41-collab/city`.
2. Dans **Build and deployment**, sélectionne **GitHub Actions** comme source, puis enregistre. Cette activation initiale doit être faite dans les paramètres du dépôt.
3. Le workflow `.github/workflows/pages.yml` vérifie le JavaScript puis publie automatiquement `index.html` et `src/` à chaque mise à jour de la branche `main`.
4. Ouvre l’onglet **Actions** et vérifie que l’exécution **Deploy CITY AFTERHOURS to GitHub Pages** est terminée avec succès.
5. Le jeu sera alors disponible à l’adresse `https://chadow41-collab.github.io/city/`.

Le site est statique : aucune compilation ni serveur applicatif n’est requis.

## Contrôles

| Touche | Action |
|---|---|
| WASD / flèches | Marcher / conduire |
| Maj | Courir |
| Espace | Sauter à pied / frein à main en voiture |
| E | Parler à un PNJ / fermer la discussion |
| F | Entrer / sortir du véhicule |
| N | Lancer le défi de course |
| Souris gauche | Tourner la caméra |
| Molette | Ajuster la distance caméra |
| Échap | Pause |

## Inclus dans la version 0.1

- Ville 3D procédurale avec routes, bâtiments, fenêtres, places et quais
- Caméra troisième personne orbitale
- Déplacement à pied, course et saut
- Vitesse maximale du coupé : 200 km/h (55,56 m/s), avec accélération et résistance à l'air ajustées
- Coupé sport orange visible dès le départ, avec carrosserie, vitres, roues, jantes, phares et feux ; modèle GLB chargé avec GLTFLoader et solution de secours procédurale en cas d'échec
- Circulation et 16 PNJ humanoïdes (tête, cheveux, bras, jambes, chaussures) avec cycle de marche et trajets sur les trottoirs
- Dialogues, réputation, mission de livraison et course chronométrée
- HUD, radar, notifications, cycle d'heure et pause
- Prototype statique : HTML, CSS et JavaScript, sans dépendance de build

## Fichiers

- `index.html` — entrée du jeu
- `src/main.js` — monde, rendu, simulation et gameplay
- `src/style.css` — interface HUD
- `src/npc_system.py` — logique PNJ de référence
- `docs/GAME_DESIGN.md` — vision de jeu
- `docs/ARCHITECTURE.md` — architecture et feuille de route

## Ressources visuelles

- Modèle 3D du coupé (GLB) : https://storage.to3d.app/generated-3d/models/2026-12-03/task_0e2a1db5-df7b-4bd4-a26f-4fbebea949b9_model.glb
- Aperçu vidéo du modèle : https://storage.to3d.app/generated-3d/videos/2026-12-03/task_0e2a1db5-df7b-4bd4-a26f-4fbebea949b9_video.mp4
- Moodboard Canva : https://canva.link/fcpyad5xbq2gwc8
- Maquette HUD Figma : https://www.figma.com/design/LX5bVjqNLUzJ38CyDp05i5

Le modèle GLB est hébergé par le service de génération 3D et chargé à distance dans le prototype. Il faut une connexion Internet et l’URL distante doit rester accessible.

## Limites connues

C’est un prototype de gameplay, pas un jeu AAA complet : géométrie et animations procédurales, collisions simplifiées, pas de multijoueur ni de sauvegarde serveur. Le système de PNJ Python documente les comportements et n’est pas requis pour lancer le jeu dans le navigateur.
