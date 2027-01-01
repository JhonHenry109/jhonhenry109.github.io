/* JH CORE — runtime V6 (P2-R cont. 06): coreografia continua, cabos animaveis, enquadramento por ocupacao.
 * Maquina de estados unica: CLOSED, OPENING, INTERIOR, SELECTING, EXTRACTING,
 * INSPECTING, RETURNING, REASSEMBLING, EXPLODED_OVERVIEW, ERROR_FALLBACK.
 * Todas as pecas sao animadas a partir do repouso gravado (sem acumulacao => sem drift). */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SELECTABLE = ['cpu', 'gpu', 'ram', 'ssd', 'mobo', 'psu', 'cool', 'io'];
const ROOT_TOKEN = { CASE: 'case', PANEL: 'panel', MOBO: 'mobo', CPU: 'cpu', COOL: 'cool', GPU: 'gpu', RAM: 'ram', SSD: 'ssd', PSU: 'psu', IO: 'io', CABOS: 'cabos', CABOPCIE: 'cabopcie' };
const NAME_TOKEN = { JHC_CASE_: 'case', JHC_PANEL_: 'panel', JHC_MOBO_: 'mobo', JHC_CPU_: 'cpu', JHC_COOL_: 'cool', JHC_GPU_: 'gpu', JHC_RAM_: 'ram', JHC_SSD_: 'ssd', JHC_PSU_: 'psu', JHC_IO_: 'io', JHC_CABOS_: 'cabos', JHC_CABOPCIE_: 'cabopcie' };
const LABEL_WORDS = { cpu: 'CPU', gpu: 'GPU', ram: 'RAM', ssd: 'Armazenamento', mobo: 'Placa-mãe', psu: 'Fonte', cool: 'Refrigeração', io: 'Interfaces de rede' };
const MODEL_URL = new URL('../assets/jh-core-v6.glb', import.meta.url).href;
const META_URL = new URL('../data/machine_v6.json', import.meta.url).href;
const OVERVIEW_DIR = new THREE.Vector3(0.90, 0.46, 0.80);
const EXPLODED_DIR = new THREE.Vector3(1.0, 0.55, 0.85);
const INTERIOR_POS = new THREE.Vector3(0.78, 0.40, 0.26);
const INTERIOR_TGT = new THREE.Vector3(0.04, 0.29, -0.01);
const INSPECT_ANCHOR = new THREE.Vector3(.49, 2.18, .135);
const VIEWS = {
  front: new THREE.Vector3(1, 0.0, 0.0), back: new THREE.Vector3(-1, 0.05, 0.0),
  side: new THREE.Vector3(0.1, 0.06, 1), side2: new THREE.Vector3(0.1, 0.06, -1),
  top: new THREE.Vector3(0.05, 1, 0.05), reset: new THREE.Vector3(0.8, 0.36, 0.42)
};
/* coreografia V6: cada passo parte do estado concluido anterior. Coordenadas three (Y para cima).
 * +X = eixo de encaixe (abertura lateral); -Z = direita do ecra na camara interior. */
// Em metros, +X sai da placa, -Z vai para a direita na vista lateral.
// Os passos também são a receita de montagem, percorrida de trás para a frente.
const move = (part,d,dur,label) => ({ t:'move',part,d,dur,label });
const together = (dur,label,items) => ({ t:'par',dur,label,items:Object.entries(items).map(([part,d])=>({part,d})) });
const turn = (part,axis,rad,dur,label,pivot) => ({ t:'rot',part,axis,rad,dur,label,pivot });
const route = (part,pos,tgt,steps,dur=1.15) => ({steps:[
  {t:'cam',pos,tgt,dur:.58,label:'aproximação lateral'},...steps,
  {t:'inspect',part,dur,label:'acompanhar e enquadrar '+part}
]});
const unplugFan = move('cabcool',[0,-.061,-.017],.25,'soltar ventoinha');
const releaseGPU = [
  move('cabopcie',[0,.018,0],.18,'destravar plugue'),
  move('cabopcie',[.062,0,0],.24,'afastar da borda'),
  move('cabopcie',[0,-.125,0],.34,'recolher chicote abaixo do slot'),
  together(.25,'liberar espelho e trava PCIe',{screw:[0,.05,.011],bracket:[0,.051,0],lock:[0,.018,0]})
];
const socket = [
  turn('lever','z',-1.05,.21,'liberar alavanca'),
  turn('retainer','z',1.86,.32,'abrir retenção na dobradiça')
];
const CHOREO = {
 cpu:route('cpu',[.73,.405,.048],[.09,.37,-.046],[
    unplugFan,move('cool',[.247,0,0],.51,'liberar cooler pela lateral'),
    move('cool',[0,0,-.76],.57,'retirar à direita, fora da estrutura'),
    ...socket,move('cpu',[.28,0,0],.52,'desencaixar CPU')
 ],1.22),
 gpu:route('gpu',[.87,.35,.135],[.11,.25,-.012],[
    ...releaseGPU,move('gpu',[.255,0,0],.59,'sair do PCIe pela abertura')
 ],1.22),
 ram:route('ram',[.68,.42,.116],[.065,.374,.02],[
    move('ram',[.022,0,0],.18,'liberar DIMMs'),move('ram',[.244,0,0],.43,'sair dos bancos')
 ]),
 ssd:route('ssd',[.67,.213,.104],[.073,.2,.042],[
    turn('ssd','y',.23,.28,'inclinar o módulo para fora', [.012,.200,.003]),
    move('ssd',[.003,0,.013],.23,'sair do conector M.2'),move('ssd',[.253,0,0],.44,'passar sob a GPU')
 ]),
 psu:route('psu',[.82,.175,.126],[.105,.116,-.02],[
    together(.25,'soltar ATX e EPS',{cab24:[0,.022,0],cabeps:[0,.022,0]}),
    move('cabopcie',[0,.019,0],.22,'liberar alimentação modular PCIe'),
    move('psu',[.268,0,0],.64,'deslizar pelos trilhos')
 ]),
 cool:route('cool',[.81,.405,.066],[.095,.36,-.048],[
    unplugFan,move('cool',[.251,0,0],.54,'separar base térmica')
 ]),
 mobo:route('mobo',[.96,.37,.134],[.10,.30,0],[
    ...releaseGPU,unplugFan,
    together(.30,'soltar cabeçalhos',{cab24:[-.047,0,-.03],cabeps:[-.045,0,-.02],cabfront:[-.04,0,0]}),
    together(.51,'liberar placa e DIMMs',{cool:[.26,0,0],ram:[.26,0,0],gpu:[.26,0,0]}),
    together(.54,'reservar conjuntos',{cool:[0,0,-.73],ram:[0,0,.68],gpu:[0,0,-.73]}),
    ...socket,
    together(.48,'retirar módulos',{cpu:[.275,0,0],ssd:[.275,0,0]}),
    together(.46,'liberar corredor',{cpu:[0,0,.52],ssd:[0,0,.52]}),
    move('mobo',[.325,0,0],.65,'sair dos espaçadores')
 ],1.12),
 io:route('io',[.71,.45,-.035],[.09,.423,-.17],[
    move('io',[0,0,-.065],.32,'soltar conectores traseiros'),
    move('io',[.265,0,0],.4,'contornar coluna traseira')
 ])
};

const STATES = ['CLOSED', 'OPENING', 'INTERIOR', 'SELECTING', 'EXTRACTING', 'INSPECTING', 'RETURNING', 'REASSEMBLING', 'EXPLODED_OVERVIEW', 'ERROR_FALLBACK'];

let opts = null;
let canvas, renderer, scene, camera, controls, envRT, model;
let shadowFloor, keyLight, rimLight, fillLight, inspectLight;
let meta = null;
let roots = {}, anchorsOut = {};
let parts = {};                      // pecas animaveis: {p0, q0}
let explodeVec = {};
let openVec = {};
let compMeshes = {}, selectMeshes = [], meshesAll = [];
let labels = {}, hoverLabel = null, inspectCtl = null;
let labelsHost = null;
let centerPoint = new THREE.Vector3(0.02, 0.24, 0.0), radiusAssembled = 0.30;
let rafId = 0, reduced = false, hiddenTab = false;
const raycaster = new THREE.Raycaster();
const pointerDown = { x: 0, y: 0, t: 0, moved: false, active: false };
const AXES = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const _v = new THREE.Vector3(), _box = new THREE.Box3(), _sph = new THREE.Sphere();

const S = {
  state: 'loading', focused: null, project: null, panelOpen: false, quality: 'high',
  panelAnim: { v: 0, from: 0, to: 0, start: 0, dur: 0.7 },
  explodeAnim: { v: 0, from: 0, to: 0, start: 0, dur: 0.9 },
  cam: { active: false, start: 0, dur: 0.6, p0: new THREE.Vector3(), p1: new THREE.Vector3(), t0: new THREE.Vector3(), t1: new THREE.Vector3(), after: null },
  seq: { active: false, steps: [], i: 0, start: 0, mode: null, comp: null, fromRoute: false },
  ret: { active: false, start: 0, dur: 0.7, from: null, after: null },
  pendingSelect: null, pendingAfterReturn: null, pendingProject: null, closeAfter: false,
  inspect: { comp: null, radius: 0.1, dist: 0.3 },
  inspectTween: { active: false, start: 0, dur: 0.5, p0: new THREE.Vector3(), p1: new THREE.Vector3(), t0: new THREE.Vector3(), t1: new THREE.Vector3() },
  gpuSec: { v: 0, from: 0, to: 0, start: 0, dur: 0.55 },
  lod: { level: 1, requested: {}, models: {}, pending: null },
  W: {}, hotspot: null
};
const stats = { frames: 0, renders: 0, lastRenderMs: 0 };

const clamp01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const dur = (d) => (reduced ? 0.001 : d);
const nowSec = () => performance.now() / 1000;
const minState = (st) => (st || '').toLowerCase();
const isDesktop = () => camera && camera.aspect > 1.15;

function emitState() {
  if (!opts || !opts.onState) return;
  opts.onState({
    state: S.state, phase: minState(S.state), focused: S.focused, exploded: S.state === 'EXPLODED_OVERVIEW',
    panel: S.panelAnim.to > 0.5, quality: S.quality, inspecting: S.state === 'INSPECTING'
  });
}
function setState(st) { S.state = st; if (window.__jhcStates) window.__jhcStates.push(st); emitState(); if (opts && opts.onStateChange) opts.onStateChange(st); }

function requestRender() { if (hiddenTab) return; if (!rafId) rafId = requestAnimationFrame(frame); }

/* ---------------------------------------------------------------- setup */
function setupLights() {
  // V6/V11: preenchimento e contorno para ler modelos escuros sem expor lavado
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x16181d, 0.40));
  keyLight = new THREE.DirectionalLight(0xfff4e8, 3.05);
  keyLight.position.set(1.5, 1.9, 0.9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.1; keyLight.shadow.camera.far = 5;
  keyLight.shadow.camera.left = -0.8; keyLight.shadow.camera.right = 0.8;
  keyLight.shadow.camera.top = 0.9; keyLight.shadow.camera.bottom = -0.6;
  keyLight.shadow.bias = -0.0006; keyLight.shadow.normalBias = 0.012;
  scene.add(keyLight);
  fillLight = new THREE.DirectionalLight(0xb9cdf5, 1.10); fillLight.position.set(-1.2, 0.8, -0.8); scene.add(fillLight);
  rimLight = new THREE.DirectionalLight(0xdfe9ff, 1.65); rimLight.position.set(-0.5, 1.15, -1.3); scene.add(rimLight);
  inspectLight = new THREE.PointLight(0xfff2e2, 0.0, 2.4, 1.7); scene.add(inspectLight);
}

function parseComp(name) {
  if (!name) return null;
  for (const pre in NAME_TOKEN) if (name.indexOf(pre) === 0) return NAME_TOKEN[pre];
  return null;
}

function registerPart(key, obj) {
  if (!obj) return;
  parts[key] = { obj: obj, p0: obj.position.clone(), q0: obj.quaternion.clone() };
}

function bindModel() {
  const compMeta = (meta && meta.components) || {};
  roots = {}; anchorsOut = {}; parts = {}; explodeVec = {}; openVec = {}; compMeshes = {}; selectMeshes = []; meshesAll = [];
  model.updateMatrixWorld(true);
  model.traverse((obj) => {
    if (obj.name && obj.name.indexOf('JHC_COMP_') === 0) {
      const tok = obj.name.slice('JHC_COMP_'.length);
      const comp = ROOT_TOKEN[tok] || tok.toLowerCase();
      roots[comp] = obj;
    }
  });
  model.traverse((obj) => {
    if (!obj.isMesh) return;
    let comp = parseComp(obj.name);
    if (!comp) comp = parseComp(obj.name.replace(/^JHC_COMP_/, 'JHC_'));
    if (!comp) {
      let par = obj.parent;
      while (par && par !== model) {
        if (par.name && par.name.indexOf('JHC_COMP_') === 0) { comp = ROOT_TOKEN[par.name.slice('JHC_COMP_'.length)] || null; break; }
        par = par.parent;
      }
    }
    obj.userData.comp = comp;
    obj.castShadow = true; obj.receiveShadow = true;
    meshesAll.push(obj);
    if (comp) {
      if (!compMeshes[comp]) compMeshes[comp] = [];
      compMeshes[comp].push(obj);
    }
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m) return;
      m.envMapIntensity = 0.52;
      // V6/V11: separacao entre plasticos, metal e PCB; ventoinhas legiveis sobre fundo escuro
      if (m.name === 'V5_PA_VENTOINHA') m.color.setRGB(0.058, 0.062, 0.072);
      if (m.name === 'V5_CUBO_VENTOINHA') m.color.setRGB(0.24, 0.255, 0.285);
      if (m.name === 'V5_PLASTICO') m.color.setRGB(0.032, 0.034, 0.038);
      if (m.name === 'V5_PLASTICO_CINZA') m.color.setRGB(0.13, 0.14, 0.155);
      if (comp==='cool' && m.map) {
        m.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
            '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))),.86);');
        };
      }
      if (m.transparent) {
        m.opacity = Math.min(m.opacity, 0.28);
        m.depthWrite = false; m.side = THREE.DoubleSide; m.roughness = 0.08; m.metalness = 0.0;
      }
    });
    if (comp && SELECTABLE.includes(comp)) selectMeshes.push(obj);
  });
  Object.keys(roots).forEach((comp) => {
    const arr = compMeta[comp] && compMeta[comp].explode;
    explodeVec[comp] = arr ? new THREE.Vector3(arr[0], arr[1], arr[2]) : new THREE.Vector3();
    const oarr = compMeta[comp] && compMeta[comp].open;
    if (oarr) openVec[comp] = new THREE.Vector3(oarr[0], oarr[1], oarr[2]);
  });
  // pecas animaveis: roots + pecas internas (tampa, alavanca, cabos, ventoinhas)
  ['case', 'panel', 'mobo', 'cpu', 'cool', 'gpu', 'ram', 'ssd', 'psu', 'io', 'cabos', 'cabopcie'].forEach((k) => registerPart(k, roots[k]));
  registerPart('retainer', model.getObjectByName('JHC_MOBO_RETAINER'));
  registerPart('lever', model.getObjectByName('JHC_MOBO_LEVER'));
  registerPart('fan1', model.getObjectByName('JHC_GPU_FAN1'));
  registerPart('fan2', model.getObjectByName('JHC_GPU_FAN2'));
  registerPart('coolfan', model.getObjectByName('JHC_COOL_FAN'));
  registerPart('fan3', model.getObjectByName('JHC_GPU_FAN3'));
  registerPart('fin', model.getObjectByName('JHC_GPU_FINS'));
  registerPart('backplate', model.getObjectByName('JHC_GPU_BACKPLATE'));
  registerPart('cab24', model.getObjectByName('JHC_CABOS_24PIN'));
  registerPart('cabeps', model.getObjectByName('JHC_CABOS_EPS8'));
  registerPart('cabcool', model.getObjectByName('JHC_CABOS_FANCPU'));
  registerPart('cabfront', model.getObjectByName('JHC_CABOS_FRONT'));
  registerPart('bracket',model.getObjectByName('JHC_CASE_GPU_BRACKET'));
  registerPart('screw',model.getObjectByName('JHC_CASE_GPU_BRACKET_SCREW'));
  registerPart('lock',model.getObjectByName('JHC_CASE_PCIE_LOCK'));
  S.hotspot = model.getObjectByName('JHC_CPU_HOTSPOT');
  if(S.hotspot) S.hotspot.traverse(o=>{
    if(!o.isMesh) return;
    o.material=o.material.clone();o.material.colorWrite=false;o.material.depthWrite=false;
    o.castShadow=false;
  });

  // ancoras das etiquetas (centro de cada componente no modo explodido)
  model.updateMatrixWorld(true);
  SELECTABLE.forEach((comp) => {
    const root = roots[comp];
    if (!root) return;
    setExplode(0);
    root.updateWorldMatrix(true, true);
    const a = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
    setExplode(1);
    root.updateWorldMatrix(true, true);
    const b = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
    anchorsOut[comp] = { assembled: a, exploded: b };
  });
  setExplode(0);
  model.updateMatrixWorld(true);
  ['retainer', 'lever'].forEach((k) => {
    const p = parts[k];
    if (!p) return;
    p.center = new THREE.Box3().setFromObject(p.obj).getCenter(new THREE.Vector3());
  });
  _box.setFromObject(model);
  _box.getCenter(centerPoint);
  _box.getBoundingSphere(_sph);
  radiusAssembled = _sph.radius;
}

function setupModel() {
  bindModel();
  setupFloor(_box);
  setupLabels();
  setupInspectControls();
  // pose inicial: montado e fechado
  camera.position.set(0.95, 0.54, 0.70);
  controls.target.copy(centerPoint);
  camera.lookAt(controls.target);
  controls.update();
}

function setExplode(v) {
  Object.keys(explodeVec).forEach((comp) => {
    if(comp==='panel') return;
    const p = parts[comp];
    if (!p) return;
    const base = p.p0, off = explodeVec[comp] || _zero;
    p.obj.position.set(base.x + off.x * v, base.y + off.y * v, base.z + off.z * v);
  });
}
const _zero = new THREE.Vector3();

function setupFloor(box) {
  const floorGeo = new THREE.CircleGeometry(4.0, 64);
  const floorMat=new THREE.MeshStandardMaterial({color:0x05070a,roughness:.96,metalness:0,transparent:true});
  shadowFloor = new THREE.Mesh(floorGeo, floorMat);
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = box.min.y - 0.002;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.325, 0.329, 96),
    new THREE.MeshBasicMaterial({ color: 0x2a333e, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = box.min.y - 0.001;
  scene.add(ring);
  S.floorRing = ring;
  // mesa de inspecao (visivel apenas em INSPECTING)
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), new THREE.MeshStandardMaterial({ color: 0x0e131a, roughness: 0.85, metalness: 0.1 }));
  top.rotation.x = -Math.PI / 2;
  top.position.set(INSPECT_ANCHOR.x, 0.055, INSPECT_ANCHOR.z);
  top.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.176, 64), new THREE.MeshBasicMaterial({ color: 0xff662c, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(INSPECT_ANCHOR.x, 0.056, INSPECT_ANCHOR.z);
  const g = new THREE.Group(); g.name = 'inspectStage';
  g.add(top); g.add(rim); g.visible = false;
  scene.add(g);
  S.stageGroup = g;
}

function setupLabels() {
  labelsHost = canvas.parentElement;
  const box = document.createElement('div');
  box.className = 'labels';
  labelsHost.appendChild(box);
  SELECTABLE.forEach((comp) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'label3d'; btn.dataset.comp = comp;
    btn.textContent = LABEL_WORDS[comp] || comp; btn.hidden = true;
    btn.addEventListener('click', (e) => { e.stopPropagation(); select(comp); });
    box.appendChild(btn);
    labels[comp] = btn;
  });
  hoverLabel = document.createElement('div');
  hoverLabel.className = 'hoverlabel'; hoverLabel.hidden = true;
  hoverLabel.setAttribute('aria-hidden', 'true');
  labelsHost.appendChild(hoverLabel);
}

function setupInspectControls() {
  inspectCtl = document.createElement('div');
  inspectCtl.className = 'inspect-ctl';
  inspectCtl.setAttribute('role', 'group');
  inspectCtl.setAttribute('aria-label', 'Vistas de inspeção');
  inspectCtl.hidden = true;
  const mk = (label, view) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ctrl'; b.textContent = label; b.dataset.view = view;
    b.addEventListener('click', (e) => { e.stopPropagation(); setInspectView(view); });
    inspectCtl.appendChild(b);
  };
  mk('Frente', 'front'); mk('Trás', 'back'); mk('Lado', 'side'); mk('Topo', 'top'); mk('Restaurar', 'reset');
  const clb = document.createElement('button'); clb.type = 'button'; clb.className = 'ctrl'; clb.id = 'btn-inspect-close'; clb.textContent = 'Fechar';
  clb.addEventListener('click', (e) => { e.stopPropagation(); back(); }); inspectCtl.appendChild(clb);
  const gb = document.createElement('button');
  gb.type = 'button'; gb.className = 'ctrl'; gb.id = 'btn-gpu-explore'; gb.hidden = true;
  gb.textContent = 'Explorar componentes da GPU';
  gb.addEventListener('click', (e) => { e.stopPropagation(); toggleGpuSecondary(); });
  inspectCtl.appendChild(gb);
  S.gpuBtn = gb;
  labelsHost.appendChild(inspectCtl);
}

/* ---------------------------------------------------------------- camera / tween */
function rectVals(u) {
  const cx = (u.x0 + u.x1) * 0.5, cy = (u.y0 + u.y1) * 0.5;
  return { w: u.w, h: u.h, x: Math.round(u.w * 0.5 - cx), y: Math.round(u.h * 0.5 - cy) };
}
function curView() {
  if (camera.view && camera.view.enabled) return { w: camera.view.width, h: camera.view.height, x: camera.view.offsetX, y: camera.view.offsetY };
  const host = canvas.parentElement;
  return { w: host.clientWidth, h: host.clientHeight, x: 0, y: 0 };
}
function cameraTweenTo(pos, target, duration, after, rectKind) {
  S.cam.p0.copy(camera.position); S.cam.t0.copy(controls.target);
  S.cam.p1.copy(pos); S.cam.t1.copy(target);
  S.cam.start = nowSec(); S.cam.acc = 0; S.cam.last = S.cam.start; S.cam.dur = dur(duration); S.cam.active = true; S.cam.after = after || null;
  const v1 = rectVals(usefulRect(rectKind === 'inspect' ? 'inspect' : 'stage'));
  S.cam.v0 = curView(); S.cam.v1 = v1;
  controls.enabled = false;
  if (reduced) finishCam();
  requestRender();
}
function finishCam() {
  camera.position.copy(S.cam.p1); controls.target.copy(S.cam.t1); camera.lookAt(S.cam.t1);
  if (S.cam.v1) camera.setViewOffset(S.cam.v1.w, S.cam.v1.h, S.cam.v1.x, S.cam.v1.y, S.cam.v1.w, S.cam.v1.h);
  camera.updateProjectionMatrix();
  S.cam.active = false; S.cam.v1 = null; controls.enabled = true; controls.update();
  const a = S.cam.after; S.cam.after = null;
  if (a) a();
}
function updateCameraTween(now) {
  if (!S.cam.active) return false;
  const dtr = Math.max(0, now - S.cam.last); S.cam.last = now;
  S.cam.acc = Math.min(S.cam.dur, (S.cam.acc || 0) + Math.min(dtr, 0.02));
  const t = clamp01(S.cam.acc / S.cam.dur);
  const k = easeInOut(t);
  camera.position.lerpVectors(S.cam.p0, S.cam.p1, k);
  controls.target.lerpVectors(S.cam.t0, S.cam.t1, k);
  if (S.cam.v1 && S.cam.v0) {
    const v0 = S.cam.v0, v1 = S.cam.v1;
    camera.setViewOffset(v1.w, v1.h, v0.x + (v1.x - v0.x) * k, v0.y + (v1.y - v0.y) * k, v1.w, v1.h);
    camera.updateProjectionMatrix();
  }
  camera.lookAt(controls.target);
  if (t >= 1) finishCam();
  return true;
}
function fitSphere(sphere, dir, padding, minDist, shift) {
  const c = sphere.center.clone();
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * Math.max(0.35, camera.aspect));
  let dist = Math.max(sphere.radius / Math.sin(vFov / 2), sphere.radius / Math.sin(hFov / 2)) * padding;
  if (minDist) dist = Math.max(dist, minDist);
  const d = dir.clone().normalize();
  const target = c.clone();
  const pos = c.clone().add(d.clone().multiplyScalar(dist));
  if (shift) {
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), d).normalize();
    const off = right.multiplyScalar(shift);
    target.add(off); pos.add(off);
  }
  return { pos: pos, target: target };
}

/* ---------------------------------------------------------------- animacoes de pecas */
/* ---------------------------------------------------------------- transformacao por parte (matriz W em espaco de mundo) */
const IDENT_M = new THREE.Matrix4();
const _e1 = new THREE.Euler();
function getW(key) { return S.W[key] || IDENT_M; }
function restM(key) {
  const p = parts[key];
  if (!p) return IDENT_M;
  if (!p.rest) p.rest = new THREE.Matrix4().compose(p.p0, p.q0, new THREE.Vector3(1, 1, 1));
  return p.rest;
}
// Deformação local do chicote com uma extremidade presa. O buffer original
// é imutável para que nem os ciclos nem a troca de LOD acumulem erro.
function flexCable(key,p,W) {
  if (!['cabopcie','cab24','cabeps','cabcool','cabfront'].includes(key)) return;
  const supply = S.seq.comp === 'psu';
  if (!p.flex) {
    p.flex=[];
    p.obj.updateWorldMatrix(true,true);
    p.obj.traverse(o=>{
      if (!o.isMesh) return;
      const g=o.geometry, a=g.attributes.position, base=a.clone(), world=o.matrixWorld.clone();
      const weights=new Float32Array(a.count), v=new THREE.Vector3();
      for(let i=0;i<a.count;i++){
        v.fromBufferAttribute(base,i).applyMatrix4(world);
        const f = key==='cabcool' ? (v.x-.045)/.055 :
          key==='cabopcie' ? (v.y-.161)/.090 :
          key==='cabfront' ? (v.y-.185)/.08 : (v.y-.205)/.119;
        weights[i]=THREE.MathUtils.smoothstep(f,0,1);
      }
      p.flex.push({a,base,g,weights,world,inv:world.clone().invert()});
    });
  }
  for(const {a,base,g,weights,world,inv} of p.flex) {
    const d=new THREE.Vector3().setFromMatrixPosition(W);
    d.applyMatrix4(inv).sub(new THREE.Vector3().applyMatrix4(inv));
    for(let i=0;i<a.count;i++){
      const f=supply ? -weights[i] : weights[i]-1;
      a.setXYZ(i,base.getX(i)+d.x*f,base.getY(i)+d.y*f,base.getZ(i)+d.z*f);
    }
    a.needsUpdate=true; g.computeBoundingBox();g.computeBoundingSphere();
  }
}

function applyW(key, W) {
  const p = parts[key];
  if (!p) return;
  flexCable(key,p,W);
  const M = new THREE.Matrix4().multiplyMatrices(W, restM(key));
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), sc = new THREE.Vector3();
  M.decompose(pos, quat, sc);
  p.obj.position.copy(pos); p.obj.quaternion.copy(quat);
}
function setW(key, W) { S.W[key] = W.clone(); applyW(key, W); }
function resetWAll() {
  Object.keys(parts).forEach((k) => { if (k !== 'panel') applyW(k, IDENT_M); });
  S.W = {};
  if (parts.panel) {
    const o = openVec.panel || _zero;
    parts.panel.obj.position.copy(parts.panel.p0).addScaledVector(new THREE.Vector3(.095,.49,-1.64),S.panelAnim.v);
  }
}
function v3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
function TR(v) { return new THREE.Matrix4().makeTranslation(v.x, v.y, v.z); }
function RAXIS(axis, rad) { return new THREE.Matrix4().makeRotationAxis(AXES[axis] || AXES.y, rad); }
function lerpM(A, B, k) {
  const pa = new THREE.Vector3(), qa = new THREE.Quaternion(), pb = new THREE.Vector3(), qb = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
  A.decompose(pa, qa, sc); B.decompose(pb, qb, sc);
  return new THREE.Matrix4().compose(pa.lerp(pb, k), qa.slerp(qb, k), sc.set(1, 1, 1));
}
function pivotOf(key,st) {return st.pivot?v3(st.pivot):parts[key].p0.clone();}
function setPartDelta(key, delta, rotAxis, rotRad) {
  const p = parts[key];
  if (!p) return;
  if (delta) p.obj.position.set(p.p0.x + delta.x, p.p0.y + delta.y, p.p0.z + delta.z);
  if (rotAxis) {
    const q = new THREE.Quaternion().setFromAxisAngle(AXES[rotAxis], rotRad);
    p.obj.quaternion.copy(p.q0).multiply(q);
  }
}

function updateAnims(now) {
  let more = false;
  [S.panelAnim, S.explodeAnim].forEach((a) => {
    if (a.v === a.to) return;
    const t = clamp01((now - a.start) / a.dur);
    a.v = a.from + (a.to - a.from) * easeInOut(t);
    more = true;
    if (t >= 1) a.v = a.to;
  });
  if (S.panelAnim.v !== S.panelAnim.to) more = true;
  if (S.explodeAnim.v !== S.explodeAnim.to) more = true;
  const gs = S.gpuSec;
  if (gs.v !== gs.to) {
    const tg = clamp01((now - gs.start) / gs.dur);
    gs.v = gs.from + (gs.to - gs.from) * easeInOut(tg);
    if (tg >= 1) gs.v = gs.to;
    more = true;
  }
  if(S.state==='INSPECTING' && S.focused==='gpu') applyGpuSecondary(gs.v);
  // painel / explodido aplicados sempre a partir do repouso (nunca acumulam)
  const pv = S.panelAnim.v, ev = S.explodeAnim.v;
  if (parts.panel) {
    const o = openVec.panel || _zero;
    parts.panel.obj.position.copy(parts.panel.p0).add(new THREE.Vector3(o.x*clamp01(pv*4),o.y*clamp01((pv-.25)/.41),-1.64*clamp01((pv-.66)/.34)));
  }
  if (ev > 0.0001) setExplode(ev);
  else if (parts.case && !S.seq.active && !Object.keys(S.W).length) setExplode(0);
  return more;
}

/* retorno global para o repouso (deterministico; usado em interrupcoes, montar, explodido) */
function startReturn(after, duration) {
  S.seq.active = false;
  S.ret.active = true; S.ret.start = nowSec(); S.ret.dur = dur(duration || 0.7);
  const from = {};
  Object.keys(parts).forEach((k) => { from[k] = { p: parts[k].obj.position.clone(), q: parts[k].obj.quaternion.clone() }; });
  S.ret.from = from; S.ret.after = after || null;
  if (reduced) finishReturn();
  requestRender();
}
function applyGpuSecondary(v) {
  ['fan1', 'fan2', 'fan3'].forEach((k) => { const p = parts[k]; if (!p) return; p.obj.position.set(p.p0.x + 0.02 * v, p.p0.y - 0.085 * v, p.p0.z); });
  const fin = parts.fin; if (fin) fin.obj.position.set(fin.p0.x + 0.02 * v, fin.p0.y - 0.035 * v, fin.p0.z);
  const bp = parts.backplate; if (bp) bp.obj.position.set(bp.p0.x + 0.015 * v, bp.p0.y + 0.060 * v, bp.p0.z);
}
function toggleGpuSecondary() {
  if (S.state !== 'INSPECTING' || S.focused !== 'gpu') return;
  const go = S.gpuSec.to < 0.5;
  S.gpuSec.from = S.gpuSec.v; S.gpuSec.to = go ? 1 : 0; S.gpuSec.start = nowSec(); S.gpuSec.dur = dur(0.55);
  if (S.gpuBtn) S.gpuBtn.textContent = go ? 'Fechar componentes da GPU' : 'Explorar componentes da GPU';
  if (reduced) { S.gpuSec.v = S.gpuSec.to; applyGpuSecondary(S.gpuSec.v); }
  refitInspect({ secondaryTo: go ? 1 : 0, dur: 0.55 });
  requestRender();
}
function finishReturn() {
  S.W = {};
  Object.keys(parts).forEach((k) => {
    if (k === 'panel') return;
    const p = parts[k];
    p.obj.position.copy(p.p0); p.obj.quaternion.copy(p.q0);
  });
  S.gpuSec = { v: 0, from: 0, to: 0, start: nowSec(), dur: 0.55 };
  applyGpuSecondary(0);
  S.ret.active = false;
  const a = S.ret.after; S.ret.after = null;
  if (a) a();
}
function updateReturn(now) {
  if (!S.ret.active) return false;
  const t = clamp01((now - S.ret.start) / S.ret.dur);
  const k = easeInOut(t);
  Object.keys(parts).forEach((key) => {
    const p = parts[key], f = S.ret.from[key];
    p.obj.position.lerpVectors(f.p, p.p0, k);
    p.obj.quaternion.copy(f.q).slerp(p.q0, k);
  });
  if (t >= 1) finishReturn();
  return true;
}

/* ---------------------------------------------------------------- execucao da coreografia (V6) */
function prepInspectStep(st) {
  const comp = st.part;
  const root = roots[comp];
  const pp = parts[comp];
  if (!root || !pp) return;
  const camP = (meta && meta.inspectCam && meta.inspectCam[comp]) || {};
  S.focused = comp;
  if (opts && opts.onSelect) opts.onSelect(comp, S.pendingProject || S.project || null, { fromRoute: !!st._fromRoute, inspecting: true });
  S.project = S.pendingProject || S.project || null;
  S.pendingProject = null;
  if (S.gpuBtn) { S.gpuBtn.hidden = comp !== 'gpu'; S.gpuBtn.textContent = 'Explorar componentes da GPU'; }
  if (inspectCtl) inspectCtl.hidden = false;
  const panelEl = document.getElementById('painel');
  if(inspectCtl) inspectCtl.style.visibility='hidden';
  if (panelEl) { panelEl.inert=true;panelEl.style.visibility='hidden';panelEl.style.animation='none';panelEl.style.opacity = '0'; panelEl.style.pointerEvents = 'none'; }
  document.body.classList.add('jhc-inspecting');
  const W0 = getW(comp).clone();
  applyW(comp, W0); model.updateMatrixWorld(true);
  const c0 = new THREE.Box3().setFromObject(root).getCenter(new THREE.Vector3());
  const axis = camP.rotAxis ? (AXES[camP.rotAxis] || AXES.x) : AXES.y;
  const rad = camP.rotRad || 0;
  const anchor=INSPECT_ANCHOR.clone();
  const delta = anchor.clone().sub(c0);
  const Rf = new THREE.Matrix4().makeRotationAxis(axis, rad);
  const Wf = TR(delta).multiply(TR(c0)).multiply(Rf).multiply(TR(c0.clone().negate())).multiply(W0);
  applyW(comp, Wf); model.updateMatrixWorld(true);
  const boxF = new THREE.Box3().setFromObject(root);
  applyW(comp, W0); model.updateMatrixWorld(true);
  st._p = { W0: W0, c0: c0, delta: delta, rotAxis: axis, rotRad: rad, Wf: Wf };
  const fit = fitForBox(boxF, camP);
  S.inspectCam = { dir: camP.dir || null, pad: camP.pad || 1.0 };
  const dir = camP.dir ? v3(camP.dir).normalize() : VIEWS.reset.clone().normalize();
  S.inspect = { comp: comp, radius: fit.radius, dist: fit.dist };
  cameraTweenTo(fit.center.clone().add(dir.multiplyScalar(fit.dist)), fit.center, st.dur || 0.62, null, 'inspect');
}
function seqBeginStep(st) {
  S.seq._b = {};
  if (st.t === 'cam') {
    if (st.toInterior) { const iv = interiorPose(); cameraTweenTo(iv.pos, iv.target, st.dur || 0.45, null, 'stage'); }
    else {
      const target=v3(st.tgt),pos=v3(st.pos);
      if(camera.aspect<.89) pos.sub(target).multiplyScalar(Math.min(2.2,.86/camera.aspect)).add(target);
      cameraTweenTo(pos,target,st.dur||.45,null,'stage');
    }
  } else if (st.cam) {
    cameraTweenTo(v3(st.cam.pos), v3(st.cam.tgt), st.cam.dur || st.dur || 0.45, null, 'stage');
  }
  if (st.t === 'inspect') { st._fromRoute = S.seq.fromRoute; prepInspectStep(st); }
}
function stepBase(key) {
  if (!S.seq._b) S.seq._b = {};
  if (!S.seq._b[key]) S.seq._b[key] = getW(key).clone();
  return S.seq._b[key];
}
function stepW(st, key, k) {
  const W0 = stepBase(key);
  if (st.t === 'move') return new THREE.Matrix4().multiplyMatrices(TR(v3(st.d).multiplyScalar(k)), W0);
  if (st.t === 'moveTo') return lerpM(W0, TR(v3(st.d)), k);
  if (st.t === 'rot') {
    const pv = pivotOf(key, st);
    const R = RAXIS(st.axis || 'x', (st.rad || 0) * k);
    return TR(pv).multiply(R).multiply(TR(pv.clone().negate())).multiply(W0);
  }
  return W0;
}
function seqApplyStep(st, k) {
  if (st.t === 'move' || st.t === 'moveTo' || st.t === 'rot') {
    setW(st.part, stepW(st, st.part, k));
  } else if (st.t === 'par') {
    (st.items || []).forEach((it) => {
      const sub = it.mode === 'to' ? { t: 'moveTo', d: it.d } : { t: 'move', d: it.d };
      setW(it.part, stepW(sub, it.part, k));
    });
  } else if (st.t === 'inspect') {
    const p = st._p;
    if (!p) return;
    const Rk = new THREE.Matrix4().makeRotationAxis(p.rotAxis, p.rotRad * k);
    const W = TR(p.delta.clone().multiplyScalar(k)).multiply(TR(p.c0)).multiply(Rk).multiply(TR(p.c0.clone().negate())).multiply(p.W0);
    setW(st.part, W);
    if (k >= 1) S.W[st.part] = W.clone();
  } else if (st.t === 'gpuSec') {
    S.gpuSec.v = S.gpuSec.from + (0 - S.gpuSec.from) * k;
    applyGpuSecondary(S.gpuSec.v);
  }
}
function startExtract(comp, fromRoute, projectId) {
  if (!CHOREO[comp]) return;
  S.cam.active=false; S.inspectTween.active=false;
  controls.enabled=false; controls.minDistance=.02; controls.maxDistance=10;
  controls.minPolarAngle=.0001; controls.maxPolarAngle=Math.PI-.0001;
  S.seq={ active:true, mode:'extract', comp, steps:CHOREO[comp].steps.map(st=>({...st})),
    i:0, last:nowSec(), fromRoute:!!fromRoute, elapsed:0 };
  S.pendingProject=projectId || null;
  setState('EXTRACTING');
  if (reduced) runSeqInstant();
  requestRender();
}
function flightPose() {
  return {pos:camera.position.clone(),target:controls.target.clone(),view:curView()};
}
function flightCamera(a,b,k,orbit) {
  const target=controls.target.lerpVectors(a.target,b.target,k);
  if (orbit) {
    // Reconduzir a órbita pela esfera, inclusive se o visitante virou a peça.
    const from=a.pos.clone().sub(a.target),to=b.pos.clone().sub(b.target);
    const length=THREE.MathUtils.lerp(from.length(),to.length(),k);
    const rotation=new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize());
    camera.position.copy(from.applyQuaternion(new THREE.Quaternion().slerp(rotation,k))).multiplyScalar(length).add(target);
  } else camera.position.lerpVectors(a.pos,b.pos,k);
  camera.lookAt(target);
  const w=canvas.parentElement.clientWidth||1,h=canvas.parentElement.clientHeight||1;
  const x=THREE.MathUtils.lerp(a.view.x/a.view.w,b.view.x/b.view.w,k);
  const y=THREE.MathUtils.lerp(a.view.y/a.view.h,b.view.y/b.view.h,k);
  camera.setViewOffset(w,h,x*w,y*h,w,h);
  camera.updateProjectionMatrix();
}
function beginFlightStep(st) {
  const q=S.seq;
  if (st.begun) { q._b=st.base; return; }
  st.begun=true; st.before=flightPose();
  seqBeginStep(st);
  st.base=q._b;
  if (st.t==='inspect'||st.t==='cam') {
    st.end={pos:S.cam.p1.clone(),target:S.cam.t1.clone(),view:S.cam.v1 || curView()};
    S.cam.active=false; controls.enabled=false;
  }
}
function applyFlight(st,k) {
  if (st.t==='align') {
    flightCamera(st.before,st.end,k,true);
    S.gpuSec.v=st.layers*(1-k); applyGpuSecondary(S.gpuSec.v);
    if (k>=1) revealMachine();
    return;
  }
  seqApplyStep(st,k);
  if (st.end) flightCamera(st.before,st.end,k,st.t==='cam');
  if (st.t==='inspect') {
    const c=st._p.c0.clone().addScaledVector(st._p.delta,k);
    inspectLight.position.copy(c).add(new THREE.Vector3(.22,.30,.18));
    if (shadowFloor) {
      shadowFloor.material.transparent=true;
      shadowFloor.material.opacity=1-THREE.MathUtils.smoothstep(k,.1,.83);
    }
    inspectLight.intensity=2.4*THREE.MathUtils.smoothstep(k,.22,.95);
  }
  st.k=k;
}
function updateSeq(now) {
  const q=S.seq;
  if(!q.active) return false;
  const st=q.steps[q.i], back=q.mode==='back';
  if (!st) { q.active=false; onSeqDone(); return false; }
  beginFlightStep(st);
  q.elapsed+=Math.min(.024,Math.max(0,now-q.last)); q.last=now;
  const t=reduced ? 1 : clamp01(q.elapsed/(st.duration||st.dur));
  const k=back && st.t!=='align' ? st.from*(1-easeInOut(t)) : easeInOut(t);
  applyFlight(st,k);
  if (t>=1) {
    q.elapsed=0; q.i++;
    if (q.i>=q.steps.length) {q.active=false;onSeqDone();return false;}
  }
  return true;
}
function runSeqInstant() {
  while (S.seq.active) updateSeq(nowSec());
}

function onSeqDone() {
  if (S.seq.mode === 'extract') {
    if (S.closeAfter) { S.closeAfter = false; doReturn(); return; }
    enterInspect(S.seq.comp, S.seq.fromRoute, true);
    return;
  }
  if (S.seq.mode === 'back') {
    const after=S.seq.after;finishReturnView();
    if(after){after();return;}

    if (S.pendingSelect) { const p = S.pendingSelect; S.pendingSelect = null; doSelect(p.comp, p.projectId, p.fromRoute); return; }
    requestRender();
  }
}

/* ---------------------------------------------------------------- inspecao */
function setStageVisible(on, comp) {
  // A máquina permanece no mundo mesmo durante a inspeção. Só o marcador é auxiliar.
  if (S.hotspot) S.hotspot.visible=!on;
  if (S.stageGroup) S.stageGroup.visible=false;
  if(shadowFloor) shadowFloor.visible=S.quality==='high';
  inspectLight.intensity = on ? 2.4 : 0.0;
  inspectLight.position.set(INSPECT_ANCHOR.x + 0.25, 0.62, 0.20);
}

function enterInspect(comp, fromRoute, keepCam) {
  S.focused = comp;
  S.state = 'INSPECTING';
  const root = roots[comp];
  const panelEl = document.getElementById('painel');
  if(inspectCtl) inspectCtl.style.visibility='';
  if (panelEl) { panelEl.inert=false;panelEl.style.visibility='';panelEl.style.animation='';panelEl.style.opacity = ''; panelEl.style.pointerEvents = ''; }
  setStageVisible(true, comp);
  S.gpuSec = { v: 0, from: 0, to: 0, start: nowSec(), dur: 0.55 };
  if (opts && opts.onSelect && !keepCam) opts.onSelect(comp, S.pendingProject || S.project || null, { fromRoute: !!fromRoute, inspecting: true });
  if (!S.project && S.pendingProject) S.project = S.pendingProject;
  S.pendingProject = null;
  if (inspectCtl) inspectCtl.hidden = false;
  if (S.gpuBtn) { S.gpuBtn.hidden = comp !== 'gpu'; S.gpuBtn.textContent = 'Explorar componentes da GPU'; }
  document.body.classList.add('jhc-inspecting');
  const camP = (meta && meta.inspectCam && meta.inspectCam[comp]) || {};
  if (!keepCam && camP.rotAxis) {
    const pp = parts[comp];
    if (pp) { const q = new THREE.Quaternion().setFromAxisAngle(AXES[camP.rotAxis] || AXES.x, camP.rotRad || 0); pp.obj.quaternion.copy(pp.q0).multiply(q); }
  }
  S.inspectCam = { dir: camP.dir || null, pad: camP.pad || 1.0 };
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const fit = fitForBox(box, camP);
  const c = fit.center;
  S.inspect = { comp: comp, radius: fit.radius, dist: fit.dist };
  inspectLight.position.set(c.x + 0.22, c.y + 0.30, c.z + 0.18);
  inspectLight.target = root;
  controls.enabled = true;
  controls.enablePan = true;
  controls.minPolarAngle = 0.0001; controls.maxPolarAngle = Math.PI - 0.0001;
  controls.minDistance = Math.max(0.06, fit.radius * 1.15);
  controls.maxDistance = 2.4;
  controls.rotateSpeed = 0.85; controls.zoomSpeed = 0.9;
  if (!keepCam) {
    const dir = (camP.dir ? new THREE.Vector3(camP.dir[0], camP.dir[1], camP.dir[2]) : VIEWS.reset.clone()).normalize();
    controls.target.copy(c);
    camera.position.copy(c).add(dir.multiplyScalar(fit.dist));
    camera.lookAt(c);
  }
  applyInspectOffset(true);
  controls.update();
  emitState();
  requestRender();
  if (refitTimer) clearTimeout(refitTimer);
  refitTimer=setTimeout(()=>{ if(S.state==='INSPECTING'&&S.focused===comp&&!S.inspectTween.active) refitInspect({instant:reduced,dur:.28}); },reduced?0:360);
}

/* V5/V07-V08: regiao util exclui painel, hero e barras de controles (desktop e mobile) */
function domBox(sel) {
  const el = document.querySelector(sel);
  if (!el || el.hidden) return null;
  const cs = getComputedStyle(el);
  // Reservar desde a partida o espaço real do painel que entra no fim do percurso.
  if (cs.display === 'none' || (cs.visibility === 'hidden' && sel!=='#painel')) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  return r;
}
function usefulRect(mode) {
  mode = mode || (S.state === 'INSPECTING' ? 'inspect' : 'stage');
  const host = canvas.parentElement;
  const hr = host.getBoundingClientRect();
  const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
  const panelEl = document.getElementById('painel');
  const panelOpen = !!(panelEl && !panelEl.hidden);
  const desktop = camera.aspect > 1.15;
  let x0 = desktop ? 12 : 6, y0 = desktop ? 12 : 6, x1 = w - (desktop ? 12 : 6), y1 = h - 8;
  if (mode === 'inspect') {
    if (desktop) {
      if (panelOpen) { const pr = domBox('#painel'); if (pr) x1 = Math.min(x1, Math.max(w * 0.36, pr.left - hr.left - 14)); }
    } else if (panelOpen) {
      const pr = domBox('#painel'); if (pr) y1 = Math.min(y1, pr.top - hr.top - 8);
    }
    y1 -= (desktop ? 56 : 98); // barra de vistas + fechar (colocada por applyInspectOffset)
    return { w: w, h: h, x0: x0, y0: y0, x1: Math.max(x0 + 100, x1), y1: Math.max(y0 + 100, y1), cw: Math.max(100, x1 - x0), ch: Math.max(100, y1 - y0), desktop: desktop, panelOpen: panelOpen, mode: 'inspect' };
  }
  const hb = domBox('#hero');
  if (hb) {
    const b = hb.bottom - hr.top, r = hb.right - hr.left;
    if (!desktop) y0 = Math.max(y0, b + 10);
    else x0 = Math.max(x0, r + 18);
  }
  const cb = domBox('.controls');
  if (cb) y1 = Math.min(y1, cb.top - hr.top - 10);
  return { w: w, h: h, x0: x0, y0: y0, x1: x1, y1: Math.max(y0 + 100, y1), cw: Math.max(100, x1 - x0), ch: Math.max(100, y1 - y0), desktop: desktop, panelOpen: panelOpen, mode: 'stage' };
}
function applyRectOffset(u) {
  const cx = (u.x0 + u.x1) * 0.5, cy = (u.y0 + u.y1) * 0.5;
  camera.setViewOffset(u.w, u.h, Math.round(u.w * 0.5 - cx), Math.round(u.h * 0.5 - cy), u.w, u.h);
  camera.updateProjectionMatrix();
}
function applyInspectOffset(on) {
  if (!camera) return;
  const u = usefulRect('inspect');
  if (on) {
    applyRectOffset(u);
    if (inspectCtl) {
      inspectCtl.style.left = Math.round(u.x0) + 'px';
      inspectCtl.style.top = Math.round(u.y1 + 6) + 'px';
      inspectCtl.style.bottom = 'auto';
    }
  } else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
/* distancia de camara para o bbox na regiao util de inspecao:
 * desktop = esfera com fator 0.86 (enquadramento aprovado da CPU/GPU na V5);
 * mobile  = ocupacao alvo da largura/altura uteis (V6-12: 65-85% alongados, 60-80% restantes). */
function fitForBox(box, camP) {
  camP = camP || {};
  const u = usefulRect('inspect');
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  if (u.desktop) {
    const tanV = Math.tan(vFov / 2) * (u.ch / u.h) * 0.86;
    const tanH = Math.tan(vFov / 2) * camera.aspect * (u.cw / u.w) * 0.86;
    const half = Math.atan(Math.min(tanV, tanH));
    const dist = Math.max(0.14, sphere.radius / Math.max(0.05, Math.sin(half)) * 1.04 * (camP.pad || 1.0));
    return { dist: dist, center: sphere.center.clone(), radius: sphere.radius };
  }
  const dir = camP.dir ? v3(camP.dir).normalize() : VIEWS.reset.clone().normalize();
  const fwd = dir.clone().negate();
  let right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0));
  if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
  right.normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const c = sphere.center.clone();
  let hw = 0, hh = 0;
  for (let i = 0; i < 8; i++) {
    _v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
    hw = Math.max(hw, Math.abs(_v.dot(right)));
    hh = Math.max(hh, Math.abs(_v.dot(up)));
  }
  const tanV = Math.tan(vFov / 2) * (u.ch / u.h);
  const tanH = Math.tan(vFov / 2) * camera.aspect * (u.cw / u.w);
  const fw = Math.min(0.85, Math.max(0.60, camP.fillW || 0.72));
  const fh = Math.min(0.82, Math.max(0.55, camP.fillH || 0.78));
  const dist = Math.max(0.12, (hw / (tanH * fw)) * 1.04, (hh / (tanV * fh)) * 1.04,
    (sphere.radius / Math.sin(Math.atan(Math.min(tanV, tanH)))) * 0.9);
  return { dist: dist, center: c, radius: sphere.radius };
}
function fitDistance(box, pad) { return fitForBox(box, { pad: pad }); }
/* enquadramento do palco (vista geral/interior): caber na area livre, sem hero nem controles */
function stageSphereFit(sphere, dir, padding) {
  const u = usefulRect('stage');
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const tanV = Math.tan(vFov / 2) * (u.ch / u.h);
  const tanH = Math.tan(vFov / 2) * camera.aspect * (u.cw / u.w);
  const half = Math.atan(Math.max(0.04, Math.min(tanV, tanH)));
  const dist = Math.max(0.45, sphere.radius / Math.sin(half) * (padding || 1.0));
  const d = dir.clone().normalize();
  const target = sphere.center.clone();
  return { pos: target.clone().add(d.multiplyScalar(dist)), target: target };
}
function interiorPose() {
  const isph = new THREE.Sphere(INTERIOR_TGT.clone(), 0.365);
  return stageSphereFit(isph, INTERIOR_POS.clone().sub(INTERIOR_TGT).normalize(), 1.04);
}
function tweenToInterior(d, after) {
  const iv = interiorPose();
  cameraTweenTo(iv.pos, iv.target, d, after, 'stage');
}

function setInspectView(view) {
  if (S.state !== 'INSPECTING' || !roots[S.focused]) return;
  const ic = (meta && meta.inspectCam && meta.inspectCam[S.focused]) || {};
  const base = view === 'reset' && ic.dir ? new THREE.Vector3(ic.dir[0], ic.dir[1], ic.dir[2]) : (VIEWS[view] || VIEWS.reset);
  const dir = base.clone().normalize();
  const root = roots[S.focused];
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const fit = fitForBox(box, ic);
  const c = fit.center;
  S.inspect.dist = fit.dist;
  const dist = S.inspect.dist;
  const p1 = c.clone().add(dir.multiplyScalar(dist));
  S.inspectTween = { active: true, start: nowSec(), dur: dur(0.42), p0: camera.position.clone(), p1: p1, t0: controls.target.clone(), t1: c.clone() };
  if (reduced) finishInspectTween();
  requestRender();
}
let refitTimer = 0;
function refitInspect(o) {
  o = o || {};
  if (S.state !== 'INSPECTING' || !S.focused || !roots[S.focused]) return;
  const root = roots[S.focused];
  const pad = (S.inspectCam && S.inspectCam.pad) || 1.0;
  const gs = S.gpuSec; const cur = gs.v;
  const tgt = o.secondaryTo !== undefined ? o.secondaryTo : cur;
  model.updateMatrixWorld(true);
  if (S.focused === 'gpu') { applyGpuSecondary(tgt); model.updateMatrixWorld(true); }
  const box = new THREE.Box3().setFromObject(root);
  if (S.focused === 'gpu') applyGpuSecondary(cur);
  const fit = fitForBox(box, (meta && meta.inspectCam && meta.inspectCam[S.focused]) || { pad: pad });
  const dir = camera.position.clone().sub(controls.target);
  if (dir.lengthSq() < 1e-8) dir.set(0.62, -0.5, 0.48);
  dir.normalize();
  S.inspect.dist = fit.dist; S.inspect.radius = fit.radius;
  controls.minDistance = Math.max(0.06, fit.radius * 1.15);
  const p1 = fit.center.clone().add(dir.multiplyScalar(fit.dist));
  if (reduced || o.instant) {
    camera.position.copy(p1); controls.target.copy(fit.center); camera.lookAt(fit.center);
    S.inspectTween.active = false; applyInspectOffset(true); controls.update(); requestRender(); return;
  }
  S.inspectTween = { active: true, start: nowSec(), dur: dur(o.dur || 0.35), p0: camera.position.clone(), p1: p1, t0: controls.target.clone(), t1: fit.center.clone() };
  requestRender();
}
function finishInspectTween() {
  const t = S.inspectTween;
  camera.position.copy(t.p1); controls.target.copy(t.t1); camera.lookAt(t.t1); controls.update();
  S.inspectTween.active = false;
}
function updateInspectTween(now) {
  if (!S.inspectTween.active) return false;
  const t = S.inspectTween;
  const dti = Math.max(0, now - (t.last === undefined ? now : t.last)); t.last = now;
  t.acc = Math.min(t.dur, (t.acc || 0) + Math.min(dti, 0.02));
  const k = easeInOut(clamp01(t.acc / t.dur));
  camera.position.lerpVectors(t.p0, t.p1, k);
  controls.target.lerpVectors(t.t0, t.t1, k);
  camera.lookAt(controls.target);
  if (k >= 1) finishInspectTween();
  return true;
}

function leaveInspectVisuals() {
  if (refitTimer) { clearTimeout(refitTimer); refitTimer = 0; }
  if (inspectCtl) inspectCtl.hidden = true;
  if (S.gpuBtn) S.gpuBtn.hidden = true;
  S.gpuSec = { v: 0, from: 0, to: 0, start: nowSec(), dur: 0.55 };
  document.body.classList.remove('jhc-inspecting');
  applyRectOffset(usefulRect('stage'));
  camera.updateProjectionMatrix();
  setStageVisible(false, null);
  Object.keys(roots).forEach((k) => { roots[k].visible = true; });
  if (S.stageGroup) S.stageGroup.visible = false;
  if (shadowFloor) shadowFloor.visible = S.quality === 'high';
  if (S.floorRing) S.floorRing.visible = true;
  inspectLight.intensity = 0.0;
  controls.enablePan = false;
  controls.minPolarAngle = 0.12; controls.maxPolarAngle = 1.53;
  controls.minDistance = 0.2; controls.maxDistance = 2.8;
  controls.rotateSpeed = 0.72; controls.zoomSpeed = 0.85;
}

function finishReturnView() {
  leaveInspectVisuals();
  resetWAll();
  applyGpuSecondary(0);
  S.gpuSec = { v: 0, from: 0, to: 0, start: nowSec(), dur: 0.55 };
  controls.enabled=true; controls.update();
  S.focused = null; S.project = null;
  setState('INTERIOR');
  if (opts && opts.onDeselect) opts.onDeselect();
  requestLOD(0); applyPendingLOD();
}
function revealMachine(){
  for(const root of Object.values(roots)) root.visible=true;
  if (S.hotspot) S.hotspot.visible=true;
  if (S.floorRing) S.floorRing.visible=true;
  if (shadowFloor) shadowFloor.visible=S.quality==='high';
}
function doReturn(after) {
  if (S.state==='RETURNING') return;
  const q=S.seq, wasInspecting=S.state==='INSPECTING';
  if (refitTimer) {clearTimeout(refitTimer);refitTimer=0;}
  S.inspectTween.active=false; S.ret.active=false; S.cam.active=false;
  if (inspectCtl) inspectCtl.hidden=true;
  if (S.gpuBtn) S.gpuBtn.hidden=true;
  const panelEl=document.getElementById('painel');
  if (panelEl) {
    panelEl.hidden=true; panelEl.inert=false;
    panelEl.style.visibility=''; panelEl.style.animation='';
    panelEl.style.opacity='';panelEl.style.pointerEvents='';
  }
  document.body.classList.remove('jhc-inspecting');
  const steps=[];
  if (q.mode==='extract' && S.state!=='SELECTING') {
    for(const st of q.steps.filter(st=>st.begun).reverse()) {
      if (wasInspecting && st.t==='inspect') {
        steps.push({t:'align',dur:.38,begun:true,before:flightPose(),end:st.end,layers:S.gpuSec.v});
      }
      steps.push({...st,from:st.k||0,duration:Math.max(.05,st.dur*Math.sqrt(st.k||0)*.84)});
    }
  }
  S.gpuSec.to=S.gpuSec.v;
  controls.enabled=false;
  S.seq={ active:true,mode:'back',comp:q.comp,steps,i:0,last:nowSec(),elapsed:0,after };
  setState('RETURNING');
  if(reduced) runSeqInstant();
  requestRender();
}


/* ---------------------------------------------------------------- LOD progressivo (R09) */
function lodUrl(level) {
  const m = meta && meta.lod;
  if (!m) return null;
  const file = level === 0 ? m.high : level === 1 ? m.mid : m.low;
  return file ? new URL('../' + file, import.meta.url).href : null;
}
function applyPendingLOD() {
  const lvl = S.lod.pending;
  if (lvl === null || lvl === undefined) return;
  if (!S.lod.models[lvl]) return;
  if (S.seq.active || S.ret.active || S.cam.active || S.focused) return;
  if(S.state==='INTERIOR' && S.panelAnim.v!==S.panelAnim.to) return;
  if (S.state !== 'CLOSED' && S.state !== 'INTERIOR' && S.state !== 'EXPLODED_OVERVIEW') return;
  S.lod.pending = null;
  if (model === S.lod.models[lvl]) { S.lod.level = lvl; return; }
  const prevLevel = S.lod.level;
  const ev = S.explodeAnim.v, pv = S.panelAnim.v;
  S.lod.models[prevLevel] = model;
  scene.remove(model);
  model = S.lod.models[lvl];
  scene.add(model);
  bindModel();
  S.lod.level = lvl;
  if(parts.panel) parts.panel.obj.position.copy(parts.panel.p0).addScaledVector(new THREE.Vector3(.095,.49,-1.64),pv);
  setExplode(ev > 0.0001 ? ev : 0);
  model.updateMatrixWorld(true);
  requestRender();
}
function requestLOD(level) {
  if (!meta || !meta.lod) return;
  if (S.lod.models[level]) { S.lod.pending = level; applyPendingLOD(); return; }
  if (S.lod.requested[level]) return;
  const url = lodUrl(level);
  if (!url) return;
  S.lod.requested[level] = true;
  const loader = new GLTFLoader();
  loader.load(url, (gltf) => {
    S.lod.models[level] = gltf.scene;
    S.lod.pending = level;
    applyPendingLOD();
  }, undefined, () => { S.lod.requested[level] = false; });
}


/* ---------------------------------------------------------------- verificacao de enquadramento (R07) */
function frameCheck(comp) {
  const key = comp || S.focused;
  const root = roots[key];
  if (!root || !camera) return null;
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const u = usefulRect();
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const v = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
    pts.push({ x: (v.x * 0.5 + 0.5) * u.w, y: (-v.y * 0.5 + 0.5) * u.h, z: v.z });
  }
  const minx = Math.min.apply(null, pts.map((p) => p.x)), maxx = Math.max.apply(null, pts.map((p) => p.x));
  const miny = Math.min.apply(null, pts.map((p) => p.y)), maxy = Math.max.apply(null, pts.map((p) => p.y));
  const m = 2;
  const inside = pts.every((p) => p.z < 1 && p.x >= u.x0 - m && p.x <= u.x1 + m && p.y >= u.y0 - m && p.y <= u.y1 + m);
  return {
    comp: key, useful: { x0: u.x0, y0: u.y0, x1: u.x1, y1: u.y1, w: u.w, h: u.h, desktop: u.desktop, panelOpen: u.panelOpen },
    bbox: { minx: minx, maxx: maxx, miny: miny, maxy: maxy },
    centerOffset: { dx: (minx + maxx) / 2 - (u.x0 + u.x1) / 2, dy: (miny + maxy) / 2 - (u.y0 + u.y1) / 2 },
    inside: inside
  };
}

/* ---------------------------------------------------------------- estados publicos */
function viewOverviewClosed(after) {
  const sphere = new THREE.Sphere(centerPoint.clone(), radiusAssembled);
  const v = stageSphereFit(sphere, OVERVIEW_DIR, 1.0);
  cameraTweenTo(v.pos, v.target, 0.55, after);
}
function currentExplodedSphere() {
  const savedE = S.explodeAnim.v, savedP = S.panelAnim.v;
  const sphere = new THREE.Sphere();
  try {
    setExplode(1);
    if (parts.panel) { const o = openVec.panel || _zero; parts.panel.obj.position.set(parts.panel.p0.x + o.x, parts.panel.p0.y + o.y, parts.panel.p0.z + o.z); }
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    box.getBoundingSphere(sphere);
  } finally {
    S.explodeAnim.v = savedE; S.panelAnim.v = savedP;
    setExplode(savedE);
  if(parts.panel) parts.panel.obj.position.copy(parts.panel.p0).addScaledVector(new THREE.Vector3(.095,.49,-1.64),savedP);
    model.updateMatrixWorld(true);
  }
  return sphere;
}

export function explore() {
  if (!model) return;
  if(S.seq.active || S.state==='RETURNING') return;
  if (S.state === 'INTERIOR' || S.state === 'INSPECTING' || S.state === 'EXTRACTING') return;
  Object.keys(roots).forEach((k) => { roots[k].visible = true; });
  if (S.stageGroup) S.stageGroup.visible = false;
  inspectLight.intensity = 0;
  if (S.state === 'EXPLODED_OVERVIEW' || S.state === 'CLOSED' || S.state === 'OPENING') {
    if (S.state === 'EXPLODED_OVERVIEW') {
      S.explodeAnim.from = S.explodeAnim.v; S.explodeAnim.to = 0; S.explodeAnim.start = nowSec(); S.explodeAnim.dur = dur(0.7);
    }
    if (S.panelAnim.to < 0.5) {
      S.panelAnim.from = S.panelAnim.v; S.panelAnim.to = 1; S.panelAnim.start = nowSec(); S.panelAnim.dur = dur(0.7);
      S.panelOpen = true;
    }
    setState('OPENING');
    tweenToInterior(0.75, () => {
      if (S.ret.active || S.seq.active) return;
      setState('INTERIOR');
      requestLOD(0);
      applyPendingLOD();
      if (S.pendingSelect) { const p = S.pendingSelect; S.pendingSelect = null; doSelect(p.comp, p.projectId, p.fromRoute); }
    });
    requestRender();
  }
}

export function togglePanel() {
  if (!model) return;
  if(S.seq.active || S.focused) {back();return;}
  const open = S.panelAnim.to < 0.5;
  S.panelAnim.from = S.panelAnim.v; S.panelAnim.to = open ? 1 : 0; S.panelAnim.start = nowSec(); S.panelAnim.dur = dur(0.6);
  S.panelOpen = open;
  if (!open && (S.state === 'INSPECTING' || S.state === 'EXTRACTING')) back();
  emitState(); requestRender();
}

export function toggleExplode() {
  if (!model) return;
  if (S.state === 'INSPECTING' || S.state === 'EXTRACTING' || S.state === 'CLOSED') { select(null); }
  const go = S.explodeAnim.to < 0.5;
  if (S.state==='RETURNING') return;
  if (S.focused || S.seq.active || S.ret.active) {doReturn(toggleExplode);return;}
  S.explodeAnim.from = S.explodeAnim.v; S.explodeAnim.to = go ? 1 : 0; S.explodeAnim.start = nowSec(); S.explodeAnim.dur = dur(0.9);
  if (go && S.panelAnim.to < 0.5) { S.panelAnim.from = S.panelAnim.v; S.panelAnim.to = 1; S.panelAnim.start = nowSec(); S.panelAnim.dur = dur(0.7); }
  if (go) {
    setState('EXPLODED_OVERVIEW');
    const sphere = currentExplodedSphere();
    const v = stageSphereFit(sphere, EXPLODED_DIR, 0.95);
    cameraTweenTo(v.pos, v.target, 0.65);
  } else {
    setState('REASSEMBLING');
    viewOverviewClosed(() => { if (!S.seq.active && !S.ret.active && !S.focused) setState(S.panelAnim.to > 0.5 ? 'INTERIOR' : 'CLOSED'); });
  }
  emitState(); requestRender();
}

export function mount() {
  if (!model) return;
  if(S.state==='RETURNING') {S.seq.after=mount;return;}
  if(S.focused||S.seq.active||S.state==='SELECTING'){S.pendingSelect=null;doReturn(mount);return;}
  if (S.seq.active) S.seq.active = false;
  if (S.ret.active) S.ret.active = false;
  S.pendingSelect = null; S.pendingProject = null; S.pendingAfterReturn = null; S.closeAfter = false;
  S.explodeAnim.from = S.explodeAnim.v; S.explodeAnim.to = 0; S.explodeAnim.start = nowSec(); S.explodeAnim.dur = dur(0.85);
  S.panelAnim.from = S.panelAnim.v; S.panelAnim.to = 0; S.panelAnim.start = nowSec(); S.panelAnim.dur = dur(0.7);
  S.panelOpen = false;
  S.focused = null; S.project = null;
  if (inspectCtl) inspectCtl.hidden = true;
  camera.clearViewOffset(); camera.updateProjectionMatrix();
  setStageVisible(false, null);
  Object.keys(roots).forEach((k) => { roots[k].visible = true; });
  if (S.stageGroup) S.stageGroup.visible = false;
  inspectLight.intensity = 0;
  controls.enablePan = false;
  controls.minPolarAngle = 0.12; controls.maxPolarAngle = 1.53;
  controls.minDistance = 0.2; controls.maxDistance = 2.8;
  S.seq.active = false;
  setState('REASSEMBLING');
  startReturn(() => {
    setState('CLOSED');
    if (opts && opts.onDeselect) opts.onDeselect();
  }, 0.65);
  viewOverviewClosed();
  requestRender();
}

function doSelect(comp, projectId, fromRoute) {
  if (!model) return false;
  if (comp === null || comp === undefined) { if (S.focused || S.state === 'INSPECTING') doReturn(); return false; }
  if (!SELECTABLE.includes(comp)) return false;
  if(S.state==='RETURNING'){S.pendingSelect={comp,projectId,fromRoute};return true;}
  if(S.state==='EXTRACTING'||S.state==='SELECTING'){
    if(comp!==S.seq.comp || S.state==='SELECTING'){S.pendingSelect={comp,projectId,fromRoute};doReturn();}
    return true;
  }
  if(S.state==='INTERIOR' && S.panelAnim.to<.5) {S.pendingSelect={comp,projectId,fromRoute};setState('CLOSED');explore();return true;}
  S.pendingProject = projectId || null;
  if (S.state === 'CLOSED' || S.state === 'OPENING' || S.state === 'EXPLODED_OVERVIEW' || S.state === 'REASSEMBLING' || S.state === 'RETURNING') {
    S.pendingSelect = { comp: comp, projectId: projectId, fromRoute: fromRoute };
    if (S.state === 'EXPLODED_OVERVIEW' || S.state === 'REASSEMBLING' || S.state === 'RETURNING') {
      // espera o retorno/explodido assentar e depois abre
      S.pendingAfterReturn = true;
    }
    explore();
    if(S.state==='INTERIOR' && S.pendingSelect){const p=S.pendingSelect;S.pendingSelect=null;return doSelect(p.comp,p.projectId,p.fromRoute);}
    requestRender();
    return true;
  }

  if (S.state === 'INSPECTING') {
    if (S.focused === comp) { if (projectId && opts && opts.onSelect) opts.onSelect(comp, projectId, { fromRoute: false, inspecting: true }); return true; }
    S.pendingSelect = { comp: comp, projectId: projectId, fromRoute: fromRoute };
    doReturn();
    return true;
  }
  if (S.state === 'INTERIOR') {
    setState('SELECTING');
    // reset deterministico antes de extrair
    startReturn(() => {
      if (S.state !== 'SELECTING') return; // interrompido (ex.: back) => nao extrai
      startExtract(comp, fromRoute, projectId);
    }, 0.05);
    return true;
  }
  return false;
}

export function select(comp, options) {
  options = options || {};
  return doSelect(comp, options.projectId || null, !!options.fromRoute);
}

export function back() {
  if (!model) return;
  if (S.state === 'INSPECTING' || S.state === 'EXTRACTING' || S.state === 'SELECTING') { S.pendingSelect = null; S.pendingProject = null; doReturn(); return; }
  if (S.state === 'EXPLODED_OVERVIEW') { explore(); return; }
  if (S.state === 'OPENING' || S.state === 'INTERIOR') {
    if (S.pendingSelect) { S.pendingSelect = null; S.pendingProject = null; return; }
    S.panelAnim.from = S.panelAnim.v; S.panelAnim.to = 0; S.panelAnim.start = nowSec(); S.panelAnim.dur = dur(0.6);
    S.panelOpen = false;
    setState('REASSEMBLING');
    const sphere = new THREE.Sphere(centerPoint.clone(), radiusAssembled);
    const v = stageSphereFit(sphere, OVERVIEW_DIR, 1.0);
    cameraTweenTo(v.pos, v.target, 0.55, () => { if (S.state === 'REASSEMBLING') setState('CLOSED'); });
  }
}
export function overview() { return back(); }

export function openProject(projectId) {
  if (!model) return;
  S.project = projectId;
  if (window.JHCUI) window.JHCUI.showProjectInPanel(projectId);
  if (location.hash.indexOf('#/maquina/gpu/') !== 0) history.pushState(null, '', '#/maquina/gpu/' + projectId);
}
export function closePanel() {
  if (!model) return;
  if(S.state==='RETURNING')return;
  if (S.state === 'INSPECTING' || S.state === 'EXTRACTING') { back(); return; }
  S.panelAnim.from = S.panelAnim.v; S.panelAnim.to = 0; S.panelAnim.start = nowSec(); S.panelAnim.dur = dur(0.6);
  S.panelOpen = false;
  emitState(); requestRender();
}

export function toggleQuality() {
  if (!renderer) return;
  S.quality = S.quality === 'high' ? 'reduced' : 'high';
  applyQuality(); emitState(); requestRender();
  if (S.quality === 'reduced') requestLOD(2); else requestLOD(0);
}
function applyQuality() {
  const high = S.quality === 'high';
  const dpr = Math.min(window.devicePixelRatio || 1, high ? 2 : 1);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = high;
  if (keyLight) { keyLight.castShadow = high; keyLight.shadow.mapSize.set(high ? 1024 : 512, high ? 1024 : 512); }
  if (shadowFloor) shadowFloor.visible = high;
  scene.traverse((o) => { if (o.isMesh && o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m) m.needsUpdate = true; }); });
  resize();
}

function resize() {
  if (!renderer || !canvas) return;
  const host = canvas.parentElement;
  const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (S.state === 'INSPECTING') { applyInspectOffset(true); refitInspect({ instant: true }); }
  else if (model) applyRectOffset(usefulRect('stage'));
  requestRender();
}

/* ---------------------------------------------------------------- raycast / pointer */
function visibleMeshes(list) {
  return list.filter((m) => { let o = m; while (o) { if (o.visible === false) return false; o = o.parent; } return true; });
}
function raycastAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(visibleMeshes(selectMeshes), false);
  return hits.length ? hits[0] : null;
}
function onPointerDown(e) {
  if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
  pointerDown.x = e.clientX; pointerDown.y = e.clientY; pointerDown.t = performance.now();
  pointerDown.moved = false; pointerDown.active = true;
  if (S.cam.active) { S.cam.active = false; controls.enabled = true; S.cam.after = null; }
  if (S.inspectTween.active) { S.inspectTween.active = false; }
}
function onPointerMove(e) {
  if (pointerDown.active) {
    const dx = e.clientX - pointerDown.x, dy = e.clientY - pointerDown.y;
    if (dx * dx + dy * dy > 64) pointerDown.moved = true;
    return;
  }
  // hover contextual no INTERIOR (etiqueta auxiliar)
  if (hoverLabel && model && S.state === 'INTERIOR' && e.pointerType === 'mouse') {
    const hit = raycastAt(e.clientX, e.clientY);
    const comp = hit && hit.object.userData.comp;
    if (comp && SELECTABLE.includes(comp)) {
      const rect = canvas.getBoundingClientRect();
      hoverLabel.hidden = false;
      hoverLabel.textContent = LABEL_WORDS[comp] || comp;
      hoverLabel.style.left = (e.clientX - rect.left + 14).toFixed(0) + 'px';
      hoverLabel.style.top = (e.clientY - rect.top + 8).toFixed(0) + 'px';
      canvas.style.cursor = 'pointer';
    } else { hoverLabel.hidden = true; canvas.style.cursor = ''; }
  } else if (hoverLabel && !hoverLabel.hidden) { hoverLabel.hidden = true; canvas.style.cursor = ''; }
}
function onPointerUp(e) {
  if (!pointerDown.active) return;
  pointerDown.active = false;
  if (pointerDown.moved) return;
  if (performance.now() - pointerDown.t > 700) return;
  handleTap(e.clientX, e.clientY, e.pointerType);
}
function handleTap(clientX, clientY, pointerType) {
  if (S.state === 'INSPECTING' || S.state === 'EXTRACTING' || S.state === 'RETURNING' || S.state === 'SELECTING') return;
  const hit = raycastAt(clientX, clientY);
  if (S.state === 'EXPLODED_OVERVIEW' || S.state === 'INTERIOR' || S.state === 'OPENING') {
    if (!hit) return;
    const comp = hit.object.userData.comp;
    if (comp && SELECTABLE.includes(comp)) { select(comp); return; }
    if (S.state === 'EXPLODED_OVERVIEW') return;
    return;
  }
  // CLOSED: clicar no painel/gabinete abre a exploracao
  if (hit) explore();
}

/* ---------------------------------------------------------------- labels modo explodido */
function updateLabels() {
  const comps = Object.keys(labels);
  if (!comps.length || !labelsHost) return;
  const show = S.state === 'EXPLODED_OVERVIEW' && S.explodeAnim.v > 0.45;
  const rect = labelsHost.getBoundingClientRect();
  const placed = [];
  comps.forEach((comp) => {
    const el = labels[comp];
    if (!show || !anchorsOut[comp]) { el.hidden = true; return; }
    _v.copy(anchorsOut[comp].assembled).lerp(anchorsOut[comp].exploded, S.explodeAnim.v);
    _v.project(camera);
    if (_v.z > 1 || _v.z < -1) { el.hidden = true; return; }
    const x = (_v.x * 0.5 + 0.5) * rect.width, y = (-_v.y * 0.5 + 0.5) * rect.height;
    if (x < 6 || y < 6 || x > rect.width - 6 || y > rect.height - 6) { el.hidden = true; return; }
    // anti-colisao em 2D com a largura real da etiqueta
    const w = el.offsetWidth || 90, h = el.offsetHeight || 24;
    const cand = [[0, 0], [0, 30], [0, -30], [0, 60], [0, -60], [0, 90], [0, -90], [116, 30], [-116, 30], [116, -30], [-116, -30], [0, 124], [0, -124], [150, 70], [-150, 70]];
    let pos = null;
    for (let c = 0; c < cand.length; c++) {
      const cx = x + cand[c][0], cy = y + cand[c][1];
      const b = { x0: cx - w / 2 - 4, x1: cx + w / 2 + 4, y0: cy - h / 2 - 4, y1: cy + h / 2 + 4 };
      if (b.x0 < 4 || b.x1 > rect.width - 4 || b.y0 < 4 || b.y1 > rect.height - 4) continue;
      if (placed.some((o) => b.x0 < o.x1 && o.x0 < b.x1 && b.y0 < o.y1 && o.y0 < b.y1)) continue;
      pos = { x: cx, y: cy, b: b }; break;
    }
    if (!pos) { el.hidden = true; return; }
    placed.push(pos.b);
    el.hidden = false;
    el.style.left = pos.x.toFixed(1) + 'px';
    el.style.top = pos.y.toFixed(1) + 'px';
  });
}

/* ---------------------------------------------------------------- rasto para testes mecanicos */
function traceSample() {
  if (!window.__jhcTraceOn) return;
  const tr = window.__jhcTrace || (window.__jhcTrace = []);
  if (tr.length > 30000) return;
  const partsP = {};
  ['cpu', 'gpu', 'cool', 'ram', 'ssd', 'psu', 'mobo', 'io', 'cab24', 'cabeps', 'cabcool', 'cabfront', 'cabopcie', 'retainer', 'lever', 'fan1', 'fan3', 'backplate', 'fin'].forEach((k) => {
    if (!parts[k]) return;
    const o = parts[k].obj;
    partsP[k] = [Math.round(o.position.x * 1e4) / 1e4, Math.round(o.position.y * 1e4) / 1e4, Math.round(o.position.z * 1e4) / 1e4];
  });
  const vis = {};
  Object.keys(roots).forEach((k) => { vis[k] = roots[k].visible; });
  camera.updateMatrixWorld(); model.updateMatrixWorld(true);
  const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const bounds={};
  for(const key of ['case','panel','cool','gpu','cabopcie','cpu','ssd','ram','io','mobo','psu','cab24','cabeps','cabfront','cabcool','bracket','lock']) {
    if(!parts[key]) continue;
    const box=new THREE.Box3().setFromObject(parts[key].obj);
    bounds[key]={min:box.min.toArray(),max:box.max.toArray(),inView:frustum.intersectsBox(box)};
  }
  tr.push({ t: Math.round(performance.now() * 10) / 10, st: S.state, mode: S.seq.active ? S.seq.mode : null, step: S.seq.active ? S.seq.i : -1,
    cam: camera.position.toArray().map((x) => Math.round(x * 1e4) / 1e4), tgt: controls.target.toArray().map((x) => Math.round(x * 1e4) / 1e4),
    vis,p:partsP,bounds,label:S.seq.active?S.seq.steps[S.seq.i]?.label:null });
}

/* ---------------------------------------------------------------- loop */
function frame(nowMs) {
  rafId = 0;
  if (hiddenTab) return;
  const now = nowMs / 1000;
  let more = false;
  if (updateAnims(now)) more = true;
  if (updateSeq(now)) more = true;
  if (updateReturn(now)) more = true;
  if (updateCameraTween(now)) more = true;
  if (updateInspectTween(now)) more = true;
  traceSample();
  const t0 = performance.now();
  renderer.render(scene, camera);
  stats.renders++; stats.frames++;
  stats.lastRenderMs = performance.now() - t0;
  if(window.__jhcTraceOn && window.__jhcTrace?.length) Object.assign(window.__jhcTrace.at(-1),{renderMs:stats.lastRenderMs,draw:renderer.info.render.calls,tri:renderer.info.render.triangles});
  updateLabels();
  if (S.lod.pending !== null) applyPendingLOD();
  if (more) requestRender();
}

/* ---------------------------------------------------------------- init */
export async function init(options) {
  opts = options || {};
  canvas = opts.canvas;
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  S.quality = window.matchMedia('(max-width: 860px)').matches ? 'reduced' : 'high';
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090c);
  scene.fog = new THREE.Fog(0x07090c, 2.6, 6.2);
  camera = new THREE.PerspectiveCamera(38, 1, 0.01, 30);
  camera.position.set(0.86, 0.54, -0.66);
  const pmrem = new THREE.PMREMGenerator(renderer);
  envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.40;
  pmrem.dispose();
  setupLights();
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false; controls.enablePan = false;
  controls.minDistance = 0.2; controls.maxDistance = 2.8;
  controls.minPolarAngle = 0.12; controls.maxPolarAngle = 1.53;
  controls.rotateSpeed = 0.72; controls.zoomSpeed = 0.85;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
  controls.target.copy(centerPoint);
  controls.addEventListener('change', requestRender);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', () => { pointerDown.active = false; });
  canvas.addEventListener('pointerleave', () => { if (hoverLabel) hoverLabel.hidden = true; });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (rafId) cancelAnimationFrame(rafId); rafId = 0;
    setState('ERROR_FALLBACK');
    if (opts.onError) opts.onError('O contexto WebGL foi perdido.');
  });
  document.addEventListener('visibilitychange', () => {
    hiddenTab = document.hidden;
    if (hiddenTab) { if (rafId) cancelAnimationFrame(rafId); rafId = 0; } else { requestRender(); }
  });
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => resize()); ro.observe(canvas.parentElement); }
  resize();
  const loader = new GLTFLoader();
  try { meta = await (await fetch(META_URL)).json(); } catch (e) { meta = { components: {} }; }
  await new Promise((resolve, reject) => {
    loader.load(MODEL_URL, (gltf) => {
      model = gltf.scene;
      scene.add(model);
      try {
        setupModel();
        applyQuality();
        const sphere = new THREE.Sphere(centerPoint.clone(), radiusAssembled);
        const v = stageSphereFit(sphere, OVERVIEW_DIR, 1.0);
        camera.position.copy(v.pos); controls.target.copy(v.target); camera.lookAt(v.target); controls.update();
        setState('CLOSED');
        requestRender();
        resolve();
      } catch (err) { reject(err); }
    }, (ev) => { if (opts.onProgress && ev.total) opts.onProgress(clamp01(ev.loaded / ev.total)); }, (err) => reject(err));
  }).catch((err) => {
    console.error('JH CORE: erro ao carregar o GLB', err);
    setState('ERROR_FALLBACK');
    if (opts.onError) opts.onError('Não foi possível carregar o modelo 3D (' + MODEL_URL + ').');
    throw err;
  });
  if (opts.onReady) opts.onReady();
  return true;
}

/* ---------------------------------------------------------------- API de inspecao/teste */
function glInfo() {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  } catch (e) { return 'desconhecido'; }
}
function projectComponent(comp) {
  const list = visibleMeshes(compMeshes[comp] || []);
  if (!list.length) return null;
  const sorted = list.slice().sort((a, b) => (b.geometry.boundingSphere ? b.geometry.boundingSphere.radius : 0) - (a.geometry.boundingSphere ? a.geometry.boundingSphere.radius : 0));
  const rect = canvas.getBoundingClientRect();
  const visible = visibleMeshes(selectMeshes);
  const v = new THREE.Vector3(), ndc = new THREE.Vector2();
  const cand = [];
  for (let i = 0; i < Math.min(sorted.length, 24); i++) {
    const m = sorted[i];
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const bb = m.geometry.boundingBox;
    if (!bb) continue;
    const xs = [bb.min.x, (bb.min.x + bb.max.x) / 2, bb.max.x];
    const ys = [bb.min.y, (bb.min.y + bb.max.y) / 2, bb.max.y];
    const zs = [bb.min.z, (bb.min.z + bb.max.z) / 2, bb.max.z];
    for (let xi = 0; xi < 3; xi++) for (let yi = 0; yi < 3; yi++) for (let zi = 0; zi < 3; zi++) {
      if (xi === 1 && yi === 1 && zi === 1) continue;
      cand.push(new THREE.Vector3(xs[xi], ys[yi], zs[zi]).applyMatrix4(m.matrixWorld));
    }
    cand.push(bb.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld));
  }
  for (let i = 0; i < cand.length; i++) {
    v.copy(cand[i]).project(camera);
    if (!(v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.92)) continue;
    ndc.set(v.x, v.y); raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(visible, false);
    if (!hits.length || hits[0].object.userData.comp !== comp) continue;
    return { comp: comp, mesh: hits[0].object.name, x: rect.left + (v.x * 0.5 + 0.5) * rect.width, y: rect.top + (-v.y * 0.5 + 0.5) * rect.height };
  }
  return null;
}
function partDrift() {
  let max = 0; const d = {};
  Object.keys(parts).forEach((k) => {
    if (k === 'panel') return;
    const p = parts[k];
    const dp = p.obj.position.distanceTo(p.p0);
    const dq = 1 - Math.abs(p.obj.quaternion.dot(p.q0));
    const v = dp + dq;
    d[k] = { dp: dp, dq: dq };
    if (v > max) max = v;
  });
  return { max: max, detail: d };
}
function compDebug(comp) {
  const all = compMeshes[comp] || [];
  const list = visibleMeshes(all);
  const visible = visibleMeshes(selectMeshes);
  const stats = { all: all.length, visible: list.length, cands: 0, inView: 0, hits: 0, hitComps: {}, names: list.slice(0, 3).map((m) => m.name) };
  for (let i = 0; i < Math.min(list.length, 24); i++) {
    const m = list[i];
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const bb = m.geometry.boundingBox;
    if (!bb) continue;
    const c = bb.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld);
    stats.cands++;
    _v.copy(c).project(camera);
    if (_v.z < 1 && Math.abs(_v.x) < 0.92 && Math.abs(_v.y) < 0.92) {
      stats.inView++;
      const ndc = new THREE.Vector2(_v.x, _v.y);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(visible, false);
      if (hits.length) { stats.hits++; const k = hits[0].object.userData.comp; stats.hitComps[k] = (stats.hitComps[k] || 0) + 1; }
    }
  }
  return stats;
}
window.JHC = {
  version: 'P2R-6.0.0',
  STATES,
  getState: () => ({
    state: S.state, phase: minState(S.state), focused: S.focused, project: S.project,
    exploded: S.state === 'EXPLODED_OVERVIEW', quality: S.quality, panel: S.panelAnim.to > 0.5,
    panelValue: S.panelAnim.v, explodeValue: S.explodeAnim.v,
    pending: S.pendingSelect ? S.pendingSelect.comp : null,
    camera: camera ? camera.position.toArray() : null, target: controls ? controls.target.toArray() : null
  }),
  inspectState: () => ({
    comp: S.inspect.comp, radius: S.inspect.radius, dist: S.inspect.dist,
    distance: camera && controls ? camera.position.distanceTo(controls.target) : 0,
    polar: controls ? controls.getPolarAngle() : 0, azimuth: controls ? controls.getAzimuthalAngle() : 0,
    minPolar: controls ? controls.minPolarAngle : 0, maxPolar: controls ? controls.maxPolarAngle : 0,
    pan: controls ? controls.enablePan : false, viewOffset: camera && camera.view ? { enabled: camera.view.enabled, x: camera.view.offsetX } : null
  }),
  info: () => ({
    triangles: renderer ? renderer.info.render.triangles : 0,
    calls: renderer ? renderer.info.render.calls : 0,
    geometries: renderer ? renderer.info.memory.geometries : 0,
    textures: renderer ? renderer.info.memory.textures : 0,
    pixelRatio: renderer ? renderer.getPixelRatio() : 0,
    renderer: renderer ? glInfo() : null,
    renders: stats.renders, frames: stats.frames, lastRenderMs: stats.lastRenderMs,
    selectMeshes: selectMeshes.length, roots: Object.keys(roots), meshes: meshesAll.length,
    rootPositions: Object.keys(roots).reduce((acc, k) => { acc[k] = roots[k].position.toArray(); return acc; }, {}),
    drift: partDrift().max, driftDetail: partDrift().detail,
    glb: MODEL_URL, reducedMotion: reduced, parts: Object.keys(parts), lod: S.lod.level,
    gpuFans: ['fan1', 'fan2', 'fan3'].filter((k) => !!parts[k]).length
  }),
  materials: () => { const seen = {}; meshesAll.forEach((m) => { (Array.isArray(m.material) ? m.material : [m.material]).forEach((mm) => { if (mm && !seen[mm.uuid]) seen[mm.uuid] = { name: mm.name, color: mm.color ? mm.color.toArray().map((x) => Math.round(x * 1000) / 1000) : null, map: !!(mm.map), metal: mm.metalness, rough: mm.roughness, transparent: !!mm.transparent }; }); }); return Object.values(seen); },
  drift: () => partDrift(),
  explore, togglePanel, toggleExplode, mount, select, overview, back, openProject, closePanel, toggleQuality,
  projectComponent, setInspectView, compDebug,
  frameCheck: frameCheck, usefulRect: usefulRect, toggleGpuSecondary: toggleGpuSecondary,
  rayAt: (x, y) => { const h = raycastAt(x, y); return h ? { name: h.object.name, comp: h.object.userData.comp, d: h.distance } : null; },
  gpuSecondary: () => ({ v: S.gpuSec.v, to: S.gpuSec.to }),
  lod: () => S.lod.level, requestLOD: requestLOD,
  selectable: SELECTABLE,
  choreo: () => CHOREO,
  boxOnScreen: (comp) => {
    const root = roots[comp];
    if (!root || !camera) return null;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      _v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      const px = (_v.x * 0.5 + 0.5) * canvas.clientWidth, py = (-_v.y * 0.5 + 0.5) * canvas.clientHeight;
      if (x0 > px) x0 = px; if (x1 < px) x1 = px; if (y0 > py) y0 = py; if (y1 < py) y1 = py;
    }
    const vw = canvas.clientWidth, vh = canvas.clientHeight;
    return { x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1), vw: vw, vh: vh, onScreen: x1 > 0 && x0 < vw && y1 > 0 && y0 < vh };
  },
  traceStart: () => { window.__jhcTrace = []; window.__jhcTraceOn = true; },
  traceStop: () => { window.__jhcTraceOn = false; return window.__jhcTrace || []; }
};
