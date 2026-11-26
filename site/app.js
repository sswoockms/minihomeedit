(() => {
"use strict";

const PV = (() => { try { return window.parent !== window && window.parent.MH_PREVIEW || null; } catch { return null; } })();
const D = (PV && PV.data) || window.SITE_DATA || {};
const SITE_ROOT = new URL(".", location.href).href;
const res = u => {
  u = String(u || "");
  const A = PV && PV.assets;
  if (!A || !u) return u;
  const k = u.replace(/^\.\//, "");
  if (A[k]) return A[k];
  if (u.startsWith(SITE_ROOT)) {
    try { const p = decodeURIComponent(u.slice(SITE_ROOT.length).split(/[?#]/)[0]); if (A[p]) return A[p]; } catch {}
  }
  return u;
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => /^\s*(javascript|vbscript|data:text)/i.test(String(u || "")) ? "#" : res(u);
const cssUrl = u => `url("${safeUrl(u).replace(/["\\\n\r]/g, c => encodeURIComponent(c))}")`;
const h = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmall = () => matchMedia("(max-width:859px)").matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem("mp_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("mp_" + k, JSON.stringify(v)); } catch {} }
};
const pad = n => String(n).padStart(2, "0");
const isHex = c => /^#[0-9a-f]{3,8}$/i.test(String(c || ""));
const EASE = "cubic-bezier(.22,1,.36,1)";

const SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
const IC = {
  play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.5v15l12.5-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4h4.2v16H6zM13.8 4H18v16h-4.2z"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 6h12v12H6z"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 5h2.4v14H5zM20 5v14l-11-7z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M16.6 5H19v14h-2.4zM4 5v14l11-7z"/></svg>',
  vol: '<svg viewBox="0 0 24 24" width="15" height="15"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
  note: SV + '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
  img: SV + '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3 3 3-3 5 5"/></svg>',
  user: SV + '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  left: SV + '<path d="m15 5-7 7 7 7"/></svg>',
  right: SV + '<path d="m9 5 7 7-7 7"/></svg>',
  x: SV + '<path d="M6 6l12 12M18 6 6 18"/></svg>'
};

function cropStyle(c) {
  if (!c || typeof c !== "object") return "";
  const n = (v, lo, hi, d) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const z = n(c.z, 100, 400, 100), x = n(c.x, 0, 100, 50), y = n(c.y, 0, 100, 50);
  if (z === 100 && x === 50 && y === 50) return "";
  return `object-position:${x}% ${y}%;transform:scale(${z / 100});transform-origin:${x}% ${y}%`;
}
function cropImg(src, c, attrs = "") {
  const s = cropStyle(c);
  const img = `<img src="${esc(safeUrl(src))}" ${attrs}${s ? ` style="${s}"` : ""}>`;
  return s ? `<span class="crop">${img}</span>` : img;
}
function thumb(src, cls = "", icon = IC.img, crop) {
  return src
    ? `<div class="${cls}">${cropImg(src, crop, 'alt="" loading="lazy" draggable="false"')}</div>`
    : `<div class="${cls} ph">${icon}</div>`;
}
function today() {
  const d = new Date();
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${"일월화수목금토"[d.getDay()]}`;
}

function applyTheme() {
  const T = Object.assign({ cover: "#abd3db", frame: "#ededed", tab: "#3a97b4", accent: "#ff7c80", title: "#3a97b4", bgColor: "#e6e6e6", bgPattern: "grid", bgImage: "", bgBlur: 0 }, D.theme || {});
  const r = document.documentElement.style;
  [["cover", "--cover"], ["frame", "--frame"], ["tab", "--tab"], ["accent", "--accent"], ["title", "--title"], ["bgColor", "--bg"]]
    .forEach(([k, v]) => { if (isHex(T[k])) r.setProperty(v, T[k]); });
  const bg = $("#bg");
  bg.style.backgroundImage = bg.style.filter = bg.style.inset = "";
  bg.dataset.pattern = ["grid", "dot", "halftone", "dotgrid", "ripple", "none"].includes(T.bgPattern) ? T.bgPattern : "grid";
  if (T.bgImage) {
    bg.style.backgroundImage = cssUrl(T.bgImage);
    bg.dataset.pattern = "image";
    const b = Math.min(20, Math.max(0, +T.bgBlur || 0));
    if (b) { bg.style.filter = `blur(${b}px)`; bg.style.inset = `-${b * 2}px`; }
  }
}

const lightbox = (() => {
  let el = null, items = [], cur = 0;
  const draw = (dir) => {
    const g = items[cur];
    const stage = $(".lb-stage", el);
    const node = h(`<figure class="lb-fig">${g.src ? `<img src="${esc(safeUrl(g.src))}" alt="${esc(g.title || "")}">` : `<div class="lb-ph ph">${IC.img}</div>`}</figure>`);
    const old = $(".lb-fig", stage);
    stage.append(node);
    if (old) {
      if (reduce || !dir) old.remove();
      else {
        old.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${-dir * 40}%)`, opacity: 0 }], { duration: 420, easing: EASE }).finished.then(() => old.remove(), () => old.remove());
        node.animate([{ transform: `translateX(${dir * 40}%)`, opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 480, easing: EASE });
      }
    }
    $(".lb-cap", el).innerHTML = `${g.title ? `<b>${esc(g.title)}</b>` : ""}${g.date ? `<span>${esc(g.date)}</span>` : ""}${g.desc ? `<p>${esc(g.desc)}</p>` : ""}`;
    $(".lb-count", el).textContent = items.length > 1 ? `${cur + 1} / ${items.length}` : "";
  };
  const go = d => { if (items.length < 2) return; cur = (cur + d + items.length) % items.length; draw(d); };
  const close = () => {
    if (!el) return;
    const e = el; el = null;
    document.removeEventListener("keydown", onKey, true);
    if (!reduce) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
    e.style.pointerEvents = "none";
    setTimeout(() => e.remove(), reduce ? 0 : 180);
  };
  const onKey = e => {
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    else if (e.key === "ArrowLeft") { e.stopPropagation(); go(-1); }
    else if (e.key === "ArrowRight") { e.stopPropagation(); go(1); }
  };
  const open = (list, i) => {
    items = list; cur = i;
    if (!el) {
      el = h(`<div class="lightbox" role="dialog" aria-modal="true" aria-label="이미지 보기">
        <div class="lb-stage"></div>
        <div class="lb-cap"></div>
        <span class="lb-count"></span>
        <button class="lb-btn lb-x" aria-label="닫기">${IC.x}</button>
        ${list.length > 1 ? `<button class="lb-btn lb-prev" aria-label="이전">${IC.left}</button><button class="lb-btn lb-next" aria-label="다음">${IC.right}</button>` : ""}
      </div>`);
      document.body.append(el);
      el.addEventListener("click", e => {
        if (e.target.closest(".lb-prev")) go(-1);
        else if (e.target.closest(".lb-next")) go(1);
        else if (e.target.closest(".lb-x") || e.target === el || e.target.classList.contains("lb-stage")) close();
      });
      document.addEventListener("keydown", onKey, true);
      if (!reduce) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
    }
    draw(0);
    $(".lb-x", el).focus({ preventScroll: true });
  };
  return { open, close };
})();

function ytId(u) { const r = String(u || "").match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/); return r ? r[1] : null; }
function fmt(t) { if (!isFinite(t)) return "0:00"; t = Math.floor(t); return `${Math.floor(t / 60)}:${pad(t % 60)}`; }

const P = (() => {
  const list = (D.playlist || []).filter(Boolean);
  const audio = new Audio();
  audio.preload = "none";
  audio.volume = store.get("vol", .7);
  const host = $("#ytHost");
  const subs = new Set();
  const st = { idx: 0, yt: false };
  const emit = type => subs.forEach(f => f(type));
  const stopYt = () => { if (st.yt) { st.yt = false; host.innerHTML = ""; } };
  const playYt = yid => {
    st.yt = true;
    host.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${yid}?autoplay=1&playsinline=1" allow="autoplay; encrypted-media" title="YouTube"></iframe>`;
    emit("state");
  };
  const load = (i, autoplay) => {
    if (!list.length) return;
    st.idx = (i + list.length) % list.length;
    const t = list[st.idx];
    audio.pause();
    stopYt();
    const yid = ytId(t.src);
    if (yid || !t.src) audio.removeAttribute("src");
    else audio.src = safeUrl(t.src);
    emit("track");
    if (!autoplay) { emit("state"); return; }
    if (yid) playYt(yid);
    else if (t.src) audio.play().catch(() => emit("state"));
  };
  const playing = () => st.yt || !audio.paused;
  const toggle = () => {
    if (!list.length) return;
    const t = list[st.idx], yid = ytId(t.src);
    if (yid) { if (st.yt) { stopYt(); emit("state"); } else playYt(yid); return; }
    if (!t.src) return;
    if (!audio.getAttribute("src")) audio.src = safeUrl(t.src);
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  };
  const stop = () => { stopYt(); audio.pause(); try { audio.currentTime = 0; } catch {} emit("state"); emit("time"); };
  audio.addEventListener("play", () => emit("state"));
  audio.addEventListener("pause", () => emit("state"));
  audio.addEventListener("loadedmetadata", () => emit("time"));
  audio.addEventListener("timeupdate", () => emit("time"));
  audio.addEventListener("ended", () => load(st.idx + 1, true));
  return {
    list, audio, st, load, toggle, stop, playing,
    track: () => list[st.idx],
    isYt: () => !!ytId(list[st.idx]?.src),
    next: () => load(st.idx + 1, true),
    prev: () => load(audio.currentTime > 3 ? st.idx : st.idx - 1, true),
    seek: f => { if (audio.duration) audio.currentTime = f * audio.duration; },
    setVol: v => { audio.volume = v; store.set("vol", v); },
    on: f => { subs.add(f); return () => subs.delete(f); }
  };
})();

function renderBgm() {
  const box = $("#bgm");
  if (!P.list.length) return;
  box.hidden = false;
  box.innerHTML = `<button class="bgm-title" data-b="open" title="음악 탭 열기"><span class="bgm-ic">♬</span><span class="bgm-mq"><span></span></span></button>
    <div class="bgm-ctrl">
      <button data-b="prev" aria-label="이전 곡">${IC.prev}</button>
      <button data-b="play" class="bgm-play" aria-label="재생">${IC.play}</button>
      <button data-b="stop" aria-label="정지">${IC.stop}</button>
      <button data-b="next" aria-label="다음 곡">${IC.next}</button>
    </div>`;
  const mq = $(".bgm-mq", box), txt = $(".bgm-mq span", box), play = $(".bgm-play", box);
  const sync = type => {
    if (type !== "time") {
      const t = P.track() || {};
      txt.textContent = [t.artist, t.title].filter(Boolean).join(" - ") || "BGM";
      mq.classList.remove("run");
      requestAnimationFrame(() => {
        const over = txt.scrollWidth - mq.clientWidth;
        if (over > 4 && !reduce) { mq.style.setProperty("--mq", `-${over + 16}px`); mq.style.setProperty("--mqd", `${Math.max(6, over / 18)}s`); mq.classList.add("run"); }
      });
      const on = P.playing();
      play.innerHTML = on ? IC.pause : IC.play;
      play.setAttribute("aria-label", on ? "일시정지" : "재생");
      box.classList.toggle("on", on);
    }
  };
  P.on(sync);
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-b]")?.dataset.b;
    if (b === "open") go("music");
    if (b === "play") P.toggle();
    if (b === "stop") P.stop();
    if (b === "prev") P.prev();
    if (b === "next") P.next();
  });
  sync("track");
}

function renderProfile() {
  const p = D.profile || {};
  const chips = (arr, cls) => (arr || []).filter(Boolean).map(x => `<span class="chip ${cls}">${esc(x)}</span>`).join("");
  const like = chips(p.like, "like"), ng = chips(p.ng, "ng");
  $("#profile").innerHTML = `<div class="prof">
    ${p.mood ? `<div class="mood"><b>TODAY IS..</b> <span>${esc(p.mood)}</span></div>` : ""}
    ${thumb(p.avatar, "av", IC.user, p.avatarCrop)}
    <div class="prof-name"><h2>${esc(p.name || "")}</h2>${p.handle ? `<small>${esc(p.handle)}</small>` : ""}</div>
    ${p.intro ? `<p class="intro">${esc(p.intro)}</p>` : ""}
    ${like ? `<div class="pl"><h3><span class="pl-like">♥</span> LIKE</h3><div class="chips">${like}</div></div>` : ""}
    ${ng ? `<div class="pl"><h3><span class="pl-ng">✕</span> NG</h3><div class="chips">${ng}</div></div>` : ""}
    ${(p.links || []).length ? `<div class="links">${p.links.filter(l => l && l.url).map(l => `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a>`).join("")}</div>` : ""}
  </div>`;
}

function viewHead(title, sub = "") {
  return `<div class="vh"><h2>${esc(title)}</h2>${sub ? `<span>${sub}</span>` : ""}</div>`;
}

function renderHome(v) {
  const hm = D.home || {};
  const imgs = (hm.images || []).filter(Boolean).slice(0, 4);
  const fit = hm.fit === "cover" ? "cover" : "contain";
  v.body.innerHTML = `<div class="home">
    <div class="vh note-head"><h2 class="note-title">${esc(hm.title || "Daily Note")}</h2><time>${esc(hm.date || today())}</time></div>
    ${hm.text ? `<p class="note-text">${esc(hm.text)}</p>` : ""}
    ${imgs.length ? `
      ${imgs.length > 1 ? `<div class="seg" role="tablist" aria-label="이미지 선택"><span class="seg-ind" aria-hidden="true"></span>${imgs.map((m, i) => `<button role="tab" data-i="${i}" aria-selected="${i === 0}">${esc(m.label || `이미지 ${i + 1}`)}</button>`).join("")}</div>` : ""}
      <div class="slides fit-${fit}">
        <div class="slide-track">${imgs.map((m, i) => `<button class="slide" data-i="${i}" aria-label="${esc(m.label || `이미지 ${i + 1}`)} 크게 보기">${m.src ? cropImg(m.src, m.crop, `alt="" draggable="false" ${i ? 'loading="lazy"' : ""}`) : `<div class="ph">${IC.img}<span>${esc(m.label || `이미지 ${i + 1}`)}</span></div>`}</button>`).join("")}</div>
      </div>
      <p class="slide-cap"></p>` : ""}
  </div>`;
  if (!imgs.length) return;
  const seg = $(".seg", v.body), ind = $(".seg-ind", v.body), track = $(".slide-track", v.body), cap = $(".slide-cap", v.body);
  const slides = $$(".slide", v.body);
  let cur = 0;
  const placeInd = (instant) => {
    if (!seg) return;
    const b = $$("button", seg)[cur];
    if (instant) ind.style.transition = "none";
    ind.style.width = b.offsetWidth + "px";
    ind.style.transform = `translateX(${b.offsetLeft}px)`;
    if (instant) { void ind.offsetWidth; ind.style.transition = ""; }
  };
  const setCap = () => {
    const c = imgs[cur].caption || "";
    cap.textContent = c;
    cap.classList.toggle("empty", !c);
    if (!reduce && c) cap.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: EASE });
  };
  const show = (i, instant) => {
    i = (i + imgs.length) % imgs.length;
    if (i === cur && !instant) return;
    cur = i;
    track.style.transition = instant || reduce ? "none" : "";
    track.style.transform = `translateX(${-cur * 100}%)`;
    slides.forEach((s, k) => { s.classList.toggle("on", k === cur); s.tabIndex = k === cur ? 0 : -1; });
    if (seg) $$("button", seg).forEach((b, k) => b.setAttribute("aria-selected", k === cur));
    placeInd(instant);
    setCap();
  };
  seg?.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) show(+b.dataset.i); });
  seg?.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      show(cur + (e.key === "ArrowRight" ? 1 : -1));
      $$("button", seg)[cur].focus();
    }
  });
  let sx = null, sy = 0, moved = false;
  const box = $(".slides", v.body);
  box.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; moved = false; });
  box.addEventListener("pointerup", e => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (imgs.length > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { moved = true; show(cur + (dx < 0 ? 1 : -1)); }
  });
  box.addEventListener("click", e => {
    if (moved) { moved = false; return; }
    const s = e.target.closest(".slide");
    if (s) lightbox.open(imgs.map(m => ({ src: m.src, title: m.label, desc: m.caption })), +s.dataset.i);
  });
  const ro = new ResizeObserver(() => placeInd(true));
  if (seg) ro.observe(seg);
  v.cleanup.push(() => ro.disconnect());
  v.onKey = e => { if (imgs.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) show(cur + (e.key === "ArrowRight" ? 1 : -1)); };
  show(0, true);
  document.fonts?.ready.then(() => placeInd(true));
}

function renderGallery(v) {
  const items = (D.gallery || []).filter(Boolean);
  if (!items.length) { v.body.innerHTML = viewHead(tabName("gallery")) + `<div class="empty">등록된 이미지가 없습니다.</div>`; return; }
  const PER = 6;
  const pages = Math.ceil(items.length / PER);
  const cell = (g, i) => `<button class="gal-item" data-i="${i}">${thumb(g.src, "gal-thumb", IC.img, g.crop)}<b>${esc(g.title || "")}</b></button>`;
  v.body.innerHTML = viewHead(tabName("gallery"), `${items.length}개`) + `
    <div class="gal-pages"><div class="gal-track">${Array.from({ length: pages }, (_, p) =>
      `<div class="gal" data-p="${p}">${items.slice(p * PER, p * PER + PER).map((g, k) => cell(g, p * PER + k)).join("")}</div>`).join("")}</div></div>
    ${pages > 1 ? `<nav class="pager" aria-label="갤러리 페이지">
      <button class="pg-arrow" data-pg="prev" aria-label="이전 페이지">${IC.left}</button>
      ${Array.from({ length: pages }, (_, p) => `<button class="pg-num" data-pg="${p}">${p + 1}</button>`).join("")}
      <button class="pg-arrow" data-pg="next" aria-label="다음 페이지">${IC.right}</button>
    </nav>` : ""}`;
  const track = $(".gal-track", v.body), grids = $$(".gal", v.body);
  let pg = 0;
  const show = (p, instant) => {
    pg = Math.max(0, Math.min(pages - 1, p));
    track.style.transition = instant || reduce ? "none" : "";
    track.style.transform = `translateX(${-pg * 100}%)`;
    grids.forEach((g, k) => { g.classList.toggle("on", k === pg); g.inert = k !== pg; });
    $$(".pg-num", v.body).forEach(b => { const on = +b.dataset.pg === pg; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    const pv = $('[data-pg="prev"]', v.body), nx = $('[data-pg="next"]', v.body);
    if (pv) pv.disabled = pg === 0;
    if (nx) nx.disabled = pg === pages - 1;
  };
  v.body.addEventListener("click", e => {
    const b = e.target.closest(".gal-item");
    if (b) { lightbox.open(items, +b.dataset.i); return; }
    const n = e.target.closest("[data-pg]");
    if (!n) return;
    const k = n.dataset.pg;
    show(k === "prev" ? pg - 1 : k === "next" ? pg + 1 : +k);
  });
  let sx = null, sy = 0;
  const box = $(".gal-pages", v.body);
  box.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { sx = e.clientX; sy = e.clientY; } });
  box.addEventListener("pointerup", e => {
    if (sx == null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (pages > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(pg + (dx < 0 ? 1 : -1));
  });
  v.onKey = e => { if (pages > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) show(pg + (e.key === "ArrowRight" ? 1 : -1)); };
  show(0, true);
}

const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function renderCalendar(v) {
  const now = new Date(), todayKey = ymd(now);
  let y = now.getFullYear(), m = now.getMonth(), sel = todayKey, dir = 0;
  const evs = (D.calendar || []).filter(e => e && /^\d{4}-\d{2}-\d{2}$/.test(e.date))
    .sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  const byDate = {};
  evs.forEach(e => (byDate[e.date] = byDate[e.date] || []).push(e));
  const color = e => isHex(e.color) ? e.color : "var(--tab)";
  const label = k => k.replace(/^(\d+)-(\d+)-(\d+)$/, (_, a, b, c) => `${+b}월 ${+c}일 ${"일월화수목금토"[new Date(+a, +b - 1, +c).getDay()]}요일`);
  const item = e => `<li class="cal-item"><i style="background:${color(e)}"></i><div><b>${esc(e.title || "")}</b><small>${esc(e.date.replace(/-/g, "."))}${e.time ? " · " + esc(e.time) : ""}</small>${e.memo ? `<p>${esc(e.memo)}</p>` : ""}</div></li>`;
  v.body.innerHTML = viewHead(tabName("calendar")) + `<div class="cal">
    <div class="cal-head">
      <button class="cal-arrow" data-nav="-1" aria-label="이전 달">${IC.left}</button>
      <h3 class="cal-title"></h3>
      <button class="cal-arrow" data-nav="1" aria-label="다음 달">${IC.right}</button>
      <button class="btn cal-today" data-nav="0">오늘</button>
    </div>
    <div class="cal-week">${[..."일월화수목금토"].map(d => `<span>${d}</span>`).join("")}</div>
    <div class="cal-grid-wrap"><div class="cal-grid"></div></div>
    <div class="cal-list"></div>
  </div>`;
  const grid = $(".cal-grid", v.body), title = $(".cal-title", v.body), listBox = $(".cal-list", v.body);
  const drawList = () => {
    const selList = byDate[sel] || [];
    const upcoming = evs.filter(e => e.date >= todayKey && e.date !== sel).slice(0, 4);
    listBox.innerHTML = `<h4>${esc(label(sel))}</h4>
      ${selList.length ? `<ul>${selList.map(item).join("")}</ul>` : `<p class="cal-none">일정이 없습니다.</p>`}
      ${upcoming.length ? `<h4>다가오는 일정</h4><ul>${upcoming.map(item).join("")}</ul>` : ""}`;
  };
  const draw = () => {
    title.innerHTML = `${y}<small>.</small>${pad(m + 1)}`;
    const first = new Date(y, m, 1).getDay();
    const rows = Math.ceil((first + new Date(y, m + 1, 0).getDate()) / 7);
    let html = "";
    for (let i = 0; i < rows * 7; i++) {
      const d = new Date(y, m, 1 - first + i), k = ymd(d), list = byDate[k] || [];
      html += `<button class="cal-day${d.getMonth() !== m ? " out" : ""}${k === todayKey ? " today" : ""}${k === sel ? " sel" : ""}${d.getDay() === 0 ? " sun" : d.getDay() === 6 ? " sat" : ""}" data-d="${k}" aria-label="${esc(label(k))}${list.length ? `, 일정 ${list.length}개` : ""}">
        <span class="n">${d.getDate()}</span>
        <span class="evs">${list.slice(0, 2).map(e => `<span class="ev" style="--c:${color(e)}">${esc(e.title || "")}</span>`).join("")}${list.length > 2 ? `<span class="more">+${list.length - 2}</span>` : ""}</span>
      </button>`;
    }
    grid.innerHTML = html;
    if (dir && !reduce) grid.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: "none" }], { duration: 420, easing: EASE });
    dir = 0;
    drawList();
  };
  const move = n => {
    if (n === 0) { y = now.getFullYear(); m = now.getMonth(); sel = todayKey; dir = 0; }
    else { const d = new Date(y, m + n, 1); y = d.getFullYear(); m = d.getMonth(); dir = n; }
    draw();
  };
  v.body.addEventListener("click", e => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { move(+nav.dataset.nav); return; }
    const day = e.target.closest(".cal-day");
    if (!day) return;
    sel = day.dataset.d;
    const [yy, mm] = sel.split("-").map(Number);
    if (yy !== y || mm - 1 !== m) { dir = (yy * 12 + mm - 1) > (y * 12 + m) ? 1 : -1; y = yy; m = mm - 1; draw(); return; }
    $$(".cal-day", grid).forEach(b => b.classList.toggle("sel", b === day));
    drawList();
    if (!reduce) listBox.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: EASE });
  });
  v.onKey = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") move(e.key === "ArrowRight" ? 1 : -1); };
  draw();
}

function renderMusic(v) {
  const list = P.list;
  if (!list.length) { v.body.innerHTML = viewHead(tabName("music")) + `<div class="empty">플레이리스트가 비어 있습니다.</div>`; return; }
  v.body.innerHTML = viewHead(tabName("music"), `${list.length}곡`) + `<div class="music">
    <div class="np">
      <div class="np-cover"></div>
      <div class="np-meta"><b></b><span></span></div>
      <div class="np-bar"><input type="range" min="0" max="1000" value="0" aria-label="재생 위치"><div class="np-time"><span class="t1">0:00</span><span class="t2">0:00</span></div></div>
      <div class="np-ctrl"><button data-c="prev" aria-label="이전 곡">${IC.prev}</button><button class="play" data-c="play" aria-label="재생">${IC.play}</button><button data-c="next" aria-label="다음 곡">${IC.next}</button></div>
      <div class="np-vol">${IC.vol}<input type="range" min="0" max="1" step="0.01" value="${P.audio.volume}" aria-label="볼륨"></div>
    </div>
    <ol class="tracks">${list.map((t, i) => `<li><button class="track" data-i="${i}"><span class="no">${pad(i + 1)}</span>${thumb(t.cover, "tc", IC.note, t.coverCrop)}<span class="tt"><b>${esc(t.title || "")}</b><small>${esc(t.artist || "")}</small></span></button></li>`).join("")}</ol>
  </div>`;
  const cover = $(".np-cover", v.body), seek = $(".np-bar input", v.body), playBtn = $(".play", v.body);
  const t1 = $(".t1", v.body), t2 = $(".t2", v.body);
  const sync = type => {
    const t = P.track() || {};
    const a = P.audio;
    if (type === "track" || type === "init") {
      $(".np-meta b", v.body).textContent = t.title || "";
      $(".np-meta span", v.body).textContent = t.artist || "";
      cover.innerHTML = t.cover ? cropImg(t.cover, t.coverCrop, `alt=""`) : IC.note;
      cover.classList.toggle("ph", !t.cover);
      $$(".track", v.body).forEach(b => b.classList.toggle("on", +b.dataset.i === P.st.idx));
      seek.disabled = P.isYt() || !t.src;
    }
    if (type !== "state") {
      seek.value = a.duration ? Math.round(a.currentTime / a.duration * 1000) : 0;
      t1.textContent = fmt(a.currentTime || 0);
      t2.textContent = P.isYt() ? "YouTube" : !t.src ? "음원 없음" : fmt(a.duration);
    }
    if (type !== "time") {
      const on = P.playing();
      playBtn.innerHTML = on ? IC.pause : IC.play;
      playBtn.setAttribute("aria-label", on ? "일시정지" : "재생");
      cover.classList.toggle("spin", on);
    }
  };
  v.cleanup.push(P.on(sync));
  seek.addEventListener("input", () => P.seek(seek.value / 1000));
  $(".np-vol input", v.body).addEventListener("input", e => P.setVol(+e.target.value));
  v.body.addEventListener("click", e => {
    const c = e.target.closest("[data-c]")?.dataset.c;
    if (c === "play") P.toggle();
    if (c === "prev") P.prev();
    if (c === "next") P.next();
    const tr = e.target.closest(".track");
    if (tr) { const i = +tr.dataset.i; if (i === P.st.idx && P.playing()) return; P.load(i, true); }
  });
  v.onKey = e => { if (e.key === " " && !e.target.closest("input,button,textarea")) { e.preventDefault(); P.toggle(); } };
  sync("init");
}

const logCache = new Map();
function sanitizeLog(root) {
  root.querySelectorAll("script,style,link,meta,base,iframe,frame,object,embed,form,input,textarea,select,button").forEach(n => n.remove());
  root.querySelectorAll(".hidden-message").forEach(n => n.remove());
  root.querySelectorAll("*").forEach(n => {
    [...n.attributes].forEach(a => {
      const nm = a.name.toLowerCase();
      if (nm.startsWith("on") || nm === "srcdoc" || nm === "id") n.removeAttribute(a.name);
      else if (/^(href|src|xlink:href|action|formaction)$/.test(nm) && /^\s*(javascript|vbscript|data:text)/i.test(a.value)) n.removeAttribute(a.name);
      else if (nm === "title" && a.value.includes("<")) n.setAttribute("title", a.value.replace(/<[^>]*>/g, ""));
    });
    if (n.tagName === "A") { n.setAttribute("target", "_blank"); n.setAttribute("rel", "noopener"); }
  });
}
function parseLog(txt, path, assets) {
  const doc = new DOMParser().parseFromString(txt, "text/html");
  const root = doc.querySelector("#textchat .content") || doc.querySelector("#textchat") || doc.querySelector("body > .content") || doc.body;
  sanitizeLog(root);
  const base = new URL(path, location.href);
  const stem = decodeURIComponent(base.pathname.split("/").pop()).replace(/\.html?$/i, "");
  root.querySelectorAll("img").forEach(img => {
    const raw = img.getAttribute("src") || "";
    const cut = raw.lastIndexOf("_files/");
    const file = cut >= 0 ? raw.slice(cut + 7) : "";
    const name = raw.split(/[?#]/)[0].split("/").pop();
    const absolute = /^([a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(raw);
    const c = [];
    const add = (p, b) => { try { c.push(new URL(p, b).href); } catch {} };
    if (assets && (file || name)) add(assets.replace(/\/?$/, "/") + (file || name), location.href);
    if (raw) add(raw, base);
    if (raw && !absolute) add(raw, location.href);
    if (file) add(encodeURIComponent(stem + "_files") + "/" + file, base);
    if (name && !absolute) add(name, base);
    if (name && !absolute) add(encodeURIComponent(stem + "_files") + "/" + name, base);
    img.removeAttribute("src");
    img.setAttribute("loading", "lazy");
    img.setAttribute("alt", "");
    img.dataset.c = JSON.stringify([...new Set(c)]);
  });
  return { html: root.innerHTML, count: root.querySelectorAll(".message").length };
}
function loadLog(path, assets) {
  const key = path + "|" + (assets || "");
  if (!logCache.has(key)) {
    logCache.set(key, fetch(safeUrl(path))
      .then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(t => parseLog(t, path, assets))
      .catch(e => { logCache.delete(key); throw e; }));
  }
  return logCache.get(key);
}
function mountLogImages(box) {
  $$("img[data-c]", box).forEach(img => {
    const c = JSON.parse(img.dataset.c || "[]");
    let i = 0;
    const fail = () => { const av = img.closest(".avatar"); if (av) av.classList.add("noimg"); img.remove(); };
    img.onerror = () => { i++; if (i < c.length) img.src = res(c[i]); else fail(); };
    if (c.length) img.src = res(c[0]); else fail();
  });
}

const unlocked = new Map();
const b64d = s => Uint8Array.from(atob(String(s || "")), c => c.charCodeAt(0));
const lockErr = code => Object.assign(new Error(code), { code });
async function openLocked(enc, pw) {
  if (!window.crypto || !crypto.subtle) throw lockErr("secure");
  let r;
  try { r = await fetch(safeUrl(enc.file)); } catch { throw lockErr("file"); }
  if (!r.ok) throw lockErr("file");
  const buf = await r.arrayBuffer();
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: b64d(enc.salt), iterations: +enc.iter || 600000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  let plain;
  try { plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(enc.iv) }, key, buf); } catch { throw lockErr("pw"); }
  if (enc.z === "gzip") {
    if (!window.DecompressionStream) throw lockErr("old");
    plain = await new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }
  return JSON.parse(new TextDecoder().decode(plain));
}
function lockKind(it) {
  if (PV && it.lock && it.lock.on && it.lock.password) return "preview";
  if (it.locked && it.enc && it.enc.file) return "enc";
  return "";
}

function renderLibrary(v, raw, kind) {
  const items = (raw || []).filter(Boolean).map((it, i) => ({ ...it, _i: i })).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  if (!items.length) { v.body.innerHTML = viewHead(tabName(kind)) + `<div class="empty">백업된 글이 없습니다.</div>`; return; }
  const ukey = it => kind + ":" + it._i;
  const shown = it => {
    const lk = lockKind(it);
    if (!lk) return it;
    if (unlocked.has(ukey(it))) return unlocked.get(ukey(it));
    if (lk === "preview" && it.lock.hideInfo) return { _i: it._i, date: it.date };
    return it;
  };
  const tags = [...new Set(items.flatMap(it => shown(it).tags || []))];
  let q = "", tag = "", sel = items[0]._i;
  v.body.innerHTML = viewHead(tabName(kind), `${items.length}개`) + `<div class="lib">
    <div class="lib-side">
      <input class="field" type="search" placeholder="검색" aria-label="검색">
      ${tags.length ? `<div class="lib-tags"><button class="on" data-tag="">전체</button>${tags.map(t => `<button data-tag="${esc(t)}">${esc(t)}</button>`).join("")}</div>` : ""}
      <div class="lib-list"></div>
    </div>
    <article class="lib-view"></article>
  </div>`;
  const lib = $(".lib", v.body), listEl = $(".lib-list", v.body), view = $(".lib-view", v.body);
  const isLocked = it => !!lockKind(it) && !unlocked.has(ukey(it));
  const match = it => {
    const s = shown(it);
    return (!tag || (s.tags || []).includes(tag)) &&
      (!q || [s.title, isLocked(it) ? "" : s.content, s.system, s.gm, ...(s.players || []), ...(s.tags || [])].join(" ").toLowerCase().includes(q));
  };
  const sub = s => kind === "trpg" ? [s.system, s.date].filter(Boolean).join(" · ") : (s.date || "");
  const drawList = () => {
    const vis = items.filter(match);
    listEl.innerHTML = vis.length
      ? vis.map(it => {
        const s = shown(it);
        const lk = isLocked(it) ? `<span class="lk" aria-label="잠김">${IC.lock}</span>` : "";
        return `<button class="lib-row ${it._i === sel ? "on" : ""}" data-i="${it._i}"><b>${lk}${esc(s.title || (lockKind(it) ? "잠긴 기록" : "제목 없음"))}</b><small>${esc(sub(s))}</small></button>`;
      }).join("")
      : `<p class="muted">결과 없음</p>`;
  };
  const drawLock = it => {
    const s = shown(it);
    const hint = lockKind(it) === "preview" ? it.lock.hint : it.hint;
    view.innerHTML = `
      <button class="btn lib-back">‹ 목록</button>
      <div class="lock">
        <div class="lock-ic">${IC.lock}</div>
        <h3>${esc(s.title || "잠긴 기록")}</h3>
        ${s.date ? `<div class="lib-meta"><span>${esc(s.date)}</span></div>` : ""}
        <p>비밀번호를 입력해주세요.</p>
        ${hint ? `<p class="lock-hint">힌트 · ${esc(hint)}</p>` : ""}
        <form class="lock-form" autocomplete="off">
          <input class="field" type="password" placeholder="비밀번호" aria-label="비밀번호" autocomplete="off">
          <button class="btn primary" type="submit">열기</button>
        </form>
        <p class="lock-msg" role="alert"></p>
      </div>`;
    view.scrollTop = 0;
    const form = $(".lock-form", view), input = $("input", form), msg = $(".lock-msg", view), btn = $("button", form);
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const pw = input.value;
      if (!pw) { msg.textContent = "비밀번호를 입력해주세요."; return; }
      const token = sel;
      btn.disabled = true;
      msg.textContent = "여는 중…";
      try {
        let val;
        if (lockKind(it) === "preview") {
          if (pw !== it.lock.password) throw lockErr("pw");
          val = { ...it };
        } else {
          const p = await openLocked(it.enc, pw);
          val = { ...it, ...(p.meta || {}), content: p.content || "", link: p.link || "", log: p.logPath || "", logAssets: p.logAssets || "", logHtml: p.html || "" };
        }
        unlocked.set(ukey(it), val);
        if (token !== sel) return;
        drawList();
        drawView();
      } catch (err) {
        if (token !== sel) return;
        btn.disabled = false;
        input.select();
        msg.textContent = ({
          pw: "비밀번호가 일치하지 않습니다.",
          file: "잠긴 기록 파일을 찾을 수 없습니다.",
          secure: "https 주소에서만 열 수 있습니다.",
          old: "이 브라우저에서는 열 수 없습니다. 최신 브라우저로 열어주세요."
        })[err.code] || "열지 못했습니다.";
      }
    });
  };
  const showLog = (val, token) => {
    const done = r => {
      if (token !== sel || !view.isConnected) return;
      const box = $(".r20", view);
      box.innerHTML = r.html;
      mountLogImages(box);
      $(".r20-state", view).textContent = `로그 · 메시지 ${r.count.toLocaleString()}개`;
    };
    if (val.logHtml) {
      try { done(parseLog(val.logHtml, val.log || "logs/locked.html", val.logAssets)); }
      catch { $(".r20-state", view).textContent = "로그를 표시하지 못했습니다."; }
      return;
    }
    loadLog(String(val.log), val.logAssets).then(done).catch(() => {
      if (token !== sel) return;
      $(".r20-state", view).textContent = "로그 파일을 불러오지 못했습니다. 경로를 확인해주세요.";
    });
  };
  const drawView = () => {
    const it = items.find(x => x._i === sel);
    if (!it) { view.innerHTML = ""; return; }
    if (isLocked(it)) { drawLock(it); return; }
    const lk = !!lockKind(it);
    const val = lk ? unlocked.get(ukey(it)) : it;
    const hasLog = !!(val.logHtml || val.log);
    const meta = kind === "trpg"
      ? [val.system && `<span>룰 · ${esc(val.system)}</span>`, val.date && `<span>${esc(val.date)}</span>`, val.gm && `<span>GM · ${esc(val.gm)}</span>`, (val.players || []).length && `<span>PL · ${esc(val.players.join(", "))}</span>`]
      : [val.date && `<span>${esc(val.date)}</span>`];
    view.innerHTML = `
      <button class="btn lib-back">‹ 목록</button>
      ${val.cover ? `<div class="cover-img">${cropImg(val.cover, val.coverCrop, `alt=""`)}</div>` : ""}
      <h3>${esc(val.title || "제목 없음")}</h3>
      <div class="lib-meta">${meta.filter(Boolean).join("")}${lk ? `<span class="lk-open">${IC.lock}열림</span>` : ""}</div>
      ${(val.tags || []).length ? `<div class="chips">${val.tags.map(t => `<span class="chip">#${esc(t)}</span>`).join("")}</div>` : ""}
      ${val.content ? `<div class="lib-text">${esc(val.content)}</div>` : ""}
      ${val.link ? `<a class="lib-link" href="${esc(safeUrl(val.link))}" target="_blank" rel="noopener">원문 / 로그 보기 ↗</a>` : ""}
      ${hasLog ? `<section class="r20-wrap"><div class="r20-head"><span class="r20-state">로그 불러오는 중…</span>${!lk ? `<a href="${esc(safeUrl(val.log))}" target="_blank" rel="noopener">원본 파일 열기 ↗</a>` : ""}</div><div class="r20"></div></section>` : ""}`;
    view.scrollTop = 0;
    if (!reduce) view.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: EASE });
    if (hasLog) showLog(val, sel);
  };
  $(".lib-side input", v.body).addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); drawList(); });
  v.body.addEventListener("click", e => {
    const t = e.target.closest("[data-tag]");
    if (t) { tag = t.dataset.tag; $$(".lib-tags button", v.body).forEach(b => b.classList.toggle("on", b === t)); drawList(); return; }
    const row = e.target.closest(".lib-row");
    if (row) { sel = +row.dataset.i; drawList(); drawView(); lib.classList.add("detail"); return; }
    if (e.target.closest(".lib-back")) lib.classList.remove("detail");
  });
  drawList();
  drawView();
}

const SPEC = {
  home: { name: "홈", render: renderHome },
  gallery: { name: "갤러리", render: renderGallery },
  calendar: { name: "캘린더", render: renderCalendar },
  music: { name: "음악", render: renderMusic },
  trpg: { name: "TRPG", render: v => renderLibrary(v, D.trpg, "trpg") },
  backup: { name: "백업", render: v => renderLibrary(v, D.backup || D.story, "backup") }
};
const TABS = (() => {
  const raw = Array.isArray(D.tabs) && D.tabs.length ? D.tabs : Object.keys(SPEC).map(id => ({ id }));
  const seen = new Set();
  const out = raw.filter(t => t && SPEC[t.id] && !seen.has(t.id) && seen.add(t.id));
  if (!seen.has("home")) out.unshift({ id: "home" });
  return out;
})();
const tabName = id => (TABS.find(t => t.id === id) || {}).name || SPEC[id]?.name || id;

const viewEl = $("#view");
let current = null, curId = "";
function renderTabs() {
  $("#tabs").innerHTML = TABS.map(t => `<button class="tab" data-tab="${esc(t.id)}">${esc(tabName(t.id))}</button>`).join("");
  $("#tabs").addEventListener("click", e => {
    const b = e.target.closest(".tab");
    if (b) go(b.dataset.tab);
  });
}
function go(id, instant) {
  if (!SPEC[id] || !TABS.some(t => t.id === id)) id = "home";
  if (id === curId) return;
  const prevIdx = TABS.findIndex(t => t.id === curId);
  const nextIdx = TABS.findIndex(t => t.id === id);
  curId = id;
  $$(".tab").forEach(b => {
    const on = b.dataset.tab === id;
    b.classList.toggle("on", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  if (!PV) {
    const want = id === "home" ? "" : "#" + id;
    if (location.hash !== want) history.replaceState(null, "", want || location.pathname + location.search);
  }
  if (current) { current.cleanup.forEach(f => { try { f(); } catch {} }); }
  const body = h(`<div class="view" data-view="${esc(id)}"></div>`);
  const v = { id, body, el: body, cleanup: [], onKey: null };
  const old = viewEl.firstElementChild;
  current = v;
  const mount = () => {
    viewEl.querySelectorAll(".view").forEach(n => n.remove());
    viewEl.append(body);
    viewEl.scrollTop = 0;
    SPEC[id].render(v);
    if (!reduce && !instant) {
      const dir = nextIdx >= prevIdx ? 1 : -1;
      body.animate([
        { opacity: 0, transform: `perspective(1600px) rotateY(${dir * -12}deg) translateX(${dir * 26}px)`, filter: "blur(3px)" },
        { opacity: 1, transform: "none", filter: "blur(0)" }
      ], { duration: 560, easing: EASE });
      const sweep = h(`<div class="sweep ${dir < 0 ? "rev" : ""}"></div>`);
      viewEl.parentElement.append(sweep);
      sweep.animate([{ transform: `translateX(${dir < 0 ? "100%" : "-100%"})`, opacity: .9 }, { transform: `translateX(${dir < 0 ? "-100%" : "100%"})`, opacity: 0 }], { duration: 620, easing: EASE })
        .finished.then(() => sweep.remove(), () => sweep.remove());
    }
  };
  if (old && !reduce && !instant) {
    old.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(-10px)" }], { duration: 140, easing: "ease-in", fill: "forwards" });
    setTimeout(() => { if (current === v) mount(); }, 140);
  } else mount();
}

document.addEventListener("keydown", e => {
  if (document.querySelector(".lightbox")) return;
  if (e.target.closest && e.target.closest("input,textarea,select")) return;
  current?.onKey?.(e);
});

const W = 1080, H = 690;
function fit() {
  const st = $("#stage");
  if (isSmall()) { st.style.zoom = ""; return; }
  const z = Math.min(1, (innerWidth - 24) / W, (innerHeight - 24) / H);
  st.style.zoom = Math.max(.5, z).toFixed(3);
}

applyTheme();
const S = D.site || {};
const title = S.title || "미니홈피";
document.title = title;
$("#siteTitle").textContent = title;
$("#siteSub").textContent = S.subtitle || "";
$("#pages").dataset.side = S.profileSide === "left" ? "left" : "right";
renderProfile();
renderTabs();
renderBgm();
P.load(0, false);
fit();
addEventListener("resize", fit);
addEventListener("hashchange", () => go(location.hash.slice(1) || "home"));
go((PV && PV.open) || location.hash.slice(1) || "home", true);
})();
