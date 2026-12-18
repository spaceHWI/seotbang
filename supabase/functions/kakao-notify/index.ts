// 승인 요청 웹 푸시 알림. 운영진이 각자 켠 기기(휴대폰·홈 화면 앱·컴퓨터 브라우저)로 푸시를 보낸다.
// 배포할 때 JWT 검사는 끈다(verify_jwt=false). 이 함수가 직접 확인한다.
//  - action push_* : 받을 기기 등록·목록·시험·삭제. 운영진 로그인 토큰(admin_token)이 맞아야 한다
//  - action notify : DB 트리거가 보내는 x-notify-secret 이 맞아야 한다
// VAPID 키는 처음 필요할 때 이 함수가 만들어 bingo_settings 에 저장한다. 따로 넣을 비밀값은 없다.

import webpush from "npm:web-push@3.6.7";

const ORIGINS = ["https://seotbang.com", "https://www.seotbang.com", "http://localhost:8080"];
const SITE = "https://seotbang.com";

function cors(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info, x-notify-secret",
    "Vary": "Origin",
  };
}

const URL_ = Deno.env.get("SUPABASE_URL")!;
let SVC = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
if (!SVC) {
  try { const ks = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); SVC = ks.default ?? Object.values(ks)[0] ?? ""; } catch { /* 아래에서 거른다 */ }
}
const sbHeaders = (extra: Record<string, string> = {}) => ({
  apikey: SVC, ...(SVC.startsWith("eyJ") ? { Authorization: `Bearer ${SVC}` } : {}), "content-type": "application/json", ...extra,
});
const rest = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { ...sbHeaders(), ...(init.headers as Record<string, string> ?? {}) } });

async function isAdmin(token: unknown): Promise<boolean> {
  if (typeof token !== "string" || token.length < 8 || token.length > 200) return false;
  const r = await rest("rpc/bingo__is_admin", { method: "POST", body: JSON.stringify({ p_token: token }) });
  return r.ok && (await r.json().catch(() => false)) === true;
}
async function secretOk(req: Request): Promise<boolean> {
  const got = req.headers.get("x-notify-secret") ?? "";
  if (got.length < 16) return false;
  const r = await rest("bingo_settings?key=eq.notify_secret&select=value");
  const rows = await r.json().catch(() => []);
  return Array.isArray(rows) && rows[0]?.value === got;
}

// ── 웹 푸시 ──
// VAPID 키는 처음 필요할 때 이 함수가 만들어 bingo_settings(공개 권한 없음)에 저장한다. 따로 넣을 비밀값은 없다.
const b64u = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
let vapidCache: { pub: string; priv: string } | null = null;
async function vapid(): Promise<{ pub: string; priv: string }> {
  if (vapidCache) return vapidCache;
  const read = async () => {
    const r = await rest("bingo_settings?key=in.(vapid_pub,vapid_priv)&select=key,value");
    const rows = await r.json().catch(() => []);
    const m: Record<string, string> = {};
    if (Array.isArray(rows)) for (const x of rows) m[x.key] = x.value;
    return m.vapid_pub && m.vapid_priv ? { pub: m.vapid_pub, priv: m.vapid_priv } : null;
  };
  let k = await read();
  if (!k) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
    const pub = new Uint8Array([4, ...unb64u(jwk.x!), ...unb64u(jwk.y!)]);
    // 키 둘이 한꺼번에 들어가야 하므로 한 번에 저장하고, 동시에 만든 쪽이 있으면 먼저 들어간 키를 쓴다
    await rest("bingo_settings?on_conflict=key", {
      method: "POST", headers: { Prefer: "resolution=ignore-duplicates" },
      body: JSON.stringify([{ key: "vapid_pub", value: b64u(pub) }, { key: "vapid_priv", value: jwk.d! }]),
    });
    k = await read();
    if (!k) throw new Error("푸시 키를 만들지 못했습니다");
  }
  vapidCache = k;
  return k;
}

type PushSub = { id: number; endpoint: string; p256dh: string; auth: string };
async function pushAll(title: string, body: string, only?: number, url = `${SITE}/#/admin`, devNotes = false): Promise<number> {
  const k = await vapid();
  webpush.setVapidDetails(SITE, k.pub, k.priv);
  const r = await rest(`bingo_push_subs?select=id,endpoint,p256dh,auth${only ? `&id=eq.${only}` : ""}${devNotes ? "&dev_notes=is.true" : ""}&order=id`);
  const subs: PushSub[] = await r.json().catch(() => []);
  if (!Array.isArray(subs)) return 0;
  const payload = JSON.stringify({ title, body, url });
  let sent = 0;
  await Promise.all(subs.map(async (x) => {
    try {
      await webpush.sendNotification({ endpoint: x.endpoint, keys: { p256dh: x.p256dh, auth: x.auth } }, payload, { TTL: 86400, urgency: "high" });
      sent++;
      await rest(`bingo_push_subs?id=eq.${x.id}`, { method: "PATCH", body: JSON.stringify({ last_ok_at: new Date().toISOString(), last_error: null }) });
    } catch (e) {
      const code = Number((e as { statusCode?: number }).statusCode) || 0;
      if (code === 404 || code === 410) await rest(`bingo_push_subs?id=eq.${x.id}`, { method: "DELETE" }); // 앱을 지웠거나 권한을 껐다
      else await rest(`bingo_push_subs?id=eq.${x.id}`, { method: "PATCH", body: JSON.stringify({ last_error: String(code || "push_failed") }) });
    }
  }));
  return sent;
}

const count = async (table: string, filter: string) => {
  const r = await rest(`${table}?${filter}&select=id`, { method: "HEAD", headers: { Prefer: "count=exact" } });
  return Number((r.headers.get("content-range") ?? "").split("/")[1]) || 0;
};

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const out = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { ...h, "content-type": "application/json; charset=utf-8" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return out(405, { error: "POST만 받습니다" });
  if (!SVC) return out(500, { error: "알림 설정이 아직 끝나지 않았습니다" });

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* 아래에서 거른다 */ }
  const action = String(b.action ?? "");

  // ── 트리거·예약 작업 ──
  if (action === "notify") {
    if (!(await secretOk(req))) return out(401, { error: "권한이 없습니다" });
    // 개발판 수정 메모(dev_notes)
    if (b.kind === "note") {
      const id = Number(b.id) || 0;
      const r = await rest(`dev_notes?id=eq.${id}&select=page,body,author`);
      const n = (await r.json().catch(() => []))?.[0];
      if (!n) return out(200, { pushed: 0 });
      const page = /^#\/[\w\/-]*$/.test(n.page) ? n.page : "#/";
      const text = String(n.body).replace(/\s+/g, " ").slice(0, 120);
      const pushed = await pushAll("서트방 개발판 수정 메모", `${n.author ? n.author + ": " : ""}${text}`, undefined, `${SITE}/dev/${page}`, true).catch(() => 0); // 개발판 메모 알림을 켠 기기에만
      return out(200, { pushed });
    }
    const kind = b.kind === "film" ? "film" : "sub";
    let who = "누군가";
    const pid = typeof b.player_id === "string" && /^[0-9a-f-]{36}$/.test(b.player_id) ? b.player_id : "";
    if (pid) {
      const r = await rest(`bingo_players?id=eq.${pid}&select=nickname`);
      const rows = await r.json().catch(() => []);
      if (Array.isArray(rows) && rows[0]?.nickname) who = rows[0].nickname;
    }
    const pending = (await count("bingo_submissions", "status=eq.pending")) + (await count("bingo_films", "status=eq.pending"));
    const what = kind === "film" ? "영상을 제보했습니다" : "미션 빙고 인증샷을 올렸습니다";
    const pushed = await pushAll("서트방 승인 요청", `${who} 님이 ${what}. 지금 확인할 것 ${pending}건`).catch(() => 0);
    return out(200, { pushed });
  }

  // ── 운영진 화면 ──
  if (!(await isAdmin(b.admin_token))) return out(401, { error: "운영진 로그인이 풀렸습니다. 다시 들어와 주십시오" });

  if (action === "push_key") return out(200, { key: (await vapid()).pub });
  if (action === "push_subscribe") {
    const sub = b.subscription as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | undefined;
    const ep = sub?.endpoint, p = sub?.keys?.p256dh, a = sub?.keys?.auth;
    if (typeof ep !== "string" || !/^https:\/\/[^\s]{10,600}$/.test(ep) || typeof p !== "string" || typeof a !== "string" || p.length > 200 || a.length > 100) {
      return out(400, { error: "푸시 정보가 올바르지 않습니다" });
    }
    const n = (await (await rest("bingo_push_subs?select=id")).json().catch(() => [])).length ?? 0;
    if (n >= 30) return out(400, { error: "푸시 받는 기기는 30대까지입니다" });
    const label = String(b.label ?? "").trim().slice(0, 30) || "이름 없음";
    const r = await rest("bingo_push_subs?on_conflict=endpoint", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ endpoint: ep, p256dh: p, auth: a, label, last_error: null }),
    });
    const rows = await r.json().catch(() => []);
    if (!r.ok || !rows[0]) return out(500, { error: "저장하지 못했습니다" });
    const sent = await pushAll("서트방 알림이 연결됐습니다", "앞으로 승인 요청이 올라오면 이렇게 알려 드립니다.", rows[0].id).catch(() => 0);
    return out(200, { ok: true, id: rows[0].id, sent });
  }
  if (action === "push_list") {
    const r = await rest("bingo_push_subs?select=id,endpoint,label,last_ok_at,last_error,created_at,dev_notes&order=id");
    const rows = await r.json().catch(() => []);
    return out(200, { subs: Array.isArray(rows) ? rows.map((x: { endpoint: string }) => ({ ...x, endpoint: x.endpoint.slice(-24) })) : [] });
  }
  if (action === "push_devnotes") { // 이 기기로 개발판 수정 메모 알림도 받기 켜기·끄기
    const id = Number(b.id);
    if (!Number.isInteger(id)) return out(400, { error: "없는 연결입니다" });
    await rest(`bingo_push_subs?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ dev_notes: b.on === true }) });
    return out(200, { ok: true });
  }
  if (action === "push_remove") {
    const id = Number(b.id);
    if (!Number.isInteger(id)) return out(400, { error: "없는 연결입니다" });
    await rest(`bingo_push_subs?id=eq.${id}`, { method: "DELETE" });
    return out(200, { ok: true });
  }
  if (action === "push_test") {
    const id = Number(b.id);
    if (!Number.isInteger(id)) return out(400, { error: "없는 연결입니다" });
    const n = await pushAll("서트방 알림 시험", "이 알림이 보이면 푸시가 잘 연결된 것입니다.", id).catch(() => 0);
    return out(n ? 200 : 502, n ? { ok: true } : { error: "보내지 못했습니다. 이 기기는 지우고 다시 켜 주십시오" });
  }
  return out(400, { error: "알 수 없는 요청입니다" });
});
