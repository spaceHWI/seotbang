/* 1월 496km 이벤트 (2027-01-01 ~ 01-31). app.js가 STB496(도구)로 불러 쓴다.
   규칙: 1일 1km, 2일 2km … 31일 31km = 496km. 한 사람이 한 종목만 신청한다.
   DB는 supabase/event-496.sql. 본 사이트와 개발판(dev/)이 이 파일 하나를 함께 쓴다. */
window.STB496 = function (X) {
  "use strict";
  const { $, esc, state, api, LIVE, toast, busy, shrink, nickOf, openLogin, route, refresh, kakao, confetti, shareBtn = () => "", by = () => "", assets } = X;
  const at = (m, d, h = 0, y = 2027) => Date.UTC(y, m - 1, d, h - 9); // 한국 시간 → ms
  const START = at(1, 1), END = at(2, 1), JOIN_END = at(1, 8), REC_END = at(2, 2), GONE = at(2, 8);
  const GOAL = 49600, DAYS = Array.from({ length: 31 }, (_, i) => i + 1); // 거리는 0.01km 단위 정수로 센다
  const DAY_KEY = "stb-496-day", CATS_KEY = "stb-496-cats", CODE_KEY = "stb-496-code";
  const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
  const put = (s, k, v) => { try { v == null ? s.removeItem(k) : s.setItem(k, v); } catch { /* 저장 불가 */ } };

  /* ---------- 오늘 ---------- */
  // 개발판 연습 모드에서는 날짜를 골라 볼 수 있다(처음에는 참가 신청 기간인 1월 5일)
  const PRACTICE = !LIVE && !!window.STB_DEV;
  const PDAYS = [["", "실제 오늘"], ["1231", "12월 31일"], ["101", "1월 1일"], ["105", "1월 5일"], ["112", "1월 12일"], ["131", "1월 31일"], ["201", "2월 1일"], ["202", "2월 2일"]];
  const pday = () => { const v = get(localStorage, DAY_KEY); return v == null ? "105" : v; };
  function now() {
    if (!PRACTICE || !pday()) return Date.now();
    const n = +pday(), m = Math.floor(n / 100), d = n % 100;
    return at(m, d, 21, m === 12 ? 2026 : 2027);
  }
  const today = () => { const t = now(); return t < START ? 0 : t >= END ? 32 : Math.floor((t - START) / 86400000) + 1; };
  const on = () => now() < GONE;             // 탭·홈에 보이는 동안
  const main = () => now() < END;            // 홈 배너 첫 장
  const joinOpen = () => now() < JOIN_END;
  const recOpen = () => now() >= START && now() < REC_END;
  const dayOf = sec => Math.floor((sec * 1000 - START) / 86400000) + 1;
  const kst = sec => new Date(sec * 1000 + 9 * 3600000);
  const two = n => String(n).padStart(2, "0");
  const hm = sec => `${two(kst(sec).getUTCHours())}:${two(kst(sec).getUTCMinutes())}`;
  const when = sec => `${dayOf(sec)}일 ${hm(sec)}`;
  const kmt = c => String(Math.round(c) / 100);

  /* ---------- 자료 ---------- */
  const EMPTY = { entries: [], teams: [], records: [], awards: [] };
  const D = () => state.e496 || EMPTY;
  const entryOf = p => D().entries.find(e => e.p === p);
  const meId = () => state.me && state.me.id;
  const teamOf = (p, kind) => D().teams.find(t => t.kind === kind && t.m.includes(p));
  const award = kind => D().awards.find(a => a.kind === kind);
  const size = kind => (kind === "duo" ? 2 : 4);

  // 한 사람 또는 한 팀의 합산. day[d] 그날 거리, hit[d] 그날 할당량을 채운 시각, cross 496을 채운 시각
  function tally(ps) {
    const r = { day: Array(32).fill(0), hit: Array(32).fill(0), total: 0, cross: 0, by: {}, last: 0 };
    ps.forEach(p => (r.by[p] = { total: 0, day: Array(32).fill(0) }));
    for (const x of D().records) {           // 마친 시각 순서로 온다
      const b = r.by[x.p]; if (!b) continue;
      const d = dayOf(x.t), c = Math.round(x.k * 100); if (d < 1 || d > 31) continue;
      r.day[d] += c; r.total += c; b.day[d] += c; b.total += c; r.last = x.t;
      if (!r.hit[d] && r.day[d] >= d * 100) r.hit[d] = x.t;
      if (!r.cross && r.total >= GOAL) r.cross = x.t;
    }
    const T = Math.min(today(), 32);
    r.days = r.hit.filter(Boolean).length;
    r.miss = DAYS.filter(d => d < T && !r.hit[d]);   // 지난 날 가운데 아직 못 채운 날(나중에 올려도 된다)
    r.done = r.days === 31 ? r.hit[31] : 0;
    return r;
  }
  const byDaily = (a, b) => (a.r.done && b.r.done ? a.r.done - b.r.done : (b.r.done ? 1 : 0) - (a.r.done ? 1 : 0)) || a.r.miss.length - b.r.miss.length || b.r.days - a.r.days || b.r.total - a.r.total;
  const byTotal = (a, b) => (a.r.cross && b.r.cross ? a.r.cross - b.r.cross : (b.r.cross ? 1 : 0) - (a.r.cross ? 1 : 0)) || b.r.total - a.r.total || (a.r.last - b.r.last);
  function table(kind) {
    if (kind === "classic" || kind === "mile")
      return D().entries.filter(e => e.c.includes(kind)).map(e => ({ id: e.p, name: nickOf(e.p), ps: [e.p], r: tally([e.p]) })).sort(kind === "classic" ? byDaily : byTotal);
    return D().teams.filter(t => t.kind === kind).map(t => ({ id: t.id, name: t.name, ps: t.m, full: t.m.length === size(kind), r: tally(t.m) }))
      .sort((a, b) => (b.full ? 1 : 0) - (a.full ? 1 : 0) || (kind === "duo" ? byDaily(a, b) : byTotal(a, b)));
  }
  // 종목을 끝낸 시각(없으면 0). 팀은 인원이 다 차야 한다.
  const finished = (kind, row) => (kind === "duo" || kind === "team" ? row.full : true) && (kind === "classic" || kind === "duo" ? row.r.done : row.r.cross) || 0;

  /* ---------- 서버 ---------- */
  const DB = LIVE ? {
    list: () => api.rpc("bingo_496_state", {}),
    join: (me, cats) => api.rpc("bingo_496_join", { p_token: me.token, p_cats: cats }),
    quit: me => api.rpc("bingo_496_quit", { p_token: me.token }),
    teamCreate: (me, kind, name) => api.rpc("bingo_496_team_create", { p_token: me.token, p_kind: kind, p_name: name }),
    teamPeek: code => api.rpc("bingo_496_team_peek", { p_code: code }),
    teamJoin: (me, code) => api.rpc("bingo_496_team_join", { p_token: me.token, p_code: code }),
    teamLeave: (me, kind) => api.rpc("bingo_496_team_leave", { p_token: me.token, p_kind: kind }),
    teamRename: (me, id, name) => api.rpc("bingo_496_team_rename", { p_token: me.token, p_team: id, p_name: name }),
    codes: me => api.rpc("bingo_496_codes", { p_token: me.token }),
    photos: (token, p) => api.rpc("bingo_496_photos", { p_token: token, p_player: p }),
    photoUrl: path => api.proofUrl(path),
    async photo(me, blob, i) { const path = `${me.id}/96-${Date.now()}${i}.jpg`; await api.putProof(path, blob, me.token); return path; },
    add: (me, rows, photos) => api.rpc("bingo_496_add", { p_token: me.token, p_rows: rows, p_photos: photos }),
    remove: (token, id) => api.rpc("bingo_496_delete", { p_token: token, p_record: id }),
    award: (token, kind, id) => api.rpc("bingo_496_award", { p_token: token, p_kind: kind, p_target: id }),
    draw: token => api.rpc("bingo_496_draw", { p_token: token }),
  } : demo();

  function demo() {
    const { db, save, auth, uid, toDataUrl } = api.demo;
    const fail = m => { throw new Error(m); };
    const E = () => db.e496 || (db.e496 = PRACTICE ? sample() : { entries: [], teams: [], records: [], awards: [] });
    const open = () => joinOpen() || fail("참가 신청은 1월 7일에 마감됐습니다");
    const admin = t => db.admin === t || fail("운영진 로그인이 풀렸습니다. 다시 들어와 주십시오");
    const mine = (p, kind) => E().teams.find(t => t.kind === kind && t.m.includes(p));
    const leave = (p, kind) => { const t = mine(p, kind); if (!t) return; t.m = t.m.filter(x => x !== p); if (t.owner === p) t.owner = t.m[0]; E().teams = E().teams.filter(x => x.m.length); };
    const nameOk = (n, kind, not) => { n = String(n || "").replace(/\s+/g, " ").trim(); if (n.length < 1 || n.length > 14) fail("팀명은 1~14자로 적어 주십시오"); if (E().teams.some(t => t.kind === kind && t.id !== not && t.name.toLowerCase() === n.toLowerCase())) fail("이미 있는 팀명입니다. 다른 이름을 적어 주십시오"); return n; };
    // 개발판 예시: 한 달치를 만들어 두고, 고른 날짜까지만 보여 준다
    function sample() {
      const P = i => "ex-" + i, e = { entries: [], teams: [], records: [], awards: [] };
      const cats = [["duo"], ["classic"], ["classic"], ["duo"], ["team"], ["duo"], ["team"], ["team"], ["team"], ["mile"]];
      cats.forEach((c, i) => e.entries.push({ p: P(i), c }));
      [["duo", "무릎아 미안해", [0, 3]], ["team", "치킨은 10km부터", [4, 6, 7, 8]], ["duo", "커피만 노린다", [5]]].forEach(([kind, name, m], i) => e.teams.push({ id: "ex-t" + i, kind, name, owner: P(m[0]), m: m.map(P), code: ["DEER22", "CH2CK4", "C2FFEE"][i] }));
      const run = (i, d, k, h, mi) => k > 0 && e.records.push({ id: `ex-r${i}-${d}`, p: P(i), t: Math.round((at(1, d, h) + mi * 60000) / 1000), k: Math.round(k * 10) / 10, photos: [] });
      DAYS.forEach(d => {
        run(0, d, d + (d % 3) * .4, 6 + d % 4, 12); run(1, d, d, 7, 40); run(2, d, d + .2, d === 31 ? 9 : 19, 5);
        run(3, d, d % 2 ? 3 : 8, 18, 20); if (d !== 9) run(4, d, d, 20, 10); if (d < 9) run(5, d, d, 8, 0); else if (d % 2) run(5, d, 12, 8, 0);
        if (d % 3) run(6, d, 10, 12, 30); if (d % 4 === 0) run(7, d, 21, 10, 15); if (d % 2) run(8, d, 7, 21, 0); run(9, d, 19.4, 6, 30);
      });
      return e;
    }
    return {
      async list() {
        const e = E(), t = now() / 1000;
        return { entries: e.entries.map(x => ({ ...x })), teams: e.teams.map(({ code, ...x }) => ({ ...x })), awards: e.awards.map(x => ({ ...x })), records: e.records.filter(r => r.t <= t).map(({ photos, ...r }) => r).sort((a, b) => a.t - b.t) };
      },
      async join(me, cats) { auth(me); open(); if (cats.length !== 1) fail("종목은 하나만 신청할 수 있습니다"); const e = E().entries.find(x => x.p === me.id); e ? (e.c = cats) : E().entries.push({ p: me.id, c: cats }); ["duo", "team"].forEach(k => cats.includes(k) || leave(me.id, k)); save(); },
      async quit(me) { auth(me); open(); if (E().records.some(r => r.p === me.id)) fail("올린 기록이 있어 신청을 취소할 수 없습니다. 기록을 먼저 지워 주십시오"); ["duo", "team"].forEach(k => leave(me.id, k)); E().entries = E().entries.filter(x => x.p !== me.id); save(); },
      async teamCreate(me, kind, name) { auth(me); open(); if (mine(me.id, kind)) fail("이미 팀이 있습니다"); const code = Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join(""); E().teams.push({ id: uid(), kind, name: nameOk(name, kind), owner: me.id, m: [me.id], code }); save(); return code; },
      async teamPeek(code) { const t = E().teams.find(x => x.code === code.trim().toUpperCase()); return t ? { id: t.id, kind: t.kind, name: t.name } : null; },
      async teamJoin(me, code) {
        auth(me); open(); const t = E().teams.find(x => x.code === code.trim().toUpperCase()) || fail("맞는 팀이 없습니다. 코드를 다시 확인해 주십시오");
        if (t.m.includes(me.id)) return; if (mine(me.id, "duo") || mine(me.id, "team")) fail("이미 다른 팀에 있습니다. 그 팀에서 나온 뒤 합류할 수 있습니다"); if (t.m.length >= size(t.kind)) fail("이미 다 찬 팀입니다");
        const e = E().entries.find(x => x.p === me.id); e ? (e.c = [t.kind]) : E().entries.push({ p: me.id, c: [t.kind] }); t.m.push(me.id); save();
      },
      async teamLeave(me, kind) { auth(me); open(); leave(me.id, kind); save(); },
      async teamRename(me, id, name) { auth(me); const t = E().teams.find(x => x.id === id && x.owner === me.id) || fail("팀명은 팀장만 바꿀 수 있습니다"); t.name = nameOk(name, t.kind, id); save(); },
      async codes(me) { return Object.fromEntries(E().teams.filter(t => t.m.includes(me.id)).map(t => [t.kind, t.code])); },
      async photos(token, p) { return Object.fromEntries(E().records.filter(r => r.p === p).map(r => [r.id, r.photos || []])); },
      photoUrl: path => path,
      photo: (me, blob) => toDataUrl(blob),
      async add(me, rows, photos) {
        auth(me); if (!E().entries.some(x => x.p === me.id)) fail("참가 신청을 먼저 해 주십시오");
        const add = rows.map(r => ({ id: uid(), p: me.id, t: Math.round(Date.parse(r.at) / 1000), k: r.km, photos }));
        for (const r of add) { if (r.t * 1000 > now() + 300000) fail("아직 지나지 않은 시각입니다. 마친 시각을 확인해 주십시오"); if (E().records.some(x => x.p === r.p && x.t === r.t && x.k === r.k)) fail("이미 올린 기록입니다"); }
        E().records.push(...add); save(); return add.length;
      },
      async remove(token, id) { E().records = E().records.filter(r => r.id !== id || (db.admin !== token && r.p !== meId())); save(); },
      async award(token, kind, id) { admin(token); E().awards = E().awards.filter(a => a.kind !== kind); if (id) E().awards.push(kind === "classic" || kind === "mile" ? { kind, p: id, team: null } : { kind, p: null, team: id }); save(); },
      async draw(token) { admin(token); const ok = table("duo").filter(r => finished("duo", r)); if (!ok.length) fail("31일까지 채운 듀오가 아직 없습니다"); const id = ok[Math.floor(Math.random() * ok.length)].id; E().awards = E().awards.filter(a => a.kind !== "duo"); E().awards.push({ kind: "duo", p: null, team: id }); save(); return id; },
    };
  }

  /* ---------- 그림 조각 ---------- */
  const IMG = k => `${assets}496/${k}.svg`;
  const ANIMALS = ["deer", "boar", "dog", "cat"];
  const animal = id => ANIMALS[[...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 4];
  const av = (k, c = "") => `<span class="e4-av ${k} ${c}" aria-hidden="true"><img src="${IMG(k)}" alt="" decoding="async"></span>`;
  const who = p => av(animal(p));
  // 팀원끼리는 서로 다른 동물로
  const crewOf = ps => { const used = []; return ps.map(p => { let a = animal(p), i = ANIMALS.indexOf(a); while (used.includes(a) && used.length < 4) a = ANIMALS[++i % 4]; used.push(a); return a; }); };
  const pair = ps => `<span class="${ps.length > 2 ? "e4-quad" : "e4-pair"}">${crewOf(ps).map(a => av(a)).join("")}</span>`;
  const crew = (cls = "e4-crew") => `<img class="${cls}" src="${IMG("crew")}" alt="" width="1977" height="968" decoding="async">`;
  const CATS = [
    { k: "classic", n: "클래식", a: av("deer"), d: "1일 1km부터 31일 31km까지", w: "하루도 빠짐없이 채운 사람 중 31일에 가장 먼저 끝낸 1명", l: "우승", p: "스톤 식사권" },
    { k: "mile", n: "마일리지", a: av("boar"), d: "하루 거리 상관없이 누적 496km", w: "496km를 가장 먼저 채운 1명", l: "우승", p: "스톤 식사권" },
    { k: "duo", n: "듀오", a: `<span class="e4-pair">${av("dog")}${av("cat")}</span>`, d: "둘이 합쳐 매일 그날 거리만큼. 한 명이 다 뛰어도 됩니다", w: "31일까지 채운 팀 중 1팀 추첨", l: "당첨", p: "커피 쿠폰. 재밌는 팀명 투표 1위 팀에도 커피 쿠폰" },
    { k: "team", n: "4인 팀전", a: `<span class="e4-quad">${ANIMALS.map(x => av(x)).join("")}</span>`, d: "넷이 합쳐 누적 496km", w: "496km를 가장 먼저 채운 팀", l: "우승", p: "커피 쿠폰" }];
  const catOf = k => CATS.find(c => c.k === k);
  const bar = (parts, goal) => { const sum = parts.reduce((a, b) => a + b, 0), g = Math.max(goal, sum) || 1; return `<div class="e4-bar" aria-hidden="true">${parts.map((c, i) => (c ? `<i class="c${i}" style="width:${(c / g * 100).toFixed(2)}%"></i>` : "")).join("")}</div>`; };
  const head = (h, sub = "") => `<h1 class="e4-h">${h}</h1>${sub ? `<p class="e4-lede">${sub}</p>` : ""}`;
  const back = (href, t) => `<a class="e4-back" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>${t}</a>`;
  const practice = () => (PRACTICE ? `<div class="e4-prac"><label for="e4-day">테스트 날짜</label><select id="e4-day">${PDAYS.map(([v, t]) => `<option value="${v}"${v === pday() ? " selected" : ""}>${t}</option>`).join("")}</select><p>고른 날짜의 화면을 미리 봅니다. 개발판에만 보입니다.</p></div>` : "");
  const paint = html => {
    $("#app").innerHTML = `<div class="e4">${html}${practice()}</div>`;
    const s = $("#e4-day"); if (s) s.onchange = async () => { put(localStorage, DAY_KEY, s.value); await refresh(); route(true); };
  };
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  const reload = async h => { await refresh(); go(h); };
  const login = why => openLogin(why);

  /* ---------- 홈 ---------- */
  const ctaOf = () => {
    const e = entryOf(meId());
    if (e) return recOpen() ? ["#/496", "내 기록 올리기"] : ["#/496", now() < START ? "내 신청 보기" : "결과 보기"];
    return joinOpen() ? ["#/496/join", "참가 신청"] : ["#/496/board", "현황 보기"];
  };
  const banner = () => {
    if (!main()) return "";
    const [h, t] = ctaOf();
    return `<section class="e4 e4-bn" aria-label="1월 496km 달리기 이벤트"><p>1월 한 달, 하루 1km씩 더</p><h1>496</h1><div class="e4-road"></div>${crew()}<a class="e4-btn w" href="${h}">${t}</a></section>`;
  };
  const door = () => (on() ? { href: "#/496", art: `<span class="e4-door"><img src="${IMG("deer")}" alt=""></span>`, n: D().entries.length, unit: "명", title: "1월 496", sub: now() < JOIN_END ? "참가 신청 1월 7일까지" : now() < END ? "하루 1km씩 더, 한 달 496km" : recOpen() ? "기록 올리기 2월 1일까지" : "한 달 결과 보기" } : null);

  /* ---------- 이벤트 소개 ---------- */
  function hub() {
    const e = entryOf(meId());
    paint(`${e ? back("#/496", "내 기록") : ""}
      <section class="e4-hero">${shareBtn()}<h1>1월 496</h1><p>1부터 31까지 더하면 496. 1월 1일~31일</p>${crew()}</section>
      ${e ? "" : `<div class="e4-two">${joinOpen() ? `<a class="e4-btn" href="#/496/join">참가 신청</a>` : ""}<a class="e4-btn w" href="#/496/board">지금 현황 보기</a></div>`}
      <div class="e4-cats">${CATS.map(c => `<article class="e4-c e4-kc">${c.a}<div><h2>${c.n}</h2><p>${c.d}</p></div><dl><dt>${c.l}</dt><dd>${c.w}</dd><dt>상품</dt><dd>${c.p}</dd></dl></article>`).join("")}</div>
      <section class="e4-c e4-rules"><h2>기록 올리기</h2><ul>
        <li>매일 올려도 되고, 마지막에 한꺼번에 올려도 됩니다. 1월에 달린 기록을 2월 1일 밤 12시까지 받습니다.</li>
        <li>거리, 날짜, 시각이 보이는 기록 캡처를 같이 올립니다. 캡처는 본인과 운영진만 봅니다.</li>
        <li>하루에 여러 번 뛰면 더해집니다.</li>
        <li>1등은 올린 시각이 아니라 운동을 마친 시각으로 정합니다.</li>
        <li>한 사람이 한 종목만 신청할 수 있습니다. 종목은 1월 7일까지 바꿀 수 있습니다.</li>
        <li>참가 신청은 1월 7일까지. 늦게 신청해도 1일부터 달린 기록을 올릴 수 있습니다.</li></ul></section>
      ${now() >= START && now() < END ? `<a class="e4-link" href="#/bingo">12월 미션 빙고 보기</a>` : ""}`);
  }

  /* ---------- 참가 신청 ---------- */
  function pick() {
    const e = entryOf(meId());
    if (!joinOpen()) return go("#/496/board");
    let sel = null; try { sel = JSON.parse(get(sessionStorage, CATS_KEY)); } catch { /* 처음 */ }
    if (!Array.isArray(sel)) sel = e ? [...e.c] : [];
    if (sel.length > 1) sel = []; // 한 종목 규칙 전에 여러 개 고른 사람은 새로 고른다
    paint(`${back(e ? "#/496" : "#/496/info", "이전")}${head("어떤 종목에 나갈까요?", "한 종목만 신청할 수 있습니다. 1월 7일까지 바꿀 수 있습니다.")}
      <div class="e4-cats">${CATS.map(c => `<button type="button" class="e4-c e4-kc e4-pick" data-k="${c.k}" aria-pressed="${sel.includes(c.k)}">${c.a}<span><b>${c.n}</b><span>${c.d}</span></span><i class="e4-ck" aria-hidden="true"></i></button>`).join("")}</div>
      <button type="button" class="e4-btn" id="e4-go">${e ? "저장하기" : "신청하기"}</button>
      ${e ? `<button type="button" class="e4-link" id="e4-quit">신청 취소</button>` : ""}`);
    const b = $("#e4-go"), sync = () => { b.disabled = !sel.length; put(sessionStorage, CATS_KEY, JSON.stringify(sel)); };
    sync();
    document.querySelectorAll(".e4-pick").forEach(x => (x.onclick = () => { sel = [x.dataset.k]; document.querySelectorAll(".e4-pick").forEach(y => y.setAttribute("aria-pressed", y === x)); sync(); }));
    b.onclick = () => {
      if (!state.me) return login("참가 신청은 로그인한 뒤에 할 수 있습니다");
      const gone = ["duo", "team"].filter(k => !sel.includes(k) && teamOf(meId(), k));
      if (gone.length && !confirm(`${gone.map(k => `"${teamOf(meId(), k).name}"`).join(", ")} 팀에서도 나가게 됩니다. 저장하시겠습니까?`)) return;
      busy(b, async () => {
        await DB.join(state.me, CATS.map(c => c.k).filter(k => sel.includes(k)));
        put(sessionStorage, CATS_KEY, null);
        await refresh();
        const need = ["duo", "team"].find(k => sel.includes(k) && !teamOf(meId(), k));
        go(need ? `#/496/team/${need}` : e ? "#/496" : "#/496/done");
        if (e && !need) toast("종목을 저장했습니다");
      });
    };
    const q = $("#e4-quit");
    if (q) q.onclick = () => confirm("참가 신청을 취소하시겠습니까? 팀에서도 나가게 됩니다.") && busy(q, async () => { await DB.quit(state.me); put(sessionStorage, CATS_KEY, null); await reload("#/496/info"); toast("신청을 취소했습니다"); });
  }

  /* ---------- 팀 ---------- */
  let codes = {}, codesFor = "";
  async function loadCodes() {
    if (!state.me) return;
    const key = state.me.id + ":" + D().teams.filter(t => t.m.includes(state.me.id)).map(t => t.id).join();
    if (codesFor === key) return;
    codes = await DB.codes(state.me).catch(() => ({})) || {}; codesFor = key;
  }
  const inviteUrl = code => `${location.origin}${location.pathname.replace(/[^/]*$/, "")}?team=${code}`;
  async function invite(t, code) {
    const url = inviteUrl(code), text = `[서트방 1월 496] "${t.name}" ${catOf(t.kind).n} 팀원을 기다립니다.\n초대 코드 ${code}`;
    const K = window.Kakao;
    if (K && K.isInitialized && K.isInitialized()) {
      try { K.Share.sendDefault({ objectType: "text", text, link: { mobileWebUrl: url, webUrl: url }, buttonTitle: "팀 합류하기" }); return; } catch { /* 아래로 */ }
    }
    if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* 닫음 */ } return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast("초대 링크를 복사했습니다"); } catch { toast(`초대 코드는 ${code}입니다`); }
  }
  const slots = t => `<ul class="e4-slots n${size(t.kind)}">${Array.from({ length: size(t.kind) }, (_, i) => (t.m[i] ? `<li>${av(crewOf(t.m)[i])}<span>${esc(nickOf(t.m[i]))}</span></li>` : `<li><span class="e4-av no"></span><span>빈자리</span></li>`)).join("")}</ul>`;
  let teamMode = "make", teamDraft = "";
  function team(kind) {
    if (!catOf(kind) || !["duo", "team"].includes(kind)) return go("#/496");
    if (!state.me) { put(sessionStorage, CATS_KEY, JSON.stringify([kind])); return go("#/496/join"); }
    const e = entryOf(meId()), t = teamOf(meId(), kind), c = catOf(kind);
    if (!e || !e.c.includes(kind)) return go(joinOpen() ? "#/496/join" : "#/496");
    const next = () => { const o = kind === "duo" && e.c.includes("team") && !teamOf(meId(), "team"); return o ? "#/496/team/team" : "#/496/done"; };
    if (t) {
      const full = t.m.length === size(kind), own = t.owner === meId();
      paint(`${back("#/496", "내 기록")}${head(esc(t.name), c.n)}
        <section class="e4-c">${slots(t)}${full ? "" : `<div class="e4-code"><span>초대 코드</span><b id="e4-code">······</b></div>`}</section>
        ${!full && joinOpen() ? `<button type="button" class="e4-btn y" id="e4-inv">카톡으로 팀원 초대</button>` : ""}
        <a class="e4-btn" href="${next()}">${next().endsWith("/team") ? "다음, 4인 팀 정하기" : "확인"}</a>
        ${own && now() < END ? `<details class="e4-c e4-more"><summary>팀명 바꾸기</summary><form id="e4-ren"><label class="e4-f">팀명<input name="n" maxlength="14" required value="${esc(t.name)}" autocomplete="off"></label><button class="e4-btn y">저장</button></form></details>` : ""}
        ${joinOpen() ? `<button type="button" class="e4-link" id="e4-leave">팀 나가기</button>` : ""}`);
      kakao();
      loadCodes().then(() => { const b = $("#e4-code"); if (b && codes[kind]) b.textContent = codes[kind]; });
      const inv = $("#e4-inv"); if (inv) inv.onclick = () => (codes[kind] ? invite(t, codes[kind]) : toast("초대 코드를 불러오는 중입니다. 다시 눌러 주십시오"));
      const ren = $("#e4-ren"); if (ren) ren.onsubmit = ev => { ev.preventDefault(); busy($("button", ren), async () => { await DB.teamRename(state.me, t.id, ren.n.value); await refresh(); route(true); toast("팀명을 바꿨습니다"); }); };
      const lv = $("#e4-leave"); if (lv) lv.onclick = () => confirm(`"${t.name}" 팀에서 나가시겠습니까?`) && busy(lv, async () => { await DB.teamLeave(state.me, kind); await refresh(); route(); toast("팀에서 나왔습니다"); });
      return;
    }
    if (!joinOpen()) return go("#/496");
    paint(`${back("#/496/join", "이전")}${head(`${c.n} 팀 정하기`)}
      <form class="e4-c e4-form" id="e4-team"><div class="e4-seg" role="group" aria-label="팀 정하는 방법"><button type="button" data-m="make" aria-pressed="${teamMode === "make"}">팀 만들기</button><button type="button" data-m="code" aria-pressed="${teamMode === "code"}">초대 코드 입력</button></div>
      ${teamMode === "make" ? `<label class="e4-f">팀명<input name="v" maxlength="14" required autocomplete="off" placeholder="예: ${kind === "duo" ? "무릎아 미안해" : "치킨은 10km부터"}" value="${esc(teamDraft)}"></label>${kind === "duo" ? `<p>재밌는 팀명 투표 1위 팀에 커피 쿠폰</p>` : ""}`
        : `<label class="e4-f">초대 코드 6자리<input name="v" class="up" maxlength="6" minlength="6" required autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(get(sessionStorage, CODE_KEY) || "")}"></label>`}
      <button class="e4-btn">${teamMode === "make" ? "팀 만들기" : "합류하기"}</button></form>
      <a class="e4-link" href="${next()}">나중에 정하기</a>`);
    const f = $("#e4-team");
    if (teamMode === "make") f.v.oninput = () => (teamDraft = f.v.value);
    f.querySelectorAll("[data-m]").forEach(b => (b.onclick = () => { teamMode = b.dataset.m; team(kind); }));
    f.onsubmit = ev => {
      ev.preventDefault(); const v = f.v.value;
      busy($(".e4-btn", f), async () => {
        if (teamMode === "make") { await DB.teamCreate(state.me, kind, v); teamDraft = ""; await refresh(); route(); toast("팀을 만들었습니다. 팀원을 초대해 주십시오"); }
        else {
          const p = await DB.teamPeek(v); if (p && p.kind !== kind) throw new Error(`${catOf(p.kind).n} 팀 코드입니다`);
          const drop = CATS.filter(c => c.k !== kind && e.c.includes(c.k)).map(c => c.n);
          if (drop.length && !confirm(`합류하면 ${drop.join(", ")} 신청은 취소됩니다. 합류하시겠습니까?`)) return;
          await DB.teamJoin(state.me, v); put(sessionStorage, CODE_KEY, null); await refresh(); route(); toast("팀에 합류했습니다");
        }
      });
    };
  }
  // 카톡 초대 링크로 들어왔을 때
  function invited() {
    const code = get(sessionStorage, CODE_KEY);
    if (!code) return go("#/496");
    paint(`<p class="e4-lede" aria-busy="true">초대를 확인하고 있습니다</p>`);
    DB.teamPeek(code).then(p => {
      if (location.hash !== "#/496/invite") return;
      const t = p && D().teams.find(x => x.id === p.id);
      if (!p || !t) { put(sessionStorage, CODE_KEY, null); toast("없어진 팀이거나 잘못된 초대입니다", true); return go("#/496"); }
      if (t.m.includes(meId())) { put(sessionStorage, CODE_KEY, null); return go(`#/496/team/${t.kind}`); }
      const full = t.m.length >= size(t.kind), shut = !joinOpen(), e = entryOf(meId());
      const other = ["duo", "team"].map(k => teamOf(meId(), k)).find(Boolean), drop = e ? CATS.filter(c => c.k !== t.kind && e.c.includes(c.k)).map(c => c.n) : [];
      paint(`<section class="e4-hero y"><h1>${esc(t.name)}</h1><p>${catOf(t.kind).n} 팀 초대</p>${crew()}</section>
        <section class="e4-c">${slots(t)}<p class="e4-mid">${catOf(t.kind).d}</p></section>
        ${full || shut ? `<p class="e4-lede">${shut ? "참가 신청은 1월 7일에 마감됐습니다." : "이미 다 찬 팀입니다."}</p>` : other ? `<p class="e4-lede">이미 "${esc(other.name)}" 팀에 있습니다. 그 팀에서 나온 뒤 합류할 수 있습니다.</p><a class="e4-btn w" href="#/496/team/${other.kind}">내 팀 보기</a>` : `${drop.length ? `<p class="e4-lede">합류하면 ${drop.join(", ")} 신청은 취소되고 ${t.kind === "duo" ? "듀오로" : "4인 팀전으로"} 바뀝니다.</p>` : ""}<button type="button" class="e4-btn" id="e4-in">팀 합류하기</button>`}
        <a class="e4-link" href="#/496/info">이벤트 규칙 보기</a>`);
      const b = $("#e4-in");
      if (b) b.onclick = () => { if (!state.me) return login("팀 합류는 로그인한 뒤에 할 수 있습니다"); busy(b, async () => { await DB.teamJoin(state.me, code); put(sessionStorage, CODE_KEY, null); await reload("#/496/done"); toast("팀에 합류했습니다"); }); };
    }).catch(e => toast(e.message, true));
  }
  function done() {
    const e = entryOf(meId()); if (!e) return go("#/496");
    const no = D().entries.indexOf(e) + 1;
    paint(`<section class="e4-hero y"><h1>신청 완료</h1><p>참가번호 ${String(no).padStart(3, "0")}</p>${crew()}</section>
      <section class="e4-c"><h2>내 종목</h2><ul class="e4-li">${CATS.filter(c => e.c.includes(c.k)).map(c => { const t = teamOf(meId(), c.k), n = t && size(c.k) - t.m.length; return `<li>${c.a}<div><b>${c.n}</b>${c.k === "duo" || c.k === "team" ? `<p>${t ? `${esc(t.name)}${n ? `, ${n}명 더 필요` : ""}` : "아직 팀이 없습니다"}</p>` : ""}</div>${c.k === "duo" || c.k === "team" ? `<a class="e4-btn s w" href="#/496/team/${c.k}">${t ? (n ? "초대" : "보기") : "팀 정하기"}</a>` : ""}</li>`; }).join("")}</ul></section>
      <a class="e4-btn" href="#/496">${now() < START ? "내 기록 화면으로" : "기록 올리러 가기"}</a>`);
  }

  /* ---------- 내 기록 ---------- */
  function stairs(r) {
    const T = today();
    return `<div class="e4-stair" role="img" aria-label="31일 가운데 ${r.days}일 달성">${DAYS.map(d => `<i class="${r.hit[d] ? "on" : r.day[d] ? "part" : d < T ? "miss" : ""}${d === Math.min(T, 31) && T > 0 ? " now" : ""}" style="height:${(d / 31 * 100).toFixed(1)}%"></i>`).join("")}</div><div class="e4-ax" aria-hidden="true"><span>1일</span><span>31일</span></div>`;
  }
  const missText = m => (m.length > 3 ? `지난 ${m.length}일치` : `1월 ${m.map(d => d + "일").join(", ")}`);
  function mine() {
    const e = entryOf(meId());
    if (!e) return hub();
    const p = meId(), r = tally([p]), T = today(), live = T >= 1 && T <= 31, dailyMe = e.c.includes("classic");
    const duo = teamOf(p, "duo"), four = teamOf(p, "team");
    const fin = e.c.map(k => { const row = k === "duo" || k === "team" ? table(k).find(x => x.ps.includes(p)) : { r }; const t = row && finished(k, row); return t ? { k, t, row } : null; }).filter(Boolean);
    const wins = D().awards.filter(a => a.p === p || (a.team && [duo, four].some(t => t && t.id === a.team)));
    const add = recOpen() ? `<a class="e4-btn" href="#/496/add">기록 올리기</a>` : "";
    const goal = T * 100, todayKm = live ? r.day[T] : 0;
    const top = fin.length || wins.length ? finHtml(fin, wins, r)
      : T < 1 ? `<section class="e4-hero"><h1>1월 1일 시작</h1><p>첫날은 1km</p>${crew()}</section>`
      : "";
    const teamCard = (k, t) => {
      if (!e.c.includes(k)) return "";
      if (!t) return joinOpen() ? `<section class="e4-c"><h2>${catOf(k).n}</h2><p>아직 팀이 없습니다.</p><a class="e4-btn y" href="#/496/team/${k}">팀 정하기</a></section>` : "";
      const q = tally(t.m), lack = size(k) - t.m.length, dly = k === "duo";
      const show = m => (dly && live ? q.by[m].day[T] : q.by[m].total), g = dly && live ? goal : GOAL, s = dly && live ? q.day[T] : q.total;
      return `<section class="e4-c"><div class="e4-row"><h2>${esc(t.name)}</h2><a class="e4-in" href="#/496/team/${k}">${catOf(k).n}${lack ? `, ${lack}명 더 필요` : ""}</a></div>
        <div class="e4-row e4-num"><span>${dly && live ? "오늘 둘이" : "합쳐서"}</span><span>${kmt(s)} / ${kmt(g)}km</span></div>${bar(t.m.map(show), g)}
        <ul class="e4-legend">${t.m.map((m, i) => `<li><i class="c${i}"></i>${esc(nickOf(m))} ${kmt(show(m))}km</li>`).join("")}</ul>
        ${dly && q.miss.length && T > 0 ? `<p class="e4-warn">${missText(q.miss)} 거리가 모자랍니다</p>` : ""}</section>`;
    };
    paint(`${top}
      ${live ? `<section class="e4-c y">${shareBtn()}${dailyMe ? `<h1 class="e4-h2">오늘은 ${T}km</h1><div class="e4-row e4-num"><span>${r.hit[T] ? "오늘 거리 달성" : `${kmt(goal - todayKm)}km 남음`}</span><span>${kmt(todayKm)} / ${T}km</span></div>${bar([todayKm], goal)}`
        : `<h1 class="e4-h2">오늘 ${kmt(todayKm)}km</h1>`}${add}</section>` : fin.length ? "" : add}
      ${T > 0 ? `<section class="e4-c"><dl class="e4-stat"><div><dt>${dailyMe ? "달성한 날" : "달린 날"}</dt><dd>${dailyMe ? r.days : r.day.filter(Boolean).length}<small>일</small></dd></div><div><dt>누적 거리</dt><dd>${kmt(r.total)}<small>km</small></dd></div><div><dt>${r.cross ? "496 달성" : "496까지"}</dt><dd>${r.cross ? `${dayOf(r.cross)}<small>일</small>` : `${kmt(GOAL - r.total)}<small>km</small>`}</dd></div></dl>
        ${dailyMe ? `${stairs(r)}${r.miss.length ? `<p class="e4-warn">${missText(r.miss)} 거리가 모자랍니다. 달렸다면 지금 올려도 됩니다</p>` : ""}` : `<div class="e4-gap">${bar([r.total], GOAL)}</div>`}</section>` : ""}
      ${teamCard("duo", duo)}${teamCard("team", four)}
      <div class="e4-two"><a class="e4-btn w" href="#/496/board">전체 현황 보기</a>${r.total ? `<button type="button" class="e4-btn w" id="e4-recs">올린 기록 보기</button>` : ""}</div>
      <p class="e4-links"><a href="#/496/info">이벤트 규칙</a>${joinOpen() ? `<a href="#/496/join">종목 바꾸기</a>` : ""}${recOpen() ? `<a href="#/496/bulk">여러 날 한꺼번에 올리기</a>` : ""}</p>`);
    const b = $("#e4-recs"); if (b) b.onclick = () => person(p);
    const c = $("#e4-card"); if (c) c.onclick = () => busy(c, () => saveCard(fin, r));
    const key = "stb-496-cheer-" + p, seen = +(get(localStorage, key) || 0);
    if (fin.length > seen) { put(localStorage, key, String(fin.length)); setTimeout(() => confetti(innerWidth / 2, innerHeight / 3, ["#ff4229", "#ffd60a", "#2eb877", "#8fd0f5", "#ff8f8f"], 99), 300); }
  }
  const PRIZE = { classic: "클래식 1등", mile: "마일리지 1등", team: "4인 팀전 1등", duo: "듀오 커피 쿠폰 당첨", name: "재밌는 팀명 투표 1위" };
  const finHtml = (fin, wins, r) => `<section class="e4-c e4-fin"><h1>${fin.length ? "완주" : "축하합니다"}</h1><p class="e4-496" aria-hidden="true">496</p><p><b>${esc(state.me.nickname)}</b></p>
      ${wins.map(w => `<p class="e4-win">${PRIZE[w.kind]}</p>`).join("")}<ul>${fin.map(f => `<li>${catOf(f.k).n}, ${when(f.t)} 완주</li>`).join("")}</ul>${crew()}</section>
      ${fin.length ? `<button type="button" class="e4-btn y" id="e4-card">완주 카드 저장</button>` : ""}`;

  // 완주 카드: 인스타 세로 비율(1080x1350) PNG
  async function saveCard(fin, r) {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), F = '"Black Han Sans", "Pretendard Variable", sans-serif', name = state.me.nickname;
    const line = fin.map(f => catOf(f.k).n).join(" · ") + " 완주";
    await Promise.all([document.fonts.load(`100px "Black Han Sans"`, `496km1월완주${name}${line}`), document.fonts.load(`700 40px "Pretendard Variable"`, name)]).catch(() => {});
    const im = new Image(); im.src = IMG("crew"); await im.decode();
    g.fillStyle = "#8fd0f5"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ff4229"; g.fillRect(0, 1130, W, 220); g.fillStyle = "#111"; g.fillRect(0, 1126, W, 8); g.fillStyle = "#fff8ec"; g.fillRect(0, 1170, W, 8);
    g.textAlign = "center"; g.lineJoin = "round"; g.fillStyle = "#111"; g.font = `64px ${F}`; g.fillText("1월 한 달", W / 2, 150);
    g.font = `400px ${F}`; g.lineWidth = 44; g.strokeStyle = "#111"; g.strokeText("496", W / 2, 490); g.fillStyle = "#ffd60a"; g.fillText("496", W / 2, 490);
    g.fillStyle = "#111"; let s = 84; do { g.font = `${s}px ${F}`; s -= 4; } while (g.measureText(name).width > 940 && s > 40); g.fillText(name, W / 2, 620);
    s = 46; do { g.font = `${s}px ${F}`; s -= 2; } while (g.measureText(line).width > 960 && s > 24); g.fillText(line, W / 2, 692);
    const w = 1000, h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, (W - w) / 2, 1190 - h, w, h);
    g.fillStyle = "#111"; g.font = `44px ${F}`; g.fillText(`혼자 달린 거리 ${kmt(r.total)}km · SEOTBANG`, W / 2, 1275);
    const blob = await new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error("카드를 만들지 못했습니다"))), "image/png"));
    const file = new File([blob], "서트방_496_완주.png", { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== "AbortError") throw e; } return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast("완주 카드를 저장했습니다");
  }

  /* ---------- 기록 올리기 ---------- */
  // 쓰던 내용은 화면을 다시 그려도 남게 들고 있는다
  const blank = () => ({ date: "", time: "", km: "", files: [], rows: {} });
  let draft = blank(), draftFor = "";
  const ymd = d => `2027-01-${two(d)}`;
  const parseKm = v => { const n = Number(String(v).trim().replace(",", ".").replace(/km$/i, "")); return Number.isFinite(n) && n >= .1 && n <= 300 ? Math.round(n * 100) / 100 : null; };
  const nowIso = () => new Date(now()).toISOString();
  const lastDay = () => Math.min(31, today());
  const filesHtml = () => `<div class="e4-files"><span class="e4-fl">기록 캡처</span>${draft.files.length ? `<ul>${draft.files.map((f, i) => `<li><img src="${f.url}" alt="고른 캡처 ${i + 1}"><button type="button" data-rm="${i}" aria-label="캡처 ${i + 1} 빼기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></li>`).join("")}</ul>` : ""}
      ${draft.files.length < 10 ? `<label class="e4-shot"><input type="file" accept="image/*" multiple id="e4-file"><b>${draft.files.length ? "캡처 더 고르기" : "캡처 고르기"}</b>${draft.files.length ? "" : `<span>거리, 날짜, 시각이 보이는 화면</span>`}</label>` : ""}</div>`;
  function bindFiles(again) {
    const f = $("#e4-file");
    if (f) f.onchange = () => { const l = [...f.files].slice(0, 10 - draft.files.length); if (f.files.length > l.length) toast("캡처는 10장까지 올릴 수 있습니다", true); l.forEach(x => draft.files.push({ file: x, url: URL.createObjectURL(x) })); again(); };
    document.querySelectorAll("[data-rm]").forEach(b => (b.onclick = () => { URL.revokeObjectURL(draft.files[+b.dataset.rm].url); draft.files.splice(+b.dataset.rm, 1); again(); }));
  }
  async function send(btn, rows) {
    const label = btn.textContent;
    try {
      const blobs = []; for (const f of draft.files) blobs.push(await shrink(f.file));
      const paths = [];
      for (let i = 0; i < blobs.length; i++) { btn.textContent = `올리는 중 ${i + 1}/${blobs.length}`; paths.push(draft.files[i].path || (draft.files[i].path = await DB.photo(state.me, blobs[i], i))); }
      await DB.add(state.me, rows, paths);
    } finally { btn.textContent = label; }
    draft.files.forEach(f => URL.revokeObjectURL(f.url)); draft = blank();
    await reload("#/496"); toast(rows.length > 1 ? `기록 ${rows.length}개를 올렸습니다` : "기록을 올렸습니다");
  }
  function guard() {
    if (!state.me) { hub(); login("기록은 로그인한 뒤에 올릴 수 있습니다"); return false; }
    if (!entryOf(meId())) { go(joinOpen() ? "#/496/join" : "#/496"); return false; }
    if (!recOpen()) { go("#/496"); toast(now() < START ? "기록은 1월 1일부터 올릴 수 있습니다" : "기록 접수는 2월 1일 밤 12시에 마감됐습니다", true); return false; }
    if (draftFor !== meId()) { draft = blank(); draftFor = meId(); }
    return true;
  }
  function add() {
    if (!guard()) return;
    const L = lastDay(); if (!draft.date) draft.date = ymd(L);
    paint(`${back("#/496", "내 기록")}${head("기록 올리기")}
      <form class="e4-form" id="e4-add"><div class="e4-c e4-form"><div class="e4-ff"><label class="e4-f">달린 날<input type="date" name="date" required min="2027-01-01" max="${ymd(L)}" value="${draft.date}"></label><label class="e4-f">마친 시각<input type="time" name="time" required value="${draft.time}"></label></div>
      <label class="e4-f">거리(km)<input name="km" inputmode="decimal" autocomplete="off" required maxlength="7" placeholder="예: ${L}.2" value="${esc(draft.km)}"></label>${filesHtml()}</div>
      <button class="e4-btn">올리기</button></form><a class="e4-link" href="#/496/bulk">여러 날 한꺼번에 올리기</a>`);
    const f = $("#e4-add"); f.oninput = ev => { if (ev.target.name in draft) draft[ev.target.name] = ev.target.value; };
    bindFiles(add);
    f.onsubmit = ev => {
      ev.preventDefault(); const km = parseKm(f.km.value);
      if (!km) { toast("거리는 숫자로 적어 주십시오. 예: 7.2", true); return f.km.focus(); }
      const iso = `${f.date.value}T${f.time.value}:00+09:00`;
      if (Date.parse(iso) > now() + 300000) { toast("아직 지나지 않은 시각입니다. 마친 시각을 확인해 주십시오", true); return f.time.focus(); }
      if (!draft.files.length) return toast("기록 캡처를 골라 주십시오", true);
      busy($(":scope > .e4-btn", f), () => send($(":scope > .e4-btn", f), [{ at: iso, km }]));
    };
  }
  function bulk() {
    if (!guard()) return;
    const r = tally([meId()]), L = lastDay(), row = d => draft.rows[d] || { km: "", time: "" };
    paint(`${back("#/496", "내 기록")}${head("여러 날 한꺼번에", "달린 날만 적으면 됩니다. 시각을 비우면 그날 밤 11시 59분으로 들어갑니다.")}
      <form class="e4-form" id="e4-bulk"><div class="e4-c"><div class="e4-bt" role="group" aria-label="날짜별 기록"><div class="h" aria-hidden="true"><span></span><span>거리(km)</span><span>마친 시각</span></div>${DAYS.slice(0, L).map(d => `<div class="${r.hit[d] ? "ok" : ""}"><span><b>${d}일</b>${r.day[d] ? `<small>${kmt(r.day[d])}km 올림</small>` : ""}</span><input data-d="${d}" data-f="km" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="${d}일 거리" value="${esc(row(d).km)}"><input data-d="${d}" data-f="time" type="time" aria-label="${d}일 마친 시각" value="${row(d).time}"></div>`).join("")}</div></div>
      <div class="e4-c">${filesHtml()}</div><button class="e4-btn">올리기</button></form>`);
    const f = $("#e4-bulk"), btn = $(":scope > .e4-btn", f);
    const count = () => { const n = Object.values(draft.rows).filter(x => x.km.trim()).length; btn.textContent = n ? `기록 ${n}개 올리기` : "올리기"; };
    f.oninput = ev => { const { d, f: k } = ev.target.dataset; if (d) { draft.rows[d] = { ...row(d), [k]: ev.target.value }; count(); } };
    count(); bindFiles(bulk);
    f.onsubmit = ev => {
      ev.preventDefault(); const rows = [];
      for (const d of DAYS.slice(0, L)) {
        const x = row(d); if (!x.km.trim()) { if (x.time) { toast(`${d}일 거리를 적어 주십시오`, true); return f.querySelector(`[data-d="${d}"][data-f=km]`).focus(); } continue; }
        const km = parseKm(x.km); if (!km) { toast(`${d}일 거리를 숫자로 적어 주십시오`, true); return f.querySelector(`[data-d="${d}"][data-f=km]`).focus(); }
        const iso = `${ymd(d)}T${x.time || "23:59"}:00+09:00`, late = Date.parse(iso) > now();
        if (late && x.time && Date.parse(iso) > now() + 300000) { toast(`${d}일 ${x.time}은 아직 지나지 않았습니다`, true); return f.querySelector(`[data-d="${d}"][data-f=time]`).focus(); }
        rows.push({ at: late && !x.time ? nowIso() : iso, km });
      }
      if (!rows.length) return toast("거리를 하루 이상 적어 주십시오", true);
      if (!draft.files.length) return toast("기록 캡처를 골라 주십시오", true);
      busy(btn, () => send(btn, rows)).then(() => btn.isConnected && count());
    };
  }

  /* ---------- 공개 현황 ---------- */
  function board(kind) {
    if (!catOf(kind)) { const e = entryOf(meId()); kind = e ? CATS.find(c => e.c.includes(c.k)).k : "classic"; }
    const rows = table(kind), T = today(), live = T >= 1 && T <= 31, p = meId(), dly = kind === "classic" || kind === "duo", solo = kind === "classic" || kind === "mile";
    const ing = rows.filter(x => !x.r.miss.length && (solo || x.full)).length, unit = solo ? "명" : "팀";
    const won = award(kind), nameWon = kind !== "classic" && kind !== "mile" && award("name"), wr = won && rows.find(x => x.id === (won.p || won.team)), nr = nameWon && rows.find(x => x.id === nameWon.team);
    const st = x => { const f = finished(kind, x); if (f) return `${when(f)} 완주`; if (!solo && !x.full) return `${size(kind) - x.ps.length}명 모집 중`; if (!dly) return `${kmt(x.r.total)}km`; if (T < 1) return ""; return x.r.miss.length ? `${x.r.days}일 달성` : `${x.r.days}일째 달성`; };
    const li = (x, i) => `<li><button type="button" class="${x.ps.includes(p) ? "me" : ""}" data-id="${esc(x.id)}">${dly ? "" : `<span class="rk">${x.r.total ? i + 1 : "-"}</span>`}${solo ? who(x.id) : pair(x.ps)}<span class="b"><span class="n"><b>${esc(x.name)}</b><span>${st(x)}</span></span>
        ${solo ? "" : `<small>${x.ps.map(m => esc(nickOf(m))).join(", ")}</small>`}
        ${kind === "classic" ? `<span class="e4-dd" aria-hidden="true">${DAYS.map(d => `<i class="${x.r.hit[d] ? "o" : d < T ? "x" : ""}"></i>`).join("")}</span>` : kind === "duo" ? bar(x.ps.map(m => (live ? x.r.by[m].day[T] : x.r.by[m].total)), live ? T * 100 : GOAL) : bar(x.ps.map(m => x.r.by[m].total), GOAL)}</span></button></li>`;
    const lanes = kind === "mile" && T > 0 ? rows.filter(x => x.r.total).slice(0, 5) : [];
    paint(`${entryOf(p) ? back("#/496", "내 기록") : back("#/496/info", "이벤트 소개")}
      <nav class="e4-tabs" aria-label="종목">${CATS.map(c => `<a href="#/496/board/${c.k}"${c.k === kind ? ' aria-current="page"' : ""}>${c.n.replace(" 팀전", "")}</a>`).join("")}</nav>
      ${wr ? `<p class="e4-c y e4-won"><b>${PRIZE[kind]}</b><span>${esc(wr.name)}</span></p>` : ""}${nr ? `<p class="e4-c y e4-won"><b>재밌는 팀명 투표 1위</b><span>${esc(nr.name)}</span></p>` : ""}
      ${lanes.length ? `<div class="e4-track" aria-hidden="true">${lanes.map(x => { const w = Math.min(1, x.r.total / GOAL); return `<div class="${w > .55 ? "r" : ""}"><span style="left:calc((100% - 58px) * ${w.toFixed(3)} + 4px)">${who(x.id)}<b>${esc(x.name)}</b></span></div>`; }).join("")}</div><div class="e4-ax l"><span>0km</span><span>496km</span></div>` : ""}
      <section class="e4-c"><h1 class="e4-h2">${T < 1 ? `참가 ${rows.length}${unit}` : dly ? (T > 31 ? `완주 ${rows.filter(x => finished(kind, x)).length}${unit}` : `매일 달성 중 ${ing}${unit}`) : "누적 거리 순위"}</h1>
        ${rows.length ? `<ol class="e4-list">${rows.map(li).join("")}</ol>` : `<p>아직 참가한 ${solo ? "사람이" : "팀이"} 없습니다.</p>`}</section>
      ${kind === "classic" && T > 0 && rows.length ? `<ul class="e4-key"><li><i class="o"></i>달성</li><li><i class="x"></i>아직 기록 없음</li></ul>` : kind === "duo" && live && rows.length ? `<p class="e4-lede">막대는 오늘 ${T}km를 둘이 나눠 뛴 거리</p>` : ""}
      ${!entryOf(p) && joinOpen() ? `<a class="e4-btn" href="#/496/join">참가 신청</a>` : ""}`);
    document.querySelectorAll(".e4-list button").forEach(b => (b.onclick = () => (solo ? person(b.dataset.id) : teamInfo(b.dataset.id))));
  }

  /* ---------- 창: 한 사람의 기록, 한 팀 ---------- */
  const X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function sheet(html) {
    const dlg = $("#dlg"); dlg.className = "";
    dlg.innerHTML = `<div class="sheet e4 e4-sheet"><button type="button" class="close" id="e4-x" aria-label="닫기">${X_ICON}</button>${html}</div>`;
    $("#e4-x").onclick = () => dlg.close();
    if (!dlg.open) dlg.showModal();
    return dlg;
  }
  async function person(p) {
    const own = p === meId(), adm = !!state.adminToken, recs = D().records.filter(x => x.p === p).reverse(), r = tally([p]);
    const canDel = adm || (own && now() < REC_END);
    const dlg = sheet(`<h2>${by(p) || esc(nickOf(p))}</h2><p>누적 ${kmt(r.total)}km, 달린 날 ${r.day.filter(Boolean).length}일</p>
      ${recs.length ? `<ul class="e4-recs">${recs.map(x => `<li><b>${dayOf(x.t)}일</b><span>${hm(x.t)}</span><span class="k">${kmt(x.k * 100)}km</span>${own || adm ? `<button type="button" class="linkish" data-ph="${esc(x.id)}">캡처</button>` : ""}${canDel ? `<button type="button" class="linkish" data-del="${esc(x.id)}">지우기</button>` : ""}<div class="ph" hidden></div></li>`).join("")}</ul>` : `<p>아직 올린 기록이 없습니다.</p>`}`);
    if (!own && !adm) return;
    let ph = null;
    dlg.querySelectorAll("[data-ph]").forEach(b => (b.onclick = () => busy(b, async () => {
      ph = ph || await DB.photos(adm ? state.adminToken : state.me.token, p) || {};
      const box = $(".ph", b.closest("li")), l = ph[b.dataset.ph] || []; box.hidden = !box.hidden;
      if (!box.hidden) box.innerHTML = l.length ? l.map(u => `<a href="${esc(DB.photoUrl(u))}" target="_blank" rel="noopener"><img src="${esc(DB.photoUrl(u))}" alt="기록 캡처" loading="lazy"></a>`).join("") : "<p>캡처가 없습니다.</p>";
    })));
    dlg.querySelectorAll("[data-del]").forEach(b => { let armed = false; b.onclick = () => { if (!armed) { armed = true; b.textContent = "한 번 더 누르면 삭제"; return; } busy(b, async () => { await DB.remove(adm ? state.adminToken : state.me.token, b.dataset.del); await refresh(); route(true); person(p); toast("기록을 지웠습니다"); }); }; });
  }
  function teamInfo(id) {
    const t = D().teams.find(x => x.id === id); if (!t) return;
    const r = tally(t.m), T = today(), dly = t.kind === "duo";
    const dlg = sheet(`<h2>${esc(t.name)}</h2><p>${catOf(t.kind).n}, 합쳐서 ${kmt(r.total)}km${dly && T > 0 ? `, ${r.days}일 달성` : ""}</p>
      ${dly ? `<span class="e4-dd big" aria-hidden="true">${DAYS.map(d => `<i class="${r.hit[d] ? "o" : d < T ? "x" : ""}"></i>`).join("")}</span>` : ""}
      <ul class="e4-li">${t.m.map((m, i) => `<li>${av(crewOf(t.m)[i])}<div><b>${by(m) || esc(nickOf(m))}</b><p>${kmt(r.by[m].total)}km</p></div><button type="button" class="e4-btn s w" data-p="${esc(m)}">기록</button></li>`).join("")}</ul>`);
    dlg.querySelectorAll("[data-p]").forEach(b => (b.onclick = () => person(b.dataset.p)));
  }

  /* ---------- 운영진 ---------- */
  function admin(box, again) {
    const btn = (kind, id, cur) => `<button type="button" class="e4-btn s ${cur ? "y" : "w"}" data-aw="${kind}" data-id="${cur ? "" : esc(id)}">${cur ? (kind === "name" ? "선정됨" : "확정됨") : kind === "name" ? "선정" : "확정"}</button>`;
    const fin = kind => { const l = table(kind).filter(x => finished(kind, x)).sort((a, b) => finished(kind, a) - finished(kind, b)).slice(0, 5), a = award(kind); return `<section class="e4-c"><h2>${PRIZE[kind]}</h2>${l.length ? `<ul class="e4-li">${l.map(x => `<li>${kind === "team" ? pair(x.ps) : who(x.id)}<div><button type="button" class="linkish" data-see="${esc(x.id)}" data-kind="${kind}">${esc(x.name)}</button><p>${when(finished(kind, x))} 완주</p></div>${btn(kind, x.id, a && (a.p || a.team) === x.id)}</li>`).join("")}</ul>` : `<p>아직 완주한 ${kind === "team" ? "팀이" : "사람이"} 없습니다.</p>`}</section>`; };
    const duo = table("duo").filter(x => finished("duo", x)), won = award("duo"), wt = won && D().teams.find(t => t.id === won.team), nm = award("name");
    box.innerHTML = `<div class="e4"><p class="e4-lede">참가 ${D().entries.length}명, 기록 ${D().records.length}개. 이름을 누르면 기록과 캡처를 보고 지울 수 있습니다. 기록은 2월 1일 밤 12시까지 들어오니 1등은 그 뒤에 확정해 주십시오.</p>
      ${fin("classic")}${fin("mile")}${fin("team")}
      <section class="e4-c"><h2>듀오 커피 쿠폰 추첨</h2><p>31일까지 채운 ${duo.length}팀 가운데 1팀</p>${wt ? `<p class="e4-win">${esc(wt.name)}</p>` : ""}<button type="button" class="e4-btn${wt ? " w" : ""}" id="e4-draw"${duo.length ? "" : " disabled"}>${wt ? "다시 뽑기" : "추첨하기"}</button></section>
      <section class="e4-c"><h2>재밌는 팀명 투표 1위</h2>${D().teams.some(t => t.kind === "duo") ? `<ul class="e4-li">${D().teams.filter(t => t.kind === "duo").map(t => `<li><div><b>${esc(t.name)}</b></div>${btn("name", t.id, nm && nm.team === t.id)}</li>`).join("")}</ul>` : `<p>아직 듀오 팀이 없습니다.</p>`}</section>
      <details class="e4-c e4-more"><summary>참가자 ${D().entries.length}명</summary><ul class="e4-li">${D().entries.map(e => `<li>${who(e.p)}<div><button type="button" class="linkish" data-see="${esc(e.p)}">${esc(nickOf(e.p))}</button><p>${CATS.filter(c => e.c.includes(c.k)).map(c => c.n).join(", ")}</p></div></li>`).join("")}</ul></details>${practice()}</div>`;
    const s = $("#e4-day"); if (s) s.onchange = async () => { put(localStorage, DAY_KEY, s.value); await refresh(); again(); };
    box.querySelectorAll("[data-see]").forEach(b => (b.onclick = () => (b.dataset.kind === "team" ? teamInfo(b.dataset.see) : person(b.dataset.see))));
    box.querySelectorAll("[data-aw]").forEach(b => (b.onclick = () => {
      if (!b.dataset.id && !confirm("확정을 취소하시겠습니까?")) return;
      busy(b, async () => { await DB.award(state.adminToken, b.dataset.aw, b.dataset.id || null); await refresh(); again(); toast(b.dataset.id ? "현황에 공개했습니다" : "취소했습니다"); });
    }));
    $("#e4-draw").onclick = ev => { if (wt && !confirm(`지금 당첨된 "${wt.name}" 대신 다시 뽑으시겠습니까?`)) return; busy(ev.currentTarget, async () => { const id = await DB.draw(state.adminToken); await refresh(); again(); const t = D().teams.find(x => x.id === id); toast(`당첨: ${t ? t.name : ""}`); }); };
  }

  /* ---------- 주소 ---------- */
  function view(path) {
    const [a, b] = path.replace(/^\//, "").split("/");
    if (!state.e496 && LIVE) { paint(`<p class="e4-lede">이벤트 정보를 불러오지 못했습니다. 잠시 뒤 다시 열어 주십시오.</p>`); return; }
    if (a === "info") hub(); else if (a === "join") pick(); else if (a === "team") team(b); else if (a === "invite") invited(); else if (a === "done") done();
    else if (a === "add") add(); else if (a === "bulk") bulk(); else if (a === "board") board(b); else mine();
  }
  // 초대 링크(?team=코드)로 들어오면 코드를 기억하고 주소를 정리한다
  {
    const q = new URLSearchParams(location.search), c = (q.get("team") || "").toUpperCase();
    if (/^[A-Z2-9]{6}$/.test(c)) { put(sessionStorage, CODE_KEY, c); history.replaceState(null, "", `${location.pathname}#/496/invite`); }
  }
  return { list: DB.list, view, banner, door, admin, on, main, bingoOff: () => now() >= START && now() < END, now, tally, table };
};
