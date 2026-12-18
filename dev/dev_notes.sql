-- 개발판(seotbang.com/dev/) 수정 메모 핀. 누구나 읽고 남기고, 완료 표시만 바꿀 수 있다.
create table if not exists public.dev_notes (
  id bigint generated always as identity primary key,
  page text not null check (char_length(page) <= 200),
  sel text check (char_length(sel) <= 600),
  rx real, ry real, px real, py real, vw int,
  body text not null check (char_length(body) between 1 and 1000),
  author text check (char_length(author) <= 30),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.dev_notes enable row level security;
drop policy if exists dev_notes_read on public.dev_notes;
drop policy if exists dev_notes_add on public.dev_notes;
drop policy if exists dev_notes_done on public.dev_notes;
create policy dev_notes_read on public.dev_notes for select to anon, authenticated using (true);
create policy dev_notes_add on public.dev_notes for insert to anon, authenticated with check (done = false);
create policy dev_notes_done on public.dev_notes for update to anon, authenticated using (true) with check (true);
revoke all on public.dev_notes from anon, authenticated;
grant select, insert (page, sel, rx, ry, px, py, vw, body, author) on public.dev_notes to anon, authenticated;
grant update (done) on public.dev_notes to anon, authenticated;
