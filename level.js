/* 개인 페이지(#/u/<id>)·레벨·아바타·잣밤·댓글. app.js가 STBLV(도구)로 불러 쓴다. 그림은 avatar.js(STBAV), DB는 supabase/level.sql.
   점수는 서버가 센다. 여기 RULES는 보여 주는 글이고, 바꿀 때는 level.sql의 bingo_level__events와 함께 바꾼다. */
window.STBLV = function (X) {
  "use strict";
  const { $, esc, state, api, LIVE, toast, busy, nickOf, openLogin, route, updateBell, ago, logout, bingo } = X;
  const { ITEMS, HEADS, BY, GIFTS, avatar, room, item, gift, face: faceSvg, nut: NUT } = window.STBAV;
  const MAX = 30, floorOf = l => 25 * l * (l - 1), lvOf = xp => Math.min(MAX, Math.floor((1 + Math.sqrt(1 + 4 * Math.max(0, xp) / 25)) / 2));
  const nutsOf = l => 50 * (l - 1) + 50 * Math.floor(l / 5);
  const PRACTICE = !LIVE && !!window.STB_DEV;
  const SLOT = { ch: "캐릭터", hat: "머리", eye: "안경", top: "상의", vest: "조끼", shoe: "신발", sock: "양말", wrist: "손목", hand: "손", neck: "메달", bg: "풍경", gift: "기념품" };
  const BASE = { top: "basic", shoe: "white", bg: "track" };
  const EV = { 496: "1월 496 완주", bingo12: "12월 올빙고" };
  const RULES = [["visit", "서트방 방문", 5, "하루 1번"], ["week", "한 주에 5일 방문", 25, "월요일부터 일요일까지"], ["comment", "댓글·방명록 쓰기", 10, "하루 3개까지. 같은 곳은 하루 1번, 내 페이지와 내 사진은 빼고"],
    ["join", "이벤트 참여", 50, "이벤트마다 1번"], ["cert", "이벤트 인증", 10, "하루 3개까지. 빙고는 승인된 뒤에"], ["finish", "이벤트 완주", 200, "올빙고, 496 완주. 메달도 받습니다"],
    ["share", "사진첩·GPX 올리기", 15, "하루 1개"], ["sell", "두근에 물건 올리기", 20, "한 주에 2개까지"], ["deal", "두근 거래", 40, "산 사람과 판 사람 모두. 같은 두 사람은 한 달에 1번"]];
  const KST = t => new Date(new Date(t).getTime() + 9 * 3600000).toISOString().slice(0, 10);

  /* ---------- 서버 ---------- */
  const DB = LIVE ? {
    list: () => api.rpc("bingo_level_state", {}),
    visit: me => api.rpc("bingo_level_visit", { p_token: me.token }),
    buy: (me, id) => api.rpc("bingo_avatar_buy", { p_token: me.token, p_item: id }),
    save: (me, ch, worn) => api.rpc("bingo_avatar_save", { p_token: me.token, p_ch: ch, p_worn: worn }),
    seen: me => api.rpc("bingo_level_seen", { p_token: me.token }),
    notes: (kind, id) => api.rpc("bingo_comment_list", { p_kind: kind, p_target: id }),
    write: (me, kind, id, body) => api.rpc("bingo_comment_add", { p_token: me.token, p_kind: kind, p_target: id, p_body: body }),
    erase: (token, id) => api.rpc("bingo_comment_delete", { p_token: token, p_id: id }),
    view: (token, id) => api.rpc("bingo_page_view", { p_token: token || null, p_page: id }),
  } : demo();

  // 연습 모드: 이 기기에만 저장한다. 셈은 서버 규칙을 간단히 흉내 낸 것.
  function demo() {
    const { db, save, auth, uid } = api.demo;
    const fail = m => { throw new Error(m); };
    const L = () => {
      if (!db.lv) {
        const look = [["crow", { top: "red", shoe: "slip", hand: "ramen" }, 1100], ["dolphin", { top: "jacket", hand: "flag" }, 800], ["boar", { top: "crew", eye: "shade" }, 420], ["pony", { top: "yel", shoe: "trail" }, 310], ["dol", { top: "crew", eye: "goggle", vest: "vest", hat: "laurel" }, 5600], ["cat", { top: "tang", hat: "bucket" }, 1500], ["deer", { top: "red", hat: "band" }, 60], ["octo", { top: "crew", neck: "medal25" }, 1200], ["conch", { top: "yel", hat: "cap" }, 2600], ["halla", { hand: "poles" }, 30]];
        db.lv = { xp: {}, av: {}, own: {}, cm: [], see: {} };
        look.forEach(([ch, w, xp], i) => { db.lv.av["ex-" + i] = { ch, worn: w, seen: 99 }; db.lv.xp["ex-" + i] = { "practice|ex": { n: xp, t: new Date().toISOString() } }; });
        db.lv.cm.push({ id: uid(), p: "ex-1", page: "ex-0", b: "어제 새별오름에서 본 사람 맞죠? 엄청 빠르던데요", t: new Date(Date.now() - 36e5).toISOString() }, { id: uid(), p: "ex-4", page: "ex-0", b: "컵라면 잘 먹었습니다", t: new Date(Date.now() - 9e7).toISOString() });
        save();
      }
      return db.lv;
    };
    const sum = p => Object.values(L().xp[p] || {}).reduce((a, x) => a + x.n, 0);
    const give = (p, k, r, n, t) => { const x = (L().xp[p] ||= {}); x[`${k}|${r}`] ||= { n, t: t || new Date().toISOString() }; };
    const sync = p => {
      const cap = (rows, n, k, pts, day = KST) => { const c = {}; rows.forEach(r => { const d = day(r.t); if ((c[d] = (c[d] || 0) + 1) <= n) give(p, k, r.id, pts, r.t); }); };
      const ok = (db.subs || []).filter(s => s.player_id === p && s.status === "approved"), runs = ((db.e496 || {}).records || []).filter(r => r.p === p);
      if (ok.length) give(p, "join", "bingo", 50, ok[0].created_at);
      if (((db.e496 || {}).entries || []).some(e => e.p === p)) give(p, "join", "496", 50);
      cap([...ok.map(s => ({ id: s.id, t: s.created_at })), ...runs.map(r => ({ id: r.id, t: r.t * 1000 }))], 3, "cert", 10);
      const at = {}; cap(L().cm.filter(c => c.p === p && c.page !== p && !at[KST(c.t) + (c.page || c.shot)] && (at[KST(c.t) + (c.page || c.shot)] = 1)), 3, "comment", 10);
      cap((db.items || []).filter(i => i.player_id === p).map(i => ({ id: i.id, t: i.created_at })), 2, "sell", 20, () => "week");
      (db.items || []).filter(i => i.status === "done" && i.buyer_id && [i.player_id, i.buyer_id].includes(p)).forEach(i => give(p, "deal", i.id, 40));
    };
    const mine = me => {
      auth(me); const p = me.id, a = (L().av[p] ||= { ch: null, worn: {}, seen: 0 }), xp = sum(p), lv = lvOf(xp), own = L().own[p] || [];
      return { xp, lv, ch: a.ch, worn: { ...a.worn }, seen: a.seen, own: [...own], fin: Object.keys(L().xp[p] || {}).filter(k => k.startsWith("finish|")).map(k => k.slice(7)),
        nuts: Math.max(0, nutsOf(lv) - own.reduce((s, i) => s + BY[i].p, 0)),
        log: Object.entries(L().xp[p] || {}).map(([k, x]) => ({ k: k.split("|")[0], r: k, n: x.n, t: x.t })).sort((x, y) => (x.t < y.t ? 1 : -1)).slice(0, 30),
        notes: L().cm.filter(c => c.page === p && c.p !== p).map(c => ({ id: c.id, p: c.p, t: c.t })) };
    };
    return {
      async list() { const c = {}; L().cm.forEach(x => x.shot && (c[x.shot] = (c[x.shot] || 0) + 1)); return { a: db.players.map(p => { const a = L().av[p.id] || {}, xp = sum(p.id); const g = {}; Object.keys(L().xp[p.id] || {}).forEach(k => { const [t, r] = k.split("|"); if (t === "join" || t === "finish") { const id = r === "bingo" ? "bingo27" : r; g[id] = Math.max(g[id] || 0, t === "finish" ? 2 : 1); } });
        const ex = /^ex-(\d)$/.exec(p.id); if (ex) { g.bingo12 = +ex[1] % 3 ? 1 : 2; if (+ex[1] % 2 === 0) g["496"] = 1; }
        return { p: p.id, ch: a.ch || null, w: a.worn || {}, xp, lv: lvOf(xp), g }; }), c }; },
      async visit(me) { auth(me); give(me.id, "visit", KST(Date.now()), 5); sync(me.id); save(); const m = mine(me); save(); return m; },
      async buy(me, id) { const m = mine(me), i = BY[id]; if (!i || !i.p) fail("살 수 없는 용품입니다"); if (m.lv < i.lv) fail(`Lv.${i.lv}부터 살 수 있습니다`); if (m.nuts < i.p) fail(`잣밤이 ${i.p - m.nuts}개 모자랍니다`); if (!m.own.includes(id)) (L().own[me.id] ||= []).push(id); save(); return mine(me); },
      async save(me, ch, worn) { const m = mine(me); if (HEADS[ch].lv > m.lv && ch !== m.ch) fail(`Lv.${HEADS[ch].lv}부터 고를 수 있습니다`); Object.assign(L().av[me.id], { ch, worn }); save(); return mine(me); },
      async seen(me) { const m = mine(me); L().av[me.id].seen = m.lv; save(); },
      async notes(kind, id) { return L().cm.filter(c => c[kind] === id).map(c => ({ id: c.id, p: c.p, b: c.b, t: c.t })).sort((a, b) => (a.t < b.t ? 1 : -1)); },
      async write(me, kind, id, body) { auth(me); const b = body.replace(/\s+/g, " ").trim(); if (!b || b.length > 200) fail("1~200자로 적어 주십시오"); L().cm.push({ id: uid(), p: me.id, [kind]: id, b, t: new Date().toISOString() }); sync(me.id); save(); return mine(me); },
      async erase(token, id) { L().cm = L().cm.filter(c => c.id !== id); save(); },
      async view(token, id) { const s = (L().see[id] ||= { n: 12 }); save(); return { today: 1, total: s.n }; },
      async practice(me, n) { auth(me); if (n === 1) { const k = (L().xp[me.id] || {})["join|bingo12"] ? "finish" : "join"; GIFTS.forEach(x => give(me.id, k, x.id, 0)); } else if (n) give(me.id, "practice", uid(), n); else { delete L().xp[me.id]; delete L().av[me.id]; delete L().own[me.id]; } save(); return mine(me); },
    };
  }

  /* ---------- 자료 ---------- */
  let my = null, myAt = 0, myId = "", tab = "", tabOf = "", cat = "ch", sel = null, views = {};
  const START = ["deer", "boar", "dog", "cat"];
  const guess = id => START[[...String(id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 4]; // 아직 안 고른 사람은 496 화면과 같은 동물
  const meId = () => state.me && state.me.id;
  const rowOf = p => ((state.lv || {}).a || []).find(r => r.p === p);
  const look = p => { const m = p === meId() && my, r = m ? { ch: m.ch, w: m.worn, xp: m.xp, lv: m.lv } : rowOf(p) || { w: {}, xp: 0, lv: 1 }; return { ...r, ch: HEADS[r.ch] ? r.ch : guess(p), w: r.w || {}, g: (rowOf(p) || {}).g || {} }; };
  const by = id => (state.players.some(p => p.id === id) ? `<a class="lv-by" href="#/u/${esc(id)}">${esc(nickOf(id))}</a>` : esc(nickOf(id)));
  // 창 안에서 이름을 누르면 창을 닫고 그 사람 방으로 간다
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('dialog[open] a[href^="#/u/"]'); if (a) { e.preventDefault(); a.closest("dialog").close(); location.hash = a.getAttribute("href"); } });
  const face = (p, c = "") => { const l = look(p); return `<span class="lv-face ${c}" aria-hidden="true">${faceSvg(l.ch, l.w)}</span>`; };
  const nuts = n => `<span class="lv-nut">${NUT}${n}</span>`;
  const has = i => (i.ev ? my.fin.includes(i.ev) : !i.p || my.own.includes(i.id));
  const setMy = m => { my = m; myAt = Date.now(); myId = meId(); };
  // 목록을 새로 받을 때 함께 부른다. 내 것은 처음 한 번, 그 뒤로 5분마다(승인·거래로 오른 점수 반영)
  async function list() {
    if (!state.me) { my = null; myId = ""; }
    else if (!my || myId !== meId() || Date.now() - myAt > 300000) {
      const id = meId(); try { const m = await DB.visit(state.me); if (meId() === id) setMy(m); } catch { if (myId !== meId()) my = null; }
    }
    return DB.list();
  }

  /* ---------- 내비게이션·알림 ---------- */
  const nav = () => { const id = meId(); return `<a class="nav-me" href="#/u/${esc(id)}" aria-label="내 페이지${my ? `, 레벨 ${my.lv}` : ""}">${face(id)}${my ? `<b>${my.lv}</b>` : ""}</a>`; };
  function notis(add) {
    if (!my || myId !== meId()) return;
    my.notes.forEach(n => add(`cm:${n.id}`, n.t, n.shot ? `${nickOf(n.p)} 님이 내 사진에 댓글을 남겼습니다` : `${nickOf(n.p)} 님이 방명록에 글을 남겼습니다`, n.shot ? `#/shot/${n.shot}` : `#/u/${meId()}/gb`));
    if (my.lv > my.seen) add(`lv:${my.lv}`, (my.log[0] || {}).t, my.seen ? `Lv.${my.lv} 달성. 잣밤을 받았습니다` : `내 아바타가 생겼습니다. Lv.${my.lv}에서 시작합니다`, `#/u/${meId()}`);
  }

  /* ---------- 댓글 ---------- */
  // el 안에 댓글 칸을 그린다. kind: page(방명록) | shot(사진첩)
  async function comments(el, kind, id, after) {
    const word = kind === "page" ? "방명록" : "댓글", owner = kind === "page" ? id : ((state.shots || []).find(s => s.id === id) || {}).player_id;
    el.innerHTML = `${state.me ? `<form class="lv-form"><input name="b" maxlength="200" autocomplete="off" placeholder="한마디 남기기" aria-label="${word} 쓰기"><button>쓰기</button></form>` : `<button type="button" class="lv-btn w lv-in">로그인하고 쓰기</button>`}<ul class="lv-notes" aria-busy="true"></ul>`;
    const ul = el.querySelector("ul"), form = el.querySelector("form"), lg = el.querySelector(".lv-in");
    if (lg) lg.onclick = () => openLogin(`${word}은 로그인한 뒤에 쓸 수 있습니다`);
    const load = async () => {
      let rows; try { rows = await DB.notes(kind, id); } catch { ul.innerHTML = `<li class="lv-none">${word}을 불러오지 못했습니다. 새로고침해 주십시오</li>`; return; }
      if (!el.isConnected) return;
      const can = c => state.adminToken || (state.me && [c.p, owner].includes(meId()));
      ul.removeAttribute("aria-busy");
      ul.innerHTML = rows.map(c => `<li data-id="${esc(c.id)}">${face(c.p)}<div><p><a href="#/u/${esc(c.p)}">${esc(nickOf(c.p))}</a><small>${ago(c.t)}</small>${can(c) ? `<button type="button" class="lv-del">지우기</button>` : ""}</p><p class="lv-b">${esc(c.b)}</p></div></li>`).join("") || `<li class="lv-none">${kind === "page" ? "아직 글이 없습니다." : "아직 댓글이 없습니다."}</li>`;
      ul.querySelectorAll(".lv-del").forEach(b => (b.onclick = () => {
        if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "한 번 더 누르면 지워집니다"; return; }
        busy(b, async () => { const own = state.me && rows.find(c => c.id === b.closest("li").dataset.id); await DB.erase(own && [own.p, owner].includes(meId()) ? state.me.token : state.adminToken, own ? own.id : b.closest("li").dataset.id); await load(); if (after) after(-1); });
      }));
    };
    if (form) form.onsubmit = e => {
      e.preventDefault(); const inp = form.elements.b, v = inp.value.trim(); if (!v) { inp.focus(); return; }
      busy(form.querySelector("button"), async () => {
        const was = my; setMy(await DB.write(state.me, kind, id, v)); inp.value = ""; await load(); if (after) after(1);
        const up = was ? my.xp - was.xp : 0; if (up > 0) { if (kind === "page") toast(`경험치 +${up}`); else inp.placeholder = `경험치 +${up}`; } head(); X.nav();
      });
    };
    await load();
  }
  // 사진첩 큰 사진 화면: 아래에 댓글 버튼을 달고, 누르면 칸이 올라온다
  function shotBar(dlg) {
    const b = document.createElement("button"), s = document.createElement("div"); let id = "";
    b.type = "button"; b.className = "al-cm"; s.className = "al-sheet"; s.hidden = true; dlg.append(b, s);
    const count = d => { const c = (state.lv ||= { a: [], c: {} }).c; if (d) c[id] = Math.max(0, (c[id] || 0) + d); b.textContent = c[id] ? `댓글 ${c[id]}` : "댓글 쓰기"; };
    b.onclick = () => { s.hidden = false; s.innerHTML = `<div class="al-sheet-h"><h2>댓글</h2><button type="button" class="lv-x">닫기</button></div><div class="al-sheet-b"></div>`; s.querySelector(".lv-x").onclick = () => { s.hidden = true; b.focus(); }; comments(s.querySelector(".al-sheet-b"), "shot", id, count); s.querySelector(".lv-x").focus(); };
    s.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); s.hidden = true; b.focus(); } });
    return x => { id = x; s.hidden = true; count(0); };
  }

  /* ---------- 개인 페이지 ---------- */
  let page = "";
  const wornNow = () => (sel && BY[sel] ? { ...my.worn, [BY[sel].slot]: sel } : my.worn);
  function head() {
    const box = $("#lv-head"); if (!box || !page) return;
    const mine = page === meId() && my, l = look(page), w = mine ? wornNow() : l.w, ch = mine && sel && HEADS[sel] && !BY[sel] ? sel : l.ch;
    const a = floorOf(l.lv), need = 50 * l.lv, left = a + need - l.xp, v = views[page];
    box.innerHTML = `${room(ch, { ...w, bg: w.bg || "track" }, l.g)}
      <div class="lv-info"><h1><em>Lv.${l.lv}</em>${esc(nickOf(page))}</h1>
      <div class="lv-bar" role="img" aria-label="경험치 ${l.xp}"><i style="width:${l.lv >= MAX ? 100 : Math.max(0, Math.min(100, (l.xp - a) / need * 100))}%"></i></div>
      <p><span>${l.lv >= MAX ? "최고 레벨" : `다음 레벨까지 ${left}`}</span>${mine ? nuts(`잣밤 ${my.nuts}`) : ""}</p>${v ? `<p class="lv-see">오늘 ${v.today} · 전체 ${v.total}</p>` : ""}</div>`;
    box.querySelectorAll("[data-gift]").forEach(g => (g.onclick = () => { const x = GIFTS.find(i => i.id === g.dataset.gift); toast(`${x.n}${l.g[x.id] > 1 ? " (완주)" : ""}`); }));
  }
  function shop(el) {
    const old = el.querySelector(".lv-cats"), x = old ? old.scrollLeft : 0, hl = !!old;
    const list = cat === "ch" ? Object.entries(HEADS).sort((a, b) => a[1].lv - b[1].lv).map(([id, h]) => ({ id, n: h.n, lv: h.lv, ch: 1 })) : ITEMS.filter(i => i.slot === cat);
    const wear = i => (i.ch ? (my.ch || "") === i.id : (my.worn[i.slot] || BASE[i.slot]) === i.id), on = i => (sel && (i.ch ? cat === "ch" : 1) ? sel === i.id : wear(i));
    const note = i => { const own = i.ch ? i.lv <= my.lv || wear(i) : has(i); return wear(i) ? "착용 중" : own ? (i.ch ? "" : "보유") : i.ev ? EV[i.ev] : i.lv > my.lv ? `Lv.${i.lv}부터` : nuts(i.p); };
    const s = sel && BY[sel];
    el.innerHTML = `${my.ch ? "" : `<p class="lv-tip">첫 캐릭터를 골라 주십시오. 나중에 언제든 바꿀 수 있습니다.</p>`}
      <div class="lv-cats" role="tablist">${Object.entries(SLOT).map(([k, t]) => `<button type="button" role="tab" data-c="${k}" aria-selected="${k === cat}">${t}</button>`).join("")}</div>
      <div class="lv-shop">${cat === "gift" ? GIFTS.map(x => { const n = look(meId()).g[x.id]; return `<div class="${n ? "" : "lock"}">${gift(x, n > 1)}<b>${x.n}</b><span>${n > 1 ? "완주" : n ? "참여" : x.who}</span></div>`; }).join("") : list.map(i => `<button type="button" data-i="${i.id}" class="${i.lv > my.lv && !(i.ch ? wear(i) : has(i)) || (i.ev && !has(i)) ? "lock" : ""}" aria-pressed="${on(i)}">${i.ch ? avatar(i.id, {}).replace("<svg ", `<svg class="it ch" `) : item(i)}<b>${i.n}</b>${note(i) ? `<span>${note(i)}</span>` : ""}</button>`).join("")}</div>
      ${cat === "gift" ? `<p class="lv-tip g">이벤트에 참여하면 방에 저절로 놓이고, 완주하면 금색으로 바뀝니다.</p>` : ""}
      ${s && !has(s) ? `<div class="lv-buy">${s.ev ? `<button type="button" class="lv-btn" disabled>${EV[s.ev]}하면 받습니다</button>`.replace("올빙고하면", "올빙고를 하면") : s.lv > my.lv ? `<button type="button" class="lv-btn" disabled>Lv.${s.lv}부터 살 수 있습니다</button>` : s.p > my.nuts ? `<button type="button" class="lv-btn" disabled>잣밤이 ${s.p - my.nuts}개 모자랍니다</button>` : `<button type="button" class="lv-btn" id="lv-buy">${NUT}잣밤 ${s.p}개로 사기</button>`}</div>` : ""}`;
    const cats = el.querySelector(".lv-cats"); cats.scrollLeft = x;
    if (!hl) { const c = cats.querySelector("[aria-selected=true]"); cats.scrollLeft = c.offsetLeft - 16; }
    cats.querySelectorAll("button").forEach(b => (b.onclick = () => { cat = b.dataset.c; sel = null; redraw(); }));
    const save = async (ch, worn) => { const was = my; my = { ...my, ch, worn }; redraw(); try { setMy(await DB.save(state.me, ch, worn)); } catch (e) { my = was; redraw(); throw e; } redraw(); X.nav(); };
    el.querySelectorAll(".lv-shop button").forEach(b => (b.onclick = () => {
      const id = b.dataset.i;
      if (cat === "ch") { if (HEADS[id].lv > my.lv && my.ch !== id) { sel = sel === id ? null : id; redraw(); if (sel) toast(`${HEADS[id].n}: Lv.${HEADS[id].lv}부터 고를 수 있습니다`); return; } sel = null; if (my.ch !== id) busy(null, () => save(id, my.worn)); else redraw(); return; }
      const i = BY[id];
      if (!has(i)) { sel = sel === id ? null : id; redraw(); return; }
      sel = null; const w = { ...my.worn };
      if (w[i.slot] === id || (!w[i.slot] && BASE[i.slot] === id)) delete w[i.slot]; else if (BASE[i.slot] === id) delete w[i.slot]; else w[i.slot] = id;
      busy(null, () => save(my.ch || guess(meId()), w));
    }));
    const buy = $("#lv-buy"); if (buy) buy.onclick = () => busy(buy, async () => { const i = BY[sel]; setMy(await DB.buy(state.me, i.id)); sel = null; await save(my.ch || guess(meId()), { ...my.worn, [i.slot]: i.id }); toast(`${i.n}, 샀습니다`); });
  }
  function record(el) {
    const mine = page === meId() && my; let log = "";
    if (mine) {
      const by = []; my.log.forEach(x => { const d = KST(x.t), g = by.find(b => b.d === d && b.k === x.k); g ? (g.n += x.n, g.c++) : by.push({ d, k: x.k, n: x.n, c: 1 }); });
      const nm = k => (RULES.find(r => r[0] === k) || [0, "연습"])[1];
      log = `<section class="lv-card"><h2>받은 경험치</h2><ul class="lv-log">${by.slice(0, 12).map(g => `<li><span>${nm(g.k)}${g.c > 1 ? ` ${g.c}개` : ""}<small>${+g.d.slice(5, 7)}월 ${+g.d.slice(8)}일</small></span><b>+${g.n}</b></li>`).join("") || "<li>아직 없습니다.</li>"}</ul>
        <details><summary>경험치 얻는 법</summary><ul class="lv-log">${RULES.map(r => `<li><span>${r[1]}<small>${r[3]}</small></span><b>+${r[2]}</b></li>`).join("")}</ul><p>레벨이 오르면 잣밤을 50개 받습니다. 5, 10, 15처럼 5의 배수 레벨에는 100개입니다. 잣밤은 활동으로만 얻고 돈으로 사고팔 수 없습니다.</p></details></section>`;
    }
    el.innerHTML = log + `<div id="lv-bingo"></div>`; bingo($("#lv-bingo"), page);
  }
  function redraw() {
    head(); const el = $("#lv-pane"); if (!el) return;
    document.querySelectorAll(".lv-tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.t === tab));
    if (tab === "shop") shop(el); else if (tab === "gb") { el.innerHTML = `<section class="lv-card"></section>`; comments(el.firstChild, "page", page); } else record(el);
  }
  function view(path) {
    const [id, sub] = path.split("/"), p = state.players.find(x => x.id === id), mine = id === meId() && !!my;
    if (!p) { $("#app").innerHTML = `<p class="empty">없는 참가자입니다. <a href="#/all">참가자 목록으로</a></p>`; return; }
    page = id; const key = path + (mine ? "+" : "");
    const T = [...(mine ? [["shop", "꾸미기"]] : []), ["gb", "방명록"], ["log", "기록"]];
    if (tabOf !== key) { tabOf = key; sel = null; tab = sub === "bingo" ? "log" : sub === "gb" ? "gb" : T[0][0]; if (mine && !my.ch) cat = "ch"; }
    $("#app").innerHTML = `<div class="lv"><section class="lv-room" id="lv-head"></section>
      <div class="lv-tabs" role="tablist" style="--n:${T.length}">${T.map(([k, t]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${k === tab}">${t}</button>`).join("")}</div>
      <div id="lv-pane"></div>
      <nav class="lv-go"><a href="#/people">이웃 모두 보기</a><button type="button" id="lv-surf">파도타기</button></nav>${id === meId() ? `<button type="button" class="linkish lv-out" id="lv-out">로그아웃</button>` : ""}
      ${PRACTICE && mine ? `<div class="lv-prac"><p>연습용. 개발판에만 보입니다.</p><button type="button" data-n="50">경험치 +50</button><button type="button" data-n="500">경험치 +500</button><button type="button" data-n="1">기념품 받기</button><button type="button" data-n="0">처음부터</button></div>` : ""}</div>`;
    document.querySelectorAll(".lv-tabs button").forEach(b => (b.onclick = () => { tab = b.dataset.t; sel = null; redraw(); }));
    $("#lv-surf").onclick = surf;
    const out = $("#lv-out"); if (out) out.onclick = logout;
    document.querySelectorAll(".lv-prac button").forEach(b => (b.onclick = () => busy(b, async () => { setMy(await DB.practice(state.me, +b.dataset.n)); state.lv = await DB.list(); tabOf = ""; X.nav(); view(path); })));
    redraw();
    if (!views[id] || views[id].d !== KST(Date.now())) { views[id] = { d: KST(Date.now()), today: 0, total: 0 }; DB.view(state.me && state.me.token, id).then(v => { views[id] = { ...v, d: KST(Date.now()) }; if (page === id) head(); }).catch(() => { delete views[id]; }); }
    if (mine && my.lv > my.seen) levelUp();
  }
  // 파도타기: 아무 방이나 간다. 꾸민 방이 먼저 나온다
  function surf() {
    const all = state.players.filter(p => p.id !== meId() && p.id !== page), done = all.filter(p => (rowOf(p.id) || {}).ch), from = done.length > 2 ? done : all;
    if (from.length) location.hash = `#/u/${from[Math.floor(Math.random() * from.length)].id}`;
  }
  const order = () => state.players.map(p => ({ p, l: look(p.id) })).sort((x, y) => y.l.xp - x.l.xp || x.p.nickname.localeCompare(y.p.nickname, "ko"));
  function people() {
    page = ""; tabOf = "";
    const all = order();
    $("#app").innerHTML = `<div class="lv"><header class="lv-ph"><h1>이웃</h1><span>${all.length}명</span><button type="button" id="lv-surf">파도타기</button></header>
      <input type="search" id="lv-q" class="lv-q" placeholder="이름 찾기" aria-label="이름 찾기" autocomplete="off">
      <ul class="lv-people">${all.map(({ p, l }) => `<li data-n="${esc(p.nickname.toLowerCase())}"><a href="#/u/${esc(p.id)}">${face(p.id, "b")}<b>${esc(p.nickname)}</b><small>Lv.${l.lv}</small></a></li>`).join("")}</ul><p class="lv-tip" id="lv-no" hidden>찾는 이름이 없습니다.</p></div>`;
    $("#lv-surf").onclick = surf;
    $("#lv-q").oninput = e => { const q = e.target.value.trim().toLowerCase(); let n = 0; document.querySelectorAll(".lv-people li").forEach(li => { li.hidden = !li.dataset.n.includes(q); n += !li.hidden; }); $("#lv-no").hidden = !!n; };
  }
  // 홈: 이웃 줄. 나를 빼고 경험치가 많은 12명
  function strip() {
    const l = order().filter(x => x.p.id !== meId()).slice(0, 12); if (!l.length) return "";
    return `<section class="strip" aria-label="이웃"><div class="films-h"><h2>이웃</h2><a class="more" href="#/people">모두 보기</a></div><div class="films-track">${l.map(({ p, l }) => `<a class="lv-nb" href="#/u/${esc(p.id)}">${face(p.id, "b")}<b>${esc(p.nickname)}</b><small>Lv.${l.lv}</small></a>`).join("")}</div></section>`;
  }
  function levelUp() {
    const dlg = $("#dlg"); if (dlg.open) return;
    const first = !my.seen, got = nutsOf(my.lv) - (first ? 0 : nutsOf(my.seen));
    const open = first ? [] : [...Object.values(HEADS), ...ITEMS.filter(i => !i.ev)].filter(i => i.lv > my.seen && i.lv <= my.lv).map(i => i.n);
    const l = look(meId());
    dlg.innerHTML = `<div class="lv-up"><h2>Lv.${my.lv}</h2>${avatar(l.ch, l.w)}
      <p class="lv-got">${first ? (my.lv > 1 ? "지금까지 한 활동을 경험치로 바꿨습니다" : "내 아바타가 생겼습니다") : ""}</p>${got ? `<p class="lv-got">${nuts(`잣밤 ${got}개를 받았습니다`)}</p>` : ""}${open.length ? `<p>새로 열린 것: ${open.join(", ")}</p>` : ""}
      <button type="button" class="lv-btn" id="lv-ok">${first ? "캐릭터 고르기" : "꾸미러 가기"}</button></div>`;
    dlg.classList.add("lv-dlg"); dlg.showModal();
    dlg.addEventListener("close", () => { dlg.classList.remove("lv-dlg"); dlg.innerHTML = ""; }, { once: true });
    my.seen = my.lv; DB.seen(state.me).catch(() => {}); updateBell();
    $("#lv-ok").onclick = () => { dlg.close(); tab = "shop"; if (first) cat = "ch"; redraw(); };
  }
  return { list, nav, notis, view, shotBar, face, by, people, strip };
};
