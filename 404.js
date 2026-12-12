// 옛 주소(spacehwi.github.io/seotbang/…)의 경로가 그대로 붙어 온 경우 /seotbang 을 떼고 다시 연다.
var p = location.pathname;
if (p === "/seotbang" || p.indexOf("/seotbang/") === 0) location.replace((p.slice(9) || "/") + location.search + location.hash);
