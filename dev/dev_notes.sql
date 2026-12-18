-- 개발판(seotbang.com/dev/) 수정 메모 핀. 누구나 읽고 남기고, 완료 표시만 바꿀 수 있다.
create table if not exists public.dev_notes (
  id bigint generated always as identity primary key,
  page text not null check (char_length(page) <= 200),
  sel text check (char_length(sel) <= 600),
  rx real, ry real, px real, py real, vw int, w real, h real,
  body text not null check (char_length(body) between 1 and 1000),
  author text check (char_length(author) <= 30),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
-- 드래그 영역(가로·세로 px). 이미 표가 있으면 칸만 더한다
alter table public.dev_notes add column if not exists w real;
alter table public.dev_notes add column if not exists h real;
alter table public.dev_notes enable row level security;
drop policy if exists dev_notes_read on public.dev_notes;
drop policy if exists dev_notes_add on public.dev_notes;
drop policy if exists dev_notes_done on public.dev_notes;
create policy dev_notes_read on public.dev_notes for select to anon, authenticated using (true);
create policy dev_notes_add on public.dev_notes for insert to anon, authenticated with check (done = false);
create policy dev_notes_done on public.dev_notes for update to anon, authenticated using (true) with check (true);
revoke all on public.dev_notes from anon, authenticated;
grant select, insert (page, sel, rx, ry, px, py, vw, w, h, body, author) on public.dev_notes to anon, authenticated;
grant update (done) on public.dev_notes to anon, authenticated;

-- 새 메모가 오면 운영진 기기로 웹 푸시(승인 요청 알림과 같은 길, Edge Function kakao-notify)
create or replace function public.dev__notify_note()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare v_secret text;
begin
  select value into v_secret from bingo_settings where key = 'notify_secret';
  if v_secret is null then return new; end if;
  perform net.http_post(
    url := 'https://tnjdvpwshqlgupggjtux.supabase.co/functions/v1/kakao-notify',
    body := jsonb_build_object('action', 'notify', 'kind', 'note', 'id', new.id),
    headers := jsonb_build_object('content-type', 'application/json', 'x-notify-secret', v_secret)
  );
  return new;
exception when others then
  return new;
end $$;
revoke execute on function public.dev__notify_note() from public, anon, authenticated;
grant select on public.dev_notes to service_role;
drop trigger if exists dev_notes_notify on public.dev_notes;
create trigger dev_notes_notify after insert on public.dev_notes for each row execute function public.dev__notify_note();
notify pgrst, 'reload schema';

-- 개발판 메모 알림은 운영진 "알림"에서 켠 기기에만 간다(기본 꺼짐)
alter table public.bingo_push_subs add column if not exists dev_notes boolean not null default false;
notify pgrst, 'reload schema';
