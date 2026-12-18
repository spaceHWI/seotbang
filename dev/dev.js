// 개발판(seotbang.com/dev/) 설정. app.js보다 먼저 읽힌다.
// 기본은 "연습 모드": 실제 DB에 안 붙고, 올린 내용은 이 기기에만 저장된다(본 사이트 저장값과 섞이지 않게 따로 보관).
// 주소 끝에 ?live=1 을 붙이면 "실제 데이터 모드": 진짜 서트방 DB를 읽고 쓴다. ?live=0 이면 연습 모드로 돌아간다.
(function () {
  var q = new URLSearchParams(location.search);
  try { if (q.has("live")) sessionStorage.setItem("stb-dev-live", q.get("live") === "1" ? "1" : ""); } catch (e) { /* 저장 불가 */ }
  var live = false;
  try { live = sessionStorage.getItem("stb-dev-live") === "1"; } catch (e) { /* 연습 모드 */ }
  window.STB_DEV = { live: live };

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

  function bar() {
    var b = document.createElement("div");
    b.className = "dev-bar" + (live ? " dev-live" : "");
    b.innerHTML = live
      ? '<b>개발판 · 실제 데이터</b> 여기서 올리고 고친 건 진짜 서트방에 남습니다. <a href="?live=0' + location.hash + '">연습 모드로</a>'
      : '<b>개발판 · 연습 모드</b> 이 기기에만 저장돼요. <a href="?live=1' + location.hash + '">실제 데이터로</a> · <a href="#" id="dev-reset">연습 기록 지우기</a>';
    b.innerHTML += ' · <a href="/">본 사이트</a>';
    document.body.insertBefore(b, document.body.firstChild);
    var r = document.getElementById("dev-reset");
    if (r) r.onclick = function (e) { e.preventDefault(); window.localStorage.clear(); location.reload(); };
  }
  if (document.body) bar(); else document.addEventListener("DOMContentLoaded", bar);
})();
