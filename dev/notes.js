// 개발판 수정 메모: 화면 아무 곳이나 눌러 핀을 꽂고 메모를 남긴다. 메모는 Supabase dev_notes 표에 저장돼 누구나(운영진·Claude) 본다.
(function () {
  "use strict";
  var URL_ = "https://tnjdvpwshqlgupggjtux.supabase.co", KEY = "sb_publishable_wrlmuFTHT2UMFJt-za7jfA_zKPneZqg";
  if (!window.supabase) return;
  var sb = window.supabase.createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: "stb-dev-notes" } });
  var notes = [], picking = false, showDone = false, err = "";
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var page = function () { return (location.hash || "#/").split("?")[0]; };
  var store = window.localStorage;
  var myName = function () { try { return store.getItem("stb-dev-note-name") || ""; } catch (e) { return ""; } };

  // 클로드로 보내기: 정해 둔 한 사람(서트방 로그인)에게만 버튼이 보인다. 확인은 서버(note-to-claude)가 한다.
  // 연습 모드는 localStorage가 가짜라, 본 사이트 로그인은 진짜 저장소(STB_DEV.store)에서 읽는다.
  var canSend = false;
  function myToken() { try { var m = JSON.parse(((window.STB_DEV || {}).store || store).getItem("stb-bingo-me")); return (m && m.token) || ""; } catch (e) { return ""; } }
  async function claude(action, ids) {
    try {
      var r = await fetch(URL_ + "/functions/v1/note-to-claude", { method: "POST", headers: { "content-type": "application/json", apikey: KEY }, body: JSON.stringify({ action: action, token: myToken(), ids: ids }) });
      var j = await r.json(); return r.ok ? j : { error: j.error || "보내지 못했어요" };
    } catch (e) { return { error: "보내지 못했어요. 인터넷 연결을 봐 주세요" }; }
  }
  var unsent = function () { return notes.filter(function (n) { return !n.done && !n.sent_at; }); };
  function sentPop(res) { // 보낸 뒤 알림
    pop.classList.remove("dn-sheet"); pop.style.bottom = "";
    var url = /^https:\/\/claude\.ai\//.test(res.url || "") ? res.url : "";
    pop.innerHTML = '<p class="dn-h">클로드로 보냈어요</p><p class="dn-body">메모 ' + res.sent.length + '개를 고치기 시작해요.</p><div class="dn-row"><button type="button" class="dn-ghost" id="dn-x">닫기</button>' + (url ? '<a class="dn-go" href="' + esc(url) + '" target="_blank" rel="noopener">작업 보기</a>' : "") + "</div>";
    place(scrollX + innerWidth / 2, scrollY + innerHeight / 2);
    document.getElementById("dn-x").onclick = closePop;
  }

  // 눌린 자리의 요소를 다시 찾을 수 있는 주소(선택자)로 만든다
  function selOf(el) {
    var parts = [];
    while (el && el.nodeType === 1 && el !== document.body) {
      if (el.id && !/^dn-/.test(el.id)) { parts.unshift("#" + CSS.escape(el.id)); break; }
      var i = 1, s = el; while ((s = s.previousElementSibling)) i++;
      parts.unshift(el.tagName.toLowerCase() + ":nth-child(" + i + ")");
      el = el.parentElement;
    }
    return (parts[0] && parts[0][0] === "#" ? "" : "body > ") + parts.join(" > ");
  }
  function spot(n) { // 핀의 문서 좌표
    var el = null; try { el = n.sel ? document.querySelector(n.sel) : null; } catch (e) { el = null; }
    var k = document.documentElement.clientWidth / (n.vw || 390), w = (n.w || 0) * k, h = (n.h || 0) * k;
    if (el) { var r = el.getBoundingClientRect(); if (r.width || r.height) return { x: r.left + scrollX + r.width * n.rx, y: r.top + scrollY + r.height * n.ry, w: w, h: h }; }
    return { x: n.px * k, y: n.py, w: w, h: h };
  }

  var layer = document.createElement("div"); layer.id = "dn-layer"; document.body.appendChild(layer);
  var fab = document.createElement("div"); fab.id = "dn-fab";
  fab.innerHTML = '<button type="button" id="dn-pick">수정 메모 남기기</button><button type="button" id="dn-list">메모 <b id="dn-n">0</b></button>';
  document.body.appendChild(fab);
  var cover = document.createElement("div"); cover.id = "dn-cover"; cover.hidden = true; cover.innerHTML = '<p>고칠 곳을 누르거나 끌어서 영역을 잡으세요 <button type="button" id="dn-cancel">취소</button></p>'; document.body.appendChild(cover);
  var pop = document.createElement("div"); pop.id = "dn-pop"; pop.hidden = true; document.body.appendChild(pop);

  function visible() { return notes.filter(function (n) { return n.page === page() && (showDone || !n.done); }); }
  function draw() {
    var list = visible(), open = notes.filter(function (n) { return !n.done; }).length;
    document.getElementById("dn-n").textContent = open;
    layer.innerHTML = list.map(function (n) {
      var p = spot(n);
      return (p.w > 4 && p.h > 4 ? '<span class="dn-area' + (n.done ? " done" : "") + '" style="left:' + p.x + 'px;top:' + p.y + 'px;width:' + p.w + 'px;height:' + p.h + 'px"></span>' : "") + '<button type="button" class="dn-pin' + (n.done ? " done" : "") + '" data-id="' + n.id + '" style="left:' + p.x + 'px;top:' + p.y + 'px" aria-label="수정 메모 ' + n.no + '">' + n.no + "</button>";
    }).join("");
  }
  async function load() {
    var r = await sb.from("dev_notes").select("*").order("id");
    if (r.error) { err = /relation|does not exist|schema cache/i.test(r.error.message) ? "메모 표(dev_notes)가 아직 없어요. SQL을 먼저 넣어야 해요." : r.error.message; notes = []; }
    else { err = ""; notes = r.data.map(function (n, i) { n.no = i + 1; return n; }); }
    draw();
  }

  function closePop() { pop.hidden = true; pop.innerHTML = ""; }
  function place(x, y) { // 창을 누른 자리 근처에(화면 안으로)
    pop.hidden = false;
    var w = Math.min(320, innerWidth - 24), left = Math.max(12, Math.min(x - scrollX - w / 2, innerWidth - w - 12));
    pop.style.width = w + "px"; pop.style.left = left + "px";
    var top = y - scrollY + 18; if (top + pop.offsetHeight > innerHeight - 12) top = Math.max(12, y - scrollY - pop.offsetHeight - 18);
    pop.style.top = top + "px";
  }
  function writeAt(cx, cy, bw, bh) { // (cx, cy) = 누른 곳 또는 드래그한 영역의 왼쪽 위, bw·bh = 영역 크기
    bw = bw || 0; bh = bh || 0;
    var el = document.elementFromPoint(cx + Math.min(bw / 2, 6), cy + Math.min(bh / 2, 6));
    if (!el || el.closest("#dn-fab, #dn-pop, #dn-layer, .dev-bar")) return;
    var r = el.getBoundingClientRect();
    var d = { page: page(), sel: selOf(el), rx: r.width ? (cx - r.left) / r.width : 0, ry: r.height ? (cy - r.top) / r.height : 0, px: cx + scrollX, py: cy + scrollY, vw: document.documentElement.clientWidth };
    if (bw > 4 && bh > 4) { d.w = bw; d.h = bh; layer.insertAdjacentHTML("beforeend", '<span class="dn-area new" style="left:' + d.px + 'px;top:' + d.py + 'px;width:' + bw + 'px;height:' + bh + 'px"></span>'); }
    layer.insertAdjacentHTML("beforeend", '<span class="dn-pin new" style="left:' + d.px + 'px;top:' + d.py + 'px">+</span>');
    pop.innerHTML = '<form id="dn-form"><p class="dn-h">수정 메모</p><textarea name="body" maxlength="1000" rows="4" placeholder="여기를 어떻게 고칠까요?" required></textarea><input name="author" maxlength="30" placeholder="이름 (선택)" value="' + esc(myName()) + '"><div class="dn-row"><button type="button" class="dn-ghost" id="dn-x">취소</button><button type="submit"' + (canSend ? ' class="dn-ghost"' : "") + '>남기기</button>' + (canSend ? '<button type="submit" id="dn-send">클로드로 보내기</button>' : "") + "</div></form>";
    place(d.px, d.py + bh);
    var f = document.getElementById("dn-form"); f.body.focus();
    document.getElementById("dn-x").onclick = function () { closePop(); draw(); };
    f.onsubmit = async function (e) {
      e.preventDefault();
      var toClaude = !!e.submitter && e.submitter.id === "dn-send", btn = toClaude ? e.submitter : f.querySelector("[type=submit]"), label = btn.textContent, all = f.querySelectorAll("[type=submit]");
      var lock = function (on) { all.forEach(function (x) { x.disabled = on; }); btn.textContent = on ? (toClaude ? "보내는 중…" : "남기는 중…") : label; };
      lock(true);
      d.body = f.body.value.trim(); d.author = f.author.value.trim() || null;
      try { store.setItem("stb-dev-note-name", d.author || ""); } catch (er) { /* 저장 불가 */ }
      var r = await sb.from("dev_notes").insert(d).select("id").single();
      if (r.error) { lock(false); alertIn(f, /relation|does not exist|schema cache/i.test(r.error.message) ? "메모 표(dev_notes)가 아직 없어요." : r.error.message); return; }
      var res = toClaude ? await claude("send", [r.data.id]) : null;
      await load();
      if (!res) { closePop(); return; }
      if (res.error) { var n = notes.find(function (x) { return x.id === r.data.id; }); if (n) { showNote(n); alertIn(pop, "메모는 남겼어요. " + res.error); } return; }
      sentPop(res);
    };
  }
  function alertIn(f, msg) { var p = f.querySelector(".dn-err") || f.appendChild(Object.assign(document.createElement("p"), { className: "dn-err" })); p.textContent = msg; }
  function showNote(n) {
    var p = spot(n);
    pop.innerHTML = '<p class="dn-h">' + n.no + '번 메모' + (n.author ? " · " + esc(n.author) : "") + '<small>' + esc(new Date(n.created_at).toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })) + '</small></p><p class="dn-body">' + esc(n.body) + '</p><div class="dn-row"><button type="button" class="dn-ghost" id="dn-x">닫기</button><button type="button" id="dn-done">' + (n.done ? "다시 열기" : "고침 완료") + "</button>" + (canSend && !n.done && !n.sent_at ? '<button type="button" id="dn-send">클로드로 보내기</button>' : "") + "</div>";
    if (n.sent_at && !n.done) pop.querySelector(".dn-body").insertAdjacentHTML("afterend", '<p class="dn-sent">클로드로 보낸 메모예요</p>');
    place(p.x, p.y);
    var sd = document.getElementById("dn-send"); if (sd) sd.onclick = function () { send(this, [n.id]); };
    document.getElementById("dn-x").onclick = closePop;
    document.getElementById("dn-done").onclick = async function () { this.disabled = true; await sb.from("dev_notes").update({ done: !n.done }).eq("id", n.id); closePop(); await load(); };
  }
  async function send(btn, ids) {
    var label = btn.textContent; btn.disabled = true; btn.textContent = "보내는 중…";
    var res = await claude("send", ids); await load();
    if (res.error) { btn.disabled = false; btn.textContent = label; alertIn(pop, res.error); } else sentPop(res);
  }
  function showList() {
    var all = notes.filter(function (n) { return showDone || !n.done; });
    pop.innerHTML = '<p class="dn-h">수정 메모 ' + all.length + '개<label class="dn-chk"><input type="checkbox" id="dn-sd"' + (showDone ? " checked" : "") + '> 완료도 보기</label></p>' + (err ? '<p class="dn-err">' + esc(err) + "</p>" : "") +
      '<ol class="dn-list">' + (all.length ? all.map(function (n) { return '<li class="' + (n.done ? "done" : "") + '"><a href="' + esc(n.page) + '" data-go="' + n.id + '"><b>' + n.no + "</b> " + esc(n.body) + '<small>' + esc(n.page) + (n.author ? " · " + esc(n.author) : "") + (n.sent_at && !n.done ? " · 클로드로 보냄" : "") + "</small></a></li>"; }).join("") : "<li>아직 메모가 없어요.</li>") + "</ol>" +
      '<div class="dn-row"><button type="button" class="dn-ghost" id="dn-x">닫기</button>' + (canSend && unsent().length ? '<button type="button" id="dn-send">안 보낸 메모 ' + Math.min(20, unsent().length) + "개 클로드로 보내기</button>" : "") + "</div>";
    pop.hidden = false; pop.style.width = Math.min(360, innerWidth - 24) + "px"; pop.style.left = Math.max(12, innerWidth - Math.min(360, innerWidth - 24) - 12) + "px"; pop.style.top = "";
    pop.style.bottom = "4.5rem"; pop.classList.add("dn-sheet");
    document.getElementById("dn-x").onclick = function () { pop.classList.remove("dn-sheet"); pop.style.bottom = ""; closePop(); };
    var sa = document.getElementById("dn-send"); if (sa) sa.onclick = function () { send(this, unsent().slice(0, 20).map(function (n) { return n.id; })); };
    document.getElementById("dn-sd").onchange = function () { showDone = this.checked; draw(); showList(); };
    pop.querySelectorAll("[data-go]").forEach(function (a) { a.onclick = function () { var n = notes.find(function (x) { return String(x.id) === a.dataset.go; }); pop.classList.remove("dn-sheet"); pop.style.bottom = ""; closePop(); setTimeout(function () { var s = spot(n); scrollTo({ top: Math.max(0, s.y - innerHeight / 2), behavior: "smooth" }); draw(); }, 400); }; });
  }

  document.getElementById("dn-pick").onclick = function () { closePop(); picking = true; cover.hidden = false; };
  document.getElementById("dn-cancel").onclick = function (e) { e.stopPropagation(); picking = false; cover.hidden = true; };
  // 누르면 핀 하나, 끌면 그 영역을 상자로 잡는다
  var drag = null, box = document.createElement("span"); box.id = "dn-box"; cover.appendChild(box);
  cover.addEventListener("pointerdown", function (e) {
    if (e.target.id === "dn-cancel") return;
    e.preventDefault(); cover.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY }; box.style.cssText = "left:" + e.clientX + "px;top:" + e.clientY + "px;width:0;height:0"; box.hidden = false;
  });
  cover.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var x = Math.min(drag.x, e.clientX), y = Math.min(drag.y, e.clientY);
    box.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + Math.abs(e.clientX - drag.x) + "px;height:" + Math.abs(e.clientY - drag.y) + "px";
  });
  cover.addEventListener("pointerup", function (e) {
    if (!drag) return;
    var x = Math.min(drag.x, e.clientX), y = Math.min(drag.y, e.clientY), w = Math.abs(e.clientX - drag.x), h = Math.abs(e.clientY - drag.y);
    drag = null; box.hidden = true; picking = false; cover.hidden = true;
    if (w < 10 && h < 10) writeAt(e.clientX, e.clientY); else writeAt(x, y, w, h);
  });
  cover.addEventListener("pointercancel", function () { drag = null; box.hidden = true; });
  document.getElementById("dn-list").onclick = function () { closePop(); showList(); };
  layer.addEventListener("click", function (e) { var b = e.target.closest(".dn-pin[data-id]"); if (!b) return; var n = notes.find(function (x) { return String(x.id) === b.dataset.id; }); if (n) showNote(n); });

  // 화면이 다시 그려지거나 크기가 바뀌면 핀 자리를 다시 잡는다
  var t; var redraw = function () { clearTimeout(t); t = setTimeout(draw, 120); };
  new MutationObserver(function (m) { if (m.some(function (x) { return !layer.contains(x.target) && !pop.contains(x.target); })) redraw(); }).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
  addEventListener("resize", redraw); addEventListener("hashchange", function () { closePop(); redraw(); });
  setInterval(function () { if (!document.hidden) load(); }, 60000);
  load();
  if (myToken()) claude("can").then(function (r) { canSend = r.ready === true; });
})();
