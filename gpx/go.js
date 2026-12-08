// ?i=<GPX id> 가 있으면 그 GPX로, 없으면 GPX 목록으로.
// 카톡 미리보기용 제목·그림은 Cloudflare Worker(worker/gpx-preview.js)가 이 페이지에 넣어 준다.
var m = /[?&]i=([0-9a-f-]{36})/.exec(location.search);
location.replace("../#/gpx" + (m ? "/" + m[1] : ""));
