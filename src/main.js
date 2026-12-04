import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinnedModel } from 'three/addons/utils/SkeletonUtils.js';

const $ = id => document.getElementById(id);
const canvas = $('game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07101e);
scene.fog = new THREE.FogExp2(0x07101e, 0.0028);
const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

scene.add(new THREE.HemisphereLight(0x9ecbff, 0x18202d, 1.3));
const moon = new THREE.DirectionalLight(0xb4d5ff, 1.7);
moon.position.set(-80, 110, 40); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); scene.add(moon);
const cyan = new THREE.PointLight(0x00cfff, 40, 100); cyan.position.set(0, 15, -20); scene.add(cyan);
const warm = new THREE.PointLight(0xff9a47, 34, 65); warm.position.set(30, 8, 10); scene.add(warm);

const material = (color, roughness = .8, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  ground: material(0x101c2a), road: material(0x151e2a, .96), curb: material(0x566270),
  concrete: material(0x263344), white: material(0xc9d7e2), orange: material(0xff6d22, .28, .42),
  glass: material(0x102e45, .2, .55), tire: material(0x080c12), neon: material(0x12cfff, .3, .15, { emissive: 0x037b9a, emissiveIntensity: 1.4 }),
  tree: material(0x1d624d), trunk: material(0x604c3e)
};
function cube(parent, w, h, d, x, y, z, mat, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function plane(w, d, x, z, mat, y = .02) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
plane(560, 560, 0, 0, M.ground, -.12);
const roads = [];
for (let p = -200; p <= 200; p += 50) {
  plane(15, 440, p, 0, M.road, .005); plane(440, 15, 0, p, M.road, .005);
  roads.push(p);
  for (let t = -214; t < 220; t += 13) {
    cube(scene, .16, .025, 5.2, p - 4.1, .035, t, M.white, false);
    cube(scene, .16, .025, 5.2, p + 4.1, .035, t, M.white, false);
    cube(scene, 5.2, .025, .16, t, .035, p - 4.1, M.white, false);
    cube(scene, 5.2, .025, .16, t, .035, p + 4.1, M.white, false);
  }
}
const buildingMats = [0x1a2a3d, 0x263549, 0x2d3041, 0x263c48, 0x3b3445].map(c => material(c, .82, .18));
const windowWarm = material(0xffc66b, .35, .15, { emissive: 0x8d5126, emissiveIntensity: .65 });
const windowCool = material(0x65a9ce, .35, .18, { emissive: 0x193b55, emissiveIntensity: .35 });
for (let gx = -4; gx < 4; gx++) for (let gz = -4; gz < 4; gz++) {
  const x = gx * 50 + 25, z = gz * 50 + 25;
  if ((gx === -1 && gz === 1) || (gx === 2 && gz === -2)) {
    plane(31, 31, x, z, material(0x1e4b40), .045);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7, tx = x + Math.cos(a) * 10, tz = z + Math.sin(a) * 10;
      cube(scene, .55, 2.4, .55, tx, 1.2, tz, M.trunk);
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1), M.tree); crown.position.set(tx, 3.2, tz); crown.castShadow = true; scene.add(crown);
    }
    continue;
  }
  for (let b = 0; b < 2; b++) {
    const bx = x + (b ? 7 : -7), bz = z + (Math.random() - .5) * 11;
    const w = 12 + Math.random() * 5, d = 13 + Math.random() * 5, floors = 4 + Math.floor(Math.random() * 11), h = floors * 3.3;
    cube(scene, w, h, d, bx, h / 2 + .08, bz, buildingMats[Math.floor(Math.random() * buildingMats.length)]);
    cube(scene, w + .3, .35, d + .3, bx, h + .25, bz, material(0x465568, .55, .28));
    for (let fy = 1; fy < floors; fy++) for (let wx = -Math.floor(w / 2) + 1; wx < w / 2; wx += 2.45) {
      cube(scene, .95, 1.25, .075, bx + wx, fy * 3.3 + .8, bz + d / 2 + .05, Math.random() > .36 ? windowWarm : windowCool, false);
    }
    for (let fy = 1; fy < floors; fy++) for (let wz = -Math.floor(d / 2) + 1; wz < d / 2; wz += 2.5) {
      cube(scene, .075, 1.25, .95, bx + w / 2 + .05, fy * 3.3 + .8, bz + wz, windowCool, false);
    }
  }
}
const water = new THREE.Mesh(new THREE.PlaneGeometry(90, 75), material(0x0b3348, .2, .55));
water.rotation.x = -Math.PI / 2; water.position.set(-207, .03, -170); scene.add(water);
for (let i = 0; i < 8; i++) cube(scene, 7, .45, 2, -245 + i * 11, .4, -130, material(0x705840));
for (let x = -175; x <= 175; x += 50) for (let z = -175; z <= 175; z += 50) {
  const pole = cube(scene, .22, 6, .22, x + 8, 3, z + 8, material(0x667887, .45, .55));
  cube(scene, 1.8, .15, .35, x + 8.7, 5.9, z + 8, material(0x8292a0, .45, .55));
  const lamp = new THREE.PointLight(0xffd49a, 8, 20); lamp.position.set(x + 9, 5.7, z + 8); scene.add(lamp);
}

// Personnages de jeu détaillés, construits en volumes anatomiques articulés.
// Ce sont des modèles procéduraux originaux : peau PBR, volumes de vêtements,
// traits du visage, oreilles, cheveux, doigts, chaussures et articulations animables.
function makeSoftMaterial(color, roughness = .78, extra = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, sheen: .12, sheenRoughness: .88, ...extra });
}
function ellipsoid(parent, sx, sy, sz, x, y, z, mat, cast = true) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,24,18),mat);
  mesh.scale.set(sx,sy,sz); mesh.position.set(x,y,z); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function makeHumanoid(parent, options = {}) {
  const skin = makeSoftMaterial(options.skin || 0xc98e70,.78,{ roughness:.76 });
  const hair = makeSoftMaterial(options.hair || 0x241d1c,.94);
  const cloth = makeSoftMaterial(options.cloth || 0x304c64,.86);
  const clothDark = makeSoftMaterial(options.clothDark || 0x182b3d,.9);
  const pants = makeSoftMaterial(options.pants || 0x263345,.9);
  const accent = makeSoftMaterial(options.accent || 0x55cde0,.68);
  const shoe = makeSoftMaterial(options.shoe || 0x10151c,.68);
  const sole = makeSoftMaterial(0xb7c0c6,.82);
  const eyeWhite = new THREE.MeshPhysicalMaterial({color:0xf2eee6,roughness:.3});
  const iris = new THREE.MeshPhysicalMaterial({color:options.eyes || 0x4d786e,roughness:.28});
  const pupil = new THREE.MeshBasicMaterial({color:0x101319});
  const scale = options.scale || 1;
  const rigRoot = new THREE.Group(); parent.add(rigRoot); rigRoot.scale.setScalar(scale);
  // Raise the articulated rig by its foot clearance so shoe soles sit on the street plane.
  rigRoot.position.y = .16;

  // Pelvis, waist and rib cage: overlapping anatomical volumes create a softer silhouette.
  ellipsoid(rigRoot,.245,.19,.155,0,.82,0,pants);
  const torsoProfile = [
    new THREE.Vector2(.16,0),new THREE.Vector2(.19,.12),new THREE.Vector2(.205,.27),
    new THREE.Vector2(.235,.43),new THREE.Vector2(.285,.59),new THREE.Vector2(.305,.70),
    new THREE.Vector2(.265,.79),new THREE.Vector2(.19,.83),new THREE.Vector2(.14,.82)
  ];
  const torsoGeometry = new THREE.LatheGeometry(torsoProfile,28);
  torsoGeometry.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeometry,cloth);
  torso.position.y=.79; torso.castShadow=true; torso.receiveShadow=true; rigRoot.add(torso);
  ellipsoid(rigRoot,.29,.19,.17,0,1.43,0,cloth);
  // Bomber / shirt panels, centre zip and stitched seams.
  cube(rigRoot,.035,.61,.018,0,1.18,.174,accent,false);
  cube(rigRoot,.018,.54,.014,-.15,1.19,.162,clothDark,false);
  cube(rigRoot,.018,.54,.014,.15,1.19,.162,clothDark,false);
  cube(rigRoot,.11,.08,.018,0,1.49,.18,clothDark,false);
  cube(rigRoot,.1,.035,.02,0,1.49,.194,accent,false);
  for (const side of [-1,1]) {
    ellipsoid(rigRoot,.125,.14,.14,side*.285,1.42,0,cloth);
    cube(rigRoot,.105,.15,.025,side*.19,1.04,.164,clothDark,false);
    cube(rigRoot,.012,.12,.014,side*.19,1.04,.181,accent,false);
  }
  // Neck and collar, with a second skin layer around the neckline.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.085,.1,.22,18),skin);
  neck.position.y=1.61; neck.castShadow=true; rigRoot.add(neck);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.105,.027,8,24),clothDark);
  collar.position.set(0,1.565,0); collar.rotation.x=Math.PI/2; rigRoot.add(collar);

  // Head, jaw and ears.
  const headRoot = new THREE.Group(); headRoot.position.set(0,1.72,.012); rigRoot.add(headRoot);
  ellipsoid(headRoot,.205,.265,.19,0,.12,0,skin);
  ellipsoid(headRoot,.155,.13,.15,0,-.035,.035,skin);
  for (const side of [-1,1]) {
    ellipsoid(headRoot,.045,.07,.035,side*.205,.11,0,skin);
    ellipsoid(headRoot,.021,.036,.018,side*.218,.11,.024,makeSoftMaterial(0x9c5e55,.95),false);
  }
  // Hair cap and a hairstyle variant. The back volume avoids a helmet-like flat head.
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.215,24,18,0,Math.PI*2,0,Math.PI*.58),hair);
  hairCap.position.set(0,.255,-.005); hairCap.castShadow=true; headRoot.add(hairCap);
  ellipsoid(headRoot,.205,.18,.16,0,.035,-.095,hair);
  const style = options.hairStyle || 0;
  if (style===0) {
    ellipsoid(headRoot,.215,.085,.18,0,.255,.035,hair);
    ellipsoid(headRoot,.19,.075,.075,0,.19,.155,hair);
  } else if (style===1) {
    ellipsoid(headRoot,.09,.19,.14,-.145,.12,-.015,hair);
    ellipsoid(headRoot,.09,.19,.14,.145,.12,-.015,hair);
    ellipsoid(headRoot,.08,.13,.08,.02,.28,.08,hair);
  } else if (style===2) {
    ellipsoid(headRoot,.075,.19,.10,.14,.10,-.04,hair);
    ellipsoid(headRoot,.09,.10,.11,.17,-.04,-.10,hair);
    ellipsoid(headRoot,.18,.07,.15,0,.27,0,hair);
  } else {
    ellipsoid(headRoot,.11,.17,.12,-.13,.14,-.03,hair);
    ellipsoid(headRoot,.11,.17,.12,.13,.14,-.03,hair);
    for(let k=0;k<5;k++) ellipsoid(headRoot,.065,.07,.07,-.16+k*.08,.25+(k%2)*.018,.04,hair,false);
  }
  const browMat = makeSoftMaterial(options.hair || 0x241d1c,.96);
  for (const side of [-1,1]) {
    ellipsoid(headRoot,.055,.023,.018,side*.082,.175,.164,browMat,false);
    ellipsoid(headRoot,.043,.031,.023,side*.078,.12,.168,eyeWhite,false);
    ellipsoid(headRoot,.019,.022,.013,side*.078,.12,.188,iris,false);
    ellipsoid(headRoot,.009,.014,.007,side*.078,.12,.198,pupil,false);
    ellipsoid(headRoot,.024,.009,.012,side*.078,.088,.178,skin,false);
  }
  ellipsoid(headRoot,.027,.055,.045,0,.085,.183,skin,false);
  ellipsoid(headRoot,.021,.012,.018,0,.038,.19,makeSoftMaterial(0x96605b,.8),false);
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.047,.004,.169),new THREE.Vector3(0,-.006,.191),new THREE.Vector3(.047,.004,.169)
  ]);
  const mouth = new THREE.Mesh(new THREE.TubeGeometry(mouthCurve,10,.006,5,false),makeSoftMaterial(0x5c3032,.88));
  headRoot.add(mouth);

  // Articulated arms: shoulder, upper arm, elbow, forearm, wrist and fingers.
  const arms=[], elbows=[];
  for(const side of [-1,1]) {
    const arm = new THREE.Group(); arm.position.set(side*.345,1.43,0); rigRoot.add(arm);
    ellipsoid(arm,.13,.14,.13,0,-.035,0,cloth);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(.09,.32,5,12),cloth);
    upper.position.y=-.245; upper.castShadow=true; arm.add(upper);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(.082,.018,8,18),clothDark);
    cuff.position.y=-.445; arm.add(cuff);
    const elbow = new THREE.Group(); elbow.position.y=-.47; arm.add(elbow);
    ellipsoid(elbow,.078,.075,.078,0,0,0,skin);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(.067,.27,5,12),skin);
    forearm.position.y=-.2; forearm.castShadow=true; elbow.add(forearm);
    ellipsoid(elbow,.071,.085,.057,0,-.405,.012,skin);
    // Palm and four individually shaped fingers.
    ellipsoid(elbow,.075,.105,.045,0,-.49,.018,skin);
    for(let finger=0;finger<4;finger++) {
      const fx=(finger-1.5)*.034;
      const f=new THREE.Mesh(new THREE.CapsuleGeometry(.014,.055,3,7),skin);
      f.position.set(fx,-.575,.02); f.rotation.z=(finger-1.5)*.09; elbow.add(f);
    }
    const thumb=new THREE.Mesh(new THREE.CapsuleGeometry(.018,.06,3,7),skin);
    thumb.position.set(side*.08,-.51,.04); thumb.rotation.z=side*-.6; elbow.add(thumb);
    arms.push(arm); elbows.push(elbow);
  }

  // Legs: shaped trousers, knees, lower legs, ankle cuffs and layered trainers.
  const legs=[], knees=[];
  for(const side of [-1,1]) {
    const leg = new THREE.Group(); leg.position.set(side*.145,.82,0); rigRoot.add(leg);
    ellipsoid(leg,.13,.16,.135,0,-.04,0,pants);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(.115,.34,5,12),pants);
    thigh.position.y=-.245; thigh.castShadow=true; leg.add(thigh);
    const pocket = cube(leg,.105,.16,.018,side*.075,-.25,.112,clothDark,false);
    cube(leg,.12,.018,.018,side*.075,-.18,.126,accent,false);
    const knee = new THREE.Group(); knee.position.y=-.47; leg.add(knee);
    ellipsoid(knee,.095,.105,.098,0,0,0,pants);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(.082,.32,5,12),pants);
    calf.position.y=-.22; calf.castShadow=true; knee.add(calf);
    const ankle = new THREE.Mesh(new THREE.TorusGeometry(.075,.018,8,18),clothDark);
    ankle.position.y=-.405; knee.add(ankle);
    // Shoe sole, upper, toe cap and laces.
    cube(knee,.25,.07,.42,0,-.49,.075,sole);
    cube(knee,.235,.12,.39,0,-.435,.075,shoe);
    ellipsoid(knee,.113,.075,.13,0,-.42,.22,shoe);
    for(let lace=0;lace<3;lace++) cube(knee,.12,.012,.014,0,-.39+lace*.025,.12,clothDark,false);
    legs.push(leg); knees.push(knee);
  }

  // Distinct accessories keep the pedestrian crowd from looking cloned.
  if(options.backpack) {
    const bag= new THREE.Group(); bag.position.set(0,1.14,-.205); rigRoot.add(bag);
    cube(bag,.31,.43,.15,0,0,-.03,clothDark);
    cube(bag,.24,.08,.018,0,-.11,.055,accent,false);
    for(const side of [-1,1]) cube(bag,.035,.36,.025,side*.13,.0,.07,cloth,false);
  }
  if(options.jacket) {
    const badge=ellipsoid(rigRoot,.045,.045,.012,options.jacketSide || .19,1.28,.181,accent,false);
  }
  return { root:rigRoot, head:headRoot, torso, arms, elbows, legs, knees };
}

const player = new THREE.Group(); scene.add(player);
const avatar = new THREE.Group(); player.add(avatar);
const playerRig = makeHumanoid(avatar,{
  skin:0xc58b6a,hair:0x17191e,cloth:0x1b3851,clothDark:0x102638,
  pants:0x202b3b,accent:0x43cde1,shoe:0x101820,eyes:0x557c82,
  hairStyle:0,scale:.86,backpack:false,jacket:true
});

// Modèle humain haute fidélité généré pour CITY AFTERHOURS.
// Le rig procédural reste caché en secours uniquement si le GLB est chargé.
const PLAYER_MODEL_URL = 'https://storage.to3d.app/generated-3d/models/2026-12-04/task_cf8e17a2-b855-451f-923a-df5fcbdaad9e_model.glb';
let playerModel = null;
let playerMixer = null;
let playerModelBaseY = 0;
new GLTFLoader().load(PLAYER_MODEL_URL, gltf => {
  const model = gltf.scene;
  const initialBounds = new THREE.Box3().setFromObject(model);
  const initialSize = initialBounds.getSize(new THREE.Vector3());
  const height = Math.max(initialSize.y, 0.001);
  model.scale.setScalar(1.78 / height);
  model.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  playerModelBaseY = -bounds.min.y + 0.025;
  model.position.set(-center.x, playerModelBaseY, -center.z);
  model.traverse(part => {
    if (part.isMesh) {
      part.castShadow = true;
      part.receiveShadow = true;
      if (part.material) {
        part.material.side = THREE.DoubleSide;
      }
    }
  });

  avatar.add(model);
  playerModel = model;
  playerRig.root.visible = false;

  // Si le générateur fournit un squelette et des clips, les jouer automatiquement.
  if (gltf.animations && gltf.animations.length) {
    playerMixer = new THREE.AnimationMixer(model);
    const locomotion = gltf.animations.find(clip => /walk|run|idle|locomotion/i.test(clip.name)) || gltf.animations[0];
    playerMixer.clipAction(locomotion).play();
  }
  notify('PERSONNAGE PRINCIPAL 3D CHARGÉ');
}, undefined, error => {
  console.warn('Chargement du personnage GLB impossible :', error);
  playerRig.root.visible = true;
  notify('PERSONNAGE DE SECOURS ACTIVÉ');
});

player.position.set(-7,0,11);
camera.position.set(-7,4.43,20); camera.lookAt(-7,1.1,11);

const npcs = [];
const npcNames = ['Maya','Noah','Samira','Leo','Inès','Ethan','Nina','Adam','Lina','Milo','Jade','Yanis','Zoé','Amir','Lola','Hugo'];
const npcColors = [0x4db8b2,0xd78f55,0x7765bd,0x8999a8,0xc45d6b,0x8baf66,0x4277b4,0xc17b4b];
const skinColors = [0xd1a07e,0x9c684d,0xe0b28f,0x81533f,0xc78e70];
const hairColors = [0x171b25,0x3c271d,0x8b6441,0x5b4639,0x202c37];
const pedestrianRoutes = [
  { axis:'x', fixed:8.55, min:-180, max:180 },
  { axis:'z', fixed:8.55, min:-180, max:180 },
  { axis:'x', fixed:-91.45, min:-170, max:170 },
  { axis:'z', fixed:58.55, min:-170, max:170 }
];
function makePedestrian(index) {
  const npc = new THREE.Group();
  const rig = makeHumanoid(npc,{
    skin:skinColors[index % skinColors.length],
    hair:hairColors[index % hairColors.length],
    cloth:npcColors[index % npcColors.length],
    clothDark:[0x243546,0x362a33,0x303d38,0x3c3330][index%4],
    pants:[0x202a3b,0x394252,0x272d38,0x514b4c][index%4],
    accent:[0x7cecff,0xeeb26c,0x83d9bb,0xe88e9c][index%4],
    shoe:[0x111820,0x292c32,0x3b3031,0x151d27][index%4],
    eyes:[0x4d786e,0x587488,0x6a5942,0x4b625b][index%4],
    hairStyle:index%4,scale:.82+(index%5)*.018,backpack:index%4===0,jacket:index%3===0,
    jacketSide:index%2===0?.19:-.19
  });
  return {
    object:npc,rig,arms:rig.arms,legs:rig.legs,elbows:rig.elbows,knees:rig.knees,torso:rig.torso,
    phase:Math.random()*6,speed:1.15+(index%4)*.16,route:null,direction:index%2===0?1:-1,
    name:npcNames[index],gender:index%2===0?'female':'male',visualRoot:null,modelMixer:null,modelHasClip:false
  };
}
for(let i=0;i<npcNames.length;i++) {
  const ped=makePedestrian(i);
  ped.route=pedestrianRoutes[i%pedestrianRoutes.length];
  let along=-150+(i*37%300);
  if(i===0){ped.route=pedestrianRoutes[0];along=-3.8;}
  if(ped.route.axis==='x') ped.object.position.set(along,0,ped.route.fixed);
  else ped.object.position.set(ped.route.fixed,0,along);
  scene.add(ped.object); npcs.push(ped);
}

// Generated crowd models (to3D GLB): the player model supplies male pedestrians,
// and a separately generated female model supplies the female pedestrians.
const NPC_MODEL_URLS = {
  male: 'https://storage.to3d.app/generated-3d/models/2026-12-04/task_cf8e17a2-b855-451f-923a-df5fcbdaad9e_model.glb',
  female: 'https://storage.to3d.app/generated-3d/models/2026-12-04/task_a35fb78c-b1ca-455a-91d5-eac8566cf726_model.glb'
};
const npcModelTemplates = {};
function addGeneratedNpcModel(ped, template) {
  if (ped.visualRoot) return;
  const model = cloneSkinnedModel(template.scene);
  const initialBounds = new THREE.Box3().setFromObject(model);
  const initialSize = initialBounds.getSize(new THREE.Vector3());
  const targetHeight = ped.gender === 'female' ? 1.68 : 1.74;
  model.scale.setScalar(targetHeight / Math.max(initialSize.y, 0.001));
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -bounds.min.y + .025, -center.z);
  model.traverse(part => {
    if (!part.isMesh) return;
    part.castShadow = true;
    part.receiveShadow = true;
    // Material instances are unique per pedestrian so subtle colour variation is safe.
    if (part.material) {
      const tintMaterials = Array.isArray(part.material) ? part.material : [part.material];
      const copies = tintMaterials.map(original => {
        const copy = original.clone();
        if (copy.color) {
          const hueShift = ((npcs.indexOf(ped) % 5) - 2) * .012;
          copy.color.offsetHSL(hueShift, 0, ((npcs.indexOf(ped) % 3) - 1) * .018);
        }
        return copy;
      });
      part.material = Array.isArray(part.material) ? copies : copies[0];
    }
  });
  const visualRoot = new THREE.Group();
  visualRoot.add(model);
  ped.object.add(visualRoot);
  ped.visualRoot = visualRoot;
  ped.rig.root.visible = false;
  if (template.animations && template.animations.length) {
    ped.modelMixer = new THREE.AnimationMixer(model);
    const walkClip = template.animations.find(clip => /walk|run|idle|locomotion/i.test(clip.name)) || template.animations[0];
    ped.modelMixer.clipAction(walkClip).play();
    ped.modelHasClip = true;
  }
}
for (const [gender, url] of Object.entries(NPC_MODEL_URLS)) {
  new GLTFLoader().load(url, gltf => {
    npcModelTemplates[gender] = {scene:gltf.scene,animations:gltf.animations || []};
    for (const ped of npcs) {
      if (ped.gender === gender) addGeneratedNpcModel(ped, npcModelTemplates[gender]);
    }
    notify(gender === 'female' ? 'PNJ FÉMININS 3D CHARGÉS' : 'PNJ MASCULINS 3D CHARGÉS');
  }, undefined, error => {
    console.warn('Chargement du modèle PNJ ' + gender + ' impossible :', error);
  });
}
const traffic = [];
for (let i = 0; i < 8; i++) {
  const car = new THREE.Group(); const paint = material([0x31839a,0x962f3a,0x7f8993,0x4d4d85][i % 4], .32, .35);
  cube(car, 3.4, .7, 1.7, 0, .65, 0, paint); cube(car, 1.8, .65, 1.4, -.1, 1.23, 0, M.glass);
  car.position.set(-180 + Math.random() * 360, 0, i % 2 ? 50 : -50); scene.add(car);
  traffic.push({ object: car, direction: i % 2 ? 1 : -1, speed: 5 + Math.random() * 5 });
}

// Coupé orange garé juste devant le joueur, dans son axe de vision.
// Le modèle procédural reste toujours présent : il ne peut plus disparaître si le GLB échoue.
const car = new THREE.Group(); car.position.set(-7, 0, 1.7); car.rotation.y = Math.PI; scene.add(car);
const fallbackCar = new THREE.Group(); car.add(fallbackCar);
const orangePaint = material(0xff6a20,.24,.52,{emissive:0x451400,emissiveIntensity:.22});
const blackTrim = material(0x121a24,.34,.42);
const chrome = material(0x93aabb,.24,.78);
const redLamp = material(0xff2a39,.22,.35,{emissive:0x9b0010,emissiveIntensity:1.5});
const whiteLamp = material(0xdff9ff,.18,.2,{emissive:0x9beaff,emissiveIntensity:2});
cube(fallbackCar,2.18,.66,4.55,0,.78,0,orangePaint);
cube(fallbackCar,1.96,.28,4.18,0,.55,0,blackTrim);
cube(fallbackCar,1.8,.78,2.35,0,1.45,-.28,M.glass);
cube(fallbackCar,1.8,.09,2.2,0,1.89,-.28,orangePaint);
cube(fallbackCar,1.97,.16,.22,0,1.12,2.12,blackTrim);
cube(fallbackCar,2.1,.22,.28,0,.62,2.22,orangePaint);
cube(fallbackCar,1.95,.18,.22,0,.66,-2.23,blackTrim);
cube(fallbackCar,2.15,.22,.26,0,.7,-2.2,orangePaint);
cube(fallbackCar,1.72,.57,.07,0,1.49,.91,M.glass);
cube(fallbackCar,1.72,.52,.07,0,1.48,-1.47,M.glass);
for (const side of [-1,1]) {
  cube(fallbackCar,.07,.5,1.66,side*.92,1.48,-.25,M.glass);
  cube(fallbackCar,.1,.12,1.75,side*1.04,1.04,-.2,chrome);
  for (const z of [-1.42,1.42]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.25,20),M.tire);
    wheel.rotation.z=Math.PI/2; wheel.position.set(side*1.08,.48,z); wheel.castShadow=true; fallbackCar.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.27,16),chrome);
    hub.rotation.z=Math.PI/2; hub.position.set(side*1.08,.48,z); fallbackCar.add(hub);
  }
}
for (const x of [-.72,.72]) {
  cube(fallbackCar,.42,.19,.08,x,1.02,2.29,whiteLamp);
  cube(fallbackCar,.42,.19,.08,x,.98,-2.31,redLamp);
}
cube(fallbackCar,.68,.13,.08,0,.98,2.3,chrome);
cube(fallbackCar,1.65,.12,.17,0,1.75,-1.9,blackTrim);
cube(fallbackCar,.12,.52,.12,-.72,1.7,-1.92,blackTrim);
cube(fallbackCar,.12,.52,.12,.72,1.7,-1.92,blackTrim);
const headlights = new THREE.SpotLight(0xc9f2ff,30,62,.32,.55,1.1);
headlights.position.set(0,1.05,2.18); headlights.target.position.set(0,.35,28); car.add(headlights,headlights.target);
const modelUrl = 'https://storage.to3d.app/generated-3d/models/2026-12-03/task_0e2a1db5-df7b-4bd4-a26f-4fbebea949b9_model.glb';
const optionalModelGroup = new THREE.Group(); optionalModelGroup.visible = false; car.add(optionalModelGroup);
new GLTFLoader().load(modelUrl, gltf => {
  const model = gltf.scene;
  const originalBounds = new THREE.Box3().setFromObject(model);
  const size = originalBounds.getSize(new THREE.Vector3());
  const horizontalLength = Math.max(size.x,size.z,0.001);
  // Le modèle généré peut être orienté sur X ou Z : on le remet dans l'axe avant.
  model.scale.setScalar(4.25 / horizontalLength);
  model.rotation.y = size.x > size.z ? -Math.PI/2 : 0;
  model.updateMatrixWorld(true);
  const localBounds = new THREE.Box3().setFromObject(model);
  const center = localBounds.getCenter(new THREE.Vector3());
  model.position.set(-center.x,-localBounds.min.y+.06,-center.z);
  model.traverse(part => {
    if (part.isMesh) { part.castShadow = true; part.receiveShadow = true; }
  });
  optionalModelGroup.add(model);
  optionalModelGroup.visible = true;
  // La voiture procédurale reste la solution de repli si le GLB est inaccessible.
  fallbackCar.visible = false;
  notify('COUPÉ 3D CHARGÉ');
}, undefined, () => {
  optionalModelGroup.visible = false;
  fallbackCar.visible = true;
  notify('COUPÉ ORANGE PRÊT');
});

const keys = new Set();
let started = false, paused = false, driving = false, speed = 0, carYaw = Math.PI;
let cameraYaw = Math.PI, cameraPitch = .22, cameraDistance = 9, clockTime = 21 * 60 + 48;
let currentNpc = null, dialogueOpen = false, toastTimer = 0, mission = null, checkpointIndex = 0, cash = 2450, reputation = 12;
// Vitesse maximale du coupé : 200 km/h = 55,56 m/s.
const MAX_CAR_SPEED_KMH = 200;
const MAX_CAR_SPEED_MS = MAX_CAR_SPEED_KMH / 3.6;
const CAR_ACCELERATION_MS2 = 10;
const CAR_DRAG_ACCELERATING = 0.999;
const CAR_DRAG_COASTING = 0.998;

const toastEl = $('toast');
function notify(text) { toastEl.textContent = text; toastEl.classList.add('show'); window.clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200); }
function setMission(title, description, progress = 0) { $('mission-title').textContent = title; $('mission-description').textContent = description; $('mission-progress').style.width = progress + '%'; }
function nearestNPC() {
  let nearest = null, best = 4.3;
  for (const npc of npcs) { const d = npc.object.position.distanceTo(player.position); if (d < best) { best = d; nearest = npc; } }
  return nearest;
}
function interact() {
  if (dialogueOpen) { dialogueOpen = false; $('dialogue').classList.add('hidden'); return; }
  if (!driving) {
    const npc = nearestNPC();
    if (npc) {
      currentNpc = npc; dialogueOpen = true;
      $('dialogue-name').textContent = npc.name.toUpperCase();
      $('dialogue-text').textContent = ['La nuit est plus calme du côté du port. Tu devrais y faire un tour.','On parle d’une livraison urgente près des docks. Tu peux te faire un peu d’argent.','Le circuit traverse le centre. Appuie sur N si tu veux tenter ta chance.','Garde les yeux ouverts, les rues changent vite après minuit.'][Math.floor(Math.random()*4)];
      $('dialogue').classList.remove('hidden'); reputation += 1; $('reputation').textContent = reputation + ' REP'; notify('RÉPUTATION +1');
    }
  }
}
function toggleVehicle() {
  if (!driving) {
    if (player.position.distanceTo(car.position) < 10) {
      driving = true; speed = 0; player.visible = false; carYaw = car.rotation.y; notify('TU ES AU VOLANT · F POUR SORTIR');
    } else notify('APPROCHE-TOI DE LA VOITURE ORANGE');
  } else {
    driving = false; player.visible = true; player.position.copy(car.position).add(new THREE.Vector3(-3,0,0)); speed = 0; notify('TU ES SORTI DU VÉHICULE');
  }
}
function startRace() {
  mission = { type: 'race', points: [new THREE.Vector3(0,0,50),new THREE.Vector3(50,0,50),new THREE.Vector3(100,0,0),new THREE.Vector3(50,0,-50),new THREE.Vector3(0,0,-100)] };
  checkpointIndex = 0; notify('DÉFI LANCÉ · PASSE LES CHECKPOINTS'); setMission('Course du port','Passe les 5 checkpoints lumineux. Prends la voiture pour aller plus vite.',0);
}
function startDelivery() {
  mission = { type: 'delivery', points: [new THREE.Vector3(50,0,0),new THREE.Vector3(100,0,-50)] };
  checkpointIndex = 0; notify('LIVRAISON ACCEPTÉE · RENDEZ-VOUS AU POINT BLEU'); setMission('Livraison express','Récupère le colis au point bleu puis livre-le au marqueur suivant.',0);
}
let marker = null;
function updateMarker() {
  if (marker) { scene.remove(marker); marker = null; }
  if (!mission || checkpointIndex >= mission.points.length) return;
  marker = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(3,.22,8,32), M.neon); ring.rotation.x = Math.PI/2; ring.position.y = 1.5; marker.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.1,.8,8,12,1,true), new THREE.MeshBasicMaterial({color:0x11dfff,transparent:true,opacity:.2,side:THREE.DoubleSide})); beam.position.y = 4.5; marker.add(beam);
  marker.position.copy(mission.points[checkpointIndex]); scene.add(marker);
}
function finishMission() {
  cash += mission.type === 'race' ? 750 : 420; reputation += 3;
  $('cash').textContent = '$ ' + cash.toLocaleString('fr-FR'); $('reputation').textContent = reputation + ' REP';
  setMission('Objectif accompli','Bien joué. Tu peux continuer à explorer ou lancer un nouveau défi.',100);
  mission = null; if (marker) scene.remove(marker); marker = null; notify('MISSION TERMINÉE · RÉCOMPENSE CRÉDITÉE');
}
function handleKeyDown(e) {
  const k = e.key.toLowerCase(); if (keys.has(k)) return; keys.add(k);
  if ([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault();
  if (k === 'escape' && started) { paused = !paused; $('pause-screen').classList.toggle('hidden', !paused); }
  if (k === 'f' && started && !paused) toggleVehicle();
  if (k === 'e' && started && !paused) interact();
  if (k === 'n' && started && !paused) startRace();
}
addEventListener('keydown', handleKeyDown);
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
$('start-button').addEventListener('click', () => { started = true; $('boot-screen').classList.add('hidden'); $('hud').classList.remove('hidden'); $('loading-note').textContent = 'WASD · F · E · N · ÉCHAP'; notify('BIENVENUE À PORT AZUR'); });
$('resume-button').addEventListener('click', () => { paused = false; $('pause-screen').classList.add('hidden'); });
$('mission-button').addEventListener('click', startDelivery);
canvas.addEventListener('pointerdown', e => { if (e.button === 0) { canvas.setPointerCapture(e.pointerId); camera.drag = true; camera.lastX = e.clientX; camera.lastY = e.clientY; } });
canvas.addEventListener('pointermove', e => { if (camera.drag && started) { cameraYaw -= (e.clientX-camera.lastX)*.004; cameraPitch = THREE.MathUtils.clamp(cameraPitch+(e.clientY-camera.lastY)*.003,-.05,.8); camera.lastX=e.clientX; camera.lastY=e.clientY; } });
canvas.addEventListener('pointerup', () => camera.drag = false);
canvas.addEventListener('wheel', e => { cameraDistance = THREE.MathUtils.clamp(cameraDistance + e.deltaY*.008,4,16); }, { passive: true });

const radar = $('radar'), radarCtx = radar.getContext('2d');
function updateHUD(dt) {
  clockTime = (clockTime + dt * 1.8) % 1440;
  const hh = String(Math.floor(clockTime / 60)).padStart(2,'0'), mm = String(Math.floor(clockTime % 60)).padStart(2,'0');
  $('clock').textContent = hh + ':' + mm;
  $('speed').textContent = Math.round(Math.abs(speed) * 3.6);
  $('mode').textContent = driving ? 'COUPÉ SPORT · AU VOLANT' : 'À PIED · EXPLORATEUR';
  $('interaction-hint').classList.toggle('hidden', driving || !nearestNPC() || dialogueOpen);
  const ctx=radarCtx,w=radar.width,h=radar.height; ctx.clearRect(0,0,w,h); ctx.fillStyle='#061421'; ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#2c6175'; ctx.lineWidth=1;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(w/2,h/2,15+i*13,0,Math.PI*2);ctx.stroke();}
  ctx.strokeStyle='#315063';for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(w/2+Math.cos(a)*w/2,h/2+Math.sin(a)*h/2);ctx.stroke();}
  const pos=driving?car.position:player.position; ctx.fillStyle='#ff8b38';ctx.beginPath();ctx.arc(w/2+(pos.x%60),h/2+(pos.z%60),4,0,Math.PI*2);ctx.fill();
  for(const n of npcs){const dx=(n.object.position.x-pos.x)*.5,dz=(n.object.position.z-pos.z)*.5;if(Math.abs(dx)<70&&Math.abs(dz)<70){ctx.fillStyle='#65eaff';ctx.fillRect(w/2+dx,h/2+dz,2,2);}}
  if(mission&&mission.points[checkpointIndex]){const pt=mission.points[checkpointIndex];ctx.fillStyle='#81ffcf';ctx.beginPath();ctx.arc(w/2+(pt.x-pos.x)*.5,h/2+(pt.z-pos.z)*.5,4,0,Math.PI*2);ctx.fill();}
}
const temp = new THREE.Vector3();
function update(dt, elapsed) {
  if (!started || paused) return;
  if (playerMixer) playerMixer.update(dt);
  const target = driving ? car : player;
  if (driving) {
    const throttle = (keys.has('w')||keys.has('arrowup')?1:0) - (keys.has('s')||keys.has('arrowdown')?1:0);
    const steer = (keys.has('a')||keys.has('arrowleft')?1:0) - (keys.has('d')||keys.has('arrowright')?1:0);
    speed += throttle * CAR_ACCELERATION_MS2 * dt; speed *= Math.pow(throttle === 0 ? CAR_DRAG_COASTING : CAR_DRAG_ACCELERATING, dt * 60); speed = THREE.MathUtils.clamp(speed, -9, MAX_CAR_SPEED_MS);
    if(keys.has(' ')) speed*=Math.pow(.88,dt*60);
    carYaw += steer * dt * (0.65 + Math.min(Math.abs(speed)/18,1.3)) * (speed<0?-1:1);
    car.rotation.y=carYaw; car.position.x += Math.sin(carYaw)*speed*dt; car.position.z += Math.cos(carYaw)*speed*dt;
    car.position.x=THREE.MathUtils.clamp(car.position.x,-218,218);car.position.z=THREE.MathUtils.clamp(car.position.z,-218,218);
    headlights.position.set(0,1.05,2.18);
    headlights.target.position.set(0,.35,28);
  } else {
    const forward = (keys.has('w')||keys.has('arrowup')?1:0) - (keys.has('s')||keys.has('arrowdown')?1:0);
    const sideways = (keys.has('d')||keys.has('arrowright')?1:0) - (keys.has('a')||keys.has('arrowleft')?1:0);
    const running=keys.has('shift'), moveSpeed=running?10:5.5;
    const dir = new THREE.Vector3(Math.sin(cameraYaw)*forward+Math.sin(cameraYaw-Math.PI/2)*sideways,0,Math.cos(cameraYaw)*forward+Math.cos(cameraYaw-Math.PI/2)*sideways);
    if(dir.lengthSq()>0){
      dir.normalize();player.position.addScaledVector(dir,moveSpeed*dt);player.rotation.y=Math.atan2(dir.x,dir.z);
      const gait=elapsed*(running?11.5:8.1), swing=Math.sin(gait)* (running?.72:.48);
      if (playerModel && !playerMixer) playerModel.rotation.z = Math.sin(gait) * (running ? .035 : .02);
      playerRig.legs[0].rotation.x=swing; playerRig.legs[1].rotation.x=-swing;
      playerRig.knees[0].rotation.x=Math.max(0,-swing)*.72; playerRig.knees[1].rotation.x=Math.max(0,swing)*.72;
      playerRig.arms[0].rotation.x=-swing*.68; playerRig.arms[1].rotation.x=swing*.68;
      playerRig.elbows[0].rotation.x=.12+Math.max(0,swing)*.18; playerRig.elbows[1].rotation.x=.12+Math.max(0,-swing)*.18;
      avatar.position.y=Math.abs(Math.sin(gait*2))*.025;
      playerRig.torso.rotation.z=Math.sin(gait)*.025;
    } else {
      if (playerModel && !playerMixer) playerModel.rotation.z = Math.sin(elapsed*1.2) * .006;
      playerRig.legs[0].rotation.x*=.8; playerRig.legs[1].rotation.x*=.8;
      playerRig.knees[0].rotation.x*=.8; playerRig.knees[1].rotation.x*=.8;
      playerRig.arms[0].rotation.x*=.8; playerRig.arms[1].rotation.x*=.8;
      playerRig.torso.rotation.z=Math.sin(elapsed*1.3)*.008;
      avatar.position.y=Math.max(0,avatar.position.y-dt*.3);
    }
    if(keys.has(' ') && avatar.position.y < .72) avatar.position.y=Math.min(.72,avatar.position.y+dt*3.1);
    else if(!keys.has(' ')) avatar.position.y=Math.max(0,avatar.position.y-dt*3.5);
    player.position.x=THREE.MathUtils.clamp(player.position.x,-218,218);player.position.z=THREE.MathUtils.clamp(player.position.z,-218,218);speed=dir.lengthSq()>0?moveSpeed:0;
  }
  npcs.forEach(npc=>{
    const n=npc.object, route=npc.route;
    npc.phase += dt * (npc.speed + (dialogueOpen && currentNpc===npc ? 0 : .35));
    if (npc.modelMixer) npc.modelMixer.update(dt);
    const axis=route.axis, value=axis==='x'?n.position.x:n.position.z;
    const endpoint=npc.direction>0?route.max:route.min;
    const remaining=endpoint-value;
    if(Math.abs(remaining)<.7) npc.direction*=-1;
    const step=npc.direction*npc.speed*dt;
    if(axis==='x') n.position.x+=step; else n.position.z+=step;
    const facing=axis==='x'?(npc.direction>0?Math.PI/2:-Math.PI/2):(npc.direction>0?0:Math.PI);
    n.rotation.y=facing;
    const swing=Math.sin(npc.phase*6.8)*.43;
    if (npc.visualRoot) {
      // Low-amplitude gait keeps generated static meshes alive when the GLB has no clips.
      npc.visualRoot.position.y = Math.abs(Math.sin(npc.phase*13))*.025;
      if (!npc.modelHasClip) {
        npc.visualRoot.rotation.z = Math.sin(npc.phase*6.8)*.018;
        npc.visualRoot.rotation.x = Math.cos(npc.phase*6.8)*.012;
      }
    } else {
      npc.legs[0].rotation.x=swing; npc.legs[1].rotation.x=-swing;
      npc.knees[0].rotation.x=Math.max(0,-swing)*.62; npc.knees[1].rotation.x=Math.max(0,swing)*.62;
      npc.arms[0].rotation.x=-swing*.7; npc.arms[1].rotation.x=swing*.7;
      npc.elbows[0].rotation.x=.1+Math.max(0,swing)*.13; npc.elbows[1].rotation.x=.1+Math.max(0,-swing)*.13;
      npc.rig.root.position.y=.16+Math.abs(Math.sin(npc.phase*13))*.018;
      npc.torso.rotation.z=Math.sin(npc.phase*3.4)*.018;
    }
    if(dialogueOpen&&currentNpc===npc){
      n.rotation.y=Math.atan2(player.position.x-n.position.x,player.position.z-n.position.z);
      if (npc.visualRoot) {
        npc.visualRoot.rotation.z *= .2;
        npc.visualRoot.rotation.x *= .2;
      } else {
        npc.legs[0].rotation.x*=.08; npc.legs[1].rotation.x*=.08;
        npc.knees[0].rotation.x*=.08; npc.knees[1].rotation.x*=.08;
        npc.arms[0].rotation.x=-.12; npc.arms[1].rotation.x=.12;
        npc.elbows[0].rotation.x=.08; npc.elbows[1].rotation.x=.08;
        npc.rig.head.rotation.y=Math.sin(elapsed*1.8)*.035;
      }
    }
  });
  traffic.forEach(t=>{t.object.position.x+=t.direction*t.speed*dt;if(t.object.position.x>225)t.object.position.x=-225;if(t.object.position.x< -225)t.object.position.x=225;});
  if(marker){marker.children[0].rotation.z=elapsed*1.5;marker.children[0].scale.setScalar(1+Math.sin(elapsed*4)*.08);}
  if(mission&&mission.points[checkpointIndex]){const p=mission.points[checkpointIndex],q=driving?car.position:player.position;if(Math.hypot(p.x-q.x,p.z-q.z)<5){checkpointIndex++;if(checkpointIndex>=mission.points.length)finishMission();else{updateMarker();notify('CHECKPOINT '+checkpointIndex+'/'+mission.points.length);$('mission-progress').style.width=Math.round(checkpointIndex/mission.points.length*100)+'%';}}}
  const followPos=target.position;const yaw=driving?carYaw:cameraYaw;
  temp.set(followPos.x-Math.sin(yaw)*cameraDistance,followPos.y+3+cameraPitch*6.5,followPos.z-Math.cos(yaw)*cameraDistance);
  camera.position.lerp(temp,1-Math.pow(.001,dt));camera.lookAt(followPos.x,followPos.y+1.1,followPos.z);
  updateHUD(dt);
}
let last=performance.now(), elapsed=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;update(dt,elapsed);renderer.render(scene,camera);}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
setMission('Libre exploration','Approche-toi de la voiture orange pour prendre le volant, ou parle aux habitants.',0);
updateMarker();
