// 승인 요청 카톡 알림. 받기로 한 운영진 각자의 카톡 "나와의 채팅"(카카오 나에게 보내기)으로 보낸다.
// 배포할 때 JWT 검사는 끈다(verify_jwt=false). 이 함수가 직접 확인한다.
//  - action push_* : 웹 푸시(받을 기기 등록·목록·시험·삭제). 운영진 토큰 필요
//  - action link/list/remove/test : 운영진 로그인 토큰(admin_token)이 맞아야 한다
//  - action notify/keepalive      : DB 트리거·예약 작업이 보내는 x-notify-secret 이 맞아야 한다
// 비밀값은 kakao-login 과 같다(KAKAO_REST_KEY, KAKAO_CLIENT_SECRET). 카카오 앱 동의항목에서
// "카카오톡 메시지 전송(talk_message)"을 선택 동의로 켜 두어야 한다.

import webpush from "npm:web-push@3.6.7";

const ORIGINS = ["https://seotbang.com", "https://www.seotbang.com", "http://localhost:8080"];
const REDIRECTS = ["https://seotbang.com/", "https://www.seotbang.com/", "http://localhost:8080/"];
const SITE = "https://seotbang.com";
const MAX_TARGETS = 10;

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

type Target = { id: number; kakao_id: string; name: string; refresh_token: string };

async function kakaoToken(form: Record<string, string>) {
  const f = new URLSearchParams({ client_id: Deno.env.get("KAKAO_REST_KEY") ?? "", ...form });
  const secret = Deno.env.get("KAKAO_CLIENT_SECRET");
  if (secret) f.set("client_secret", secret);
  const r = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" }, body: f,
  });
  return { ok: r.ok, j: await r.json().catch(() => ({})) };
}

// 받는 사람 한 명의 접근 토큰을 새로 받는다. 카카오가 새 갱신 토큰을 주면(만료 한 달 전부터) 저장한다.
async function accessFor(t: Target): Promise<string | null> {
  const { ok, j } = await kakaoToken({ grant_type: "refresh_token", refresh_token: t.refresh_token });
  if (!ok || !j.access_token) {
    const why = String(j.error_code ?? j.error ?? "refresh_failed").slice(0, 60);
    await rest(`bingo_notify_targets?id=eq.${t.id}`, { method: "PATCH", body: JSON.stringify({ last_error: why }) });
    return null;
  }
  if (j.refresh_token) {
    const exp = new Date(Date.now() + (Number(j.refresh_token_expires_in) || 0) * 1000).toISOString();
    t.refresh_token = j.refresh_token;
    await rest(`bingo_notify_targets?id=eq.${t.id}`, { method: "PATCH", body: JSON.stringify({ refresh_token: j.refresh_token, refresh_expires_at: j.refresh_token_expires_in ? exp : null }) });
  }
  return j.access_token as string;
}

async function sendMemo(access: string, text: string, path = "#/admin"): Promise<{ ok: boolean; err: string }> {
  const link = { web_url: `${SITE}/${path}`, mobile_web_url: `${SITE}/${path}` };
  const tpl = { object_type: "text", text: text.slice(0, 190), link, button_title: "확인하러 가기" };
  const r = await fetch("https://kapi.kakao.com/v2/api/talk/memo/default/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${access}`, "content-type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams({ template_object: JSON.stringify(tpl) }),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok && j.result_code === 0, err: r.ok ? "" : String(j.code ?? j.error_code ?? r.status) };
}

async function targets(): Promise<Target[]> {
  const r = await rest("bingo_notify_targets?select=id,kakao_id,name,refresh_token&order=id");
  const rows = await r.json().catch(() => []);
  return Array.isArray(rows) ? rows : [];
}

// 모두에게 보내고 결과를 기록한다. 보낸 수를 돌려준다.
async function sendAll(text: string, onlyTest?: Target): Promise<number> {
  let sent = 0;
  for (const t of onlyTest ? [onlyTest] : await targets()) {
    const access = await accessFor(t);
    if (!access) continue;
    const res = await sendMemo(access, text);
    await rest(`bingo_notify_targets?id=eq.${t.id}`, { method: "PATCH", body: JSON.stringify(res.ok ? { last_ok_at: new Date().toISOString(), last_error: null } : { last_error: res.err || "send_failed" }) });
    if (res.ok) sent++;
  }
  return sent;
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
async function pushAll(title: string, body: string, only?: number): Promise<number> {
  const k = await vapid();
  webpush.setVapidDetails(SITE, k.pub, k.priv);
  const r = await rest(`bingo_push_subs?select=id,endpoint,p256dh,auth${only ? `&id=eq.${only}` : ""}&order=id`);
  const subs: PushSub[] = await r.json().catch(() => []);
  if (!Array.isArray(subs)) return 0;
  const payload = JSON.stringify({ title, body, url: `${SITE}/#/admin` });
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
  if (!SVC || !Deno.env.get("KAKAO_REST_KEY")) return out(500, { error: "알림 설정이 아직 끝나지 않았습니다" });

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* 아래에서 거른다 */ }
  const action = String(b.action ?? "");

  // ── 트리거·예약 작업 ──
  if (action === "notify" || action === "keepalive") {
    if (!(await secretOk(req))) return out(401, { error: "권한이 없습니다" });
    if (action === "keepalive") {
      let ok = 0;
      for (const t of await targets()) if (await accessFor(t)) ok++;
      return out(200, { ok });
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
    const text = `서트방 승인 요청\n${who} 님이 ${what}.\n지금 확인할 것 ${pending}건`;
    const [sent, pushed] = await Promise.all([sendAll(text), pushAll("서트방 승인 요청", `${who} 님이 ${what}. 지금 확인할 것 ${pending}건`).catch(() => 0)]);
    return out(200, { sent, pushed });
  }

  // ── 운영진 화면 ──
  if (!(await isAdmin(b.admin_token))) return out(401, { error: "운영진 로그인이 풀렸습니다. 다시 들어와 주십시오" });

  if (action === "list") {
    const r = await rest("bingo_notify_targets?select=id,name,last_ok_at,last_error,created_at&order=id");
    return out(200, { targets: await r.json().catch(() => []) });
  }
  if (action === "remove") {
    const id = Number(b.id);
    if (!Number.isInteger(id)) return out(400, { error: "없는 연결입니다" });
    await rest(`bingo_notify_targets?id=eq.${id}`, { method: "DELETE" });
    return out(200, { ok: true });
  }
  if (action === "test") {
    const id = Number(b.id);
    const t = (await targets()).find(x => x.id === id);
    if (!t) return out(404, { error: "없는 연결입니다" });
    const n = await sendAll("서트방 알림 시험입니다. 이 메시지가 보이면 승인 요청 알림이 잘 연결된 것입니다.", t);
    return out(n ? 200 : 502, n ? { ok: true } : { error: "보내지 못했습니다. 이 사람은 알림 연결을 지우고 다시 연결해 주십시오" });
  }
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
    const r = await rest("bingo_push_subs?select=id,endpoint,label,last_ok_at,last_error,created_at&order=id");
    const rows = await r.json().catch(() => []);
    return out(200, { subs: Array.isArray(rows) ? rows.map((x: { endpoint: string }) => ({ ...x, endpoint: x.endpoint.slice(-24) })) : [] });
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
  if (action === "link") {
    const code = b.code, redirect = b.redirect_uri;
    if (typeof code !== "string" || !/^[\w-]{10,400}$/.test(code)) return out(400, { error: "카카오 정보가 없습니다. 다시 시도해 주십시오" });
    if (typeof redirect !== "string" || !REDIRECTS.includes(redirect)) return out(400, { error: "허용되지 않은 주소입니다" });
    const { ok, j } = await kakaoToken({ grant_type: "authorization_code", redirect_uri: redirect, code });
    if (!ok || !j.access_token || !j.refresh_token) {
      console.log("notify token fail", j.error ?? "", j.error_code ?? "");
      return out(401, { error: "카카오 확인이 끝나지 않았습니다. 다시 시도해 주십시오", code: j.error_code ?? j.error ?? "" });
    }
    if (!String(j.scope ?? "").split(/\s+/).includes("talk_message")) {
      return out(400, { error: "카카오톡 메시지 보내기에 동의해야 알림을 받을 수 있습니다. 다시 눌러 동의해 주십시오" });
    }
    const me = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: `Bearer ${j.access_token}` } });
    const mj = await me.json().catch(() => ({}));
    if (!me.ok || !mj.id) return out(401, { error: "카카오 계정을 확인하지 못했습니다" });
    const name = (mj.kakao_account?.profile?.nickname ?? mj.properties?.nickname ?? "").toString().slice(0, 30);
    const kid = String(mj.id);
    const have = await targets();
    if (!have.some(t => t.kakao_id === kid) && have.length >= MAX_TARGETS) return out(400, { error: `알림 받는 사람은 ${MAX_TARGETS}명까지입니다` });
    const exp = new Date(Date.now() + (Number(j.refresh_token_expires_in) || 0) * 1000).toISOString();
    const r = await rest("bingo_notify_targets?on_conflict=kakao_id", {
      method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ kakao_id: kid, name, refresh_token: j.refresh_token, refresh_expires_at: j.refresh_token_expires_in ? exp : null, last_error: null }),
    });
    const rows = await r.json().catch(() => []);
    if (!r.ok || !rows[0]) return out(500, { error: "저장하지 못했습니다" });
    const res = await sendMemo(j.access_token, "서트방 알림이 연결됐습니다. 앞으로 승인 요청이 올라오면 이 채팅으로 알려 드립니다.");
    await rest(`bingo_notify_targets?id=eq.${rows[0].id}`, { method: "PATCH", body: JSON.stringify(res.ok ? { last_ok_at: new Date().toISOString() } : { last_error: res.err || "send_failed" }) });
    return out(200, { ok: true, name, sent: res.ok });
  }
  return out(400, { error: "알 수 없는 요청입니다" });
});
