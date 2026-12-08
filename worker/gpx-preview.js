// 서트방 GPX 링크 미리보기 (Cloudflare Worker)
// seotbang.com/gpx/* 에 붙인다. GitHub Pages의 /gpx/ 페이지를 그대로 받아 오되,
// ?i=<GPX id> 가 있으면 그 GPX의 제목·거리·고도·그림으로 og 태그를 바꿔 준다.
// 카톡이 미리보기를 가져갈 때도, 사람이 열 때도 같은 페이지이고, 사람은 go.js가 바로 상세로 넘긴다.
// 공개 읽기 값만 쓴다(Supabase 주소와 publishable 키는 사이트 config.js와 같은 공개 값).

const SUPABASE_URL = "https://tnjdvpwshqlgupggjtux.supabase.co";
const SUPABASE_KEY = "sb_publishable_wrlmuFTHT2UMFJt-za7jfA_zKPneZqg";
const BUCKET = "seotbang-gpx";

const km = v => `${Number(v).toFixed(Number(v) >= 100 ? 0 : 1)}km`;

async function gpxRow(id) {
  const u = `${SUPABASE_URL}/rest/v1/bingo_gpx?id=eq.${id}&status=eq.open&select=title,area,distance_km,gain_m,gpx_path`;
  const r = await fetch(u, { headers: { apikey: SUPABASE_KEY }, cf: { cacheTtl: 60, cacheEverything: true } });
  if (!r.ok) return null;
  const rows = await r.json();
  return rows[0] || null;
}

class Meta {
  constructor(map) { this.map = map; }
  element(el) {
    const k = el.getAttribute("property") || el.getAttribute("name");
    if (k && k in this.map) el.setAttribute("content", this.map[k]);
  }
}
class Title {
  constructor(t) { this.t = t; }
  element(el) { el.setInnerContent(this.t); }
}

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const res = await fetch(req); // GitHub Pages 원본
    const id = (url.searchParams.get("i") || "").toLowerCase();
    if (!/^[0-9a-f-]{36}$/.test(id) || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let g = null;
    try { g = await gpxRow(id); } catch { /* 원본 그대로 */ }
    if (!g) return res;
    const title = `[GPX] ${g.title}`;
    const desc = `${km(g.distance_km)} · 누적고도 ${Number(g.gain_m).toLocaleString("ko-KR")}m · ${g.area} | 서트방 GPX`;
    const image = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${g.gpx_path.replace(/\.gpx$/, ".png")}`;
    const out = new HTMLRewriter()
      .on("title", new Title(title))
      .on("meta", new Meta({
        "og:title": title, "og:description": desc, "description": desc, "og:url": `https://seotbang.com/gpx/?i=${id}`,
        "og:image": image, "og:image:width": "800", "og:image:height": "400",
      }))
      .transform(res);
    const h = new Headers(out.headers);
    h.set("cache-control", "public, max-age=300");
    return new Response(out.body, { status: out.status, headers: h });
  },
};
