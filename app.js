"use strict";
/* 색칠놀이 — 티니핑 도안 색칠 웹앱(가족용). 칠한 그림은 기기 안(IndexedDB)에만 저장한다. */

const $ = (id) => document.getElementById(id);

/* ── 아이콘(선 아이콘) ── */
const IC = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  redo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>',
  ref: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  clear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/></svg>',
  save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};
// 도구 아이콘: --c 자리는 지금 고른 색
const TOOLS = [
  { id: "pencil", name: "색연필", size: 0.75, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M8 32l3-9 17-17 6 6-17 17z" fill="#F6E3C6" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M28 6l6 6 2-2a2 2 0 0 0 0-3l-3-3a2 2 0 0 0-3 0z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6"/><path d="M8 32l3-9 6 6z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/></svg>' },
  { id: "crayon", name: "크레파스", size: 1.25, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M9 31l2-7 15-15 6 6-15 15z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 20l6 6M19 16l6 6" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M9 31l2-7 5 5z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/></svg>' },
  { id: "pen", name: "사인펜", size: 0.6, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M12 28l14-14 5 5-14 14z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M26 14l4-4a2.5 2.5 0 0 1 3.5 0l1.5 1.5a2.5 2.5 0 0 1 0 3.5l-4 4z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6"/><path d="M12 28l-4 6 6-4z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/></svg>' },
  { id: "marker", name: "형광펜", size: 1.7, alpha: 0.45,
    svg: '<svg viewBox="0 0 40 40"><path d="M14 26l12-12 6 6-12 12z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 26l-6 2 2 4 4 0 6-4z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><rect x="25" y="6" width="9" height="8" rx="2" transform="rotate(45 29.5 10)" fill="var(--c)" stroke="#6B5048" stroke-width="1.6"/></svg>' },
  { id: "glitter", name: "반짝이", size: 1.6, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M18 5l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="var(--c)" stroke="#6B5048" stroke-width="1.4" stroke-linejoin="round"/><path d="M31 24l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="var(--c)" stroke="#6B5048" stroke-width="1.2" stroke-linejoin="round"/><circle cx="9" cy="31" r="2.2" fill="var(--c)" stroke="#6B5048" stroke-width="1.2"/></svg>' },
  { id: "fill", name: "물감통", size: 0, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M7 17l11-11 13 13-11 11a3 3 0 0 1-4 0l-9-9a3 3 0 0 1 0-4z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.5 20h22l-9.5 10a3 3 0 0 1-4 0z" fill="var(--c)"/><path d="M33 22c2 3 3 5 3 6.5a3 3 0 0 1-6 0c0-1.5 1-3.5 3-6.5z" fill="var(--c)" stroke="#6B5048" stroke-width="1.4"/></svg>' },
  { id: "eraser", name: "지우개", size: 1.6, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M6 25l14-14 12 12-9 9h-8z" fill="#FFD6E3" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 25l7 7h2l6-6-8-8z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M23 32h11" stroke="#6B5048" stroke-width="1.6" stroke-linecap="round"/></svg>' },
];
const COLORS = ["#E53935", "#FF7043", "#FB8C00", "#FDD835", "#FFF176", "#9CCC65", "#43A047", "#80CBC4",
  "#4FC3F7", "#1E88E5", "#3949AB", "#8E24AA", "#CE93D8", "#F06292", "#D81B60", "#F8BBD0",
  "#FFCCBC", "#F2C9A0", "#A1887F", "#6D4C41", "#9E9E9E", "#212121", "#FFFFFF", "#D4AF37"];
const SIZES = [14, 26, 44, 70];   // 캔버스 픽셀(도안 높이 1600 기준, 휴대폰에선 약 1/4로 보임)

const st = { tool: "pencil", color: "#F06292", size: 1, page: null };
try { Object.assign(st, JSON.parse(localStorage.getItem("coloring.pref") || "{}")); } catch (e) {}
const savePref = () => localStorage.setItem("coloring.pref", JSON.stringify({ tool: st.tool, color: st.color, size: st.size }));

/* ── 저장소(IndexedDB) ── */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((ok, no) => {
      const r = indexedDB.open("coloring", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("works");
      r.onsuccess = () => ok(this.db = r.result);
      r.onerror = () => no(r.error);
    });
  },
  async get(k) { const d = await this.open(); return new Promise((ok) => { const q = d.transaction("works").objectStore("works").get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); },
  async put(k, v) { const d = await this.open(); return new Promise((ok) => { const t = d.transaction("works", "readwrite"); t.objectStore("works").put(v, k); t.oncomplete = ok; t.onerror = ok; }); },
  async del(k) { const d = await this.open(); return new Promise((ok) => { const t = d.transaction("works", "readwrite"); t.objectStore("works").delete(k); t.oncomplete = ok; t.onerror = ok; }); },
  async keys() { const d = await this.open(); return new Promise((ok) => { const q = d.transaction("works").objectStore("works").getAllKeys(); q.onsuccess = () => ok(q.result || []); q.onerror = () => ok([]); }); },
};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ── 도안 고르기 ── */
let PAGES = [], tab = "all";
const thumbURL = {};
async function loadPages() {
  PAGES = await (await fetch("pages.json")).json();
  $("cntAll").textContent = PAGES.length;
  await renderGrid();
}
async function renderGrid() {
  const keys = new Set(await DB.keys());
  $("cntMine").textContent = keys.size || "";
  const list = tab === "all" ? PAGES : PAGES.filter((p) => keys.has(p.id));
  const g = $("grid");
  g.innerHTML = "";
  for (const p of list) {
    const b = document.createElement("button");
    b.className = "card-p";
    const im = document.createElement("img");
    im.loading = "lazy";
    im.alt = "";
    if (keys.has(p.id)) {
      const w = await DB.get(p.id);
      if (w && w.thumb) { if (thumbURL[p.id]) URL.revokeObjectURL(thumbURL[p.id]); thumbURL[p.id] = URL.createObjectURL(w.thumb); im.src = thumbURL[p.id]; }
      else im.src = `img/thumb/${p.id}.jpg`;
    } else im.src = `img/thumb/${p.id}.jpg`;
    const nm = document.createElement("b");
    nm.textContent = p.name;
    if (keys.has(p.id)) { const d = document.createElement("i"); d.className = "dot"; nm.appendChild(d); }
    b.append(im, nm);
    b.onclick = () => openPage(p);
    g.appendChild(b);
  }
  $("empty").hidden = list.length > 0;
}
document.querySelectorAll(".tab").forEach((t) => t.onclick = () => {
  tab = t.dataset.tab;
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === t));
  renderGrid();
});

/* ── 색칠 화면 ── */
const cPaint = $("cPaint"), cStroke = $("cStroke"), imgLine = $("imgLine"), stage = $("stage"), area = $("area");
const pctx = cPaint.getContext("2d", { willReadFrequently: true });
const sctx = cStroke.getContext("2d");
let W = 0, H = 0, barrier = null;
const view = { s: 1, tx: 0, ty: 0, fit: 1 };
let undoStack = [], redoStack = [], dirty = false, saveTimer = null;

function buildChrome() {
  for (const [id, k] of [["bBack", "back"], ["bUndo", "undo"], ["bRedo", "redo"], ["bRef", "ref"], ["bClear", "clear"], ["bSave", "save"], ["bFit", "fit"]]) $(id).innerHTML = IC[k];
  const tb = $("tools");
  tb.innerHTML = "";
  for (const t of TOOLS) {
    const b = document.createElement("button");
    b.className = "tool";
    b.dataset.tool = t.id;
    b.innerHTML = t.svg + `<span>${t.name}</span>`;
    b.onclick = () => { st.tool = t.id; savePref(); syncChrome(); };
    tb.appendChild(b);
  }
  const pal = $("palette");
  pal.innerHTML = "";
  for (const c of COLORS) {
    const b = document.createElement("button");
    b.className = "sw";
    b.style.background = c;
    b.dataset.c = c;
    b.setAttribute("aria-label", c);
    b.onclick = () => { st.color = c; if (st.tool === "eraser") st.tool = "pencil"; savePref(); syncChrome(); };
    pal.appendChild(b);
  }
  const rb = document.createElement("label");
  rb.className = "sw rainbow";
  rb.innerHTML = '<input type="color" aria-label="다른 색">';
  rb.querySelector("input").oninput = (e) => { st.color = e.target.value.toUpperCase(); if (st.tool === "eraser") st.tool = "pencil"; savePref(); syncChrome(); };
  pal.appendChild(rb);
  const sz = $("sizes");
  sz.innerHTML = "";
  SIZES.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "sz";
    b.setAttribute("aria-label", `굵기 ${i + 1}`);
    const d = 6 + i * 6;
    b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>`;
    b.onclick = () => { st.size = i; savePref(); syncChrome(); };
    sz.appendChild(b);
  });
}
function syncChrome() {
  document.querySelectorAll(".tool").forEach((b) => b.classList.toggle("on", b.dataset.tool === st.tool));
  document.querySelectorAll(".sw[data-c]").forEach((b) => b.classList.toggle("on", b.dataset.c === st.color && st.tool !== "eraser"));
  const custom = !COLORS.includes(st.color);
  const rb = document.querySelector(".sw.rainbow");
  if (rb) { rb.classList.toggle("on", custom && st.tool !== "eraser"); rb.style.background = custom ? st.color : ""; }
  document.querySelectorAll(".sz").forEach((b, i) => b.classList.toggle("on", i === st.size));
  document.querySelectorAll(".sz i").forEach((i) => i.style.background = st.tool === "eraser" ? "#B9A3AE" : st.color);
  $("tools").style.setProperty("--c", st.color);
  $("sizes").style.opacity = st.tool === "fill" ? 0.35 : 1;
  $("bUndo").classList.toggle("off", !undoStack.length);
  $("bRedo").classList.toggle("off", !redoStack.length);
}

async function openPage(p) {
  st.page = p;
  $("title").textContent = p.name;
  $("gallery").hidden = true;
  $("paint").hidden = false;
  undoStack = []; redoStack = []; dirty = false;
  W = p.w; H = p.h;
  for (const c of [cPaint, cStroke]) { c.width = W; c.height = H; }
  stage.style.width = W + "px";
  stage.style.height = H + "px";
  pctx.clearRect(0, 0, W, H);
  barrier = null;
  imgLine.src = `img/line/${p.id}.png`;
  await imgLine.decode().catch(() => {});
  buildBarrier();
  const w = await DB.get(p.id);
  if (w && w.paint) {
    const bmp = await createImageBitmap(w.paint).catch(() => null);
    if (bmp) pctx.drawImage(bmp, 0, 0, W, H);
  }
  $("refImg").src = p.ref ? `img/ref/${p.id}.jpg` : "";
  $("bRef").hidden = !p.ref;
  fitView();
  syncChrome();
}
function buildBarrier() {
  // 물감통이 넘지 못하는 선: 선 그림의 불투명도
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(imgLine, 0, 0, W, H);
  const a = x.getImageData(0, 0, W, H).data;
  barrier = new Uint8Array(W * H);
  for (let i = 0, j = 3; i < barrier.length; i++, j += 4) barrier[i] = a[j] > 110 ? 1 : 0;
}

/* 보기(확대·이동) */
function fitView() {
  const r = area.getBoundingClientRect();
  const s = Math.min((r.width - 16) / W, (r.height - 16) / H);
  view.fit = s; view.s = s;
  view.tx = (r.width - W * s) / 2; view.ty = (r.height - H * s) / 2;
  applyView();
}
function applyView() {
  stage.style.transform = `translate(${view.tx}px,${view.ty}px) scale(${view.s})`;
  $("bFit").hidden = Math.abs(view.s - view.fit) < 0.01 * view.fit;
}
window.addEventListener("resize", () => { if (!$("paint").hidden && W) fitView(); });
$("bFit").onclick = fitView;

/* 결 무늬(색연필·크레파스) */
const patCache = new Map();
function grain(tool, color) {
  const key = tool + color;
  if (patCache.has(key)) return patCache.get(key);
  const cell = tool === "crayon" ? 3 : 2, n = 40, dens = tool === "crayon" ? 0.72 : 0.6;
  const c = document.createElement("canvas");
  c.width = c.height = n * cell;
  const x = c.getContext("2d");
  x.fillStyle = color;
  for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) {
    let p = Math.random();
    if (tool === "crayon") p -= (Math.sin(yy * 0.9) * 0.12);   // 크레파스 가로 결
    if (p < dens) x.fillRect(xx * cell, yy * cell, cell, cell);
  }
  const pat = sctx.createPattern(c, "repeat");
  patCache.set(key, pat);
  return pat;
}

/* 그리기 */
const toolOf = (id) => TOOLS.find((t) => t.id === id);
let stroke = null;      // {tool,last,bbox,before}
function canvasPt(e) {
  const r = stage.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
function grow(bb, x, y, pad) {
  bb.x0 = Math.min(bb.x0, x - pad); bb.y0 = Math.min(bb.y0, y - pad);
  bb.x1 = Math.max(bb.x1, x + pad); bb.y1 = Math.max(bb.y1, y + pad);
}
function strokeWidth() { return SIZES[st.size] * toolOf(st.tool).size; }
function beginStroke(p) {
  const t = toolOf(st.tool);
  stroke = { tool: t, last: p, mid: p, bbox: { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, w: strokeWidth(),
    before: pctx.getImageData(0, 0, W, H) };
  cStroke.style.opacity = t.alpha;
  sctx.clearRect(0, 0, W, H);
  drawSeg(p, p, p);
}
function drawSeg(a, b, c) {
  // a→c 를 b 를 조절점으로 하는 곡선(부드럽게)
  const t = stroke.tool, w = stroke.w;
  grow(stroke.bbox, c.x, c.y, w + 6); grow(stroke.bbox, a.x, a.y, w + 6);
  if (t.id === "glitter") return glitter(a, c, w);
  const ctx = t.id === "eraser" ? pctx : sctx;
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = w;
  if (t.id === "eraser") { ctx.globalCompositeOperation = "destination-out"; ctx.strokeStyle = "#000"; }
  else if (t.id === "pencil" || t.id === "crayon") ctx.strokeStyle = grain(t.id, st.color);
  else ctx.strokeStyle = st.color;
  if (t.id === "marker") ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(b.x, b.y, c.x, c.y);
  ctx.stroke();
  if (t.id === "crayon") {      // 가장자리 거칠게
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = w * 1.15;
    ctx.strokeStyle = grain("crayon", st.color);
    ctx.stroke();
  }
  ctx.restore();
}
function glitter(a, c, w) {
  const d = Math.hypot(c.x - a.x, c.y - a.y);
  // 굵기에 비례한 크기의 알갱이를 촘촘히(한 번 지날 때 띠의 절반쯤 덮게)
  const n = Math.max(6, Math.round(d * w / 90) + 4);
  for (let i = 0; i < n; i++) {
    const t = Math.random(), x = a.x + (c.x - a.x) * t, y = a.y + (c.y - a.y) * t;
    const ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * w / 2;
    const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
    const k = Math.random();
    sctx.fillStyle = k < 0.15 ? "#FFFFFF" : k < 0.32 ? shade(st.color, 0.45) : k < 0.5 ? shade(st.color, -0.3) : st.color;
    if (Math.random() < 0.1) star(px, py, w * (0.12 + Math.random() * 0.12));
    else { sctx.beginPath(); sctx.arc(px, py, w * (0.03 + Math.random() * 0.05), 0, Math.PI * 2); sctx.fill(); }
  }
}
function star(x, y, r) {
  sctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr = i % 2 ? r * 0.3 : r, an = i * Math.PI / 4;
    sctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
  }
  sctx.closePath(); sctx.fill();
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function moveStroke(p) {
  const m = { x: (stroke.last.x + p.x) / 2, y: (stroke.last.y + p.y) / 2 };
  drawSeg(stroke.mid, stroke.last, m);
  stroke.last = p; stroke.mid = m;
}
function endStroke() {
  if (!stroke) return;
  drawSeg(stroke.mid, stroke.last, stroke.last);
  if (stroke.tool.id !== "eraser") {
    pctx.save();
    pctx.globalAlpha = stroke.tool.alpha;
    pctx.drawImage(cStroke, 0, 0);
    pctx.restore();
  }
  sctx.clearRect(0, 0, W, H);
  pushUndo(stroke.before, stroke.bbox);
  stroke = null;
}
function cancelStroke() {
  if (!stroke) return;
  sctx.clearRect(0, 0, W, H);
  if (stroke.tool.id === "eraser") pctx.putImageData(stroke.before, 0, 0);
  stroke = null;
}

/* 되돌리기: 바뀐 사각형만 앞뒤로 보관 */
function clampBox(bb) {
  const x0 = Math.max(0, Math.floor(bb.x0)), y0 = Math.max(0, Math.floor(bb.y0));
  const x1 = Math.min(W, Math.ceil(bb.x1)), y1 = Math.min(H, Math.ceil(bb.y1));
  return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}
function cropImageData(full, b) {
  const out = new ImageData(b.w, b.h), s = full.data, d = out.data;
  for (let y = 0; y < b.h; y++) d.set(s.subarray(((b.y + y) * W + b.x) * 4, ((b.y + y) * W + b.x + b.w) * 4), y * b.w * 4);
  return out;
}
function pushUndo(beforeFull, bbox) {
  const b = clampBox(bbox);
  if (!b) return;
  undoStack.push({ b, before: cropImageData(beforeFull, b), after: pctx.getImageData(b.x, b.y, b.w, b.h) });
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  changed();
}
function changed() { dirty = true; syncChrome(); clearTimeout(saveTimer); saveTimer = setTimeout(saveWork, 1500); }
$("bUndo").onclick = () => { const u = undoStack.pop(); if (!u) return; pctx.putImageData(u.before, u.b.x, u.b.y); redoStack.push(u); changed(); };
$("bRedo").onclick = () => { const u = redoStack.pop(); if (!u) return; pctx.putImageData(u.after, u.b.x, u.b.y); undoStack.push(u); changed(); };

/* 물감통: 선으로 막힌 칸 채우기 */
function bucket(p) {
  let sx = Math.round(p.x), sy = Math.round(p.y);
  if (sx < 0 || sy < 0 || sx >= W || sy >= H || !barrier) return;
  if (barrier[sy * W + sx]) {      // 선 위를 눌렀으면 가까운 빈칸
    let found = false;
    for (let r = 1; r <= 8 && !found; r++) for (let dy = -r; dy <= r && !found; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = sx + dx, y = sy + dy;
      if (x >= 0 && y >= 0 && x < W && y < H && !barrier[y * W + x]) { sx = x; sy = y; found = true; break; }
    }
    if (!found) return;
  }
  const mask = new Uint8Array(W * H);
  const stack = [sx, sy];
  let x0 = sx, x1 = sx, y0 = sy, y1 = sy;
  while (stack.length) {
    const y = stack.pop(), x = stack.pop();
    let l = x, r = x;
    const row = y * W;
    if (mask[row + x]) continue;
    while (l > 0 && !barrier[row + l - 1] && !mask[row + l - 1]) l--;
    while (r < W - 1 && !barrier[row + r + 1] && !mask[row + r + 1]) r++;
    for (let i = l; i <= r; i++) mask[row + i] = 1;
    if (l < x0) x0 = l; if (r > x1) x1 = r; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const ny of [y - 1, y + 1]) {
      if (ny < 0 || ny >= H) continue;
      const nr = ny * W;
      let i = l;
      while (i <= r) {
        if (!barrier[nr + i] && !mask[nr + i]) {
          stack.push(i, ny);
          while (i <= r && !barrier[nr + i] && !mask[nr + i]) i++;
        } else i++;
      }
    }
  }
  // 선 밑으로 2px 더 칠해 흰 틈 없애기
  const pad = 3;
  const b = clampBox({ x0: x0 - pad, y0: y0 - pad, x1: x1 + pad + 1, y1: y1 + pad + 1 });
  const before = pctx.getImageData(b.x, b.y, b.w, b.h);
  const img = new ImageData(new Uint8ClampedArray(before.data), b.w, b.h);
  const n = parseInt(st.color.slice(1), 16), R = n >> 16, G = (n >> 8) & 255, B = n & 255;
  const d = img.data;
  for (let yy = 0; yy < b.h; yy++) {
    const gy = b.y + yy;
    for (let xx = 0; xx < b.w; xx++) {
      const gx = b.x + xx;
      let hit = mask[gy * W + gx];
      if (!hit) {
        for (let dy = -2; dy <= 2 && !hit; dy++) {
          const yy2 = gy + dy;
          if (yy2 < 0 || yy2 >= H) continue;
          for (let dx = -2; dx <= 2; dx++) {
            const xx2 = gx + dx;
            if (xx2 >= 0 && xx2 < W && mask[yy2 * W + xx2]) { hit = 1; break; }
          }
        }
      }
      if (hit) { const k = (yy * b.w + xx) * 4; d[k] = R; d[k + 1] = G; d[k + 2] = B; d[k + 3] = 255; }
    }
  }
  pctx.putImageData(img, b.x, b.y);
  undoStack.push({ b, before, after: img });
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  changed();
}

/* 손가락: 한 손가락 = 칠하기, 두 손가락 = 확대·이동 */
const ptrs = new Map();
let mode = "idle", pinch = null, downAt = null;
area.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".fit")) return;
  area.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ptrs.size === 1) {
    downAt = { x: e.clientX, y: e.clientY, t: Date.now() };
    if (st.tool === "fill") mode = "tap";
    else { mode = "draw"; beginStroke(canvasPt(e)); }
  } else if (ptrs.size === 2) {
    cancelStroke();
    mode = "pinch";
    const [a, b] = [...ptrs.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: view.s, tx: view.tx, ty: view.ty };
  }
});
area.addEventListener("pointermove", (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (mode === "draw" && stroke) {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) moveStroke(canvasPt(ev));
  } else if (mode === "pinch" && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const r = area.getBoundingClientRect();
    let s = pinch.s * d / pinch.d;
    s = Math.max(view.fit * 0.8, Math.min(view.fit * 8, s));
    // 두 손가락 가운데 점이 같은 그림 위치에 머물게
    const cx = (pinch.mx - r.left - pinch.tx) / pinch.s, cy = (pinch.my - r.top - pinch.ty) / pinch.s;
    view.s = s; view.tx = mx - r.left - cx * s; view.ty = my - r.top - cy * s;
    applyView();
  }
});
function up(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (mode === "draw") { endStroke(); mode = "idle"; }
  else if (mode === "tap") {
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 12) bucket(canvasPt(e));
    mode = "idle";
  } else if (mode === "pinch" && ptrs.size === 0) mode = "idle";
}
area.addEventListener("pointerup", up);
area.addEventListener("pointercancel", (e) => { if (mode === "draw") cancelStroke(); ptrs.delete(e.pointerId); if (!ptrs.size) mode = "idle"; });
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });

/* 저장 */
async function saveWork() {
  if (!st.page || !dirty) return;
  dirty = false;
  const pid = st.page.id;
  const paint = await new Promise((ok) => cPaint.toBlob(ok, "image/png"));
  const th = document.createElement("canvas");
  th.width = 240; th.height = Math.round(240 * H / W);
  const x = th.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, th.width, th.height);
  x.drawImage(cPaint, 0, 0, th.width, th.height);
  x.drawImage(imgLine, 0, 0, th.width, th.height);
  const thumb = await new Promise((ok) => th.toBlob(ok, "image/jpeg", 0.85));
  await DB.put(pid, { paint, thumb, t: Date.now() });
}
function composite() {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.drawImage(cPaint, 0, 0);
  x.drawImage(imgLine, 0, 0, W, H);
  return c;
}
$("bSave").onclick = async () => {
  await saveWork();
  const blob = await new Promise((ok) => composite().toBlob(ok, "image/png"));
  const file = new File([blob], `${st.page.name}.png`, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (e) {}
  } else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("저장했어요");
  }
};
$("bBack").onclick = async () => {
  clearTimeout(saveTimer);
  await saveWork();
  $("paint").hidden = true;
  $("gallery").hidden = false;
  renderGrid();
};
$("bRef").onclick = () => $("refBox").hidden = false;
$("refBox").onclick = () => $("refBox").hidden = true;
$("bClear").onclick = () => ask("처음부터 다시 칠할까요?", async () => {
  const before = pctx.getImageData(0, 0, W, H);
  pctx.clearRect(0, 0, W, H);
  pushUndo(before, { x0: 0, y0: 0, x1: W, y1: H });
});
function ask(text, yes) {
  $("askText").textContent = text;
  $("ask").hidden = false;
  $("askYes").onclick = () => { $("ask").hidden = true; yes(); };
  $("askNo").onclick = () => { $("ask").hidden = true; };
}
let toastT;
function toast(t) { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2000); }
document.addEventListener("visibilitychange", () => { if (document.hidden) saveWork(); });

buildChrome();
syncChrome();
loadPages();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
