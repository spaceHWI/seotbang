// 크리스마스 니트 테마. 한국 시간 12월 25일까지만 켜지고, 26일 0시가 지나면 저절로 원래 홈으로 돌아온다.
// app.js는 건드리지 않는다. 끝난 뒤에는 xmas.js·xmas.css와 index.html의 두 줄만 지우면 된다.
(() => {
  const UNTIL = Date.UTC(2026, 11, 25, 15); // 12월 26일 0시(한국)
  const root = document.documentElement;
  if (Date.now() >= UNTIL) return;
  root.classList.add("xmas");
  const themeColor = document.querySelector('meta[name="theme-color"]'), themeWas = themeColor && themeColor.content;
  if (themeColor) themeColor.content = "#a62a0a";

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = { forest: "#14573f", deep: "#0d3f2d", track: "#e64100", sun: "#fdb12a", peach: "#ffc98a", lake: "#4fb3b0", cream: "#fff3dc", wine: "#7f1d05" };
  const ROW = 5.9; // 한 단의 높이(px). xmas.css의 높이와 같이 간다

  // ---------- 무늬: 글자 하나가 한 코 ----------
  const TREE = ["....x....", "...xxx...", "..xxxxx..", "...xxx...", "..xxxxx..", ".xxxxxxx.", "..xxxxx..", ".xxxxxxx.", "xxxxxxxxx", "....x....", "....x...."];
  const HEART = ["...........", "..xx...xx..", ".xxxx.xxxx.", ".xxxxxxxxx.", ".xxxxxxxxx.", "..xxxxxxx..", "...xxxxx...", "....xxx....", ".....x.....", "...........", "..........."];
  const HILL = ["...........", "...........", ".....x.....", "....xxx....", "...xx.xx...", "..xx.x.xx..", ".xx.xxx.xx.", "xx.xxxxx.xx", "x.xxxxxxx.x", "...........", "..........."];
  const RUN = [
    ["......xx...", "......xx...", "...xxx.....", ".xxxxxxx.x.", ".x.xxx.xx..", "...xxx.....", "...xxxx....", "..xx..xx...", "xxx...xx...", ".......x...", ".......xx.."],
    ["......xx...", "......xx...", "....xx.....", "...xxxxx...", "...xxx.xx..", "...xxx.....", "...xxxx....", "...xx.xx...", ".xxx..x....", ".x....xx...", "..........."],
    ["......xx...", "......xx...", "....xxx....", "..xxxxx....", "..x.xxxx...", "....xx.....", "....xxx....", "....xxx....", "..xxxxx....", "..x..xx....", ".....xx...."],
    ["......xx...", "......xx...", "....xx.....", "...xxxxx...", "...xxx.xx..", "...xxx.....", "...xxxx....", "..xx.xxx...", ".xx....xx..", ".x.....x...", "..........."],
  ];
  const DIGIT = {
    2: [".xxxxxxxxx.", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxx...xxxx", ".......xxxx", "......xxxxx", "....xxxxxx.", "..xxxxxxx..", ".xxxxxx....", "xxxxx......", "xxxx.......", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx"],
    5: ["xxxxxxxxxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", "xxxx.......", "xxxx.......", "xxxxxxxxx..", "xxxxxxxxxx.", "xxxxxxxxxxx", ".......xxxx", ".......xxxx", "xxxx...xxxx", "xxxxxxxxxxx", "xxxxxxxxxxx", ".xxxxxxxxx."],
  };
  const mod = (a, n) => ((a % n) + n) % n;
  const zig = (i, r) => ((Math.abs((i % 6) - 3) + r) % 4 < 2 ? C.cream : C.track);

  // ---------- 뜨개질: 코 모양을 색마다 한 번만 그려 두고 찍는다 ----------
  const sprites = new Map();
  function stitch(color, w, h) {
    const key = color + w + "x" + h;
    if (sprites.has(key)) return sprites.get(key);
    const c = document.createElement("canvas"), pad = Math.ceil(h * .1);
    c.width = Math.ceil(w); c.height = Math.ceil(h * 1.45) + pad;
    const x = c.getContext("2d"), a = h * 1.42;
    x.translate(0, pad); x.fillStyle = color;
    for (const [e, s] of [[w * .05, 1], [w * .95, -1]]) {
      x.beginPath(); x.moveTo(e, -h * .08);
      x.quadraticCurveTo(e + s * w * .42, h * .12, w / 2 - s * w * .017, a * .62);
      x.lineTo(w / 2 - s * w * .017, a * .98);
      x.quadraticCurveTo(e + s * w * .05, a * .78, e, a * .42); x.fill();
    }
    const out = { c, pad };
    sprites.set(key, out);
    return out;
  }
  const shade = {};
  const dark = c => shade[c] || (shade[c] = "#" + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .74).toString(16).padStart(2, "0")).join(""));
  class Knit {
    constructor(cols, rows, width, rowH = ROW) {
      const d = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
      this.cols = cols; this.rows = rows; this.cw = width * d / cols; this.ch = rowH * d;
      const c = this.el = document.createElement("canvas");
      c.width = Math.round(width * d); c.height = Math.round(rows * rowH * d); c.setAttribute("aria-hidden", "true");
      this.x = c.getContext("2d");
    }
    // from~to 단을 다시 뜬다. at(코, 단) → 색
    draw(at, from = 0, to = this.rows) {
      const { x, cw, ch, cols } = this, X = i => Math.round(i * cw), Y = r => Math.round(r * ch), w = Math.round(cw);
      x.save(); x.beginPath(); x.rect(0, Y(from), this.el.width, Y(to) - Y(from)); x.clip();
      for (let r = from; r < to; r++) for (let i = 0; i < cols; i++) { x.fillStyle = dark(at(i, r)); x.fillRect(X(i), Y(r), X(i + 1) - X(i), Y(r + 1) - Y(r)); }
      // 바로 윗단의 코 끝이 내려와 걸치므로 한 단 위부터 찍는다
      for (let r = Math.max(0, from - 1); r < to; r++) for (let i = 0; i < cols; i++) { const s = stitch(at(i, r), w, ch); x.drawImage(s.c, X(i), Y(r) - s.pad); }
      x.restore();
    }
  }

  // ---------- 번호표 니트: 25 위로 눈이 내리고, 러너는 제자리에서 달리고 나무와 하트가 지나간다 ----------
  const ROWS = 40, SNOW = [5, 23], PATH = [24, 37], STEP = 13;
  let tick = 0, knitted = calm ? ROWS : 0;
  const pose = k => (calm ? 0 : mod(tick + (mod(k, 4) === 1 ? 0 : 2), 4)); // 옆 러너와 발을 엇갈린다
  const sheetAt = cols => {
    const mid = cols >> 1, x0 = mid - 12;
    return (i, r) => {
      if (r < 5) return r === 0 || r === 4 ? C.sun : zig(i, r);
      if (r < SNOW[1]) {
        const y = r - 7;
        for (const [n, o] of [[2, x0], [5, x0 + 13]]) { const u = i - o; if (y >= 0 && y < 14 && u >= 0 && u < 11 && DIGIT[n][y][u] === "x") return C.cream; }
        const off = i < x0 ? x0 - i : i - (x0 + 23), f = r - 5 - (tick >> 2);
        return off > 1 && mod(i * 3 + f * 5, 17) === 0 && mod(f, 3) === 1 ? C.peach : C.forest;
      }
      if (r === 23 || r === 37) return C.sun;
      if (r > 37) return zig(i, r - 37);
      const y = r - PATH[0] - 1; if (y < 0 || y > 10) return C.deep;
      const base = i - (mid - 6), k = Math.floor(base / STEP), u = mod(base, STEP) - 1;
      // 러너 자리는 고정, 다리만 바뀐다
      if (mod(k, 2) === 1) { const m = RUN[pose(k)]; if (m[y][u] === "x") return C.cream; }
      for (const d of [1, -1]) { const b = base + d, kk = Math.floor(b / STEP), uu = mod(b, STEP) - 1; if (mod(kk, 2) === 1 && RUN[pose(kk)][y][uu] === "x") return C.deep; }
      const s = base + tick, sk = Math.floor(s / STEP), su = mod(s, STEP) - 1;
      if (mod(sk, 4) === 0 && HEART[y][su] === "x") return C.track;
      if (mod(sk, 4) === 2 && TREE[y][su - 1] === "x") return C.lake;
      return C.deep;
    };
  };
  let sheets = []; // [보이는 캔버스들, Knit, at]
  function paintSheets() {
    for (const s of sheets) s.copies.forEach(c => c.getContext("2d").drawImage(s.k.el, 0, 0));
  }
  let timer = 0;
  function run() {
    clearInterval(timer);
    if (calm || !sheets.length) return;
    timer = setInterval(() => {
      const c = sheets[0] && sheets[0].copies[0];
      if (!c || !c.isConnected) { clearInterval(timer); return; }
      if (document.hidden) return;
      if (knitted < ROWS) {
        const from = knitted; knitted = Math.min(ROWS, knitted + 4);
        sheets.forEach(s => s.k.draw(s.at, from, knitted)); paintSheets(); return;
      }
      if (c.getBoundingClientRect().bottom < 0) return; // 화면 밖이면 쉰다
      tick++;
      sheets.forEach(s => { if (tick % 4 === 0) s.k.draw(s.at, SNOW[0], SNOW[1]); s.k.draw(s.at, PATH[0], PATH[1]); }); paintSheets();
    }, 120);
  }

  // ---------- 화면에 입히기 ----------
  const edgeAt = (i, r) => (r === 1 ? (i % 2 ? C.cream : C.forest) : r === 2 ? (i % 2 ? C.forest : C.cream) : C.forest);
  function edge(host, w) {
    const k = new Knit(Math.round(w / 12) * 2, 4, w, 5.2); k.draw(edgeAt);
    host.replaceChildren(k.el);
  }
  const el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  let footW = 0;
  function dress() {
    const heroes = [...document.querySelectorAll("#app .hero.bib")].filter(b => b.querySelector(".bib-num"));
    if (heroes.length) {
      const w = heroes[0].clientWidth, cols = Math.round(w / 14) * 2, k = new Knit(cols, ROWS, w), at = sheetAt(cols);
      const copies = heroes.map(b => {
        b.classList.add("bib-knit");
        const h1 = b.querySelector("h1"); if (h1.textContent === "12월의 서트방") h1.textContent = "메리 크리스마스";
        let box = b.querySelector(".xm-knit"); if (!box) { box = el("div", "xm-knit"); b.prepend(box); }
        const c = document.createElement("canvas"); c.width = k.el.width; c.height = k.el.height; c.setAttribute("aria-hidden", "true");
        box.replaceChildren(c); return c;
      });
      if (knitted) k.draw(at, 0, knitted);
      sheets = [{ k, at, copies }]; paintSheets(); run();
    } else { sheets = []; clearInterval(timer); }
    document.querySelectorAll("#app .door").forEach(d => { let e = d.querySelector(".xm-edge"); if (!e) { e = el("span", "xm-edge"); d.prepend(e); } edge(e, d.clientWidth); });
    document.querySelectorAll("#app .bib-mini").forEach(b => { let e = b.querySelector(".xm-top"); if (!e) { e = el("span", "xm-top"); b.append(e); } edge(e, b.clientWidth); });
    const foot = document.querySelector(".foot"); if (!foot) return;
    let band = document.querySelector(".xm-band"); if (!band) { band = el("div", "xm-band"); foot.before(band); footW = 0; }
    const W = root.clientWidth;
    if (W !== footW) {
      footW = W;
      const cols = Math.ceil(W / 7), k = new Knit(cols, 15, cols * 7);
      k.draw((i, r) => {
        if (r === 0 || r === 14) return C.cream;
        const y = r - 2, u = i % 13 - 1, hill = Math.floor(i / 13) % 2 === 0; if (y < 0 || y > 10) return C.wine;
        return hill ? (HILL[y][u] === "x" ? C.cream : C.wine) : (TREE[y][u - 1] === "x" ? C.sun : C.wine);
      });
      k.el.style.width = cols * 7 + "px"; band.replaceChildren(k.el);
    }
  }
  function off() {
    root.classList.remove("xmas"); clearInterval(timer); sheets = [];
    if (themeColor) themeColor.content = themeWas;
    document.querySelectorAll(".xm-knit, .xm-edge, .xm-top, .xm-band").forEach(e => e.remove());
    document.querySelectorAll(".bib-knit").forEach(b => { b.classList.remove("bib-knit"); const h = b.querySelector("h1"); if (h.textContent === "메리 크리스마스") h.textContent = "12월의 서트방"; });
  }
  function start() {
    const app = document.getElementById("app"); if (!app) return;
    let W = root.clientWidth, t = 0;
    const seen = new MutationObserver(() => { if (Date.now() >= UNTIL) { seen.disconnect(); return off(); } dress(); });
    seen.observe(app, { childList: true });
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (root.classList.contains("xmas") && root.clientWidth !== W) { W = root.clientWidth; dress(); } }, 150); });
    dress();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
