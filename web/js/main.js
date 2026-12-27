import { L } from './i18n.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildOffice, drawScreen, ROOM, SIGN_MAX } from './office.js';
import { loadModels, Sitter } from './characters.js';
import { createUI } from './ui.js';
import { createCard } from './card.js';
import { portrait } from './portrait.js';
import { createTerminalWorkspace } from './terminals.js';
import { startDemo } from './demo.js';
import { createTodos } from './todos.js';
import { mergeStatic } from './optimize.js';
import { lightScene, GRADE } from './lighting.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { ROLES } from './roster.js';
import { createBoard } from './board.js';
import { createIdeas } from './ideas.js';
import { createQueue } from './queue.js';
import { createFindings } from './findings.js';
import { createAway } from './away.js';
import { createReport } from './report.js';
import { createPlay } from './play.js';
import { createAlbum } from './album.js';
import { createLimitWarning } from './limits.js';
import { createTour } from './tour.js';
import { createUpdateNotice } from './updates.js';
import { createGuide } from './guide.js';
import { createSessionBar, viewOf } from './sessions.js';
import { createAlerts, soundOn, setSound } from './sound.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // refreshed with the animation, not with every camera frame
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(22, 1, 1, 700);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: .08, minPolarAngle: .5, maxPolarAngle: 1.2, minAzimuthAngle: -.15, maxAzimuthAngle: 1.25, minDistance: 12, maxDistance: 190 });

lightScene(renderer, scene);

const office = buildOffice(scene);
mergeStatic(scene);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }));
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new OutputPass());
composer.addPass(new ShaderPass(GRADE));

// camera framing
const VIEW_DIR = new THREE.Vector3();
const viewFrom = (azimuth, height = .68) => VIEW_DIR.set(Math.sin(azimuth) * .73, height, Math.cos(azimuth) * .73).normalize();
viewFrom(.51);
const goal = { pos: new THREE.Vector3(), target: new THREE.Vector3(), active: true };
let focus = null, follow = false;
const probe = new THREE.PerspectiveCamera(), corner = new THREE.Vector3();
const BOUNDS = [];
for (const x of [-ROOM.w / 2 - .3, ROOM.w / 2 + .3]) for (const z of [-ROOM.d / 2 - .3, ROOM.d / 2 + .3]) BOUNDS.push([x, -.8, z]); // include the floor slab
BOUNDS.push([-ROOM.w / 2, 5.2, -ROOM.d / 2], [ROOM.w / 2, 5.2, -ROOM.d / 2], [-ROOM.w / 2, 5.2, ROOM.d / 2]);
let workspace = null, card = null;
// width covered on the right by the terminal or the team list
function sideWidth() { return workspace?.covered() || (document.body.classList.contains('team') && document.body.dataset.layout === 'office' ? 292 : 0); }
function overview() {
  // walk the camera back until the whole room fits in the free part of the window
  const panel = sideWidth();
  const freeW = innerWidth - panel;
  viewFrom(freeW / innerHeight < 1.15 ? 1.12 : .51, freeW / innerHeight < 1.15 ? .8 : .68);
  goal.target.set(0, .6, -.4);
  let dist = 30;
  for (; dist < 190; dist += .8) {
    probe.copy(camera); probe.position.copy(goal.target).addScaledVector(VIEW_DIR, dist);
    probe.lookAt(goal.target); probe.updateMatrixWorld(); probe.updateProjectionMatrix();
    if (BOUNDS.every(c => {
      corner.fromArray(c).project(probe);
      const x = (corner.x + 1) / 2 * innerWidth, y = (1 - corner.y) / 2 * innerHeight;
      return x > 8 && x < freeW - 8 && y > (document.body.classList.contains('multi') ? 108 : 66) && y < innerHeight - 56;
    })) break;
  }
  goal.pos.copy(goal.target).addScaledVector(VIEW_DIR, dist);
  goal.active = true;
}
function frameRole(id) {
  office.desks[id].group.localToWorld(goal.target.set(0, .9, .45));
  goal.pos.copy(goal.target).addScaledVector(VIEW_DIR, 15);
  goal.active = true;
}
// Full display rate only while the camera moves. Otherwise 10 fps while someone works and the window has focus,
// 5 fps when nothing happens or the user types in the terminal, and 2 fps while the user is in another program.
let busyUntil = 0, frameGap = 190;
const busyAgents = () => state && Object.values(state.agents).some(a => a.mode !== 'idle');
const wake = () => { busyUntil = performance.now() + 500; };
controls.addEventListener('start', () => { goal.active = false; wake(); });
controls.addEventListener('change', wake);
addEventListener('wheel', wake, { passive: true });
canvas.addEventListener('pointermove', e => { if (e.buttons) wake(); });

// withCard: a click opens the agent's card; "follow" only moves the camera
function select(id, withCard = false) {
  if (focus) ui.tags[focus].tag.classList.remove('pick');
  focus = id;
  card?.open(withCard ? id : null);
  if (id) { ui.tags[id].tag.classList.add('pick'); resize(); frameRole(id); } else resize();
}
function step(by) {
  const at = ROLES.findIndex(r => r.id === focus);
  select(ROLES[(at + by + ROLES.length) % ROLES.length].id, true);
}
function setFollow(on) { follow = on; document.getElementById('b-follow').setAttribute('aria-pressed', on); if (on && state) autoFollow(); }
function autoFollow() {
  const a = shown.agents;
  const pick = ROLES.find(r => a[r.id].mode === 'waiting') || ROLES.find(r => r.id !== 'main' && a[r.id].mode === 'working') || (a.main.mode === 'working' && ROLES[0]);
  if ((pick?.id || null) !== focus) select(pick ? pick.id : null);
}

const ui = createUI(id => { setFollow(false); select(id, true); });
document.getElementById('b-all').onclick = () => { setFollow(false); select(null); };
document.getElementById('b-follow').onclick = () => setFollow(!follow);
document.getElementById('b-panel').onclick = e => { e.currentTarget.setAttribute('aria-pressed', document.body.classList.toggle('team')); resize(); };
addEventListener('keydown', e => {
  if (e.target.closest?.('#dock, dialog')) return;
  if (e.key === 'Escape') { setFollow(false); select(null); }
  else if (focus && card?.width && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
});

const ray = new THREE.Raycaster();
let down = null, hovered = null, hoverAt = 0;
const deskAt = e => {
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  return ray.intersectObjects(Object.values(office.desks).map(d => d.hit))[0]?.object.userData.role ?? null;
};
const signAt = e => {
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  return ray.intersectObject(office.sign.mesh).length > 0;
};
const boardAt = e => {
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera);
  return ray.intersectObject(office.board.mesh).length > 0;
};
const signDialog = document.getElementById('sign'), signInput = document.getElementById('sign-name');
signInput.maxLength = SIGN_MAX;
document.getElementById('sign-help').textContent = L(`En fazla ${SIGN_MAX} karakter. Boş bırakırsan varsayılan ad döner.`, `Up to ${SIGN_MAX} characters. Leave it empty for the default name.`);
document.getElementById('sign-cancel').onclick = () => signDialog.close();
document.getElementById('sign-form').onsubmit = e => { e.preventDefault(); office.sign.rename(signInput.value); signDialog.close(); wake(); };
function editSign() { signInput.value = office.sign.name(); signDialog.showModal(); signInput.select(); }
canvas.addEventListener('pointermove', e => {
  if (e.buttons || performance.now() - hoverAt < 80) return;
  hoverAt = performance.now();
  const next = deskAt(e);
  const onSign = !next && signAt(e), onBoard = !next && boardAt(e);
  canvas.classList.toggle('pointing', !!next || onSign || onBoard);
  canvas.title = onSign ? L('Tabeladaki adı değiştir', 'Change the name on the sign') : onBoard ? L('Proje panosunu aç', 'Open the project board') : '';
  if (next === hovered) return;
  if (hovered) ui.tags[hovered].tag.classList.remove('hover');
  hovered = next;
  if (next) ui.tags[next].tag.classList.add('hover');
  wake();
});
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const role = deskAt(e);
  if (role) { setFollow(false); select(role, true); }
  else if (signAt(e)) editSign();
  else if (boardAt(e)) board.open();
});

function resize() {
  const ratio = Math.min(devicePixelRatio, 1.25);
  renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false);
  composer.setPixelRatio(ratio); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  // keep the room centred in the area left of the side panel
  const panel = sideWidth();
  camera.setViewOffset(innerWidth, innerHeight, (panel - (card?.width || 0)) / 2, 0, innerWidth, innerHeight);
  if (!focus) overview();
}
addEventListener('resize', resize);
resize();
camera.position.copy(goal.pos); controls.target.copy(goal.target);

let state = null, skew = 0, board = null, pending = 0;
const alerts = createAlerts();
const limits = createLimitWarning();
const todos = createTodos();
const drawWall = () => shown && office.board.draw(shown.project, shown.stage, Object.values(shown.agents).filter(a => a.mode === 'working').length, pending, shown.todos);
// one studio for every session; `only` narrows it to one of them
let shown = null, full = null, only = '', report = null;
const bar = createSessionBar({ pick: sid => { only = sid; const term = full?.sessions.find(s => s.sid === sid)?.term; if (term) workspace.show(term); refresh(); } });
function refresh() {
  if (!state) return;
  const tabs = params.has('demo') ? null : workspace?.tabs() ?? null;
  full = viewOf(state, '', tabs);
  if (full.sessions.length < 2) only = '';
  shown = viewOf(state, only, tabs);
  only = shown.only;
  const moved = bar.render(full, only);
  ui.render(shown, skew, full);
  card?.render(shown, skew);
  drawWall();
  todos(shown.todos);
  report?.(shown.reports ?? [], skew);
  workspace?.paint(full.sessions.length > 1 ? Object.fromEntries(full.sessions.filter(s => s.term).map(s => [s.term, s.color])) : {});
  if (moved) resize();
  if (follow) autoFollow();
}
// the user picked a terminal tab: show that job. Other tab changes only move the view if it was already narrowed.
function onTab(term, chosen) {
  const session = full?.sessions.find(s => s.term === term);
  if (chosen ? full?.sessions.length > 1 : only) only = session?.sid ?? '';
  refresh();
}
function onState(s) {
  state = s; skew = Date.now() - s.now;
  refresh();
  alerts(full);
  board?.follow(shown.project);
}

const models = await loadModels();
const sitters = ROLES.map((r, i) => ({ id: r.id, color: r.color, sitter: new Sitter(models, r.id, office.desks[r.id], i * 1.73) }));

workspace = createTerminalWorkspace({ demo: params.has('demo'), onLayout: () => { resize(); wake(); }, onTab, onTabs: () => { refresh(); limits(workspace?.tabs() ?? []); } });
card = createCard({ photo: id => portrait(models, id), workspace: () => workspace, onClose: () => { setFollow(false); select(null); }, onStep: step, demo: params.has('demo') });
refresh();
resize();
document.getElementById('attend').onclick = () => {
  if (workspace.attend()) return;
  // no tab of ours is asking: show who waits, and say where to answer
  only = ''; refresh();
  const role = ROLES.find(r => shown?.agents[r.id].mode === 'waiting');
  if (!role) return;
  if (workspace.layout === 'terminal') document.querySelector('[data-layout=split]').click();
  setFollow(false); select(role.id, true); card.explain();
};
for (const r of ROLES) ui.tags[r.id].tag.firstChild.onclick = () => { setFollow(false); select(r.id, true); };
board = createBoard({ demo: params.has('demo'), key: () => workspace.key(), give: (text, project) => workspace.give(text, project), onData: b => { pending = b?.decisions.length ?? 0; document.getElementById('b-board').dataset.count = pending || ''; drawWall(); wake(); } });
const openBoard = () => board.open();
document.getElementById('b-board').onclick = openBoard;
const queue = createQueue({ demo: params.has('demo'), session: () => workspace.session(), give: (text, project) => workspace.give(text, project) });
const findings = createFindings({ demo: params.has('demo'), key: () => workspace.key(), give: (text, project) => workspace.give(text, project), current: () => workspace.project(), queue });
createAway({ demo: params.has('demo'), key: () => workspace.key(), go: id => workspace.show(id), onOff: text => workspace.say(text) });
const projectOfTab = term => workspace.tabs().find(t => t.id === term)?.projectId ?? '';
// the new tab arrives with the next list from the server
const openTab = async id => { for (let i = 0; i < 40 && !workspace.tabs().some(t => t.id === id); i++) await new Promise(r => setTimeout(r, 100)); workspace.pick(id); };
const play = createPlay({ demo: params.has('demo'), key: () => workspace.key(), current: () => workspace.project(), open: openTab });
const album = createAlbum({ demo: params.has('demo'), key: () => workspace.key(), current: () => workspace.project() });
createUpdateNotice({ demo: params.has('demo'), key: () => workspace.key() });
document.getElementById('b-play').onclick = () => play.show();
document.getElementById('b-album').onclick = () => album.open();
report = createReport({ go: term => workspace.pick(term), addFinding: term => { if (term) workspace.pick(term); findings.open(); }, playGame: term => play.now(projectOfTab(term)).catch(e => workspace.say(e.message)), playHint: term => play.peek(projectOfTab(term)) });
refresh();
document.getElementById('b-finding').onclick = () => findings.open();
addEventListener('keydown', e => {
  if (e.code !== 'KeyT' || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('#dock, dialog, input, textarea')) return;
  e.preventDefault(); findings.open();
});
const ideas = createIdeas({ queue, demo: params.has('demo'), key: () => workspace.key(), give: (text, project) => workspace.give(text, project), current: () => workspace.project() });
document.getElementById('b-idea').onclick = () => ideas.open();
addEventListener('keydown', e => {
  if (e.code !== 'KeyI' || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('#dock, dialog, input, textarea')) return;
  e.preventDefault(); ideas.open();
});
addEventListener('keydown', e => {
  if (e.code !== 'KeyP' || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('#dock, dialog, input, textarea')) return;
  e.preventDefault(); openBoard();
});
const soundButton = document.getElementById('b-sound');
const showSound = () => { soundButton.setAttribute('aria-pressed', soundOn()); };
soundButton.onclick = () => { setSound(!soundOn()); showSound(); };
showSound();
// arrive with a gentle glide from further out
controls.target.copy(goal.target);
camera.position.copy(goal.pos).sub(goal.target).multiplyScalar(params.has('demo') ? 1 : 1.5).add(goal.target);
goal.active = true;
if (params.has('demo')) {
  document.getElementById('demo').hidden = false;
  ui.link(true);
  startDemo(onState);
} else {
  const source = new EventSource(`events?key=${workspace.key()}`);
  source.onopen = () => ui.link(true);
  source.addEventListener('terms', e => workspace.update(JSON.parse(e.data)));
  source.addEventListener('mirror', e => workspace.mirrored(JSON.parse(e.data)));
  source.onerror = () => ui.link(false);
  source.onmessage = e => onState(JSON.parse(e.data));
}
if (params.get('focus') in office.desks) select(params.get('focus'), true);
if (params.has('board')) openBoard();
const tour = createTour(), guide = createGuide();
document.getElementById('help-guide').onclick = () => { document.getElementById('help').close(); guide.start(); };
addEventListener('keydown', e => {
  if (e.key !== '?' || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('#dock, dialog, input, textarea, #tour')) return;
  e.preventDefault(); guide.start();
});
document.getElementById('help-tour').onclick = () => { document.getElementById('help').close(); tour.start(); };
// the first visit, or whoever asks for it in the address
if (params.has('tour')) tour.start();
else if (!params.has('demo') && !tour.seen()) setTimeout(() => tour.start(), 1500);
if (params.has('demo') && params.has('celebrate')) setTimeout(() => board.celebrate(), 2500);
setInterval(() => { if (shown) { ui.render(shown, skew, full); card.render(shown, skew); } }, 1000);

// ?perf=1 exposes frame timings for measurement
const perf = params.has('perf') ? (window.__perf = { cpu: [], gap: [], calls: 0, tris: 0, camera, controls, renderer }) : null;
if (perf) renderer.info.autoReset = false;

const projected = new THREE.Vector3();
let last = 0, lastAnim = 0, lastScreen = 0, lastShadow = 0, time = 0;
// ambient motion: poses, screens, lights and shadows
function animate(now) {
  const dt = Math.min(.1, (now - lastAnim) / 1000);
  lastAnim = now; time += dt;
  office.clock(new Date());
  office.tick(time, camera);
  const screens = now - lastScreen > 140;
  if (screens) lastScreen = now;
  if (now - lastShadow > 2000) { lastShadow = now; renderer.shadowMap.needsUpdate = true; } // seated people barely move their shadows
  for (const { id, color, sitter } of sitters) {
    const a = state?.agents[id] || { mode: 'idle', kind: 'idle' }, desk = office.desks[id];
    sitter.update(time, dt, a.mode);
    const on = a.mode !== 'idle', k = Math.min(1, dt * 5);
    const ringColor = a.mode === 'waiting' ? '#ffc247' : color;
    desk.ring.material.color.set(ringColor); desk.halo.material.color.set(ringColor);
    desk.ring.material.opacity += ((on ? .75 + Math.sin(time * 3) * .2 : 0) - desk.ring.material.opacity) * k;
    desk.halo.material.opacity += ((on ? .32 : 0) - desk.halo.material.opacity) * k;
    desk.pool.material.opacity += ((on ? .5 : .07) - desk.pool.material.opacity) * k;
    desk.shade.material.emissiveIntensity += ((on ? 1.6 : .12) - desk.shade.material.emissiveIntensity) * k;
    if (screens) for (const s of desk.screens) drawScreen(s, a.mode, a.kind, color, time);
  }
}

const placed = [];
function placeTags() {
  const list = ROLES.map(r => {
    office.desks[r.id].group.localToWorld(projected.set(0, 1.85, 0)).project(camera);
    return { tag: ui.tags[r.id].tag, x: (projected.x + 1) / 2 * innerWidth, y: (1 - projected.y) / 2 * innerHeight };
  }).sort((a, b) => b.y - a.y);
  placed.length = 0;
  for (const t of list) {
    const card = t.tag.firstChild, w = card.offsetWidth, h = card.offsetHeight + 7;
    if (w) { // lift a card above any card it would cover
      for (let tries = 0; tries < 6; tries++) {
        const hit = placed.find(p => Math.abs(p.x - t.x) < (p.w + w) / 2 + 3 && t.y > p.y - p.h - 2 && t.y - h < p.y + 2);
        if (!hit) break;
        t.y = hit.y - hit.h - 3;
      }
      placed.push({ x: t.x, y: t.y, w, h });
    }
    t.tag.style.transform = `translate(${Math.round(t.x)}px, ${Math.round(t.y)}px) translate(-50%, -100%)`;
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const moving = goal.active || now < busyUntil;
  if (workspace?.layout === 'terminal') return;
  // typing in the terminal keeps the office calm
  // in the background the office barely ticks: the PC is busy with something else
  frameGap = !document.hasFocus() ? 500 : busyAgents() && !document.activeElement?.closest('#dock') ? 98 : 190;
  if (!moving && now - last < frameGap) return;
  const gap = now - last, started = performance.now();
  const dt = Math.min(.1, gap / 1000); last = now;
  if (perf) renderer.info.reset();
  if (goal.active) {
    const k = 1 - Math.pow(.06, dt);
    camera.position.lerp(goal.pos, k); controls.target.lerp(goal.target, k);
    if (camera.position.distanceTo(goal.pos) < .02) goal.active = false;
  }
  controls.update();
  // characters, screens and lights keep their own 30 Hz clock, independent of the camera
  if (now - lastAnim >= (moving ? 31 : frameGap)) animate(now);
  composer.render();
  document.body.classList.toggle('far', camera.position.distanceTo(controls.target) > 75);
  placeTags();
  if (perf) {
    perf.calls = renderer.info.render.calls; perf.tris = renderer.info.render.triangles;
    perf.gap.push(gap); perf.cpu.push(performance.now() - started);
    if (perf.gap.length > (perf.max || 600)) { perf.gap.shift(); perf.cpu.shift(); }
  }
}
requestAnimationFrame(frame);
const loading = document.getElementById('loading');
loading.classList.add('done');
setTimeout(() => loading.remove(), 700);
