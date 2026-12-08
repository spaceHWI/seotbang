// 카카오 로그인 확인: 화면이 받은 인가 코드(code)를 카카오에 보내 회원 번호를 확인하고,
// 서트방 회원과 이어 준다. JWT 검사는 끈다(verify_jwt=false). 입력은 code 와 redirect_uri 뿐이다.
// 비밀값(Supabase 대시보드 > Edge Functions > Secrets):
//   KAKAO_REST_KEY      카카오 앱의 REST API 키
//   KAKAO_CLIENT_SECRET REST API 키의 클라이언트 시크릿(카카오 로그인)이 켜져 있으면 필수
// SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY(또는 SUPABASE_SECRET_KEYS)는 Supabase가 넣어 준다.

const ORIGINS = ["https://seotbang.com", "https://www.seotbang.com", "http://localhost:8080"];
const REDIRECTS = ["https://seotbang.com/", "https://www.seotbang.com/", "http://localhost:8080/"];

function cors(origin: string | null) {
  return {
    "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
    "Vary": "Origin",
  };
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const out = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { ...h, "content-type": "application/json; charset=utf-8" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return out(405, { error: "POST만 받습니다" });

  let code = "", redirect = "";
  try { ({ code, redirect_uri: redirect } = await req.json()); } catch { /* 아래에서 거른다 */ }
  if (typeof code !== "string" || !/^[\w-]{10,400}$/.test(code)) return out(400, { error: "카카오 로그인 정보가 없습니다. 다시 시도해 주십시오" });
  if (!REDIRECTS.includes(redirect)) return out(400, { error: "허용되지 않은 주소입니다" });

  const key = Deno.env.get("KAKAO_REST_KEY");
  if (!key) return out(500, { error: "카카오 로그인 설정이 아직 끝나지 않았습니다. 운영진에게 알려 주십시오" });
  const form = new URLSearchParams({ grant_type: "authorization_code", client_id: key, redirect_uri: redirect, code });
  const secret = Deno.env.get("KAKAO_CLIENT_SECRET");
  if (secret) form.set("client_secret", secret);

  const tok = await fetch("https://kauth.kakao.com/oauth/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=utf-8" }, body: form,
  });
  const tj = await tok.json().catch(() => ({}));
  if (!tok.ok || !tj.access_token) {
    console.log("kakao token fail", tok.status, tj.error ?? "", tj.error_code ?? "", tj.error_description ?? "");
    return out(401, { error: "카카오 로그인이 끝나지 않았습니다. 다시 시도해 주십시오", code: tj.error_code ?? tj.error ?? "" });
  }

  const me = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: `Bearer ${tj.access_token}` } });
  const mj = await me.json().catch(() => ({}));
  if (!me.ok || !mj.id) return out(401, { error: "카카오 계정을 확인하지 못했습니다" });
  const name = (mj.kakao_account?.profile?.nickname ?? mj.properties?.nickname ?? "").toString().slice(0, 30);

  // 서트방에는 카카오 토큰을 남기지 않는다. 바로 연결을 끊어 둔다(로그아웃).
  fetch("https://kapi.kakao.com/v1/user/logout", { method: "POST", headers: { Authorization: `Bearer ${tj.access_token}` } }).catch(() => {});

  const url = Deno.env.get("SUPABASE_URL")!;
  // 옛 service_role 키가 있으면 쓰고, 없으면 새 secret 키(SUPABASE_SECRET_KEYS의 default)를 쓴다.
  let svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!svc) {
    try { const ks = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); svc = ks.default ?? Object.values(ks)[0] ?? ""; } catch { /* 아래에서 거른다 */ }
  }
  if (!svc) return out(500, { error: "서버 설정이 끝나지 않았습니다. 운영진에게 알려 주십시오" });
  const auth: Record<string, string> = svc.startsWith("eyJ") ? { Authorization: `Bearer ${svc}` } : {};
  const r = await fetch(`${url}/rest/v1/rpc/bingo__kakao_enter`, {
    method: "POST",
    headers: { apikey: svc, ...auth, "content-type": "application/json" },
    body: JSON.stringify({ p_kakao_id: String(mj.id), p_name: name }),
  });
  const rj = await r.json().catch(() => ({}));
  if (!r.ok) return out(500, { error: rj.message || "서트방 회원 확인에 실패했습니다" });
  return out(200, rj);
});
