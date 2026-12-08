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
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};
// 도구 아이콘: --c 자리는 지금 고른 색
const TOOLS = [
  { id: "glitter", name: "반짝펜", size: 1.6, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M18 5l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="var(--c)" stroke="#6B5048" stroke-width="1.4" stroke-linejoin="round"/><path d="M31 24l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="var(--c)" stroke="#6B5048" stroke-width="1.2" stroke-linejoin="round"/><circle cx="9" cy="31" r="2.2" fill="var(--c)" stroke="#6B5048" stroke-width="1.2"/></svg>' },
  { id: "pen", name: "펜", size: 0.7, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M12 28l14-14 5 5-14 14z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M26 14l4-4a2.5 2.5 0 0 1 3.5 0l1.5 1.5a2.5 2.5 0 0 1 0 3.5l-4 4z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6"/><path d="M12 28l-4 6 6-4z" fill="var(--c)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/></svg>' },
  { id: "rainbow", name: "무지개펜", size: 0.8, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><defs><linearGradient id="rbg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FF4B4B"/><stop offset=".2" stop-color="#FF9F1C"/><stop offset=".4" stop-color="#FFE14D"/><stop offset=".6" stop-color="#4CD964"/><stop offset=".8" stop-color="#3FA9F5"/><stop offset="1" stop-color="#9B59F6"/></linearGradient></defs><path d="M12 28l14-14 5 5-14 14z" fill="url(#rbg)" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M26 14l4-4a2.5 2.5 0 0 1 3.5 0l1.5 1.5a2.5 2.5 0 0 1 0 3.5l-4 4z" fill="#fff" stroke="#6B5048" stroke-width="1.6"/><path d="M12 28l-4 6 6-4z" fill="#FF4B4B" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/></svg>' },
  { id: "fill", name: "페인트", size: 0, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M7 17l11-11 13 13-11 11a3 3 0 0 1-4 0l-9-9a3 3 0 0 1 0-4z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.5 20h22l-9.5 10a3 3 0 0 1-4 0z" fill="var(--c)"/><path d="M33 22c2 3 3 5 3 6.5a3 3 0 0 1-6 0c0-1.5 1-3.5 3-6.5z" fill="var(--c)" stroke="#6B5048" stroke-width="1.4"/></svg>' },
  { id: "eraser", name: "지우개", size: 1.6, alpha: 1,
    svg: '<svg viewBox="0 0 40 40"><path d="M6 25l14-14 12 12-9 9h-8z" fill="#FFD6E3" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 25l7 7h2l6-6-8-8z" fill="#fff" stroke="#6B5048" stroke-width="1.6" stroke-linejoin="round"/><path d="M23 32h11" stroke="#6B5048" stroke-width="1.6" stroke-linecap="round"/></svg>' },
];
const COLORS = ["#E53935", "#FF7043", "#FB8C00", "#FDD835", "#FFF176", "#9CCC65", "#43A047", "#80CBC4",
  "#4FC3F7", "#1E88E5", "#3949AB", "#8E24AA", "#CE93D8", "#F06292", "#D81B60", "#F8BBD0",
  "#FFCCBC", "#F2C9A0", "#A1887F", "#6D4C41", "#9E9E9E", "#212121", "#FFFFFF", "#D4AF37"];
const SIZES = [14, 26, 44, 70];   // 캔버스 픽셀(도안 높이 1600 기준, 휴대폰에선 약 1/4로 보임)

const st = { tool: "pen", color: "#F06292", size: 1, page: null };
try { Object.assign(st, JSON.parse(localStorage.getItem("coloring.pref") || "{}")); } catch (e) {}
if (!TOOLS.some((t) => t.id === st.tool)) st.tool = "pen";      // 없앤 도구(색연필 등)를 쓰던 사람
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

/* ── 도안 고르기: 첫 화면 = 종류, 누르면 그 종류 도안 ── */
const CATS = [["tinyping", "티니핑"], ["princess", "공주"], ["unicorn", "유니콘"], ["pet", "고양이 강아지 토끼"], ["sea", "바다 동물"],
  ["dinosaur", "공룡"], ["flower", "꽃 나비 곤충"], ["vehicle", "비행기 기차"], ["etc", "기타"]];
// 장 수가 적은 종류는 '기타' 한 묶음으로
const ETC = new Set(["car", "robot", "cake", "fruit", "flag", "number"]);
const catOf = (p) => { const c = p.cat || "tinyping"; return ETC.has(c) ? "etc" : c; };
let PAGES = [], tab = "all", cat = null;
const thumbURL = {};
async function loadPages() {
  PAGES = await (await fetch("pages.json")).json();
  await renderGrid();
}
function card(cls, label, onclick) {
  const b = document.createElement("button");
  b.className = cls;
  b.setAttribute("aria-label", label);
  b.onclick = onclick;
  return b;
}
function img(src) { const im = document.createElement("img"); im.loading = "lazy"; im.alt = ""; im.src = src; return im; }
async function renderGrid() {
  const keys = new Set(await DB.keys());
  const g = $("grid");
  g.innerHTML = "";
  const home = tab === "all" && !cat;
  g.classList.toggle("cats", home);
  $("gBack").hidden = !(tab === "all" && cat);
  if (home) {
    for (const [id, name] of CATS) {
      const ps = PAGES.filter((p) => catOf(p) === id);
      if (!ps.length) continue;
      const b = card("card-c", name, () => { cat = id; renderGrid(); $("grid").scrollTop = 0; });
      const m = document.createElement("div");
      m.className = ps.length >= 4 ? "mosaic" : "mosaic one";
      for (const p of ps.slice(0, ps.length >= 4 ? 4 : 1)) m.appendChild(img(`img/thumb/${p.id}.jpg`));
      b.appendChild(m);
      if (ps.some((p) => keys.has(p.id))) { const d = document.createElement("i"); d.className = "dot"; b.appendChild(d); }
      g.appendChild(b);
    }
    return;
  }
  const list = tab === "all" ? PAGES.filter((p) => catOf(p) === cat) : PAGES.filter((p) => keys.has(p.id));
  for (const p of list) {
    const b = card("card-p", p.name, () => openPage(p));
    const im = img(`img/thumb/${p.id}.jpg`);
    if (keys.has(p.id)) {
      const w = await DB.get(p.id);
      if (w && w.thumb) { if (thumbURL[p.id]) URL.revokeObjectURL(thumbURL[p.id]); thumbURL[p.id] = URL.createObjectURL(w.thumb); im.src = thumbURL[p.id]; }
    }
    b.appendChild(im);
    if (keys.has(p.id)) { const d = document.createElement("i"); d.className = "dot"; b.appendChild(d); }
    g.appendChild(b);
  }
}
document.querySelectorAll(".tab").forEach((t) => t.onclick = () => {
  tab = t.dataset.tab;
  if (tab === "all") cat = null;
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === t));
  renderGrid();
});
$("gBack").onclick = () => { cat = null; renderGrid(); };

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
    b.innerHTML = t.svg;
    b.setAttribute("aria-label", t.name);
    b.title = t.name;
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
    b.onclick = () => { st.color = c; if (st.tool === "eraser" || st.tool === "rainbow") st.tool = "pen"; savePref(); syncChrome(); };
    pal.appendChild(b);
  }
  const rb = document.createElement("label");
  rb.className = "sw rainbow";
  rb.innerHTML = '<input type="color" aria-label="다른 색">';
  rb.querySelector("input").oninput = (e) => { st.color = e.target.value.toUpperCase(); if (st.tool === "eraser" || st.tool === "rainbow") st.tool = "pen"; savePref(); syncChrome(); };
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
  document.querySelectorAll(".sw[data-c]").forEach((b) => b.classList.toggle("on", b.dataset.c === st.color && st.tool !== "eraser" && st.tool !== "rainbow"));
  const custom = !COLORS.includes(st.color);
  const rb = document.querySelector(".sw.rainbow");
  if (rb) { rb.classList.toggle("on", custom && st.tool !== "eraser" && st.tool !== "rainbow"); rb.style.background = custom ? st.color : ""; }
  document.querySelectorAll(".sz").forEach((b, i) => b.classList.toggle("on", i === st.size));
  document.querySelectorAll(".sz i").forEach((i) => i.style.background = st.tool === "eraser" ? "#B9A3AE" : st.tool === "rainbow" ? "conic-gradient(#FF4B4B,#FFE14D,#4CD964,#3FA9F5,#9B59F6,#FF4B4B)" : st.color);
  $("tools").style.setProperty("--c", st.color);
  $("sizes").style.opacity = st.tool === "fill" ? 0.35 : 1;
  $("bUndo").classList.toggle("off", !undoStack.length);
  $("bRedo").classList.toggle("off", !redoStack.length);
}

async function openPage(p) {
  st.page = p;
  $("gallery").hidden = true;
  $("paint").hidden = false;
  undoStack = []; redoStack = []; dirty = false;
  W = p.w; H = p.h;
  for (const c of [cPaint, cStroke, cTw]) { c.width = W; c.height = H; }
  sparkles = [];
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
    if (Array.isArray(w.sp)) sparkles = w.sp;
  }
  $("refImg").src = p.ref ? `img/ref/${p.id}.jpg` : "";
  $("miniImg").src = $("refImg").src;
  $("bMini").hidden = !p.ref;
  $("bRef").hidden = !p.ref;
  fitView();
  syncChrome();
  kickTw();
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
// 애플펜슬 필압: 살살 = 가늘게, 꾹 = 굵게(급히 바뀌지 않게 부드럽게)
function pressureW(e) {
  if (!e || e.pointerType !== "pen" || !e.pressure) return 1;
  return 0.35 + 1.15 * Math.min(1, e.pressure);
}
// 빠르게 긋다 펜이 아주 잠깐 들렸다 바로 옆에 다시 닿으면(0.08초 안) 한 획으로 잇는다
const JOIN_MS = 80, JOIN_PX = 30;
let lastPen = null;
function beginStroke(p, e) {
  const t = toolOf(st.tool), pen = !!e && e.pointerType === "pen", j = lastPen;
  const join = pen && j && performance.now() - j.t < JOIN_MS && j.tool === t.id && j.color === st.color && j.size === st.size
    && undoStack.length === j.undoLen && Math.hypot(p.x - j.p.x, p.y - j.p.y) * view.s < JOIN_PX;
  lastPen = null;
  stroke = { tool: t, last: p, mid: p, bbox: { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }, base: strokeWidth(),
    pen, before: join ? j.before : pctx.getImageData(0, 0, W, H), sp: [], spB: sparkles };
  stroke.w = stroke.base * pressureW(e);
  cStroke.style.opacity = t.alpha;
  sctx.clearRect(0, 0, W, H);
  if (join) {
    undoStack.pop();                       // 앞 획과 합쳐서 되돌리기 한 번에
    stroke.bbox = { ...j.bbox }; stroke.spB = j.spB; stroke.hue = j.hue; stroke.w = j.w;
    drawSeg(j.p, j.p, p);                  // 들렸던 틈을 메움
  } else drawSeg(p, p, p);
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
  else if (t.id === "rainbow") {
    stroke.hue = ((stroke.hue ?? Math.random() * 360) + Math.hypot(c.x - a.x, c.y - a.y) * 0.45) % 360;
    ctx.strokeStyle = `hsl(${stroke.hue.toFixed(1)},92%,56%)`;
  } else ctx.strokeStyle = st.color;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(b.x, b.y, c.x, c.y);
  ctx.stroke();
  ctx.restore();
}
/* 반짝이: 색 젤 바탕 + 빛 받는 각도가 제각각인 금속 조각 + 깜빡이는 별빛(아래 twinkle) */
function glitter(a, c, w) {
  const d = Math.hypot(c.x - a.x, c.y - a.y);
  // 1) 젤 바탕(띠보다 조금 좁게 → 가장자리는 조각이 삐져나와 거칠게)
  sctx.save();
  sctx.lineCap = "round";
  sctx.lineWidth = w * 0.82;
  sctx.strokeStyle = shade(st.color, -0.08);
  sctx.beginPath(); sctx.moveTo(a.x, a.y); sctx.lineTo(c.x, c.y); sctx.stroke();
  sctx.restore();
  // 2) 금속 조각: 네모 조각을 돌려 촘촘히, 밝기를 조각마다 다르게(어두운 면~빛 받은 면)
  const fs = Math.max(2.2, w * 0.075);
  const n = Math.min(240, Math.ceil((d + fs) * w / (fs * fs) * 0.95));
  for (let i = 0; i < n; i++) {
    const t = Math.random(), x = a.x + (c.x - a.x) * t, y = a.y + (c.y - a.y) * t;
    const ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * w * 0.52;
    const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
    const k = Math.random();
    if (k < 0.08) sctx.fillStyle = "#FFFFFF";
    else {
      const L = Math.random() * 2 - 1, l = Math.sign(L) * Math.pow(Math.abs(L), 0.8);
      sctx.fillStyle = shade(st.color, l > 0 ? l * 0.85 : l * 0.6);
    }
    const s = fs * (0.6 + Math.random() * 0.8) / 2, an = Math.random() * Math.PI;
    const ux = Math.cos(an) * s, uy = Math.sin(an) * s;
    sctx.beginPath();
    sctx.moveTo(px + ux - uy, py + uy + ux); sctx.lineTo(px - ux - uy, py - uy + ux);
    sctx.lineTo(px - ux + uy, py - uy - ux); sctx.lineTo(px + ux + uy, py + uy - ux);
    sctx.closePath(); sctx.fill();
  }
  // 3) 별빛 자리(굵기의 절반 갈 때마다 하나)
  stroke.spAcc = (stroke.spAcc || 0) + d;
  const gap = Math.max(8, w * 0.5);
  if (!stroke.sp.length) stroke.spAcc = gap;
  while (stroke.spAcc >= gap) {
    stroke.spAcc -= gap;
    const t = Math.random(), ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * w * 0.42;
    stroke.sp.push({ x: Math.round(a.x + (c.x - a.x) * t + Math.cos(ang) * rr), y: Math.round(a.y + (c.y - a.y) * t + Math.sin(ang) * rr),
      r: Math.round(Math.max(7, w * (0.22 + Math.random() * 0.25))), ph: +(Math.random() * 6.28).toFixed(2),
      sp: +(1.6 + Math.random() * 2.6).toFixed(2), c: st.color });
  }
  kickTw();
}

/* 깜빡이는 별빛 — 칠한 그림과 따로 저장(빛만 켜졌다 꺼짐) */
const cTw = $("cTw"), tctx = cTw.getContext("2d");
let sparkles = [];
const MAX_SP = 1400;
const spriteCache = new Map();
function sprite(color) {
  if (spriteCache.has(color)) return spriteCache.get(color);
  const S = 64, h = S / 2, c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d");
  const n = parseInt(color.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const glow = x.createRadialGradient(h, h, 0, h, h, h * 0.55);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.25, `rgba(${Math.min(255, r + 120)},${Math.min(255, g + 120)},${Math.min(255, b + 120)},.8)`);
  glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = glow; x.fillRect(0, 0, S, S);
  // 네 갈래 빛줄기(가로세로 길게, 대각선 짧게)
  x.globalCompositeOperation = "lighter";
  for (const [len, wd, rot] of [[h, 2.2, 0], [h, 2.2, Math.PI / 2], [h * 0.45, 1.4, Math.PI / 4], [h * 0.45, 1.4, -Math.PI / 4]]) {
    x.save(); x.translate(h, h); x.rotate(rot);
    const lg = x.createLinearGradient(-len, 0, len, 0);
    lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,1)"); lg.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = lg;
    x.beginPath(); x.moveTo(-len, 0); x.lineTo(0, -wd); x.lineTo(len, 0); x.lineTo(0, wd); x.closePath(); x.fill();
    x.restore();
  }
  spriteCache.set(color, c);
  return c;
}
function drawSparkles(ctx, list, time, still) {
  for (const s of list) {
    let a;
    if (still) a = ((s.ph * 7919) % 1 + 1) % 1 < 0.35 ? 0.5 + ((s.ph * 104729) % 0.5) : 0;   // 사진: 일부만 고정
    else {
      const v = Math.sin(time * s.sp + s.ph);
      if (v < 0.55) continue;
      a = Math.pow((v - 0.55) / 0.45, 1.6);
    }
    if (a <= 0.02) continue;
    const r = s.r * (0.55 + 0.6 * a);
    ctx.globalAlpha = Math.min(1, a * 1.1);
    ctx.drawImage(sprite(s.c), s.x - r, s.y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;
}
let twRaf = 0, twLast = 0;
function twLoop(t) {
  twRaf = 0;
  const live = stroke && stroke.sp && stroke.sp.length ? sparkles.concat(stroke.sp) : sparkles;
  if ($("paint").hidden || document.hidden || !live.length) { tctx.clearRect(0, 0, W, H); return; }
  if (t - twLast > 40) {          // 초당 25번이면 충분
    twLast = t;
    tctx.clearRect(0, 0, W, H);
    drawSparkles(tctx, live, t / 1000, false);
  }
  twRaf = requestAnimationFrame(twLoop);
}
function kickTw() { if (!twRaf) twRaf = requestAnimationFrame(twLoop); }
// 칠한 데가 바뀌면(지우개·다른 펜으로 덮음·물감통) 그 자리 별빛은 끔
function dropSparkles(test) {
  const keep = sparkles.filter((s) => !test(s));
  if (keep.length !== sparkles.length) sparkles = keep;
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function moveStroke(p, e) {
  if (stroke.pen && st.tool !== "eraser") stroke.w = stroke.w * 0.6 + stroke.base * pressureW(e) * 0.4;
  const m = { x: (stroke.last.x + p.x) / 2, y: (stroke.last.y + p.y) / 2 };
  drawSeg(stroke.mid, stroke.last, m);
  stroke.last = p; stroke.mid = m;
}
function endStroke() {
  if (!stroke) return;
  drawSeg(stroke.mid, stroke.last, stroke.last);
  const id = stroke.tool.id, bb = clampBox(stroke.bbox);
  if (id !== "eraser") {
    pctx.save();
    pctx.globalAlpha = stroke.tool.alpha;
    pctx.drawImage(cStroke, 0, 0);
    pctx.restore();
  }
  if (bb && sparkles.length && id !== "glitter") {
    // 지우개로 지운 곳, 다른 펜으로 덮은 곳의 별빛은 끔
    const src = id === "eraser" ? pctx : sctx, dd = src.getImageData(bb.x, bb.y, bb.w, bb.h).data;
    dropSparkles((q) => {
      if (q.x < bb.x || q.y < bb.y || q.x >= bb.x + bb.w || q.y >= bb.y + bb.h) return false;
      const al = dd[((q.y - bb.y) * bb.w + (q.x - bb.x)) * 4 + 3];
      return id === "eraser" ? al < 40 : al > 100;
    });
  }
  if (stroke.sp.length) sparkles = sparkles.concat(stroke.sp).slice(-MAX_SP);
  sctx.clearRect(0, 0, W, H);
  pushUndo(stroke.before, stroke.bbox, stroke.spB);
  lastPenEnd = performance.now();
  lastPen = stroke.pen ? { t: lastPenEnd, p: stroke.last, before: stroke.before, bbox: { ...stroke.bbox }, spB: stroke.spB,
    hue: stroke.hue, w: stroke.w, tool: id, color: st.color, size: st.size, undoLen: undoStack.length } : null;
  stroke = null;
  kickTw();
}
let lastPenEnd = 0;
function cancelStroke() {
  if (!stroke) return;
  sctx.clearRect(0, 0, W, H);
  if (stroke.tool.id === "eraser") pctx.putImageData(stroke.before, 0, 0);
  stroke = null;
  kickTw();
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
function pushUndo(beforeFull, bbox, spB = sparkles) {
  const b = clampBox(bbox);
  if (!b) return;
  undoStack.push({ b, before: cropImageData(beforeFull, b), after: pctx.getImageData(b.x, b.y, b.w, b.h), spB, spA: sparkles });
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  changed();
}
function changed() { dirty = true; syncChrome(); clearTimeout(saveTimer); saveTimer = setTimeout(saveWork, 1500); }
$("bUndo").onclick = () => { const u = undoStack.pop(); if (!u) return; pctx.putImageData(u.before, u.b.x, u.b.y); if (u.spB) sparkles = u.spB; redoStack.push(u); changed(); kickTw(); };
$("bRedo").onclick = () => { const u = redoStack.pop(); if (!u) return; pctx.putImageData(u.after, u.b.x, u.b.y); if (u.spA) sparkles = u.spA; undoStack.push(u); changed(); kickTw(); };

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
  const spB = sparkles;
  dropSparkles((q) => q.x >= 0 && q.y >= 0 && q.x < W && q.y < H && mask[q.y * W + q.x]);
  undoStack.push({ b, before, after: img, spB, spA: sparkles });
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  changed();
}

/* 손가락·펜 — 실제 그림 앱(프로크리에이트·아이비스페인트) 방식
   - 애플펜슬이 한 번 닿으면 '펜 모드': 펜만 그리고, 손가락은 두 손가락 확대·톡 되돌리기만(손바닥 닿아도 안 그려짐)
   - 손가락 모드: 한 손가락 = 칠하기, 거의 동시에(0.15초 안) 닿은 두 손가락 = 확대·이동
     · 칠하는 중에 나중에 닿은 손가락 = 손바닥 → 무시
     · 먼저 닿은 터치가 가만히 있고 나중 손가락이 칠하려 하면 → 먼저 것을 손바닥으로 보고 지운 뒤 나중 손가락으로 칠함
     · 기기가 터치 넓이를 알려 주면 넓게 닿은 것(35px 넘음)은 손바닥
   - 두 손가락 톡 = 되돌리기, 세 손가락 톡 = 다시
   - 칠한 곳을 0.6초 길게 누르기 = 그 색 고르기(스포이트) */
const GESTURE_MS = 150, TAP_MS = 320, PALM_PX = 35, HOLD_MS = 600, PEN_HOLD_MS = 900;
let penMode = localStorage.getItem("coloring.pen") === "1";
const ptrs = new Map();          // id → {x,y,sx,sy,t,type,palm,moved}
let mode = "idle", drawId = null, gest = null, holdTimer = null;

const isPalmShape = (e) => e.pointerType === "touch" && (e.width > PALM_PX || e.height > PALM_PX);
const liveTouches = () => [...ptrs.entries()].filter(([, q]) => !q.palm && q.type !== "pen");

function startDraw(e) {
  drawId = e.pointerId;
  clearTimeout(holdTimer);
  if (st.tool === "fill") mode = "tap";
  else { mode = "draw"; beginStroke(canvasPt(e), e); }
  if (st.tool !== "eraser") {
    const id = e.pointerId;
    // 펜은 그리다 잠깐 멈추는 일이 많아 더 오래·더 가만히 있어야 스포이트
    holdTimer = setTimeout(() => holdPick(id), e.pointerType === "pen" ? PEN_HOLD_MS : HOLD_MS);
  }
}
function holdPick(id) {
  const p = ptrs.get(id);
  if (!p || id !== drawId || p.moved > (p.type === "pen" ? 3 : 8)) return;
  const c = canvasPt({ clientX: p.x, clientY: p.y });
  const x = Math.round(c.x), y = Math.round(c.y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const d = pctx.getImageData(x, y, 1, 1).data;
  if (d[3] < 40) return;                       // 안 칠한 곳은 그대로
  if (mode === "draw") cancelStroke();
  mode = "picked";
  const hex = "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  st.color = hex; savePref(); syncChrome();
  swatchToast(hex);
}
function beginGesture(list) {
  clearTimeout(holdTimer);
  if (mode === "draw") cancelStroke();
  mode = "gesture";
  const [a, b] = [list[0][1], list[1][1]];
  gest = { ids: list.slice(0, 2).map(([id]) => id), n: list.length, t0: performance.now(), move: 0,
    sync: Math.abs(a.t - b.t) < GESTURE_MS,   // 두 손가락이 거의 동시에 닿았나(손바닥은 따로따로 닿음)
    d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: view.s, tx: view.tx, ty: view.ty };
}

area.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".fit,.mini")) return;
  try { area.setPointerCapture(e.pointerId); } catch (err) {}
  const now = performance.now();
  const p = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: now, type: e.pointerType, palm: false, moved: 0 };
  ptrs.set(e.pointerId, p);

  if (e.pointerType === "pen") {                // 펜이 언제나 우선
    if (!penMode) { penMode = true; localStorage.setItem("coloring.pen", "1"); }
    if (mode === "draw") {
      // 앞 펜 획의 '뗌' 신호를 기기가 놓친 경우: 지우지 말고 그대로 마무리. 손가락 획이면 손바닥이라 취소
      const prev = ptrs.get(drawId);
      if (prev && prev.type === "pen") endStroke(); else cancelStroke();
    }
    clearTimeout(holdTimer);
    for (const [id, q] of ptrs) if (q !== p) { if (q.type === "pen") ptrs.delete(id); else q.palm = true; }   // 펜은 하나뿐: 남은 옛 펜 기록은 버림
    startDraw(e);
    return;
  }
  if (isPalmShape(e)) { p.palm = true; return; }
  const cur = ptrs.get(drawId);
  if (cur && cur.type === "pen") { p.palm = true; return; }   // 펜으로 칠하는 중 닿은 손 = 손바닥

  const live = liveTouches();
  if (penMode && e.pointerType === "touch") {   // 펜 모드: 손가락은 그리지 않음
    if (mode === "gesture") gest.n = Math.max(gest.n, live.length);
    else if (live.length >= 2) beginGesture(live);
    return;
  }
  if (live.length === 1) { startDraw(e); return; }
  if (mode === "gesture") { gest.n = Math.max(gest.n, live.length); return; }
  if ((mode === "draw" || mode === "tap") && cur && now - cur.t < GESTURE_MS && cur.moved < 24) {
    beginGesture(live);                         // 거의 동시에 두 손가락 = 확대·되돌리기
    return;
  }
  if ((mode === "draw" || mode === "tap") && cur && cur.moved < 10) {
    if (mode === "draw") cancelStroke();        // 먼저 닿은 게 가만히 있는 손바닥
    cur.palm = true;
    startDraw(e);
    return;
  }
  p.palm = true;                                // 칠하는 중 나중에 닿은 것 = 손바닥
});

area.addEventListener("pointermove", (e) => {
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  p.x = e.clientX; p.y = e.clientY;
  p.moved = Math.max(p.moved, Math.hypot(p.x - p.sx, p.y - p.sy));
  if (p.palm) return;
  if (p.moved > 8 && e.pointerId === drawId) clearTimeout(holdTimer);
  if (mode === "draw" && stroke && e.pointerId === drawId) {
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of (evs.length ? evs : [e])) moveStroke(canvasPt(ev), ev);
  } else if (mode === "gesture" && gest.ids.includes(e.pointerId)) {
    const a = ptrs.get(gest.ids[0]), b = ptrs.get(gest.ids[1]);
    if (!a || !b) return;
    gest.move = Math.max(gest.move, a.moved, b.moved);
    if (gest.move < 10) return;                // 톡 판별 전에는 화면 그대로
    const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const r = area.getBoundingClientRect();
    const s = Math.max(view.fit * 0.8, Math.min(view.fit * 8, gest.s * d / gest.d));
    const cx = (gest.mx - r.left - gest.tx) / gest.s, cy = (gest.my - r.top - gest.ty) / gest.s;
    view.s = s; view.tx = mx - r.left - cx * s; view.ty = my - r.top - cy * s;
    applyView();
  }
});

function up(e) {
  const p = ptrs.get(e.pointerId);
  if (!p) return;
  ptrs.delete(e.pointerId);
  if (e.pointerId === drawId) {
    clearTimeout(holdTimer);
    if (mode === "draw") endStroke();
    else if (mode === "tap" && p.moved < 12) bucket(canvasPt(e));
    drawId = null;
    if (mode !== "gesture") mode = "idle";
  }
  if (mode === "gesture") {
    if (liveTouches().length === 0) {
      const now = performance.now();
      // 펜 모드에선 손바닥이 톡 닿았다 떨어진 것을 되돌리기로 보지 않게: 동시에 닿았고, 방금 펜 획을 끝낸 직후가 아닐 때만
      const palmish = penMode && (!gest.sync || now - lastPenEnd < 700);
      if (!palmish && now - gest.t0 < TAP_MS && gest.move < 15) (gest.n >= 3 ? $("bRedo") : $("bUndo")).click();
      mode = "idle"; gest = null;
    }
  }
  if (!ptrs.size) { mode = "idle"; drawId = null; }
}
area.addEventListener("pointerup", up);
area.addEventListener("pointercancel", (e) => {
  // 시스템이 펜 획을 끊어도 그린 데까지는 남김(손가락은 손바닥일 수 있어 취소)
  if (e.pointerId === drawId && mode === "draw") { if (e.pointerType === "pen") endStroke(); else cancelStroke(); }
  if (e.pointerId === drawId) { drawId = null; clearTimeout(holdTimer); if (mode !== "gesture") mode = "idle"; }
  ptrs.delete(e.pointerId);
  if (!ptrs.size) { mode = "idle"; gest = null; }
});
// 아이패드 손글씨(Scribble)·돋보기·스크롤이 애플펜슬 입력을 가로채 획이 끊기는 것 막기
for (const ev of ["touchstart", "touchmove"]) area.addEventListener(ev, (e) => {
  if (!e.target.closest(".fit,.mini")) e.preventDefault();
}, { passive: false });
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
area.addEventListener("contextmenu", (e) => e.preventDefault());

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
  if (sparkles.length) { x.save(); x.scale(th.width / W, th.height / H); drawSparkles(x, sparkles, 0, true); x.restore(); }
  const thumb = await new Promise((ok) => th.toBlob(ok, "image/jpeg", 0.85));
  await DB.put(pid, { paint, thumb, sp: sparkles, t: Date.now() });
}
function composite() {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.drawImage(cPaint, 0, 0);
  x.drawImage(imgLine, 0, 0, W, H);
  drawSparkles(x, sparkles, 0, true);     // 사진에는 별빛 몇 개를 반짝인 채로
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
    toast(IC.check);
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
$("bMini").onclick = () => $("refBox").hidden = false;
$("bClear").onclick = () => ask(IC.clear, async () => {
  const before = pctx.getImageData(0, 0, W, H), spB = sparkles;
  pctx.clearRect(0, 0, W, H);
  sparkles = [];
  pushUndo(before, { x0: 0, y0: 0, x1: W, y1: H }, spB);
});
function ask(icon, yes) {
  $("askText").innerHTML = icon;
  $("ask").hidden = false;
  $("askYes").onclick = () => { $("ask").hidden = true; yes(); };
  $("askNo").onclick = () => { $("ask").hidden = true; };
}
function swatchToast(hex) { toast(`<i class="tsw" style="background:${hex}"></i>`); }
let toastT;
function toast(html) { const el = $("toast"); el.innerHTML = html; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2000); }
document.addEventListener("visibilitychange", () => { if (document.hidden) saveWork(); else kickTw(); });

document.querySelector('.tab[data-tab="all"]').innerHTML = IC.all;
document.querySelector('.tab[data-tab="mine"]').innerHTML = IC.heart;
$("gBack").innerHTML = IC.back;
$("askNo").innerHTML = IC.x;
$("askYes").innerHTML = IC.check;
buildChrome();
syncChrome();
loadPages();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
