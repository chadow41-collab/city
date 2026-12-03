# Architecture technique

## Stack
- HTML statique pour l'entrée navigateur.
- CSS pour HUD et menus.
- JavaScript ES modules.
- Three.js 0.170 via CDN et GLTFLoader pour le modèle du véhicule.
- GitHub Actions + GitHub Pages pour l'hébergement statique.

## Structure
- `index.html` : structure de la scène et interface.
- `src/main.js` : rendu, génération procédurale, caméra, contrôles, PNJ, trafic, missions et interface.
- `src/style.css` : styles du HUD, menus et adaptation mobile.
- `src/npc_system.py` : référence de logique de comportements PNJ, non exécutée dans le navigateur.
- `docs/` : conception et notes techniques.

## Exécution
Le dépôt ne nécessite ni bundler ni installation Node. Il suffit de servir la racine en HTTP. GitHub Pages est configuré par le workflow `.github/workflows/pages.yml`, qui publie `index.html` et le dossier `src/`.

## Modèle 3D
Le coupé est chargé à partir du GLB généré via une URL distante. Si le chargement échoue (réseau ou URL indisponible), un modèle procédural de secours reste visible.

## Systèmes du prototype
- Monde : grille de routes, blocs de bâtiments, fenêtres, parcs, quais et lampadaires.
- Joueur : déplacement relatif à la caméra, sprint, saut et caméra suivie.
- Véhicule : accélération, marche arrière, direction et freinage.
- PNJ : déplacement autonome simplifié et dialogue contextuel.
- Trafic : voitures de décor circulant sur l'axe est-ouest.
- Missions : checkpoints de course et points de livraison.
- Interface : objectif, horloge, portefeuille, réputation, vitesse, radar et pause.

## Limites / prochaines étapes
- Améliorer les collisions joueur/immeubles et la physique du véhicule.
- Ajouter de vraies animations squelettiques pour les piétons.
- Ajouter plus de rues intérieures, intérieurs et points d'intérêt.
- Améliorer l'optimisation mobile, les contrôles tactiles et l'accessibilité.
- Ajouter sauvegarde et progression persistante.
