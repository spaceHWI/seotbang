-- 개발판 수정 메모를 클로드로 보내기(Edge Function note-to-claude).
-- 보낼 수 있는 사람은 bingo_settings 의 claude_sender(서트방 회원 id) 한 명뿐이고, 함수가 로그인 토큰으로 확인한다.
-- claude_fire_url 은 클로드 예약 작업 주소. 호출 토큰은 DB가 아니라 Edge Function 비밀값 CLAUDE_FIRE_TOKEN 에만 둔다.
alter table public.dev_notes add column if not exists sent_at timestamptz; -- 클로드로 보낸 시각(화면 권한으로는 못 바꾼다)
grant update (sent_at) on public.dev_notes to service_role;
grant execute on function public.bingo__player(text) to service_role;
notify pgrst, 'reload schema';
