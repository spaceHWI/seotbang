// 개발판 수정 메모를 클로드로 보낸다. 클로드 예약 작업의 호출 주소(/fire)를 불러 새 작업을 시작시킨다.
// 배포할 때 JWT 검사는 끈다(verify_jwt=false). 이 함수가 서트방 로그인 토큰을 직접 확인한다.
//  - action can  : 이 사람이 보낼 수 있는지(버튼을 보일지)
//  - action send : 메모 id들을 보낸다. 내용은 화면이 준 값이 아니라 DB에서 읽는다
// 비밀값: CLAUDE_FIRE_TOKEN (예약 작업의 API 토큰. 이 작업을 시작시키는 것만 된다)
// bingo_settings: claude_sender(보낼 수 있는 회원 id), claude_fire_url

const ORIGINS = ["https://seotbang.com", "https://www.seotbang.com", "http://localhost:8080"];
const MAX_ONCE = 20, MAX_DAY = 60; // 로그인이 새어 나가도 사용량을 다 쓰지 못하게

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info",
  "Vary": "Origin",
});

const URL_ = Deno.env.get("SUPABASE_URL")!;
let SVC = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
if (!SVC) {
  try { const ks = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); SVC = ks.default ?? Object.values(ks)[0] ?? ""; } catch { /* 아래에서 거른다 */ }
}
const rest = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, {
  ...init,
  headers: { apikey: SVC, ...(SVC.startsWith("eyJ") ? { Authorization: `Bearer ${SVC}` } : {}), "content-type": "application/json", ...(init.headers as Record<string, string> ?? {}) },
});

type Note = { id: number; page: string; sel: string | null; px: number; py: number; vw: number; w: number | null; h: number | null; body: string; author: string | null; created_at: string };

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin"));
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "content-type": "application/json; charset=utf-8" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return out(405, { error: "POST만 받습니다" });
  if (!SVC) return out(500, { error: "서버 설정이 끝나지 않았어요" });

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* 아래에서 거른다 */ }

  const sr = await rest("bingo_settings?key=in.(claude_sender,claude_fire_url)&select=key,value");
  const rows = await sr.json().catch(() => []);
  const set: Record<string, string> = {};
  if (Array.isArray(rows)) for (const x of rows) set[x.key] = x.value;

  let who: unknown = null;
  if (typeof b.token === "string" && b.token.length >= 32 && b.token.length <= 200) {
    const r = await rest("rpc/bingo__player", { method: "POST", body: JSON.stringify({ p_token: b.token }) });
    if (r.ok) who = await r.json().catch(() => null);
  }
  const mine = typeof who === "string" && !!set.claude_sender && who === set.claude_sender;
  const fireToken = Deno.env.get("CLAUDE_FIRE_TOKEN") ?? "", fireUrl = set.claude_fire_url ?? "";
  const ready = !!fireToken && /^https:\/\/api\.anthropic\.com\/v1\/claude_code\/routines\/[\w-]+\/fire$/.test(fireUrl);

  if (b.action === "can") return out(200, { ok: mine, ready: mine && ready });
  if (b.action !== "send") return out(400, { error: "알 수 없는 요청입니다" });
  if (!mine) return out(401, { error: "클로드로 보낼 수 있는 계정이 아니에요" });
  if (!ready) return out(503, { error: "클로드 연결이 아직 안 끝났어요" });

  const ids = [...new Set(Array.isArray(b.ids) ? b.ids : [])].filter((x): x is number => Number.isSafeInteger(x) && (x as number) > 0);
  if (!ids.length || ids.length > MAX_ONCE) return out(400, { error: `메모는 한 번에 1~${MAX_ONCE}개까지 보낼 수 있어요` });

  const day = new Date(Date.now() - 864e5).toISOString();
  const cr = await rest(`dev_notes?sent_at=gte.${day}&select=id`);
  const sentToday = await cr.json().catch(() => null);
  if (!Array.isArray(sentToday)) return out(500, { error: "메모를 읽지 못했어요" });
  if (sentToday.length + ids.length > MAX_DAY) return out(429, { error: "오늘 보낼 수 있는 메모 수를 넘었어요" });

  // 먼저 "보냄"으로 잡아 두 번 눌러도 한 번만 간다. 실패하면 되돌린다
  const ur = await rest(`dev_notes?id=in.(${ids.join(",")})&done=is.false&sent_at=is.null&select=id,page,sel,px,py,vw,w,h,body,author,created_at`, {
    method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ sent_at: new Date().toISOString() }),
  });
  const notes: Note[] = await ur.json().catch(() => []);
  if (!ur.ok || !Array.isArray(notes)) return out(500, { error: "메모를 읽지 못했어요" });
  if (!notes.length) return out(409, { error: "이미 보냈거나 완료한 메모예요" });
  const undo = () => rest(`dev_notes?id=in.(${notes.map((n) => n.id).join(",")})`, { method: "PATCH", body: JSON.stringify({ sent_at: null }) }).catch(() => {});

  const text = JSON.stringify({
    source: "seotbang.com/dev 수정 메모", note_ids: notes.map((n) => n.id),
    notes: notes.sort((a, c) => a.id - c.id).map((n) => ({
      id: n.id, page: n.page, selector: n.sel, x: Math.round(n.px), y: Math.round(n.py), screen_width: n.vw,
      area: n.w && n.h ? [Math.round(n.w), Math.round(n.h)] : null, written_by: n.author, written_at: n.created_at, body: n.body,
    })),
  }, null, 1);
  try {
    const r = await fetch(fireUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${fireToken}`, "anthropic-version": "2023-06-01", "anthropic-beta": "experimental-cc-routine-2026-04-01", "content-type": "application/json" },
      body: JSON.stringify({ text }), signal: AbortSignal.timeout(20000),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.log("claude fire fail", r.status, j?.error?.type ?? "");
      await undo();
      return out(502, { error: r.status === 429 ? "클로드 사용 한도에 걸렸어요. 나중에 다시 보내 주세요" : `클로드가 받지 못했어요 (${r.status})` });
    }
    return out(200, { ok: true, sent: notes.map((n) => n.id), url: typeof j.claude_code_session_url === "string" ? j.claude_code_session_url : null });
  } catch (e) {
    // 시간 초과는 이미 시작됐을 수 있어 "보냄"으로 둔다(두 번 시작되지 않게)
    if ((e as Error).name === "TimeoutError") return out(504, { error: "클로드가 답이 늦어요. 프로젝트에 새 작업이 생겼는지 봐 주세요" });
    await undo();
    return out(502, { error: "클로드에 연결하지 못했어요" });
  }
});
