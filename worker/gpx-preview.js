// 서트방 GPX 검색·미리보기 페이지 (Cloudflare Worker)
// seotbang.com/gpx/* 에 붙인다. 사이트 본체는 #/gpx 주소를 쓰는 한 페이지 앱이라 검색엔진이 코스를 못 본다.
// 그래서 이 Worker가 검색엔진과 사람 모두 읽을 수 있는 HTML을 직접 만든다.
//
//   /gpx/              코스 목록(거리 구간별) — 검색 유입용
//   /gpx/<id>          코스 한 개 소개(제목·거리·누적고도·지역·노면·설명·코스 그림) — 검색 유입용
//   /gpx/sitemap.xml   위 페이지들의 사이트맵(코스를 올리면 바로 반영)
//   /gpx/?i=<id>       카톡 공유 링크. 예전처럼 GitHub Pages 페이지(go.js가 바로 앱 상세로 넘김)에
//                      그 GPX의 og 태그를 넣어 주고, 검색엔진에는 /gpx/<id>를 원본 주소(canonical)로 알린다.
//
// 공개 읽기 값만 쓴다(Supabase 주소와 publishable 키는 사이트 config.js와 같은 공개 값).
// GPX 파일 내려받기는 로그인 회원만이라 여기서는 원본 GPX 주소를 내보내지 않는다.

const SUPABASE_URL = "https://tnjdvpwshqlgupggjtux.supabase.co";
const SUPABASE_KEY = "sb_publishable_wrlmuFTHT2UMFJt-za7jfA_zKPneZqg";
const BUCKET = "seotbang-gpx";
const SITE = "https://seotbang.com";
const FIELDS = "id,title,area,distance_km,gain_m,surfaces,source,source_note,description,gpx_path,created_at";
const SOURCES = { self: "직접 뛴 기록", race: "대회 공식 코스", custom: "직접 작성" };
const BANDS = [
  ["10", "10K 이하", km => km <= 11],
  ["30", "10–30K", km => km > 11 && km <= 31],
  ["50", "30–50K", km => km > 31 && km <= 51],
  ["50+", "50K 이상", km => km > 51],
];
const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const km = v => `${Number(v).toFixed(Number(v) >= 100 ? 0 : 1)}km`;
const gain = v => `${Number(v).toLocaleString("ko-KR")}m`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cut = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
const src = g => (g.source === "custom" ? g.source_note : SOURCES[g.source]) || "";
const thumb = g => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${g.gpx_path.replace(/\.gpx$/, ".png")}`;
const page = id => `${SITE}/gpx/${id}`;
const day = iso => new Date(iso).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric" });
const band = g => BANDS.find(b => b[2](Number(g.distance_km))) || BANDS[3];
// 검색 결과 제목에 "GPX"와 "코스"가 같이 들어가게. 제목에 이미 있으면 반복하지 않는다.
const headline = g => `${g.title}${/gpx/i.test(g.title) ? "" : " GPX"}${/코스/.test(g.title) ? "" : " 코스"}`;

async function rows(query) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/bingo_gpx?status=eq.open&select=${FIELDS}${query}`, {
    headers: { apikey: SUPABASE_KEY }, cf: { cacheTtl: 60, cacheEverything: true },
  });
  if (!r.ok) throw new Error(`supabase ${r.status}`);
  return r.json();
}

const CSS = `
:root{--forest:#14573f;--forest-deep:#0d3f2d;--track:#e64100;--track-deep:#c93800;--peach:#ffc98a;--cream:#fff3dc;--ink:#0f3526}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--forest);color:var(--cream);font:400 16px/1.6 "Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}
a{color:inherit}
.wrap{max-width:40rem;margin:0 auto;padding:1rem 1rem 3rem}
.top{display:flex;align-items:center;gap:.5rem;padding:.25rem 0 1rem;text-decoration:none}
.top img{width:44px;height:auto}.top b{font-size:1.25rem;letter-spacing:.02em;color:var(--peach)}
.crumb{font-size:.8125rem;opacity:.8;margin:0 0 .5rem}.crumb a{text-decoration:none}.crumb ol{list-style:none;margin:0;padding:0;display:flex;gap:.375rem;flex-wrap:wrap}.crumb li+li::before{content:"›";margin-right:.375rem}
h1{font-size:clamp(1.5rem,6vw,2.125rem);line-height:1.25;margin:.25rem 0 .5rem}
h2{font-size:1.125rem;margin:2rem 0 .75rem}
.lede{margin:0 0 1rem;opacity:.9}
.card{background:var(--cream);color:var(--ink);border-radius:6px;padding:1rem;margin:0 0 1rem}
.map{display:block;width:100%;height:auto;border-radius:4px;background:#fff;aspect-ratio:2/1;object-fit:contain}
.big{display:flex;align-items:baseline;gap:.75rem;flex-wrap:wrap;margin:.75rem 0 .25rem}.big b{font-size:2rem;line-height:1;color:var(--track-deep)}
.tags{display:flex;gap:.375rem;flex-wrap:wrap;margin:0;padding:0;list-style:none}.tags li{font-size:.8125rem;font-weight:600;padding:.125rem .5rem;border-radius:99px;background:var(--forest);color:var(--cream)}
.desc{white-space:pre-line;margin:.75rem 0}
dl{display:grid;grid-template-columns:auto 1fr;gap:.25rem 1rem;margin:.75rem 0 0;font-size:.9375rem}dt{opacity:.7}dd{margin:0}
.btn{display:block;text-align:center;padding:.875rem 1rem;border-radius:4px;background:var(--track-deep);color:var(--cream);font-weight:700;text-decoration:none;margin:.5rem 0}
.btn.ghost{background:transparent;color:var(--cream);box-shadow:inset 0 0 0 2px var(--cream)}
.note{font-size:.8125rem;opacity:.8;margin:.25rem 0 0;text-align:center}
.list{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}
.list a{display:flex;gap:.75rem;align-items:center;background:var(--cream);color:var(--ink);border-radius:6px;padding:.625rem;text-decoration:none}
.list img{width:96px;height:48px;object-fit:contain;background:#fff;border-radius:3px;flex:none}
.list b{display:block;line-height:1.3}.list span{font-size:.8125rem;opacity:.8}
footer{margin-top:2.5rem;font-size:.8125rem;opacity:.75;text-align:center}
`;

function shell({ title, desc, url, image, imageW = 800, imageH = 400, body, ld, noindex }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="서트방 SEOTBANG">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="${imageW}">
<meta property="og:image:height" content="${imageH}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#14573f">
<link rel="icon" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/icon-180-v3.png">
<style>${CSS}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<div class="wrap">
<a class="top" href="/"><img src="/assets/mark.png" alt="" width="204" height="132"><b>SEOTBANG</b></a>
${body}
<footer>© 2026 SEOTBANG · <a href="/">서트방 홈</a> · <a href="/gpx/">코스 GPX 모음</a></footer>
</div>
</body>
</html>`;
}

const crumbs = items => `<nav class="crumb" aria-label="위치"><ol>${items.map(([t, u]) => `<li>${u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t)}</li>`).join("")}</ol></nav>`;
const crumbLd = items => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })),
});

const item = g => `<li><a href="/gpx/${esc(g.id)}"><img src="${esc(thumb(g))}" alt="" width="96" height="48" loading="lazy">
  <span><b>${esc(g.title)}</b><span>${km(g.distance_km)} · 누적고도 ${gain(g.gain_m)} · ${esc(g.area)}</span></span></a></li>`;

function coursePage(g, all) {
  const url = page(g.id), h = headline(g);
  const surf = (g.surfaces || []).join("·");
  const title = `${h} | ${km(g.distance_km)} · 누적고도 ${gain(g.gain_m)} | 서트방`;
  const desc = cut(`${g.area} ${g.title} ${surf ? surf + " " : ""}코스 GPX. 거리 ${km(g.distance_km)}, 누적고도 ${gain(g.gain_m)}. ${g.description || ""}`, 150);
  const near = all.filter(x => x.id !== g.id && band(x)[0] === band(g)[0]).slice(0, 6);
  const others = near.length ? near : all.filter(x => x.id !== g.id).slice(0, 6);
  const path = [["서트방", `${SITE}/`], ["코스 GPX", `${SITE}/gpx/`], [g.title, url]];
  const body = `
${crumbs([["서트방", "/"], ["코스 GPX", "/gpx/"], [g.title]])}
<h1>${esc(h)}</h1>
<p class="lede">${esc(g.area)} · ${esc(band(g)[1])} · 서트방 러너가 올린 코스 파일</p>
<article class="card">
  <img class="map" src="${esc(thumb(g))}" alt="${esc(g.title)} 코스 모양" width="800" height="400">
  <p class="big"><b>${km(g.distance_km)}</b><span>누적고도 ${gain(g.gain_m)}</span></p>
  ${surf ? `<ul class="tags">${(g.surfaces || []).map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
  ${g.description ? `<p class="desc">${esc(g.description)}</p>` : ""}
  <dl><dt>지역</dt><dd>${esc(g.area)}</dd><dt>거리</dt><dd>${km(g.distance_km)}</dd><dt>누적고도</dt><dd>${gain(g.gain_m)}</dd>${surf ? `<dt>노면</dt><dd>${esc(surf)}</dd>` : ""}<dt>출처</dt><dd>${esc(src(g))}</dd><dt>올린 날</dt><dd><time datetime="${esc(g.created_at)}">${day(g.created_at)}</time></dd></dl>
</article>
<a class="btn" href="/#/gpx/${esc(g.id)}">서트방에서 지도·고도 보기, GPX 받기</a>
<p class="note">GPX 내려받기는 카카오 로그인한 서트방 회원만 할 수 있습니다.</p>
${others.length ? `<h2>비슷한 거리의 다른 코스</h2><ul class="list">${others.map(item).join("")}</ul>` : ""}
<a class="btn ghost" href="/gpx/">코스 GPX 전체 보기</a>`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      crumbLd(path),
      {
        "@type": "WebPage", "@id": url, url, name: title, description: desc, inLanguage: "ko-KR",
        datePublished: g.created_at, primaryImageOfPage: thumb(g),
        isPartOf: { "@type": "WebSite", name: "서트방", url: `${SITE}/` },
        about: { "@type": "Place", name: g.title, address: { "@type": "PostalAddress", addressRegion: g.area, addressCountry: "KR" } },
      },
    ],
  };
  return shell({ title, desc, url, image: thumb(g), body, ld });
}

function listPage(all) {
  const url = `${SITE}/gpx/`;
  const title = "제주 트레일러닝·러닝 코스 GPX 모음 | 서트방";
  const areas = [...new Set(all.map(g => g.area))].slice(0, 6).join(", ");
  const desc = cut(`서트방 러너들이 직접 달린 코스 GPX ${all.length}개. ${areas} 등 거리·누적고도·노면·보급 정보를 거리별로 볼 수 있습니다.`, 150);
  const sorted = [...all].sort((a, b) => Number(a.distance_km) - Number(b.distance_km));
  const sections = BANDS.map(([k, label, f]) => {
    const gs = sorted.filter(g => f(Number(g.distance_km)));
    return gs.length ? `<h2 id="d${k.replace("+", "p")}">${esc(label)} 코스 <small>${gs.length}개</small></h2><ul class="list">${gs.map(item).join("")}</ul>` : "";
  }).join("");
  const body = `
${crumbs([["서트방", "/"], ["코스 GPX"]])}
<h1>코스 GPX 모음</h1>
<p class="lede">서트방 러너들이 직접 달린 제주 트레일러닝·러닝 코스 파일입니다. 코스를 누르면 거리·누적고도·노면·물과 화장실 같은 보급 정보를 볼 수 있습니다.</p>
${sections || "<p>아직 올라온 코스가 없습니다.</p>"}
<a class="btn" href="/#/gpx">서트방에서 지도로 보기</a>`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      crumbLd([["서트방", `${SITE}/`], ["코스 GPX", url]]),
      {
        "@type": "CollectionPage", "@id": url, url, name: title, description: desc, inLanguage: "ko-KR",
        isPartOf: { "@type": "WebSite", name: "서트방", url: `${SITE}/` },
        mainEntity: { "@type": "ItemList", itemListElement: sorted.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: page(g.id), name: g.title })) },
      },
    ],
  };
  return shell({ title, desc, url, image: `${SITE}/assets/og/gpx-v1.png`, imageW: 1200, imageH: 630, body, ld });
}

function sitemap(all) {
  const last = all.reduce((m, g) => (g.created_at > m ? g.created_at : m), "");
  const u = (loc, mod) => `<url><loc>${esc(loc)}</loc>${mod ? `<lastmod>${esc(mod.slice(0, 10))}</lastmod>` : ""}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${u(`${SITE}/gpx/`, last)}
${all.map(g => u(page(g.id), g.created_at)).join("\n")}
</urlset>`;
}

const HTML_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "public, max-age=300",
  "x-content-type-options": "nosniff",
  "content-security-policy": "default-src 'none'; img-src 'self' https://tnjdvpwshqlgupggjtux.supabase.co; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
const html = (body, status = 200) => new Response(body, { status, headers: HTML_HEADERS });

function notFound() {
  const body = `${crumbs([["서트방", "/"], ["코스 GPX", "/gpx/"]])}<h1>없는 코스입니다</h1><p class="lede">지워졌거나 주소가 틀렸습니다.</p><a class="btn" href="/gpx/">코스 GPX 전체 보기</a>`;
  return html(shell({ title: "없는 코스 | 서트방", desc: "없는 코스입니다.", url: `${SITE}/gpx/`, image: `${SITE}/assets/og/gpx-v1.png`, imageW: 1200, imageH: 630, body, noindex: true }), 404);
}

// 카톡 공유 링크(/gpx/?i=<id>): GitHub Pages 원본 + 그 GPX의 og 태그 + canonical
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
class Head {
  constructor(url) { this.url = url; }
  element(el) { el.append(`<link rel="canonical" href="${esc(this.url)}">`, { html: true }); }
}

async function shareLink(req, id) {
  const res = await fetch(req); // GitHub Pages 원본
  if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
  let g = null;
  try { g = (await rows(`&id=eq.${id}`))[0] || null; } catch { /* 원본 그대로 */ }
  if (!g) return res;
  const title = `[GPX] ${g.title}`;
  const desc = `${km(g.distance_km)} · 누적고도 ${gain(g.gain_m)} · ${g.area} | 서트방 GPX`;
  const out = new HTMLRewriter()
    .on("title", new Title(title))
    .on("meta", new Meta({
      "og:title": title, "og:description": desc, "description": desc, "og:url": `${SITE}/gpx/?i=${id}`,
      "og:image": thumb(g), "og:image:width": "800", "og:image:height": "400",
    }))
    .on("head", new Head(page(id)))
    .transform(res);
  const h = new Headers(out.headers);
  h.set("cache-control", "public, max-age=300");
  return new Response(out.body, { status: out.status, headers: h });
}

export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (req.method !== "GET" && req.method !== "HEAD") return fetch(req);
    const p = url.pathname.replace(/\/index\.html$/, "/");

    // 카톡 공유 링크는 예전 그대로(바로 앱 상세로 넘어감)
    const share = (url.searchParams.get("i") || "").toLowerCase();
    if ((p === "/gpx/" || p === "/gpx") && ID_RE.test(share)) return shareLink(req, share);

    try {
      if (p === "/gpx/sitemap.xml") {
        return new Response(sitemap(await rows("&order=created_at")), {
          headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=600" },
        });
      }
      if (p === "/gpx") return Response.redirect(`${SITE}/gpx/`, 301);
      if (p === "/gpx/") return html(listPage(await rows("&order=created_at")));
      const m = /^\/gpx\/([0-9a-fA-F-]{36})\/?$/.exec(p);
      if (m) {
        const id = m[1].toLowerCase();
        if (!ID_RE.test(id)) return notFound();
        if (p !== `/gpx/${id}`) return Response.redirect(page(id), 301); // 대문자·끝 / 는 한 주소로
        const all = await rows("&order=created_at");
        const g = all.find(x => x.id === id);
        return g ? html(coursePage(g, all)) : notFound();
      }
    } catch {
      return fetch(req); // Supabase가 안 되면 원본(GitHub Pages)으로
    }
    return fetch(req);
  },
};
