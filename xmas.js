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
  let tick = 0;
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
      k.draw(at); // 한 단씩 뜨지 않고 처음부터 다 뜬 채로 보여 준다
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
  // ---------- 깜짝 산타: 화면이 다 뜬 뒤 오른쪽에서 들어와 호호호 웃고 왼쪽으로 나간다. 한 번 들어올 때 한 번만 ----------
  const YARN = { r: C.track, d: "#c93800", w: "#fffdf6", s: "#e3cfa8", p: C.peach, c: "#f58a5b", k: "#0f3526", b: "#c98a4b", y: C.sun, m: C.wine, e: C.cream };
  // 글자 하나가 한 코, 뒤의 숫자는 이어지는 코 수
  const SANTA = ".66/.66/.66/.66/.66/.66/.30r9.27/.27r15.24/.25r19.22/.24r22.20/.22r18dr6.19/.21r18d4r6.17/.21r19d4r6.16/.20r22d3r6.15/.19r25d2r5.15/.18r27d2r5.14/.18r28d2r5.13/.17r29d3r4.13/.17r30d2r5.12/.17r31d2r4.12/.16r32d2r5.11/.16r33d2r4.11/.16r33d2r5.10/.16r33d2r5.10/.14w35rdr5.10/.14w36d2r4.10/.13w37d2r4.10/.13w37d2r5.9/.13w37.r6.9/.13w37.2r5.9/.14w36.4rw3.8/.15w34.4w7.6/.5k3.9p4w7p7w7p5.6w7.6/.3k6.7p6wp18wp5.5w9.5/.3k7.6p31.5w9.5/.2k9.k.3p31.5w9.5/.2k12.2p7k4p9k4p8.4w9.5/.2k12.2p6k6p7k6p7.4w9.5/.2k12.2p6k2p2k2p7k2p2k2p7.5w8.5/.2k11.2wp31w.5w7.6/.2k10.3w2p2c3p9rp9c3p3w.7w4.7/.2k9.4w2c6p6r5p5c6pw2.18/.3k8.4w3c6p4r7p4c6w3.18/.3k5.e3.3w4c5p4r7p4c6w4.17/.3k.3e6.2w5c3p5r7p4c4w6.17/.4e9.2w7cp2w4r5w4p2c2w7.5b.11/.2e11.2w15r3w16.4b3.10/.2e10.3w34.4b7.6/.3e6d3.3w16sw17.4b7.6/.3e4d5.3w15s3w16.b10.6/.3e2d8.2w14s5w15b10.7/.4d9.2w3s2w7s3w3s3w7s2w4b11.6/.5d9.w4s10w2mw3s9w4b4y5b4.5/.5d10w8s2w4m5w4s3w7b4y6b4.4/.5d10w13m7w13b15.3/.5d10w13m7w13b16.2/.6d9w14m5w14b16.2/.6d10w32b2k4b11./.6d10w3sw23s2w2b2k6b10./.7d9w3sw23sw3bk7b11/.7d10w2s2w21s2w3bk8b10/.8d9w3sw21sw3rk9b10/.9d8w3s2w19s2w3rk9b10/.9d9w3sw19sw3r3k8b10/.10d8w3s2w17s2w3r3k7b11/.12d6rw3s2w16sw3r3e2k5b12/.12r2d3r2w4s2w6sw7sw4r3e7b12/.11r9w4sw6sw6s2w3r4e9b10/.11r10w3s2w5sw5s2w3r4e10b10/.11r10w4s2w4sw4s2w4r5d2e7b10/.10r12w9sw4sw4r6d7eb11/.10r13w8sw8r7d7b12/.10r14w7sw7r8d8b11/.10r15w6sw6r9d8b11/.9r18w10r10d8b11/.9r19w7r12d8b11/.9r21w3r14d8b11/.9r20e7r11d8b11/.9r19e8r11d8b11/.8r20e8r11d8rb10/.8r20e8r11d8rb10/.8r20e8r13d5r2b9./.8r20e8r14d4r2b9./.8r20e8r16dr3b9./.8r20e8r20b8.2/.8r20e8r20b8.2/.8r20e8r20b7.3/.8r20e8r21b5.4/.8r20e8r21b4.5/.7r21e8r21b3.6/.7r21e8r21b2.7/.7r21e8r21b.8/.7r21y9r20.9/.7r20y10r20.9/.7k20y10k20.9/.7k20y3k5y2k20.9/.7k20y3k5y2k20.9/.7k20y3k5y2k20.9/.7k20y3k5y2k20.9/.7k20y10k20.9/.7k20y10k20.9/.7r20y10r20.9/.7r21e8r21.9/.7r21e8r21.9/.7r21e8r21.9/.7r21e8r21.9".split("/");
  const LAUGH = {"51": ".4d9.2w3s2w7s3m3s3w7s2w4b11.6", "52": ".5d9.w4s9m7s9w4b4y5b4.5", "53": ".5d10w8s2w2m9w2s3w7b4y6b4.4", "54": ".5d10w12m10w11b15.3", "55": ".5d10w11m11w11b16.2", "56": ".6d9w11m11w11b16.2", "57": ".6d10w10m11w11b2k4b11.", "58": ".6d10w3sw7m2r5m3w6s2w2b2k6b10.", "59": ".7d9w3sw7m2r6mw7sw3bk7b11", "60": ".7d10w2s2w7mr5mw7s2w3bk8b10", "61": ".8d9w3sw8m2rm2w8sw3rk9b10"}; // 웃느라 입을 벌린 줄만 바꿔 뜬다
  const SANTA_COLS = 66, SANTA_SEEN = "sb_xmas_santa";
  const unroll = s => s.replace(/(\D)(\d+)/g, (_, c, n) => c.repeat(+n));
  // 빈 코(null)는 비워 두는 뜨개 조각
  function patch(cols, rows, cw, ch, at) {
    const d = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2), c = document.createElement("canvas"), x = c.getContext("2d");
    const X = i => Math.round(i * cw * d), Y = r => Math.round(r * ch * d);
    c.width = X(cols); c.height = Y(rows); c.style.cssText = `width:${cols * cw}px;height:${rows * ch}px`;
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const v = at(i, r); if (v) { x.fillStyle = dark(v); x.fillRect(X(i), Y(r), X(i + 1) - X(i), Y(r + 1) - Y(r)); } }
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const v = at(i, r); if (v) { const s = stitch(v, Math.round(cw * d), ch * d); x.drawImage(s.c, X(i), Y(r) - s.pad); } }
    return c;
  }
  // 글자를 코로 바꾼다. width(px)에 맞추고 코 너비는 cw
  function word(text, width, cw, color) {
    const ch = cw * .85, S = 8, f = document.createElement("canvas"), x = f.getContext("2d", { willReadFrequently: true });
    const font = n => `${n}px "Black Han Sans", "Pretendard Variable", sans-serif`;
    x.font = font(100); let m = x.measureText(text);
    const n = 100 * width / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * S / cw; x.font = font(n); m = x.measureText(text);
    const cols = Math.ceil((m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / S), rows = Math.ceil((m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / S / .85);
    f.width = cols * S; f.height = rows * S; x.font = font(n);
    x.setTransform(1, 0, 0, 1 / .85, 0, 0); x.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    const p = x.getImageData(0, 0, f.width, f.height).data;
    return patch(cols, rows, cw, ch, (i, r) => {
      let sum = 0; for (let a = 1; a < S; a += 2) for (let b = 1; b < S; b += 2) sum += p[((r * S + a) * f.width + i * S + b) * 4 + 3];
      return sum > 16 * 140 ? color : null;
    });
  }
  function santaScene(box) {
    const W = innerWidth, H = innerHeight, tall = W < H * .9;
    const band = Math.min(H * .14, tall ? W * .25 : 130);
    const cw = tall ? Math.min(W / 60, (H - band) * .74 / 90) : (H - band) * .96 / 90, ch = cw * .87;
    const put = (c, cls, left, top) => { c.className = cls; c.style.left = left + "px"; c.style.top = top + "px"; box.append(c); return c; };
    const rows = Math.ceil(H / ch), bandAt = Math.round((H - band) / ch);
    const high = 90, sw = SANTA_COLS * cw;
    const left = tall ? (W - sw) / 2 + cw : W * .54, top = (bandAt - high) * ch;
    [0, 1].forEach(open => {
      const g = SANTA.map((s, r) => unroll((open && LAUGH[r]) || s));
      put(patch(SANTA_COLS, high, cw, ch, (i, r) => YARN[g[r][i]]), "xm-s-santa" + (open ? " open" : ""), left, top);
    });
    const hw = tall ? Math.min(W * .25, top * .62 + 40) : W * .14, fine = Math.max(2.6, cw * .5);
    const hos = [0, 1, 2].map(n => {
      const c = word("호", hw, fine, n === 1 ? C.sun : C.cream), h = parseFloat(c.style.height);
      const x = tall ? W / 2 + (n - 1) * hw * 1.2 - hw / 2 : W * .07 + n * hw * 1.15, y = tall ? Math.max(12, (top + 6 * ch - h) / 2) + [10, -6, 10][n] : H * .3 - n * H * .07;
      put(c, "xm-s-ho", x, y);
      c.style.animationDelay = 900 + n * 330 + "ms";
      return { x, y, w: hw, h };
    });
    // 양옆이 뾰족한 뜨개 천. 화면보다 넓어서 멈춰 있을 때는 빈틈이 없다
    const TOOTH = 8, side = TOOTH + 3 + Math.ceil(W * .015 / cw), cols = Math.ceil(W / cw) + side * 2;
    const tooth = r => Math.abs(r % (TOOTH * 2) - TOOTH);
    const cloth = (i, r) => {
      const t = tooth(r), e = Math.min(i, cols - 1 - i); if (e < t) return null; if (e < t + 2) return C.cream;
      if (r === bandAt || r === bandAt + 2) return C.cream; if (r === bandAt + 1) return i % 2 ? C.cream : C.track; if (r > bandAt) return C.wine;
      const a = mod(i, 12), b = mod(r + (Math.floor(i / 12) % 2) * 7, 14), px = (i - a + 5.5 - side) * cw, py = (r - b + 5.5) * ch, gap = cw * 3;
      if (hos.some(h => px > h.x - gap && px < h.x + h.w + gap && py > h.y - gap && py < h.y + h.h + gap)) return C.forest; // 글자 자리에는 눈을 비운다
      return (a === 5 && b > 3 && b < 7) || (b === 5 && a > 3 && a < 7) ? C.cream : C.forest;
    };
    put(patch(cols, rows, cw, ch, cloth), "xm-s-cloth", -side * cw, 0);
    box.prepend(box.lastChild);
    // 아래 띠는 산타 앞에 한 겹 더 둔다. 산타가 들썩일 때 띠를 덮지 않고 띠 뒤로 들어간다
    put(patch(cols, rows - bandAt, cw, ch, (i, r) => cloth(i, r + bandAt)), "xm-s-band", -side * cw, bandAt * ch);
    const bandTop = (bandAt + 3) * ch, room = H - bandTop, mw = Math.min(W * .88, room * .56 * 7.2), msg = word("메리 크리스마스", mw, Math.max(2.2, mw / 190), C.cream);
    put(msg, "xm-s-msg", (W - parseFloat(msg.style.width)) / 2, bandTop + (room - parseFloat(msg.style.height)) / 2);
  }
  function santa() {
    try { if (sessionStorage.getItem(SANTA_SEEN)) return; } catch { return; }
    const app = document.getElementById("app"), d = document.createElement("dialog");
    d.className = "xm-santa"; d.setAttribute("aria-label", "호호호, 메리 크리스마스");
    // 준비하는 동안에도 열린 창으로 두면 "홈 화면에 추가" 안내가 산타 뒤로 미뤄진다(app.js autoA2hs)
    d.hidden = true; d.setAttribute("open", ""); document.body.append(d);
    const wait = ms => new Promise(r => setTimeout(r, ms)), born = Date.now();
    const loaded = () => document.readyState === "complete" && app.childElementCount && !app.querySelector(".skel");
    const busy = () => document.hidden || document.querySelector("dialog[open]:not(.xm-santa)");
    (async () => {
      while (!loaded()) { if (document.querySelector(".kakao-wait") || Date.now() - born > 20000) return; await wait(150); }
      await Promise.race([document.fonts.load('40px "Black Han Sans"', "호메리크스마").catch(() => {}), wait(2500)]);
      await wait(900); // 홈이 다 보인 다음에
      while (busy()) await wait(500);
      if (Date.now() >= UNTIL) return;
      const box = el("div", "xm-s-box"); santaScene(box); d.append(box);
      d.removeAttribute("open"); d.hidden = false; d.showModal();
      try { sessionStorage.setItem(SANTA_SEEN, "1"); } catch { /* 저장 불가 */ }
      await new Promise(done => {
        d.onclick = d.onclose = done; // 누르면 바로 닫힌다
        box.addEventListener("animationend", e => { if (e.target === box) done(); });
        setTimeout(done, 7000);
      });
    })().catch(() => {}).finally(() => { if (d.open) d.close(); d.remove(); });
  }

  // app.js가 홈을 그리는 바로 그때 입혀야 원래 번호표가 잠깐 비치지 않는다. 그래서 문서를 다 읽기 전부터 지켜본다
  let watched = null;
  const seen = new MutationObserver(() => { if (Date.now() >= UNTIL) { seen.disconnect(); return off(); } dress(); });
  function watch() {
    const app = document.getElementById("app"); if (!app || watched) return;
    watched = app; early.disconnect(); seen.observe(app, { childList: true });
  }
  const early = new MutationObserver(watch);
  early.observe(root, { childList: true, subtree: true });
  function start() {
    watch(); early.disconnect(); if (!watched) return;
    let W = root.clientWidth, t = 0;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (root.classList.contains("xmas") && root.clientWidth !== W) { W = root.clientWidth; dress(); } }, 150); });
    dress(); santa();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
