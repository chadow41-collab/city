import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = id => document.getElementById(id);
const canvas = $('game-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07101e);
scene.fog = new THREE.FogExp2(0x07101e, 0.0028);
const camera = new THREE.PerspectiveCamera(64, innerWidth / innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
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

const player = new THREE.Group(); scene.add(player);
const avatar = new THREE.Group(); player.add(avatar);
const playerBody = new THREE.Mesh(new THREE.CapsuleGeometry(.43, .9, 4, 8), material(0x284b69)); playerBody.position.y = 1.05; playerBody.castShadow = true; avatar.add(playerBody);
const playerHead = new THREE.Mesh(new THREE.SphereGeometry(.27, 16, 12), material(0xd0a17e)); playerHead.position.y = 1.83; avatar.add(playerHead);
player.position.set(-7, 0, 9);
const npcs = [], npcNames = ['Maya','Noah','Samira','Leo','Inès','Ethan','Nina','Adam','Lina','Milo','Jade','Yanis'];
const npcColors = [0x4db8b2,0xd78f55,0x7765bd,0x8999a8,0xc45d6b,0x8baf66];
for (let i = 0; i < npcNames.length; i++) {
  const npc = new THREE.Group();
  const shirt = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .78, 3, 7), material(npcColors[i % npcColors.length])); shirt.position.y = .87; npc.add(shirt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), material(0xc99a79)); head.position.y = 1.57; npc.add(head);
  const x = (Math.floor(Math.random() * 7) - 3) * 50 + (Math.random() - .5) * 8;
  const z = (Math.floor(Math.random() * 7) - 3) * 50 + (Math.random() - .5) * 8;
  npc.position.set(x, 0, z); scene.add(npc);
  npcs.push({ object: npc, name: npcNames[i], direction: Math.random() * Math.PI * 2, speed: 1.1 + Math.random() * .7, phase: Math.random() * 6 });
}
const traffic = [];
for (let i = 0; i < 8; i++) {
  const car = new THREE.Group(); const paint = material([0x31839a,0x962f3a,0x7f8993,0x4d4d85][i % 4], .32, .35);
  cube(car, 3.4, .7, 1.7, 0, .65, 0, paint); cube(car, 1.8, .65, 1.4, -.1, 1.23, 0, M.glass);
  car.position.set(-180 + Math.random() * 360, 0, i % 2 ? 50 : -50); scene.add(car);
  traffic.push({ object: car, direction: i % 2 ? 1 : -1, speed: 5 + Math.random() * 5 });
}

const car = new THREE.Group(); car.position.set(8, 0, 9); scene.add(car);
const fallbackCar = new THREE.Group(); car.add(fallbackCar);
cube(fallbackCar, 4.4, .72, 2.1, 0, .8, 0, M.orange);
cube(fallbackCar, 2.4, .78, 1.8, -.3, 1.48, 0, M.glass);
cube(fallbackCar, .25, .25, 2.12, 1.75, .93, 0, material(0x202a34, .25, .7));
for (const x of [-1.4, 1.4]) for (const z of [-1.07, 1.07]) {
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.22,18), M.tire); wheel.rotation.x = Math.PI / 2; wheel.position.set(x,.47,z); fallbackCar.add(wheel);
}
const headlights = new THREE.SpotLight(0xc9f2ff, 25, 55, .33, .6, 1.2);
headlights.position.set(2, 1, 0); headlights.target.position.set(20, 0, 0); car.add(headlights, headlights.target);
const modelUrl = 'https://storage.to3d.app/generated-3d/models/2026-12-03/task_0e2a1db5-df7b-4bd4-a26f-4fbebea949b9_model.glb';
new GLTFLoader().load(modelUrl, gltf => {
  const model = gltf.scene; const bounds = new THREE.Box3().setFromObject(model); const size = bounds.getSize(new THREE.Vector3());
  const scale = 4.4 / Math.max(size.x, size.z, 1); model.scale.setScalar(scale);
  const centered = new THREE.Box3().setFromObject(model); const center = centered.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -centered.min.y, -center.z); model.rotation.y = Math.PI / 2;
  car.add(model); fallbackCar.visible = false; notify('COUPÉ 3D CHARGÉ');
}, undefined, () => notify('VÉHICULE DE SECOURS ACTIVÉ'));

const keys = new Set();
let started = false, paused = false, driving = false, speed = 0, carYaw = 0;
let cameraYaw = Math.PI, cameraPitch = .27, cameraDistance = 8, clockTime = 21 * 60 + 48;
let currentNpc = null, dialogueOpen = false, toastTimer = 0, mission = null, checkpointIndex = 0, cash = 2450, reputation = 12;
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
    if (player.position.distanceTo(car.position) < 6) {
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
  const k = e.key.toLowerCase(); keys.add(k);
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
  const target = driving ? car : player;
  if (driving) {
    const throttle = (keys.has('w')||keys.has('arrowup')?1:0) - (keys.has('s')||keys.has('arrowdown')?1:0);
    const steer = (keys.has('a')||keys.has('arrowleft')?1:0) - (keys.has('d')||keys.has('arrowright')?1:0);
    speed += throttle * 18 * dt; speed *= Math.pow(.982,dt*60); speed=THREE.MathUtils.clamp(speed,-9,34);
    if(keys.has(' ')) speed*=Math.pow(.88,dt*60);
    carYaw += steer * dt * (0.65 + Math.min(Math.abs(speed)/18,1.3)) * (speed<0?-1:1);
    car.rotation.y=carYaw; car.position.x += Math.sin(carYaw)*speed*dt; car.position.z += Math.cos(carYaw)*speed*dt;
    car.position.x=THREE.MathUtils.clamp(car.position.x,-218,218);car.position.z=THREE.MathUtils.clamp(car.position.z,-218,218);
    headlights.position.set(Math.sin(carYaw)*2,1,Math.cos(carYaw)*2);
    headlights.target.position.set(car.position.x+Math.sin(carYaw)*24,0,car.position.z+Math.cos(carYaw)*24);
  } else {
    const forward = (keys.has('w')||keys.has('arrowup')?1:0) - (keys.has('s')||keys.has('arrowdown')?1:0);
    const sideways = (keys.has('d')||keys.has('arrowright')?1:0) - (keys.has('a')||keys.has('arrowleft')?1:0);
    const running=keys.has('shift'), moveSpeed=running?10:5.5;
    const dir = new THREE.Vector3(Math.sin(cameraYaw)*sideways+Math.sin(cameraYaw+Math.PI/2)*forward,0,Math.cos(cameraYaw)*sideways+Math.cos(cameraYaw+Math.PI/2)*forward);
    if(dir.lengthSq()>0){dir.normalize();player.position.addScaledVector(dir,moveSpeed*dt);player.rotation.y=Math.atan2(dir.x,dir.z);avatar.position.y=Math.abs(Math.sin(elapsed*10))*0.06*(running?1:0.6);}
    if(keys.has(' ')) avatar.position.y=Math.min(.75,avatar.position.y+dt*4);
    else avatar.position.y=Math.max(0,avatar.position.y-dt*4);
    player.position.x=THREE.MathUtils.clamp(player.position.x,-218,218);player.position.z=THREE.MathUtils.clamp(player.position.z,-218,218);speed=dir.lengthSq()>0?moveSpeed:0;
  }
  npcs.forEach((npc,i)=>{npc.phase+=dt;const n=npc.object;n.position.x+=Math.cos(npc.direction+npc.phase*.08)*npc.speed*dt;n.position.z+=Math.sin(npc.direction+npc.phase*.08)*npc.speed*dt;if(Math.abs(n.position.x)>220||Math.abs(n.position.z)>220)npc.direction+=Math.PI; n.rotation.y=npc.direction+Math.PI/2;n.children[0].position.y=.87+Math.sin(npc.phase*7)*.035;});
  traffic.forEach(t=>{t.object.position.x+=t.direction*t.speed*dt;if(t.object.position.x>225)t.object.position.x=-225;if(t.object.position.x< -225)t.object.position.x=225;});
  if(marker){marker.children[0].rotation.z=elapsed*1.5;marker.children[0].scale.setScalar(1+Math.sin(elapsed*4)*.08);}
  if(mission&&mission.points[checkpointIndex]){const p=mission.points[checkpointIndex],q=driving?car.position:player.position;if(Math.hypot(p.x-q.x,p.z-q.z)<5){checkpointIndex++;if(checkpointIndex>=mission.points.length)finishMission();else{updateMarker();notify('CHECKPOINT '+checkpointIndex+'/'+mission.points.length);$('mission-progress').style.width=Math.round(checkpointIndex/mission.points.length*100)+'%';}}}
  const followPos=target.position;const yaw=driving?carYaw:cameraYaw;
  temp.set(followPos.x-Math.sin(yaw)*cameraDistance,followPos.y+3+cameraPitch*8,followPos.z-Math.cos(yaw)*cameraDistance);
  camera.position.lerp(temp,1-Math.pow(.001,dt));camera.lookAt(followPos.x,followPos.y+1.1,followPos.z);
  updateHUD(dt);
}
let last=performance.now(), elapsed=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;elapsed+=dt;update(dt,elapsed);renderer.render(scene,camera);}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
setMission('Libre exploration','Approche-toi de la voiture orange pour prendre le volant, ou parle aux habitants.',0);
updateMarker();
