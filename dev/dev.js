// 개발판(seotbang.com/dev/) 설정. app.js보다 먼저 읽힌다.
// 기본은 "연습 모드": 실제 DB에 안 붙고, 올린 내용은 이 기기에만 저장된다(본 사이트 저장값과 섞이지 않게 따로 보관).
// 주소 끝에 ?live=1 을 붙이면 "실제 데이터 모드": 진짜 서트방 DB를 읽고 쓴다. ?live=0 이면 연습 모드로 돌아간다.
(function () {
  var q = new URLSearchParams(location.search);
  try { if (q.has("live")) sessionStorage.setItem("stb-dev-live", q.get("live") === "1" ? "1" : ""); } catch (e) { /* 저장 불가 */ }
  var live = false;
  try { live = sessionStorage.getItem("stb-dev-live") === "1"; } catch (e) { /* 연습 모드 */ }
  window.STB_DEV = { live: live, store: window.localStorage }; // store: 진짜 저장소(연습 모드에서 아래가 바꿔 놓기 전)

  if (live) {
    window.BINGO_CONFIG = {
      supabaseUrl: "https://tnjdvpwshqlgupggjtux.supabase.co",
      supabaseKey: "sb_publishable_wrlmuFTHT2UMFJt-za7jfA_zKPneZqg",
      kakaoKey: "4c36f7c7691e090ef67bca3b6a524478",
    };
  } else {
    window.BINGO_CONFIG = {};
    // 연습 모드 저장값은 "stb-dev:" 앞머리를 붙여 따로 둔다(본 사이트 로그인·캐시를 건드리지 않게).
    var real = window.localStorage, P = "stb-dev:";
    var keys = function () { var a = []; for (var i = 0; i < real.length; i++) { var k = real.key(i); if (k && k.indexOf(P) === 0) a.push(k.slice(P.length)); } return a; };
    var box = {
      getItem: function (k) { return real.getItem(P + k); },
      setItem: function (k, v) { real.setItem(P + k, String(v)); },
      removeItem: function (k) { real.removeItem(P + k); },
      key: function (i) { return keys()[i] === undefined ? null : keys()[i]; },
      clear: function () { keys().forEach(function (k) { real.removeItem(P + k); }); },
      get length() { return keys().length; },
    };
    try { Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return box; } }); } catch (e) { /* 못 바꾸면 그대로 */ }
  }


  // 연습 모드 예시 참가자(가짜). 참가자가 하나도 없을 때 채우고, 위 줄 "예시 랭킹 넣기"로 다시 넣을 수 있다.
  function seedDemo(force) {
    var KEY = "stb-bingo-demo", db = {};
    try { db = JSON.parse(window.localStorage.getItem(KEY)) || {}; } catch (e) { db = {}; }
    db.players = db.players || []; db.subs = db.subs || [];
    if (!force && db.players.length) return false;
    db.players = db.players.filter(function (p) { return String(p.id).indexOf("ex-") !== 0; });
    db.subs = db.subs.filter(function (s) { return String(s.player_id).indexOf("ex-") !== 0; });
    var now = Date.now(), N = 7, BASE = 100;
    var ex = [["한라산다람쥐", 6, 3], ["오름러버", 5, 4], ["새벽러너", 4, 2], ["사려니숲", 3, 5], ["돌하르방", 3, 1], ["귤밭질주", 2, 4], ["올레꾼", 1, 6], ["바당런", 1, 2], ["숨비소리", 0, 5], ["윗세오름", 0, 2]];
    ex.forEach(function (e, n) {
      var id = "ex-" + n, cells = {};
      for (var r = 0; r < e[1]; r++) for (var c = 0; c < N; c++) cells[r * N + c] = 1;
      for (var k = 0, x = n * 7 + 3; k < e[2]; k++, x += 11) cells[(x % (N * (N - e[1]))) + e[1] * N] = 1;
      db.players.push({ id: id, nickname: e[0], pass: "example", created_at: new Date(now - (n + 1) * 36e5).toISOString() });
      Object.keys(cells).forEach(function (cell, i) {
        db.subs.push({ id: id + "-" + cell, player_id: id, cell: BASE + Number(cell), photo_url: "../assets/og-bingo.png", status: i === 0 && n % 3 === 2 ? "pending" : "approved", reject_reason: null, created_at: new Date(now - i * 6e5).toISOString() });
      });
    });
    window.localStorage.setItem(KEY, JSON.stringify(db));
    return true;
  }
  if (!live) seedDemo(false);

  function bar() {
    var b = document.createElement("div");
    b.className = "dev-bar" + (live ? " dev-live" : "");
    b.innerHTML = live
      ? '<b>개발판 · 실제 데이터</b> 여기서 올리고 고친 건 진짜 서트방에 남습니다. <a href="?live=0' + location.hash + '">연습 모드로</a>'
      : '<b>개발판 · 연습 모드</b> 이 기기에만 저장돼요. <a href="?live=1' + location.hash + '">실제 데이터로</a> · <a href="#" id="dev-seed">예시 랭킹 넣기</a> · <a href="#" id="dev-reset">연습 기록 지우기</a>';
    b.innerHTML += ' · <a href="/">본 사이트</a>';
    document.body.insertBefore(b, document.body.firstChild);
    var sd = document.getElementById("dev-seed");
    if (sd) sd.onclick = function (e) { e.preventDefault(); seedDemo(true); location.reload(); };
    var r = document.getElementById("dev-reset");
    if (r) r.onclick = function (e) { e.preventDefault(); window.localStorage.clear(); location.reload(); };
  }
  if (document.body) bar(); else document.addEventListener("DOMContentLoaded", bar);
})();
