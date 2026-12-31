-- 서트방 미션 빙고 — Supabase 초기 설정
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 한 번.
-- 비밀번호는 이 파일에 적지 않는다. 운영진 비밀번호는 사이트의 운영진 화면에서 처음 한 번 정한다.

create extension if not exists pgcrypto with schema extensions;

-- 1) 표 --------------------------------------------------------------
create table if not exists public.bingo_players (
  id uuid primary key default gen_random_uuid(),
  nickname text not null unique check (char_length(nickname) between 1 and 12),
  pass_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bingo_submissions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  cell smallint not null check (cell between 0 and 24),
  photo_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reject_reason text check (char_length(reject_reason) <= 200),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (player_id, cell)
);

create table if not exists public.bingo_settings (
  key text primary key,
  value text not null
);

-- 로그인 토큰(해시만 저장). player_id 가 비어 있으면 운영진 세션.
create table if not exists public.bingo_sessions (
  token_hash text primary key,
  player_id uuid references public.bingo_players(id) on delete cascade,
  expires_at timestamptz not null
);

-- 비밀번호 시도 기록(시도 횟수 제한용)
create table if not exists public.bingo_attempts (
  id bigint generated always as identity primary key,
  kind text not null,
  subject text not null,
  at timestamptz not null default now()
);
create index if not exists bingo_attempts_lookup on public.bingo_attempts (kind, subject, at);

alter table public.bingo_players enable row level security;
alter table public.bingo_submissions enable row level security;
alter table public.bingo_settings enable row level security;
alter table public.bingo_sessions enable row level security;
alter table public.bingo_attempts enable row level security;

-- 누구나 읽기만 가능. 비밀번호 해시 열은 읽기 권한에서 뺌. 쓰기는 아래 함수로만.
revoke all on public.bingo_players, public.bingo_submissions, public.bingo_settings,
              public.bingo_sessions, public.bingo_attempts from anon, authenticated;
grant select (id, nickname, created_at) on public.bingo_players to anon, authenticated;
grant select on public.bingo_submissions to anon, authenticated;

drop policy if exists "bingo players read" on public.bingo_players;
create policy "bingo players read" on public.bingo_players for select using (true);
drop policy if exists "bingo submissions read" on public.bingo_submissions;
create policy "bingo submissions read" on public.bingo_submissions for select using (true);

-- 2) 내부 함수 (외부 호출 불가) ---------------------------------------
create or replace function public.bingo__ip()
returns text language sql stable set search_path = public as $$
  select coalesce(nullif(btrim(split_part(
    nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1)), ''), 'unknown');
$$;

create or replace function public.bingo__too_many(p_kind text, p_subject text, p_max int, p_minutes int)
returns boolean language sql security definer set search_path = public as $$
  select count(*) >= p_max from bingo_attempts
  where kind = p_kind and subject = p_subject and at > now() - make_interval(mins => p_minutes);
$$;

create or replace function public.bingo__note(p_kind text, p_subject text)
returns void language sql security definer set search_path = public as $$
  delete from bingo_attempts where at < now() - interval '1 day';
  insert into bingo_attempts (kind, subject) values (p_kind, p_subject);
$$;

create or replace function public.bingo__hash(p_token text)
returns text language sql immutable set search_path = public, extensions as $$
  select encode(digest(p_token, 'sha256'), 'hex');
$$;

create or replace function public.bingo__new_session(p_player uuid, p_ttl interval)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_token text := encode(gen_random_bytes(32), 'hex');
begin
  delete from bingo_sessions where expires_at < now();
  insert into bingo_sessions (token_hash, player_id, expires_at)
  values (bingo__hash(v_token), p_player, now() + p_ttl);
  return v_token;
end $$;

create or replace function public.bingo__player(p_token text)
returns uuid language sql security definer set search_path = public, extensions as $$
  select player_id from bingo_sessions
  where token_hash = bingo__hash(p_token) and player_id is not null and expires_at > now();
$$;

create or replace function public.bingo__is_admin(p_token text)
returns boolean language sql security definer set search_path = public, extensions as $$
  select exists (select 1 from bingo_sessions
    where token_hash = bingo__hash(p_token) and player_id is null and expires_at > now());
$$;

revoke execute on function
  public.bingo__ip(),
  public.bingo__too_many(text, text, int, int),
  public.bingo__note(text, text),
  public.bingo__hash(text),
  public.bingo__new_session(uuid, interval),
  public.bingo__player(text),
  public.bingo__is_admin(text)
from public, anon, authenticated;

-- 3) 참가자용 함수 ----------------------------------------------------
-- 연락처는 공개 읽기 권한에 넣지 않는다(거래가 성사된 상대에게만 함수로 보여 줌).
alter table public.bingo_players add column if not exists contact text check (contact is null or char_length(contact) between 9 and 20);

create or replace function public.bingo__contact(p_contact text)
returns text language plpgsql immutable set search_path = public as $$
declare v text := btrim(coalesce(p_contact, ''));
begin
  if v = '' then return null; end if;
  if v !~ '^[0-9+ -]{9,20}$' or char_length(regexp_replace(v, '[^0-9]', '', 'g')) < 9 then
    raise exception '연락처를 다시 확인해 주십시오. 예: 010-1234-5678';
  end if;
  return v;
end $$;
revoke execute on function public.bingo__contact(text) from public, anon, authenticated;

drop function if exists public.bingo_join(text, text);
create or replace function public.bingo_join(p_nickname text, p_pass text, p_contact text default null)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_nick text := btrim(p_nickname); v_contact text := bingo__contact(p_contact);
begin
  if char_length(v_nick) < 1 or char_length(v_nick) > 12 then
    raise exception '닉네임은 1~12자여야 합니다';
  end if;
  if char_length(p_pass) < 4 or char_length(p_pass) > 72 then
    raise exception '비밀번호는 4자 이상이어야 합니다';
  end if;
  if bingo__too_many('join', bingo__ip(), 40, 60) then
    raise exception '잠시 뒤 다시 시도해 주십시오';
  end if;
  if exists (select 1 from bingo_players where nickname = v_nick) then
    raise exception '이미 있는 닉네임입니다. 본인이면 그 닉네임으로 다시 들어오면 됩니다';
  end if;
  insert into bingo_players (nickname, pass_hash, contact)
  values (v_nick, crypt(p_pass, gen_salt('bf', 10)), v_contact)
  returning id into v_id;
  perform bingo__note('join', bingo__ip());
  return json_build_object('id', v_id, 'token', bingo__new_session(v_id, interval '60 days'));
end $$;

-- 틀리면 null 을 돌려준다(시도 기록을 남기기 위해 예외를 던지지 않음)
create or replace function public.bingo_login(p_nickname text, p_pass text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_key text := btrim(p_nickname) || '|' || bingo__ip();
begin
  if bingo__too_many('login', v_key, 8, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  select id into v_id from bingo_players
  where nickname = btrim(p_nickname) and pass_hash = crypt(p_pass, pass_hash);
  if v_id is null then
    perform bingo__note('login', v_key);
    return null;
  end if;
  return json_build_object('id', v_id, 'token', bingo__new_session(v_id, interval '60 days'));
end $$;

create or replace function public.bingo_my_contact(p_token text)
returns text language sql security definer set search_path = public, extensions as $$
  select contact from bingo_players where id = bingo__player(p_token);
$$;

create or replace function public.bingo_set_contact(p_token text, p_contact text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_contact text := bingo__contact(p_contact);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if v_contact is null then raise exception '연락처가 비어 있습니다'; end if;
  update bingo_players set contact = v_contact where id = v_player;
end $$;

create or replace function public.bingo_logout(p_token text)
returns void language sql security definer set search_path = public, extensions as $$
  delete from bingo_sessions where token_hash = bingo__hash(p_token);
$$;

create or replace function public.bingo_submit(p_token text, p_cell int, p_path text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_cell < 0 or p_cell > 24 then raise exception '없는 칸입니다'; end if;
  -- 12월 빙고(칸 0~24)는 2027년 1월 1일 0시(KST)부터 접수를 받지 않는다
  if p_cell <= 24 and now() >= timestamptz '2027-01-01 00:00:00+09' then raise exception '12월 빙고는 끝나서 인증샷을 올릴 수 없습니다'; end if;
  if p_path !~ ('^' || v_player::text || '/[0-9]{1,2}-[0-9]{10,16}\.jpg$') then
    raise exception '사진 경로가 맞지 않습니다';
  end if;
  if exists (select 1 from bingo_submissions
             where player_id = v_player and cell = p_cell and status = 'approved') then
    raise exception '이미 승인된 칸입니다';
  end if;
  insert into bingo_submissions (player_id, cell, photo_path)
  values (v_player, p_cell, p_path)
  on conflict (player_id, cell) do update
    set photo_path = excluded.photo_path, status = 'pending',
        reject_reason = null, created_at = now(), reviewed_at = null;
end $$;

create or replace function public.bingo_cancel(p_token text, p_cell int)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  -- 승인된 인증샷도 본인은 지울 수 있다
  delete from bingo_submissions
  where player_id = v_player and cell = p_cell;
end $$;

-- 운영진: 인증샷 하나 지우기 (승인된 것 포함)
create or replace function public.bingo_admin_delete_sub(p_token text, p_sub uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_submissions where id = p_sub;
end $$;
grant execute on function public.bingo_admin_delete_sub(text, uuid) to anon, authenticated;

-- 4) 운영진용 함수 ----------------------------------------------------
create or replace function public.bingo_admin_is_set()
returns boolean language sql security definer set search_path = public, extensions as $$
  select exists (select 1 from bingo_settings where key = 'admin_hash');
$$;

-- 운영진 비밀번호는 맨 처음 한 번만 정할 수 있음. 정하면 바로 운영진 세션 토큰을 돌려줌.
create or replace function public.bingo_admin_init(p_pass text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if char_length(p_pass) < 10 or char_length(p_pass) > 72 then
    raise exception '운영진 비밀번호는 10자 이상이어야 합니다';
  end if;
  if exists (select 1 from bingo_settings where key = 'admin_hash') then
    raise exception '운영진 비밀번호는 이미 정해져 있습니다';
  end if;
  insert into bingo_settings (key, value) values ('admin_hash', crypt(p_pass, gen_salt('bf', 12)));
  return bingo__new_session(null, interval '12 hours');
end $$;

-- 틀리면 null. 같은 접속 주소에서 15분에 5번 틀리면 잠김.
create or replace function public.bingo_admin_login(p_pass text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if bingo__too_many('admin', bingo__ip(), 5, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  if not exists (select 1 from bingo_settings
                 where key = 'admin_hash' and value = crypt(p_pass, value)) then
    perform bingo__note('admin', bingo__ip());
    return null;
  end if;
  return bingo__new_session(null, interval '12 hours');
end $$;

create or replace function public.bingo_admin_check(p_token text)
returns boolean language sql security definer set search_path = public, extensions as $$
  select bingo__is_admin(p_token);
$$;

-- 가입자 삭제·초기화: 운영진 로그인(토큰)에 더해 운영진 비밀번호를 한 번 더 확인한다.
-- 돌려주는 값: 'ok' 또는 'bad_pass'(비밀번호 틀림. 시도 기록을 남기려고 예외를 던지지 않음)
create or replace function public.bingo__admin_recheck(p_token text, p_pass text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if bingo__too_many('admin', bingo__ip(), 5, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  if not exists (select 1 from bingo_settings where key = 'admin_hash' and value = crypt(p_pass, value)) then
    perform bingo__note('admin', bingo__ip());
    return 'bad_pass';
  end if;
  return 'ok';
end $$;
revoke execute on function public.bingo__admin_recheck(text, text) from public, anon, authenticated;

create or replace function public.bingo_admin_delete_player(p_token text, p_pass text, p_player uuid)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v text := bingo__admin_recheck(p_token, p_pass);
begin
  if v <> 'ok' then return v; end if;
  delete from bingo_players where id = p_player;
  if not found then raise exception '없는 가입자입니다'; end if;
  return 'ok';
end $$;

-- p_scope: 'bingo' 인증샷 전체, 'dugeun' 두근 물건 전체, 'all' 가입자까지 전부
create or replace function public.bingo_admin_reset(p_token text, p_pass text, p_scope text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v text;
begin
  if p_scope not in ('bingo', 'dugeun', 'shot', 'all') then raise exception '없는 초기화 범위입니다'; end if;
  v := bingo__admin_recheck(p_token, p_pass);
  if v <> 'ok' then return v; end if;
  if p_scope = 'bingo' then
    delete from bingo_submissions where true;
  elsif p_scope = 'dugeun' then
    delete from bingo_items where true;
  elsif p_scope = 'shot' then
    delete from bingo_shots where true;
  else
    delete from bingo_players where true;
    delete from bingo_attempts where kind <> 'admin';
  end if;
  return 'ok';
end $$;

create or replace function public.bingo_review(p_token text, p_submission uuid, p_status text, p_reason text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_status not in ('pending','approved','rejected') then raise exception '없는 상태입니다'; end if;
  update bingo_submissions
  set status = p_status,
      -- 반려 사유 또는 승인 코멘트 (참가자에게 보임)
      reject_reason = case when p_status in ('approved','rejected')
                           then left(nullif(btrim(coalesce(p_reason, '')), ''), 200) end,
      reviewed_at = case when p_status = 'pending' then null else now() end
  where id = p_submission;
end $$;

grant execute on function
  public.bingo_join(text, text, text),
  public.bingo_my_contact(text),
  public.bingo_set_contact(text, text),
  public.bingo_login(text, text),
  public.bingo_logout(text),
  public.bingo_submit(text, int, text),
  public.bingo_cancel(text, int),
  public.bingo_admin_is_set(),
  public.bingo_admin_init(text),
  public.bingo_admin_login(text),
  public.bingo_admin_check(text),
  public.bingo_admin_delete_player(text, text, uuid),
  public.bingo_admin_reset(text, text, text),
  public.bingo_review(text, uuid, text, text)
to anon, authenticated;

-- 5) 인증샷 저장소 (공개 읽기, 5MB 이하 JPEG만, 덮어쓰기·삭제 불가) --------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bingo-proofs', 'bingo-proofs', true, 5242880, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 로그인한 참가자만, 자기 폴더에만, 정해진 파일 이름으로, 한 사람당 120장까지 올릴 수 있음.
-- 로그인 토큰은 올리기 요청의 x-bingo-token 헤더로 받는다.
create or replace function public.bingo_upload_ok(p_name text)
returns boolean language plpgsql stable security definer set search_path = public, extensions as $$
declare
  v_token text := nullif(current_setting('request.headers', true), '')::json ->> 'x-bingo-token';
  v_player uuid;
begin
  if v_token is null then return false; end if;
  -- 운영진은 이미 있는 사진의 미리보기(-t.jpg)만 만들 수 있다.
  if bingo__is_admin(v_token) then
    return p_name ~ '^[0-9a-f-]{36}/[0-9]{1,2}-[0-9]{10,16}-t\.jpg$'
       and exists (select 1 from storage.objects where bucket_id = 'bingo-proofs' and name = regexp_replace(p_name, '-t\.jpg$', '.jpg'));
  end if;
  v_player := bingo__player(v_token);
  if v_player is null then return false; end if;
  -- 원본(.jpg)과 목록용 작은 사진(-t.jpg)
  if p_name !~ ('^' || v_player::text || '/[0-9]{1,2}-[0-9]{10,16}(-t)?\.jpg$') then return false; end if;
  return (select count(*) from storage.objects
          where bucket_id = 'bingo-proofs' and name like v_player::text || '/%') < 240;
end $$;
grant execute on function public.bingo_upload_ok(text) to anon, authenticated;

drop policy if exists "bingo proofs upload" on storage.objects;
create policy "bingo proofs upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'bingo-proofs' and public.bingo_upload_ok(name));

-- 6) 두근 (장터) -------------------------------------------------------
create table if not exists public.bingo_items (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  category text not null check (category in ('운동화','운동복','가방·조끼','장비·용품','시계·전자기기','보급·영양','기타')),
  description text not null default '' check (char_length(description) <= 500),
  price integer not null check (price between 0 and 1000000000),
  pickup text not null check (char_length(pickup) between 1 and 60),
  photo_path text not null,
  status text not null default 'open' check (status in ('open','reserved','done')),
  created_at timestamptz not null default now()
);

create table if not exists public.bingo_item_queue (
  item_id uuid not null references public.bingo_items(id) on delete cascade,
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (item_id, player_id)
);

-- 카테고리 이름 변경(신발→운동화, 의류→운동복, 장비→장비·용품): 이미 있는 표와 물건에도 반영
alter table public.bingo_items drop constraint if exists bingo_items_category_check;
update public.bingo_items set category = case category when '신발' then '운동화' when '의류' then '운동복' when '장비' then '장비·용품' else category end
where category in ('신발', '의류', '장비');
alter table public.bingo_items add constraint bingo_items_category_check check (category in ('운동화','운동복','가방·조끼','장비·용품','시계·전자기기','보급·영양','기타'));

alter table public.bingo_items enable row level security;
alter table public.bingo_item_queue enable row level security;
revoke all on public.bingo_items, public.bingo_item_queue from anon, authenticated;
grant select on public.bingo_items, public.bingo_item_queue to anon, authenticated;

drop policy if exists "bingo items read" on public.bingo_items;
create policy "bingo items read" on public.bingo_items for select using (true);
drop policy if exists "bingo item queue read" on public.bingo_item_queue;
create policy "bingo item queue read" on public.bingo_item_queue for select using (true);

-- 파는 방식: queue 줄 세우기(먼저 선 순서) / auction 경매(시작 가격 이상으로 부른 가격)
alter table public.bingo_items add column if not exists mode text not null default 'queue' check (mode in ('queue', 'auction'));
-- 경매 입찰 마감 시각. 지나면 손들기·손 내리기를 막는다.
alter table public.bingo_items add column if not exists ends_at timestamptz;
drop function if exists public.bingo_item_post(text, text, text, text, int, text, text);
drop function if exists public.bingo_item_post(text, text, text, text, int, text, text, text);
drop function if exists public.bingo_item_post(text, text, text, text, int, text, text, text, timestamptz);
-- 줄 세우기에서 누구에게 팔지: order 줄 순서대로 / pick 판매자가 골라서 / first 먼저 만나는 사람. 예전 물건은 비어 있다.
alter table public.bingo_items add column if not exists sale_rule text;
alter table public.bingo_items drop constraint if exists bingo_items_sale_rule_check;
alter table public.bingo_items add constraint bingo_items_sale_rule_check check (sale_rule is null or sale_rule in ('order','pick','first'));
create or replace function public.bingo_item_post(
  p_token text, p_title text, p_category text, p_description text, p_price int, p_pickup text, p_path text, p_mode text default 'queue', p_ends_at timestamptz default null, p_sale_rule text default null)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_id uuid;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if char_length(btrim(coalesce(p_title, ''))) not between 1 and 40 then raise exception '물건 이름은 1~40자여야 합니다'; end if;
  if p_category not in ('운동화','운동복','가방·조끼','장비·용품','시계·전자기기','보급·영양','기타') then raise exception '카테고리를 골라야 합니다'; end if;
  if coalesce(p_mode, 'queue') not in ('queue', 'auction') then raise exception '파는 방식을 골라야 합니다'; end if;
  if char_length(coalesce(p_description, '')) > 500 then raise exception '설명은 500자까지입니다'; end if;
  if p_price is null or p_price < 0 then raise exception '가격을 다시 확인해 주십시오'; end if;
  if p_price > 1000000000 then raise exception '가격은 10억 원까지만 적을 수 있습니다'; end if;
  if char_length(btrim(coalesce(p_pickup, ''))) not between 1 and 60 then raise exception '수령처는 1~60자여야 합니다'; end if;
  if coalesce(p_mode, 'queue') = 'auction' then
    if p_ends_at is null then raise exception '입찰 마감 시각을 정해야 합니다'; end if;
    if p_ends_at <= now() + interval '10 minutes' then raise exception '입찰 마감은 지금부터 10분 뒤 이후여야 합니다'; end if;
    if p_ends_at > now() + interval '30 days' then raise exception '입찰 마감은 30일 안이어야 합니다'; end if;
    p_sale_rule := null;
  else
    p_ends_at := null;
    if p_sale_rule is null or p_sale_rule not in ('order','pick','first') then raise exception '줄 선 사람 중 누구에게 팔지 골라야 합니다'; end if;
  end if;
  if p_path !~ ('^' || v_player::text || '/90-[0-9]{10,16}\.jpg$') then raise exception '사진 경로가 맞지 않습니다'; end if;
  if (select count(*) from bingo_items where player_id = v_player and status <> 'done') >= 20 then
    raise exception '거래 중인 물건은 20개까지만 올릴 수 있습니다';
  end if;
  insert into bingo_items (player_id, title, category, description, price, pickup, photo_path, mode, ends_at, sale_rule)
  values (v_player, btrim(p_title), p_category, btrim(coalesce(p_description, '')), p_price, btrim(p_pickup), p_path, coalesce(p_mode, 'queue'), p_ends_at, p_sale_rule)
  returning id into v_id;
  return v_id;
end $$;

-- 올린 물건 고치기: 이름·카테고리·설명·가격·수령처·누구에게 팔지(줄 세우기)·입찰 마감(경매). 사진과 파는 방식은 그대로.
-- 경매는 손 든 사람이 있으면 시작 가격을 못 바꾼다. 거래 완료된 물건은 못 고친다.
create or replace function public.bingo_item_edit(
  p_token text, p_item uuid, p_title text, p_category text, p_description text, p_price int, p_pickup text,
  p_sale_rule text default null, p_ends_at timestamptz default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_it bingo_items;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  select * into v_it from bingo_items where id = p_item and player_id = v_player;
  if not found then raise exception '내가 올린 물건만 고칠 수 있습니다'; end if;
  if v_it.status = 'done' then raise exception '거래가 끝난 물건은 고칠 수 없습니다'; end if;
  if char_length(btrim(coalesce(p_title, ''))) not between 1 and 40 then raise exception '물건 이름은 1~40자여야 합니다'; end if;
  if p_category not in ('운동화','운동복','가방·조끼','장비·용품','시계·전자기기','보급·영양','기타') then raise exception '카테고리를 골라야 합니다'; end if;
  if char_length(coalesce(p_description, '')) > 500 then raise exception '설명은 500자까지입니다'; end if;
  if p_price is null or p_price < 0 then raise exception '가격을 다시 확인해 주십시오'; end if;
  if p_price > 1000000000 then raise exception '가격은 10억 원까지만 적을 수 있습니다'; end if;
  if char_length(btrim(coalesce(p_pickup, ''))) not between 1 and 60 then raise exception '수령처는 1~60자여야 합니다'; end if;
  if v_it.mode = 'auction' then
    if p_price <> v_it.price and exists (select 1 from bingo_item_queue where item_id = p_item) then
      raise exception '손 든 사람이 있어서 시작 가격은 바꿀 수 없습니다';
    end if;
    if v_it.ends_at is not null and now() >= v_it.ends_at then
      p_ends_at := v_it.ends_at;
    else
      if p_ends_at is null then raise exception '입찰 마감 시각을 정해야 합니다'; end if;
      if p_ends_at <> v_it.ends_at and p_ends_at <= now() + interval '10 minutes' then raise exception '입찰 마감은 지금부터 10분 뒤 이후여야 합니다'; end if;
      if p_ends_at > now() + interval '30 days' then raise exception '입찰 마감은 30일 안이어야 합니다'; end if;
    end if;
    p_sale_rule := null;
  else
    p_ends_at := null;
    if p_sale_rule is null or p_sale_rule not in ('order','pick','first') then raise exception '줄 선 사람 중 누구에게 팔지 골라야 합니다'; end if;
  end if;
  update bingo_items set title = btrim(p_title), category = p_category, description = btrim(coalesce(p_description, '')),
    price = p_price, pickup = btrim(p_pickup), sale_rule = p_sale_rule, ends_at = p_ends_at
  where id = p_item;
end $$;

create or replace function public.bingo_item_status(p_token text, p_item uuid, p_status text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_status not in ('open','reserved','done') then raise exception '없는 상태입니다'; end if;
  update bingo_items set status = p_status,
         buyer_id = case when p_status = 'done' then buyer_id else null end
  where id = p_item and player_id = v_player;
  if not found then raise exception '내가 올린 물건만 바꿀 수 있습니다'; end if;
end $$;

-- 올린 사람이 줄 선 사람 가운데 한 명을 골라 판매 완료로 바꿈
alter table public.bingo_items add column if not exists buyer_id uuid references public.bingo_players(id) on delete set null;
create or replace function public.bingo_item_sell(p_token text, p_item uuid, p_buyer uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if not exists (select 1 from bingo_items where id = p_item and player_id = v_player) then
    raise exception '내가 올린 물건만 바꿀 수 있습니다';
  end if;
  if not exists (select 1 from bingo_item_queue where item_id = p_item and player_id = p_buyer) then
    raise exception '줄 선 사람 중에서만 고를 수 있습니다';
  end if;
  update bingo_items set status = 'done', buyer_id = p_buyer where id = p_item;
end $$;

-- 판매 완료된 물건에서, 올린 사람은 구매자 연락처를, 구매자는 올린 사람 연락처를 본다. 그 밖에는 null.
create or replace function public.bingo_item_contact(p_token text, p_item uuid)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_owner uuid; v_buyer uuid; v_status text; v_other uuid;
begin
  if v_player is null then return null; end if;
  select player_id, buyer_id, status into v_owner, v_buyer, v_status from bingo_items where id = p_item;
  if v_status is distinct from 'done' or v_buyer is null then return null; end if;
  if v_player = v_owner then v_other := v_buyer;
  elsif v_player = v_buyer then v_other := v_owner;
  else return null; end if;
  return (select json_build_object('nickname', nickname, 'contact', contact) from bingo_players where id = v_other);
end $$;

-- 올린 사람 또는 운영진이 지울 수 있음
create or replace function public.bingo_item_delete(p_token text, p_item uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if bingo__is_admin(p_token) then
    delete from bingo_items where id = p_item;
    return;
  end if;
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_items where id = p_item and player_id = v_player;
  if not found then raise exception '내가 올린 물건만 지울 수 있습니다'; end if;
end $$;

-- 줄 서기. p_offer 는 말풍선에 적는 제시 가격(없어도 됨). 이미 줄에 있으면 가격만 바뀌고 순서는 그대로.
alter table public.bingo_item_queue add column if not exists offer integer check (offer is null or offer between 0 and 1000000000);
-- 가격 상한 10억
alter table public.bingo_items drop constraint if exists bingo_items_price_check;
alter table public.bingo_items add constraint bingo_items_price_check check (price between 0 and 1000000000);
alter table public.bingo_item_queue drop constraint if exists bingo_item_queue_offer_check;
alter table public.bingo_item_queue add constraint bingo_item_queue_offer_check check (offer is null or offer between 0 and 1000000000);
drop function if exists public.bingo_item_queue_join(text, uuid);
create or replace function public.bingo_item_queue_join(p_token text, p_item uuid, p_offer int default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_owner uuid; v_status text; v_mode text; v_price int; v_ends timestamptz;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  select player_id, status, mode, price, ends_at into v_owner, v_status, v_mode, v_price, v_ends from bingo_items where id = p_item;
  if v_owner is null then raise exception '없는 물건입니다'; end if;
  if v_owner = v_player then raise exception '내가 올린 물건에는 줄을 설 수 없습니다'; end if;
  if v_status = 'done' then raise exception '거래가 끝난 물건입니다'; end if;
  if p_offer is not null and p_offer < 0 then raise exception '가격을 다시 확인해 주십시오'; end if;
  if p_offer is not null and p_offer > 1000000000 then raise exception '가격은 10억 원까지만 부를 수 있습니다'; end if;
  if v_mode = 'auction' and v_ends is not null and now() >= v_ends then raise exception '입찰이 마감됐습니다'; end if;
  if v_mode = 'auction' then
    if p_offer is null then raise exception '가격을 적어야 손들 수 있습니다'; end if;
    if p_offer < v_price then raise exception '시작 가격 이상으로 불러야 합니다'; end if;
  else
    p_offer := null;
  end if;
  if not exists (select 1 from bingo_item_queue where item_id = p_item and player_id = v_player)
     and (select count(*) from bingo_item_queue where item_id = p_item) >= 30 then raise exception '줄이 꽉 찼습니다'; end if;
  insert into bingo_item_queue (item_id, player_id, offer) values (p_item, v_player, p_offer)
  on conflict (item_id, player_id) do update set offer = excluded.offer;
end $$;

create or replace function public.bingo_item_queue_leave(p_token text, p_item uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if exists (select 1 from bingo_items where id = p_item and mode = 'auction' and ends_at is not null and now() >= ends_at) then
    raise exception '마감된 경매에서는 손을 내릴 수 없습니다';
  end if;
  delete from bingo_item_queue where item_id = p_item and player_id = v_player;
end $$;

grant execute on function
  public.bingo_item_post(text, text, text, text, int, text, text, text, timestamptz, text),
  public.bingo_item_edit(text, uuid, text, text, text, int, text, text, timestamptz),
  public.bingo_item_status(text, uuid, text),
  public.bingo_item_sell(text, uuid, uuid),
  public.bingo_item_contact(text, uuid),
  public.bingo_item_delete(text, uuid),
  public.bingo_item_queue_join(text, uuid, int),
  public.bingo_item_queue_leave(text, uuid)
to anon, authenticated;

-- 7) 올해의 서트샷 (사진 출품 + 무기명 투표) ------------------------------
-- 접수: 12월 24일 23:59까지 / 투표: 12월 26일 00:00 ~ 30일 23:59 (한국 시간)
create table if not exists public.bingo_shots (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 40),
  photo_path text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.bingo_shot_votes (
  shot_id uuid not null references public.bingo_shots(id) on delete cascade,
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (shot_id, player_id)
);
alter table public.bingo_shots enable row level security;
alter table public.bingo_shot_votes enable row level security;
revoke all on public.bingo_shots, public.bingo_shot_votes from anon, authenticated;
grant select on public.bingo_shots to anon, authenticated;
drop policy if exists "bingo shots read" on public.bingo_shots;
create policy "bingo shots read" on public.bingo_shots for select using (true);
drop policy if exists "bingo shot votes read" on public.bingo_shot_votes;

-- 무기명 투표: 표 수는 누구나 세지만, 누가 뽑았는지는 내 표에만 채워서 돌려준다.
create or replace function public.bingo_shot_vote_list(p_token text)
returns table (shot_id uuid, player_id uuid, created_at timestamptz)
language sql stable security definer set search_path = public, extensions as $$
  select v.shot_id, case when v.player_id = bingo__player(p_token) then v.player_id end, v.created_at
  from bingo_shot_votes v order by v.created_at;
$$;
grant execute on function public.bingo_shot_vote_list(text) to anon, authenticated;

create or replace function public.bingo_shot_post(p_token text, p_title text, p_path text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_id uuid;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if now() > timestamptz '2026-12-24 23:59:59+09' then raise exception '출품 접수는 마감됐습니다'; end if;
  if char_length(btrim(coalesce(p_title, ''))) > 40 then raise exception '제목은 40자까지입니다'; end if;
  if p_path !~ ('^' || v_player::text || '/80-[0-9]{10,16}\.jpg$') then raise exception '사진 경로가 맞지 않습니다'; end if;
  if (select count(*) from bingo_shots where player_id = v_player) >= 2 then raise exception '출품은 한 사람당 2장까지입니다'; end if;
  insert into bingo_shots (player_id, title, photo_path) values (v_player, btrim(coalesce(p_title, '')), p_path) returning id into v_id;
  return v_id;
end $$;

create or replace function public.bingo_shot_delete(p_token text, p_shot uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if bingo__is_admin(p_token) then
    delete from bingo_shots where id = p_shot;
    return;
  end if;
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if now() > timestamptz '2026-12-24 23:59:59+09' then raise exception '접수 마감 뒤에는 출품작을 지울 수 없습니다'; end if;
  delete from bingo_shots where id = p_shot and player_id = v_player;
  if not found then raise exception '내가 낸 출품작만 지울 수 있습니다'; end if;
end $$;

create or replace function public.bingo_shot_vote(p_token text, p_shot uuid, p_on boolean)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_owner uuid;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if now() < timestamptz '2026-12-26 00:00:00+09' then raise exception '투표는 12월 26일부터입니다'; end if;
  if now() > timestamptz '2026-12-30 23:59:59+09' then raise exception '투표는 끝났습니다'; end if;
  select player_id into v_owner from bingo_shots where id = p_shot;
  if v_owner is null then raise exception '없는 출품작입니다'; end if;
  if v_owner = v_player then raise exception '내 출품작에는 투표할 수 없습니다'; end if;
  if p_on then
    insert into bingo_shot_votes (shot_id, player_id) values (p_shot, v_player) on conflict do nothing;
  else
    delete from bingo_shot_votes where shot_id = p_shot and player_id = v_player;
  end if;
end $$;

grant execute on function
  public.bingo_shot_post(text, text, text),
  public.bingo_shot_delete(text, uuid),
  public.bingo_shot_vote(text, uuid, boolean)
to anon, authenticated;


-- 8) 비밀번호 시도 제한 보완 -----------------------------------------------
-- 접속 주소(x-forwarded-for 첫 값)는 요청하는 쪽이 꾸밀 수 있다. 주소별 제한에 더해
-- 주소와 상관없는 전체 제한을 둔다: 운영진 비밀번호는 15분에 전체 30번 틀리면 잠긴다.
create or replace function public.bingo_admin_login(p_pass text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if bingo__too_many('admin', bingo__ip(), 5, 15) or bingo__too_many('admin-all', 'all', 30, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  if not exists (select 1 from bingo_settings
                 where key = 'admin_hash' and value = crypt(p_pass, value)) then
    perform bingo__note('admin', bingo__ip());
    perform bingo__note('admin-all', 'all');
    return null;
  end if;
  return bingo__new_session(null, interval '12 hours');
end $$;

create or replace function public.bingo__admin_recheck(p_token text, p_pass text)
returns text language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if bingo__too_many('admin', bingo__ip(), 5, 15) or bingo__too_many('admin-all', 'all', 30, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  if not exists (select 1 from bingo_settings where key = 'admin_hash' and value = crypt(p_pass, value)) then
    perform bingo__note('admin', bingo__ip());
    perform bingo__note('admin-all', 'all');
    return 'bad_pass';
  end if;
  return 'ok';
end $$;
revoke execute on function public.bingo__admin_recheck(text, text) from public, anon, authenticated;

-- 9) 카카오 로그인 ---------------------------------------------------------
-- 카카오 확인은 Edge Function(kakao-login)이 하고, 그 함수만 bingo__kakao_enter 를 부를 수 있다.
-- 이미 연결된 회원이면 지금 쓰는 로그인 토큰을 그대로 준다(빙고·서트샷·두근 함수는 그대로).
-- 아직 연결 전이면 15분짜리 연결표(ticket)를 주고, 화면에서 다음 셋 중 하나로 연결한다.
--   ① 원래 닉네임 + 비밀번호  ② 원래 닉네임 + 운영진이 준 연결 코드  ③ 새로 가입(닉네임 + 연락처)
alter table public.bingo_players add column if not exists kakao_id text unique;
alter table public.bingo_players alter column pass_hash drop not null;

create table if not exists public.bingo_kakao_tickets (
  ticket_hash text primary key,
  kakao_id text not null,
  kakao_name text,
  expires_at timestamptz not null
);
create table if not exists public.bingo_link_codes (
  player_id uuid primary key references public.bingo_players(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null
);
alter table public.bingo_kakao_tickets enable row level security;
alter table public.bingo_link_codes enable row level security;
revoke all on public.bingo_kakao_tickets, public.bingo_link_codes from anon, authenticated;

create or replace function public.bingo__kakao_enter(p_kakao_id text, p_name text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_p bingo_players; v_ticket text := encode(gen_random_bytes(24), 'hex');
begin
  if coalesce(p_kakao_id, '') !~ '^[0-9]{1,20}$' then raise exception '카카오 계정을 확인하지 못했습니다'; end if;
  select * into v_p from bingo_players where kakao_id = p_kakao_id;
  if found then
    return json_build_object('linked', true, 'id', v_p.id, 'nickname', v_p.nickname,
                             'token', bingo__new_session(v_p.id, interval '60 days'));
  end if;
  delete from bingo_kakao_tickets where expires_at < now();
  insert into bingo_kakao_tickets (ticket_hash, kakao_id, kakao_name, expires_at)
  values (bingo__hash(v_ticket), p_kakao_id, left(p_name, 30), now() + interval '15 minutes');
  return json_build_object('linked', false, 'ticket', v_ticket, 'name', left(p_name, 30));
end $$;
revoke execute on function public.bingo__kakao_enter(text, text) from public, anon, authenticated;
grant execute on function public.bingo__kakao_enter(text, text) to service_role;

-- 연결표를 쓰고 카카오 id 를 돌려준다(한 번 쓰면 없어진다)
create or replace function public.bingo__kakao_take(p_ticket text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_kakao text;
begin
  delete from bingo_kakao_tickets where ticket_hash = bingo__hash(coalesce(p_ticket, '')) and expires_at > now()
  returning kakao_id into v_kakao;
  if v_kakao is null then raise exception '카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오'; end if;
  if exists (select 1 from bingo_players where kakao_id = v_kakao) then raise exception '이미 연결된 카카오 계정입니다. 카카오로 다시 시작해 주십시오'; end if;
  return v_kakao;
end $$;
revoke execute on function public.bingo__kakao_take(text) from public, anon, authenticated;

-- 연결표가 살아 있는지만 본다(쓰지 않음)
create or replace function public.bingo__kakao_peek(p_ticket text)
returns boolean language sql security definer set search_path = public, extensions as $$
  select exists (select 1 from bingo_kakao_tickets where ticket_hash = bingo__hash(coalesce(p_ticket, '')) and expires_at > now());
$$;
revoke execute on function public.bingo__kakao_peek(text) from public, anon, authenticated;

-- ① 원래 닉네임 + 비밀번호로 연결. 닉네임마다 15분에 8번, 접속 주소마다 15분에 20번까지 틀릴 수 있다.
create or replace function public.bingo_kakao_link(p_ticket text, p_nickname text, p_pass text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_nick text := btrim(coalesce(p_nickname, '')); v_kakao text;
begin
  if not bingo__kakao_peek(p_ticket) then raise exception '카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오'; end if;
  if bingo__too_many('link', v_nick, 8, 15) or bingo__too_many('link-ip', bingo__ip(), 20, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  select id into v_id from bingo_players
  where nickname = v_nick and pass_hash is not null and pass_hash = crypt(coalesce(p_pass, ''), pass_hash);
  if v_id is null then
    perform bingo__note('link', v_nick); perform bingo__note('link-ip', bingo__ip());
    raise exception '닉네임이나 비밀번호가 맞지 않습니다';
  end if;
  if exists (select 1 from bingo_players where id = v_id and kakao_id is not null) then
    raise exception '이 닉네임은 이미 다른 카카오 계정과 연결돼 있습니다. 운영진에게 알려 주십시오';
  end if;
  v_kakao := bingo__kakao_take(p_ticket);
  update bingo_players set kakao_id = v_kakao where id = v_id;
  delete from bingo_link_codes where player_id = v_id;
  return json_build_object('id', v_id, 'nickname', v_nick, 'token', bingo__new_session(v_id, interval '60 days'));
end $$;

-- ② 원래 닉네임 + 운영진이 준 연결 코드(6자리, 24시간)로 연결
create or replace function public.bingo_kakao_link_code(p_ticket text, p_nickname text, p_code text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_nick text := btrim(coalesce(p_nickname, '')); v_kakao text;
begin
  if not bingo__kakao_peek(p_ticket) then raise exception '카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오'; end if;
  if bingo__too_many('link', v_nick, 8, 15) or bingo__too_many('link-ip', bingo__ip(), 20, 15) then
    raise exception '여러 번 틀렸습니다. 15분 뒤에 다시 시도해 주십시오';
  end if;
  select p.id into v_id from bingo_players p join bingo_link_codes c on c.player_id = p.id
  where p.nickname = v_nick and c.expires_at > now() and c.code_hash = bingo__hash(btrim(coalesce(p_code, '')));
  if v_id is null then
    perform bingo__note('link', v_nick); perform bingo__note('link-ip', bingo__ip());
    raise exception '닉네임이나 연결 코드가 맞지 않습니다. 코드는 24시간 동안만 쓸 수 있습니다';
  end if;
  if exists (select 1 from bingo_players where id = v_id and kakao_id is not null) then
    raise exception '이 닉네임은 이미 다른 카카오 계정과 연결돼 있습니다. 운영진에게 알려 주십시오';
  end if;
  v_kakao := bingo__kakao_take(p_ticket);
  update bingo_players set kakao_id = v_kakao where id = v_id;
  delete from bingo_link_codes where player_id = v_id;
  return json_build_object('id', v_id, 'nickname', v_nick, 'token', bingo__new_session(v_id, interval '60 days'));
end $$;

-- ③ 새로 가입: 카카오 계정 + 닉네임 + 연락처
create or replace function public.bingo_kakao_join(p_ticket text, p_nickname text, p_contact text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid; v_nick text := btrim(coalesce(p_nickname, '')); v_contact text := bingo__contact(p_contact); v_kakao text;
begin
  if not bingo__kakao_peek(p_ticket) then raise exception '카카오 로그인 시간이 지났습니다. 카카오로 다시 시작해 주십시오'; end if;
  if char_length(v_nick) < 1 or char_length(v_nick) > 12 then raise exception '닉네임은 1~12자여야 합니다'; end if;
  if v_contact is null then raise exception '연락처가 비어 있습니다'; end if;
  if exists (select 1 from bingo_players where nickname = v_nick) then
    raise exception '이미 있는 닉네임입니다. 내 닉네임이면 "원래 쓰던 닉네임이 있어요"로 연결해 주십시오';
  end if;
  v_kakao := bingo__kakao_take(p_ticket);
  insert into bingo_players (nickname, pass_hash, contact, kakao_id)
  values (v_nick, null, v_contact, v_kakao)
  returning id into v_id;
  return json_build_object('id', v_id, 'nickname', v_nick, 'token', bingo__new_session(v_id, interval '60 days'));
end $$;

-- 운영진: 카카오 연결 현황(연결 안 된 회원 id 목록)
create or replace function public.bingo_admin_unlinked(p_token text)
returns uuid[] language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  return coalesce((select array_agg(id) from bingo_players where kakao_id is null), '{}');
end $$;

-- 운영진: 비밀번호를 잊은 회원에게 줄 연결 코드(6자리 숫자, 24시간) 만들기
create or replace function public.bingo_admin_link_code(p_token text, p_player uuid)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_code text;
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if not exists (select 1 from bingo_players where id = p_player and kakao_id is null) then
    raise exception '없는 회원이거나 이미 카카오와 연결된 회원입니다';
  end if;
  v_code := lpad((('x' || encode(gen_random_bytes(4), 'hex'))::bit(32)::bigint % 1000000)::text, 6, '0');
  insert into bingo_link_codes (player_id, code_hash, expires_at)
  values (p_player, bingo__hash(v_code), now() + interval '24 hours')
  on conflict (player_id) do update set code_hash = excluded.code_hash, expires_at = excluded.expires_at;
  return v_code;
end $$;

grant execute on function
  public.bingo_kakao_link(text, text, text),
  public.bingo_kakao_link_code(text, text, text),
  public.bingo_kakao_join(text, text, text),
  public.bingo_admin_unlinked(text),
  public.bingo_admin_link_code(text, uuid)
to anon, authenticated;

-- 10) GPX ------------------------------------------------------------------
-- 서트방 회원이 GPX를 올리고 누구나 보고 받는다. 올리면 바로 공개, 운영진은 사유를 적고 내린다.
-- 파일: Storage 'seotbang-gpx' 버킷에 <회원 id>/g-<시각>.gpx(원본)와 같은 이름의 .png(미리보기 그림).
-- 표에는 목록용 모양(shape, 80점 이하)과 상세용 경로(track, 800점 이하 [위도, 경도, 고도])만 둔다.
create table if not exists public.bingo_gpx (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  area text not null check (char_length(area) between 1 and 20),
  distance_km numeric(6,2) not null check (distance_km > 0 and distance_km <= 1000),
  gain_m integer not null check (gain_m between 0 and 30000),
  surfaces text[] not null check (cardinality(surfaces) between 1 and 3 and surfaces <@ array['로드','트레일','임도']),
  source text not null check (source in ('self','race','custom')),
  source_note text not null default '' check (char_length(source_note) <= 40),
  description text not null default '' check (char_length(description) <= 200),
  gpx_path text not null,
  shape jsonb not null,
  track jsonb not null,
  status text not null default 'open' check (status in ('open','removed')),
  removed_reason text,
  removed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists bingo_gpx_player on public.bingo_gpx (player_id);
alter table public.bingo_gpx enable row level security;
revoke all on public.bingo_gpx from anon, authenticated;
grant select on public.bingo_gpx to anon, authenticated;
drop policy if exists "bingo gpx read" on public.bingo_gpx;
create policy "bingo gpx read" on public.bingo_gpx for select using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seotbang-gpx', 'seotbang-gpx', true, 20971520, array['application/gpx+xml', 'image/png'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 로그인한 회원만, 자기 폴더에만, g-<시각>.gpx / .png 이름으로, 한 사람당 파일 120개까지
create or replace function public.bingo_gpx_upload_ok(p_name text)
returns boolean language plpgsql stable security definer set search_path = public, extensions as $$
declare
  v_token text := nullif(current_setting('request.headers', true), '')::json ->> 'x-bingo-token';
  v_player uuid;
begin
  if v_token is null then return false; end if;
  v_player := bingo__player(v_token);
  if v_player is null then return false; end if;
  if p_name !~ ('^' || v_player::text || '/g-[0-9]{10,16}\.(gpx|png)$') then return false; end if;
  return (select count(*) from storage.objects
          where bucket_id = 'seotbang-gpx' and name like v_player::text || '/%') < 120;
end $$;
grant execute on function public.bingo_gpx_upload_ok(text) to anon, authenticated;

drop policy if exists "seotbang gpx upload" on storage.objects;
create policy "seotbang gpx upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'seotbang-gpx' and public.bingo_gpx_upload_ok(name));

-- 경로 점 검사: [[위도, 경도(, 고도)], ...] 꼴, 점 개수 상한
create or replace function public.bingo__gpx_pts_ok(p jsonb, p_max int)
returns boolean language sql immutable set search_path = public as $$
  select jsonb_typeof(p) = 'array' and jsonb_array_length(p) between 2 and p_max
     and not exists (select 1 from jsonb_array_elements(p) e
                     where jsonb_typeof(e) <> 'array' or jsonb_array_length(e) not between 2 and 3
                        or jsonb_typeof(e -> 0) <> 'number' or jsonb_typeof(e -> 1) <> 'number'
                        or (e ->> 0)::numeric not between -90 and 90 or (e ->> 1)::numeric not between -180 and 180);
$$;
revoke execute on function public.bingo__gpx_pts_ok(jsonb, int) from public, anon, authenticated;

create or replace function public.bingo__gpx_check(
  p_title text, p_area text, p_distance numeric, p_gain int, p_surfaces text[], p_source text, p_source_note text, p_description text)
returns void language plpgsql set search_path = public as $$
begin
  if char_length(btrim(coalesce(p_title, ''))) not between 1 and 40 then raise exception '제목은 1~40자여야 합니다'; end if;
  if char_length(btrim(coalesce(p_area, ''))) not between 1 and 20 then raise exception '지역은 1~20자여야 합니다'; end if;
  if p_distance is null or p_distance <= 0 or p_distance > 1000 then raise exception '거리를 다시 확인해 주십시오'; end if;
  if p_gain is null or p_gain < 0 or p_gain > 30000 then raise exception '누적고도를 다시 확인해 주십시오'; end if;
  if p_surfaces is null or cardinality(p_surfaces) < 1 or not (p_surfaces <@ array['로드','트레일','임도']) then raise exception '노면을 하나 이상 골라 주십시오'; end if;
  if p_source not in ('self','race','custom') then raise exception '출처를 골라 주십시오'; end if;
  if p_source = 'custom' and char_length(btrim(coalesce(p_source_note, ''))) not between 1 and 40 then raise exception '출처를 1~40자로 적어 주십시오'; end if;
  if char_length(coalesce(p_description, '')) > 200 then raise exception '설명은 200자까지입니다'; end if;
end $$;
revoke execute on function public.bingo__gpx_check(text, text, numeric, int, text[], text, text, text) from public, anon, authenticated;

create or replace function public.bingo_gpx_post(
  p_token text, p_title text, p_area text, p_distance numeric, p_gain int, p_surfaces text[],
  p_source text, p_source_note text, p_description text, p_path text, p_shape jsonb, p_track jsonb)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_id uuid;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  perform bingo__gpx_check(p_title, p_area, p_distance, p_gain, p_surfaces, p_source, p_source_note, p_description);
  if p_path !~ ('^' || v_player::text || '/g-[0-9]{10,16}\.gpx$') then raise exception 'GPX 파일 경로가 맞지 않습니다'; end if;
  if not exists (select 1 from storage.objects where bucket_id = 'seotbang-gpx' and name = p_path) then
    raise exception 'GPX 파일이 올라가지 않았습니다. 다시 시도해 주십시오';
  end if;
  if not bingo__gpx_pts_ok(p_shape, 80) or not bingo__gpx_pts_ok(p_track, 800) then raise exception '경로를 읽지 못했습니다'; end if;
  if (select count(*) from bingo_gpx where player_id = v_player and status = 'open') >= 30 then
    raise exception 'GPX는 한 사람당 30개까지 올릴 수 있습니다';
  end if;
  insert into bingo_gpx (player_id, title, area, distance_km, gain_m, surfaces, source, source_note, description, gpx_path, shape, track)
  values (v_player, btrim(p_title), btrim(p_area), round(p_distance, 2), p_gain, p_surfaces, p_source,
          case when p_source = 'custom' then btrim(p_source_note) else '' end, btrim(coalesce(p_description, '')), p_path, p_shape, p_track)
  returning id into v_id;
  return v_id;
end $$;

-- 올린 사람이 고치기(파일과 경로는 그대로)
create or replace function public.bingo_gpx_edit(
  p_token text, p_gpx uuid, p_title text, p_area text, p_distance numeric, p_gain int, p_surfaces text[],
  p_source text, p_source_note text, p_description text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  perform bingo__gpx_check(p_title, p_area, p_distance, p_gain, p_surfaces, p_source, p_source_note, p_description);
  update bingo_gpx set title = btrim(p_title), area = btrim(p_area), distance_km = round(p_distance, 2), gain_m = p_gain,
    surfaces = p_surfaces, source = p_source, source_note = case when p_source = 'custom' then btrim(p_source_note) else '' end,
    description = btrim(coalesce(p_description, ''))
  where id = p_gpx and player_id = v_player and status = 'open';
  if not found then raise exception '내가 올린 GPX만 고칠 수 있습니다'; end if;
end $$;

-- 올린 사람이 지우기(표에서 없앤다)
create or replace function public.bingo_gpx_delete(p_token text, p_gpx uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_gpx where id = p_gpx and player_id = v_player;
  if not found then raise exception '내가 올린 GPX만 지울 수 있습니다'; end if;
end $$;

-- 운영진이 내리기: 사유를 남겨 올린 사람 알림에 보인다. 경로는 지운다.
create or replace function public.bingo_gpx_remove(p_token text, p_gpx uuid, p_reason text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_reason text := left(btrim(coalesce(p_reason, '')), 200);
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if v_reason = '' then raise exception '삭제 사유를 적어 주십시오'; end if;
  update bingo_gpx set status = 'removed', removed_reason = v_reason, removed_at = now(),
    shape = '[[0,0],[0,0]]'::jsonb, track = '[[0,0],[0,0]]'::jsonb
  where id = p_gpx and status = 'open';
  if not found then raise exception '없는 GPX이거나 이미 내려간 GPX입니다'; end if;
end $$;

grant execute on function
  public.bingo_gpx_post(text, text, text, numeric, int, text[], text, text, text, text, jsonb, jsonb),
  public.bingo_gpx_edit(text, uuid, text, text, numeric, int, text[], text, text, text),
  public.bingo_gpx_delete(text, uuid),
  public.bingo_gpx_remove(text, uuid, text)
to anon, authenticated;

-- 11) 옛 로그인 닫기 -------------------------------------------------------
-- 새 가입과 들어오기는 카카오로만 한다. 옛 닉네임·비밀번호는 위 ① 연결에서만 쓴다.
revoke execute on function public.bingo_join(text, text, text) from public, anon, authenticated;
revoke execute on function public.bingo_login(text, text) from public, anon, authenticated;
-- 모든 회원이 카카오로 옮긴 뒤(운영진 화면 "카카오 연결 안 함 0명") 아래 줄을 실행하면 ①도 닫힌다.
-- revoke execute on function public.bingo_kakao_link(text, text, text) from public, anon, authenticated;

-- 12) 영상 제보 -------------------------------------------------------------
-- 서트방 회원이 유튜브 트레일러닝 영상을 제보한다. 운영진이 승인해야 홈에 보이고, 올린 사람과 운영진이 지울 수 있다.
-- 표에는 유튜브 영상 id(11자)와 제목만 둔다. 썸네일과 재생은 유튜브 것을 쓴다.
create table if not exists public.bingo_films (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  video_id text not null unique check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (char_length(title) between 1 and 40),
  status text not null default 'pending' check (status in ('pending','approved')),
  created_at timestamptz not null default now()
);
create index if not exists bingo_films_player on public.bingo_films (player_id);
alter table public.bingo_films enable row level security;
revoke all on public.bingo_films from anon, authenticated;
grant select on public.bingo_films to anon, authenticated;
drop policy if exists "bingo films read" on public.bingo_films;
create policy "bingo films read" on public.bingo_films for select using (true);

create or replace function public.bingo_film_post(p_token text, p_video text, p_title text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token); v_title text := btrim(coalesce(p_title, '')); v_id uuid;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if coalesce(p_video, '') !~ '^[A-Za-z0-9_-]{11}$' then raise exception '유튜브 영상 주소를 확인해 주십시오'; end if;
  if char_length(v_title) not between 1 and 40 then raise exception '제목은 1~40자로 적어 주십시오'; end if;
  if exists (select 1 from bingo_films where video_id = p_video) then raise exception '이미 올라온 영상입니다'; end if;
  if (select count(*) from bingo_films where player_id = v_player) >= 10 then
    raise exception '영상은 한 사람당 10편까지 제보할 수 있습니다';
  end if;
  insert into bingo_films (player_id, video_id, title) values (v_player, p_video, v_title) returning id into v_id;
  return v_id;
end $$;

-- 올린 사람이 지우기
create or replace function public.bingo_film_delete(p_token text, p_film uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_films where id = p_film and player_id = v_player;
  if not found then raise exception '내가 제보한 영상만 지울 수 있습니다'; end if;
end $$;

-- 운영진이 승인하기: 승인해야 홈에 보인다
create or replace function public.bingo_film_approve(p_token text, p_film uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  update bingo_films set status = 'approved' where id = p_film;
  if not found then raise exception '없는 영상입니다'; end if;
end $$;

-- 운영진이 내리기(승인 전이면 반려)
create or replace function public.bingo_film_remove(p_token text, p_film uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_films where id = p_film;
  if not found then raise exception '없는 영상입니다'; end if;
end $$;

revoke execute on function public.bingo_film_post(text, text, text), public.bingo_film_delete(text, uuid), public.bingo_film_approve(text, uuid), public.bingo_film_remove(text, uuid) from public;
grant execute on function public.bingo_film_post(text, text, text), public.bingo_film_delete(text, uuid), public.bingo_film_approve(text, uuid), public.bingo_film_remove(text, uuid) to anon, authenticated;

-- 13) 서트방 주민 가게 ---------------------------------------------------------
-- GPX 지도에 크루 주민이 하는 제주 가게를 핀으로 보여 준다. 누구나 보고, 넣고 빼기는 운영진만.
-- 카카오 장소 검색 결과는 통째로 두지 않고 이름·분류·주소·좌표·카카오 장소 id/링크만 둔다. 자세한 정보는 카카오맵 링크로 본다.
create table if not exists public.bingo_places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  category text not null default '' check (char_length(category) <= 20),
  address text not null default '' check (char_length(address) <= 120),
  lat double precision not null check (lat between 33 and 34),
  lng double precision not null check (lng between 126 and 127.2),
  kakao_id text check (kakao_id ~ '^[0-9]{1,20}$'),
  note text not null default '' check (char_length(note) <= 100),
  created_at timestamptz not null default now()
);
create unique index if not exists bingo_places_kakao on public.bingo_places (kakao_id) where kakao_id is not null;
alter table public.bingo_places enable row level security;
revoke all on public.bingo_places from anon, authenticated;
grant select on public.bingo_places to anon, authenticated;
drop policy if exists "bingo places read" on public.bingo_places;
create policy "bingo places read" on public.bingo_places for select using (true);

create or replace function public.bingo_place_add(p_token text, p_name text, p_category text, p_address text, p_lat double precision, p_lng double precision, p_kakao_id text, p_note text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid;
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if nullif(p_kakao_id, '') is not null and exists (select 1 from bingo_places where kakao_id = p_kakao_id) then raise exception '이미 넣은 가게입니다'; end if;
  if (select count(*) from bingo_places) >= 500 then raise exception '가게는 500곳까지 넣을 수 있습니다'; end if;
  insert into bingo_places (name, category, address, lat, lng, kakao_id, note)
  values (btrim(p_name), btrim(coalesce(p_category, '')), btrim(coalesce(p_address, '')), p_lat, p_lng, nullif(p_kakao_id, ''), btrim(coalesce(p_note, '')))
  returning id into v_id;
  return v_id;
end $$;

-- 운영진: 소개 한 줄과 분류 고치기
create or replace function public.bingo_place_edit(p_token text, p_place uuid, p_category text, p_note text)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  update bingo_places set category = btrim(coalesce(p_category, '')), note = btrim(coalesce(p_note, '')) where id = p_place;
  if not found then raise exception '없는 가게입니다'; end if;
end $$;

create or replace function public.bingo_place_remove(p_token text, p_place uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_places where id = p_place;
  if not found then raise exception '없는 가게입니다'; end if;
end $$;

revoke execute on function public.bingo_place_add(text, text, text, text, double precision, double precision, text, text), public.bingo_place_edit(text, uuid, text, text), public.bingo_place_remove(text, uuid) from public;
grant execute on function public.bingo_place_add(text, text, text, text, double precision, double precision, text, text), public.bingo_place_edit(text, uuid, text, text), public.bingo_place_remove(text, uuid) to anon, authenticated;

-- 14) 주민 가게: 일하는 사람 ---------------------------------------------------
-- 가게마다 그 가게에서 일하는 서트방 사람 이름(운영진만 적음). 13절 다음에 실행
alter table public.bingo_places add column if not exists people text not null default '' check (char_length(people) <= 60);

drop function if exists public.bingo_place_edit(text, uuid, text, text);
create or replace function public.bingo_place_edit(p_token text, p_place uuid, p_category text, p_note text, p_people text default null)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  update bingo_places set category = btrim(coalesce(p_category, '')), note = btrim(coalesce(p_note, '')),
    people = coalesce(btrim(p_people), people) where id = p_place;
  if not found then raise exception '없는 가게입니다'; end if;
end $$;

revoke execute on function public.bingo_place_edit(text, uuid, text, text, text) from public;
grant execute on function public.bingo_place_edit(text, uuid, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';

-- 15) 승인 요청 알림 트리거 ------------------------------------------------------
-- 새 인증샷·영상 제보가 올라오면 Edge Function(kakao-notify)을 불러 웹 푸시를 보낸다(16절). 14절 다음에 실행.
create extension if not exists pg_net;

-- 트리거가 Edge Function을 부를 때 쓰는 비밀값(공개 읽기 권한 없음)
insert into public.bingo_settings (key, value)
select 'notify_secret', encode(extensions.gen_random_bytes(24), 'hex')
on conflict (key) do nothing;
grant select on public.bingo_settings to service_role;
grant execute on function public.bingo__is_admin(text) to service_role;

create or replace function public.bingo__notify_pending()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare v_secret text;
begin
  select value into v_secret from bingo_settings where key = 'notify_secret';
  if v_secret is null then return new; end if;
  perform net.http_post(
    url := 'https://tnjdvpwshqlgupggjtux.supabase.co/functions/v1/kakao-notify',
    body := jsonb_build_object('action', 'notify', 'kind', tg_argv[0], 'id', new.id, 'player_id', new.player_id),
    headers := jsonb_build_object('content-type', 'application/json', 'x-notify-secret', v_secret)
  );
  return new;
exception when others then
  return new; -- 알림이 안 가도 제출은 그대로 된다
end $$;
revoke execute on function public.bingo__notify_pending() from public, anon, authenticated;

drop trigger if exists bingo_sub_notify_ins on public.bingo_submissions;
create trigger bingo_sub_notify_ins after insert on public.bingo_submissions
  for each row when (new.status = 'pending') execute function public.bingo__notify_pending('sub');
-- 반려 뒤 다시 올린 경우(created_at 이 새로 찍힘)도 새 요청으로 본다. 운영진이 "확인 전으로 되돌리기"한 것은 알리지 않는다.
drop trigger if exists bingo_sub_notify_upd on public.bingo_submissions;
create trigger bingo_sub_notify_upd after update on public.bingo_submissions
  for each row when (new.status = 'pending' and old.created_at is distinct from new.created_at)
  execute function public.bingo__notify_pending('sub');
drop trigger if exists bingo_film_notify_ins on public.bingo_films;
create trigger bingo_film_notify_ins after insert on public.bingo_films
  for each row when (new.status = 'pending') execute function public.bingo__notify_pending('film');

notify pgrst, 'reload schema';

-- 16) 승인 요청 웹 푸시 ----------------------------------------------------------
-- 운영진이 각자 자기 기기(휴대폰·홈 화면 앱·컴퓨터 브라우저)에서 켜면 승인 요청 때 푸시 알림이 간다. 15절 다음에 실행.
-- 구독 정보는 Edge Function(kakao-notify)만 읽고 쓴다. VAPID 키는 함수가 처음 쓸 때 만들어 bingo_settings 에 둔다.
create table if not exists public.bingo_push_subs (
  id bigint generated always as identity primary key,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  label text not null default '',
  last_ok_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);
alter table public.bingo_push_subs enable row level security;
revoke all on public.bingo_push_subs from anon, authenticated;
grant all on public.bingo_push_subs to service_role;
grant insert, update on public.bingo_settings to service_role;
notify pgrst, 'reload schema';

-- 카톡 "나에게 보내기" 알림은 쓰지 않기로 해서 15절의 받는 사람 표와 주간 갱신 작업을 치운다(이미 실행했다면 이 줄이 지운다)
drop table if exists public.bingo_notify_targets;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'bingo-notify-keepalive';
  end if;
end $$;

-- 17) 대회 캘린더 -----------------------------------------------------------------
-- 트레일러닝·로드 대회의 대회 날짜와 신청 기간. 누구나 보고, 넣고 고치고 빼기는 운영진만.
-- 날짜를 모르면 비워 두고(미정) note 에 "2026년엔 10/2~4" 처럼 지난 대회 날짜를 적는다.
create table if not exists public.bingo_races (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  kind text not null default 'trail' check (kind in ('trail', 'road')),
  region text not null default 'korea' check (region in ('jeju', 'korea', 'abroad')),
  place text not null default '' check (char_length(place) <= 40),
  race_start date,
  race_end date check (race_end is null or (race_start is not null and race_end >= race_start)),
  reg_open date,
  reg_close date check (reg_close is null or reg_open is null or reg_close >= reg_open),
  reg_note text not null default '' check (char_length(reg_note) <= 60),
  distances text not null default '' check (char_length(distances) <= 80),
  url text check (url is null or (url ~ '^https?://' and char_length(url) <= 300)),
  note text not null default '' check (char_length(note) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.bingo_races enable row level security;
revoke all on public.bingo_races from anon, authenticated;
grant select on public.bingo_races to anon, authenticated;
drop policy if exists "bingo races read" on public.bingo_races;
create policy "bingo races read" on public.bingo_races for select using (true);

-- 운영진: 넣기(p_race 가 null)와 고치기를 한 함수로. p_d 는 표의 칸 이름을 그대로 쓴 json
create or replace function public.bingo_race_save(p_token text, p_race uuid, p_d jsonb)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid;
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_race is null then
    if (select count(*) from bingo_races) >= 500 then raise exception '대회는 500개까지 넣을 수 있습니다'; end if;
    insert into bingo_races (name) values (btrim(p_d->>'name')) returning id into v_id;
  else
    v_id := p_race;
  end if;
  update bingo_races set
    name = btrim(p_d->>'name'),
    kind = coalesce(nullif(p_d->>'kind', ''), 'trail'),
    region = coalesce(nullif(p_d->>'region', ''), 'korea'),
    place = btrim(coalesce(p_d->>'place', '')),
    race_start = nullif(p_d->>'race_start', '')::date,
    race_end = nullif(p_d->>'race_end', '')::date,
    reg_open = nullif(p_d->>'reg_open', '')::date,
    reg_close = nullif(p_d->>'reg_close', '')::date,
    reg_note = btrim(coalesce(p_d->>'reg_note', '')),
    distances = btrim(coalesce(p_d->>'distances', '')),
    url = nullif(btrim(coalesce(p_d->>'url', '')), ''),
    note = btrim(coalesce(p_d->>'note', '')),
    updated_at = now()
  where id = v_id;
  if not found then raise exception '없는 대회입니다'; end if;
  return v_id;
end $$;

create or replace function public.bingo_race_remove(p_token text, p_race uuid)
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  delete from bingo_races where id = p_race;
  if not found then raise exception '없는 대회입니다'; end if;
end $$;

revoke execute on function public.bingo_race_save(text, uuid, jsonb), public.bingo_race_remove(text, uuid) from public;
grant execute on function public.bingo_race_save(text, uuid, jsonb), public.bingo_race_remove(text, uuid) to anon, authenticated;

-- 첫 데이터(2026-12-14 조사: 각 대회 공식 사이트, 마라톤온라인, UTMB·ITRA). 표가 비어 있을 때만 넣는다
insert into public.bingo_races (name, kind, region, place, race_start, race_end, reg_open, reg_close, reg_note, distances, url, note)
select name, kind, region, place, race_start::date, race_end::date, reg_open::date, reg_close::date, reg_note, distances, url, note from (values
  ('파타고니아 제주국제트레일러닝', 'trail', 'jeju', '제주', '2027-04-08', '2027-04-11', null, null, '신청 일정 미정', '100K · 36K · 10K', 'https://www.jejutrail.com', '종목별 날짜는 아직 안 나옴'),
  ('트랜스제주 by UTMB', 'trail', 'jeju', '제주', null, null, null, null, 'UTMB 인덱스 필요', '100M · 100K · 60K · 20K', 'https://transjeju.utmb.world', '2026년엔 10/2~4, 신청은 3/18 시작'),
  ('한라산 트레일러닝', 'trail', 'jeju', '서귀포 돈내코', null, null, null, null, '', '100M · 100K · 50K · 36K · 10K', null, '2026년엔 6/6'),
  ('제주 오름 트레일', 'trail', 'jeju', '제주', null, null, null, null, '', '30K', null, '2026년엔 6/13'),
  ('제주 국제울트라마라톤', 'road', 'jeju', '제주 해안도로', null, null, null, null, '', '200K · 100K · 50K', null, '2026년엔 4/4'),
  ('제주MBC 국제평화마라톤', 'road', 'jeju', '한림종합운동장', null, null, null, null, '', '하프 · 10K', null, '2026년엔 2/22'),
  ('제주관광마라톤 축제', 'road', 'jeju', '구좌종합운동장', null, null, null, null, '', '풀 · 하프 · 10K', null, '2026년엔 6/7'),
  ('제주감귤마라톤', 'road', 'jeju', '조천운동장', null, null, null, null, '', '풀 · 하프 · 10K', 'https://marathon.ihalla.com', '2026년엔 11/15'),
  ('거제100K', 'trail', 'korea', '경남 거제', '2027-05-22', null, '2027-02-01', null, '10시 시작 예정', 'P100 · P64 · P37 · P15', 'https://www.geoje100k.kr', 'P100·P64는 ITRA·UTMB 인덱스 자격 필요'),
  ('장수트레일레이스 Spring', 'trail', 'korea', '전북 장수', '2027-04-03', null, null, null, '', '70K · 38.7K · 20.1K', null, ''),
  ('지리산 화대종주 클라이마톤', 'trail', 'korea', '전남 구례', '2027-05-16', null, null, '2027-04-30', '', '48K · 40K · 34K · 21K', null, ''),
  ('설악 공룡능선 울트라트레일', 'trail', 'korea', '강원 한계령', '2027-09-26', null, null, '2027-08-15', '', '27K · 22K', null, ''),
  ('장수트레일레이스 Fall', 'trail', 'korea', '전북 장수', '2027-09-25', null, null, null, '', '100K · JTR Miler · 40K', null, ''),
  ('코리아50K', 'trail', 'korea', '경기 동두천', null, null, null, null, '', '50K · 20K · 10K', null, '2026년엔 4/25'),
  ('서울100K', 'trail', 'korea', '서울', null, null, null, null, '', '100K · 50K · 20K', null, '2026년엔 9월'),
  ('울주 트레일 나인피크', 'trail', 'korea', '울산 울주', null, null, null, null, '', '122K · 96K · 45K · 26K', null, '2026년엔 10/30~11/1'),
  ('대구마라톤', 'road', 'korea', '대구 국채보상운동기념공원', '2027-02-28', null, null, null, '', '풀 · 10K · 5K', null, ''),
  ('서울마라톤', 'road', 'korea', '서울 광화문광장', '2027-03-21', null, null, null, '', '풀 · 10K', 'https://seoul-marathon.com', ''),
  ('춘천마라톤', 'road', 'korea', '강원 춘천', null, null, null, null, '', '풀 · 10K', null, '2026년엔 10/25'),
  ('JTBC 서울마라톤', 'road', 'korea', '서울', null, null, null, null, '', '풀 · 10K', null, '보통 11월 초'),
  ('UTMB 몽블랑', 'trail', 'abroad', '프랑스 샤모니', '2027-08-22', '2027-08-28', '2027-01-19', '2027-01-28', '추첨 신청, 결과 2/2', 'UTMB · CCC · OCC · TDS 등', 'https://montblanc.utmb.world', 'TDS는 1/21 선착순'),
  ('웨스턴 스테이츠 100', 'trail', 'abroad', '미국 캘리포니아', '2027-06-26', '2027-06-27', null, null, '추첨 끝남 (2026-12-05)', '100M', 'https://www.wser.org', ''),
  ('한국서울 울트라 트레일런 17산', 'trail', 'korea', '서울 수서역', '2027-04-18', null, null, '2027-02-28', 'UTMB 인덱스 대회', '90K · 38K', null, '4/17로 적힌 곳도 있음'),
  ('무등산 더블하트 국제트레일런', 'trail', 'korea', '광주 무등산', '2027-04-18', null, null, '2027-03-30', '', '51.8K · 36K · 16K', null, ''),
  ('성남 트레일 레이스 SNTR Spring', 'trail', 'korea', '경기 성남 탄천', '2027-04-17', null, '2027-01-01', null, '', '65K · 21K', null, ''),
  ('덕유산 육구종주', 'trail', 'korea', '전북 육십령', '2027-05-02', null, null, null, '', '33K', null, ''),
  ('김완기배 지리산 종주', 'trail', 'korea', '전남 구례', '2027-08-15', null, null, null, '', '48K · 40K · 34K · 21K', null, ''),
  ('아산 이순신트레일런', 'trail', 'korea', '충남 아산 신정호', '2027-09-26', null, null, null, '', '60K · 46K · 30K', null, ''),
  ('여수해양마라톤', 'road', 'korea', '전남 여수 진남경기장', '2027-01-10', null, null, null, '', '풀 · 하프 · 10K · 5K', null, ''),
  ('태화강 국제마라톤', 'road', 'korea', '울산 태화강 국가정원', '2027-03-27', null, null, null, '', '풀 · 하프 · 10K · 5K', null, ''),
  ('합천벚꽃마라톤', 'road', 'korea', '경남 합천', '2027-03-28', null, null, null, '', '풀 · 하프 · 10K · 5K', null, ''),
  ('인천 K-마라톤', 'road', 'korea', '인천아시아드주경기장', '2027-04-11', null, null, null, '', '풀 · 10K · 5K', null, ''),
  ('청남대 울트라마라톤', 'road', 'korea', '충북 청남대', '2027-04-10', null, null, null, '', '100K', null, ''),
  ('금강 울트라마라톤', 'road', 'korea', '세종 금강보행교', '2027-05-22', null, null, null, '', '100K · 50K', null, ''),
  ('천안 흥타령 울트라마라톤', 'road', 'korea', '충남 천안삼거리공원', '2027-10-09', null, null, null, '', '100K · 60K', null, ''),
  ('공주마라톤', 'road', 'korea', '충남 공주', null, null, null, null, '', '풀 · 하프 · 10K', null, '2026년엔 9/20'),
  ('경주마라톤', 'road', 'korea', '경북 경주', null, null, null, null, '', '풀 · 하프 · 10K', null, '2026년엔 10/17')
) as v(name, kind, region, place, race_start, race_end, reg_open, reg_close, reg_note, distances, url, note)
where not exists (select 1 from public.bingo_races);
notify pgrst, 'reload schema';

-- 18) 대회 캘린더: 신청 사이트 주소 --------------------------------------------------
-- 공식 사이트(url)와 따로, 신청하는 곳(reg_url). 17절 다음에 실행
alter table public.bingo_races add column if not exists reg_url text check (reg_url is null or (reg_url ~ '^https?://' and char_length(reg_url) <= 300));

create or replace function public.bingo_race_save(p_token text, p_race uuid, p_d jsonb)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v_id uuid;
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_race is null then
    if (select count(*) from bingo_races) >= 500 then raise exception '대회는 500개까지 넣을 수 있습니다'; end if;
    insert into bingo_races (name) values (btrim(p_d->>'name')) returning id into v_id;
  else
    v_id := p_race;
  end if;
  update bingo_races set
    name = btrim(p_d->>'name'),
    kind = coalesce(nullif(p_d->>'kind', ''), 'trail'),
    region = coalesce(nullif(p_d->>'region', ''), 'korea'),
    place = btrim(coalesce(p_d->>'place', '')),
    race_start = nullif(p_d->>'race_start', '')::date,
    race_end = nullif(p_d->>'race_end', '')::date,
    reg_open = nullif(p_d->>'reg_open', '')::date,
    reg_close = nullif(p_d->>'reg_close', '')::date,
    reg_note = btrim(coalesce(p_d->>'reg_note', '')),
    distances = btrim(coalesce(p_d->>'distances', '')),
    url = nullif(btrim(coalesce(p_d->>'url', '')), ''),
    reg_url = nullif(btrim(coalesce(p_d->>'reg_url', '')), ''),
    note = btrim(coalesce(p_d->>'note', '')),
    updated_at = now()
  where id = v_id;
  if not found then raise exception '없는 대회입니다'; end if;
  return v_id;
end $$;

-- 신청 사이트(2026-12-14 조사: 공식 사이트, CrewHub 대회 페이지의 신청 링크). 비어 있는 것만 채운다
update public.bingo_races b set reg_url = v.reg_url, url = coalesce(b.url, v.url), updated_at = now()
from (values
  ('파타고니아 제주국제트레일러닝', 'https://www.jejutrail.com/28', null),
  ('트랜스제주 by UTMB', 'https://transjeju.utmb.world/ko/races-runners/runners/Registration', null),
  ('거제100K', 'https://www.geoje100k.kr/%EC%B0%B8%EA%B0%80%EC%8B%A0%EC%B2%AD', null),
  ('장수트레일레이스 Spring', 'https://rocknrun.kr/JTR', 'https://rocknrun.kr/JTR'),
  ('장수트레일레이스 Fall', 'https://rocknrun.kr/JTR', 'https://rocknrun.kr/JTR'),
  ('무등산 더블하트 국제트레일런', 'https://www.cuk-sports.com/', 'https://www.cuk-sports.com/'),
  ('성남 트레일 레이스 SNTR Spring', 'https://www.ktra.kr/83', 'https://www.ktra.kr/83'),
  ('한국서울 울트라 트레일런 17산', 'http://koreatrail.net/', 'http://koreatrail.net/'),
  ('지리산 화대종주 클라이마톤', 'http://koreatrail.net/', 'http://koreatrail.net/'),
  ('김완기배 지리산 종주', 'http://koreatrail.net/', 'http://koreatrail.net/'),
  ('덕유산 육구종주', 'http://koreatrail.net/', 'http://koreatrail.net/'),
  ('설악 공룡능선 울트라트레일', 'http://koreatrail.net/', 'http://koreatrail.net/'),
  ('아산 이순신트레일런', 'http://isunshintrail.com/', 'http://isunshintrail.com/'),
  ('UTMB 몽블랑', 'https://montblanc.utmb.world/races-runners/registrationconditions', null),
  ('대구마라톤', 'https://daegumarathon.daegu.go.kr/', 'https://daegumarathon.daegu.go.kr/'),
  ('서울마라톤', 'https://seoul-marathon.com/', null),
  ('태화강 국제마라톤', 'http://www.ulsanmaeilmara.com/', 'http://www.ulsanmaeilmara.com/'),
  ('합천벚꽃마라톤', 'https://hcmrt.or.kr/ko/', 'https://hcmrt.or.kr/ko/'),
  ('인천 K-마라톤', 'https://k-player.or.kr/incheon2027', 'https://k-player.or.kr/incheon2027'),
  ('금강 울트라마라톤', 'https://gultra100k.kr/', 'https://gultra100k.kr/'),
  ('천안 흥타령 울트라마라톤', 'http://www.chultra.kr/', 'http://www.chultra.kr/'),
  ('여수해양마라톤', 'http://ysmarathon.co.kr/', 'http://ysmarathon.co.kr/'),
  ('제주MBC 국제평화마라톤', 'http://43marathon.jejumbc.com/', 'http://43marathon.jejumbc.com/'),
  ('제주감귤마라톤', 'https://marathon.ihalla.com/', null)
) as v(name, reg_url, url)
where b.name = v.name and b.reg_url is null;

-- 같은 조사에서 새로 확인한 신청 기간·날짜
update public.bingo_races set reg_open = '2027-01-01', reg_close = '2027-02-21', updated_at = now() where name = '태화강 국제마라톤' and reg_close is null;
update public.bingo_races set reg_close = '2027-04-30', updated_at = now() where name = '금강 울트라마라톤' and reg_close is null;
update public.bingo_races set reg_note = '신청 끝남 (2026년 11월)', updated_at = now() where name = '대구마라톤' and reg_note = '';
update public.bingo_races set reg_note = '신청 끝남 (2026년 6월 매진)', updated_at = now() where name = '서울마라톤' and reg_note = '';
update public.bingo_races set reg_note = '신청 끝남', updated_at = now() where name = '인천 K-마라톤' and reg_note = '';
update public.bingo_races set race_start = '2027-03-28', note = '', updated_at = now() where name = '제주MBC 국제평화마라톤' and race_start is null;
notify pgrst, 'reload schema';

-- 산하 쿠폰. 번호 1~100만 만들고 링크는 별도로 채운다.
create table if not exists public.bingo_coupons (
  no int primary key,
  link text unique, -- 쓸 수 있게 되면 채운다(저장소에는 넣지 않는다)
  player_id uuid unique references public.bingo_players(id) on delete set null,
  assigned_at timestamptz,
  opened_at timestamptz
);
-- 이용권 종류. 평생(life)은 운영자가 회원을 정해 바꾼다.
alter table public.bingo_coupons add column if not exists kind text not null default '1m' check (kind in ('1m','life'));
create table if not exists public.bingo_coupon_switch (
  id int primary key check (id = 1),
  is_open boolean not null default false,
  -- 스토어에서 쿠폰을 쓸 수 있게 된 폰. 둘 다 닫혀 있으면 번호만 알려 주고 링크는 주지 않는다.
  ios_ready boolean not null default false,
  android_ready boolean not null default false
);
insert into public.bingo_coupon_switch (id) values (1) on conflict (id) do nothing;
insert into public.bingo_coupons (no) select generate_series(1, 100) on conflict (no) do nothing;

alter table public.bingo_coupons enable row level security;
alter table public.bingo_coupon_switch enable row level security;
revoke all on public.bingo_coupons, public.bingo_coupon_switch from public, anon, authenticated;

-- 받을 수 있는 회원: 2026-12-31 12:46:32(한국 시각)까지 가입한 회원.
create or replace function public.bingo__coupon_member(p_player uuid)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from bingo_players
                 where id = p_player and created_at <= timestamptz '2026-12-31 12:46:32+09');
$$;

-- 로그인한 회원이 대상이 아니면 홈 입구를 숨긴다.
create or replace function public.bingo_coupon_open(p_token text default null)
returns boolean language plpgsql stable security definer set search_path = public, extensions as $$
declare v_player uuid;
begin
  if not exists (select 1 from bingo_coupon_switch where id = 1 and is_open) then return false; end if;
  if p_token is null then return true; end if;
  v_player := bingo__player(p_token);
  return v_player is null or bingo__coupon_member(v_player);
end $$;

create or replace function public.bingo_coupon(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_player uuid := bingo__player(p_token);
  v_coupon bingo_coupons%rowtype;
  v_switch bingo_coupon_switch%rowtype;
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 로그인해 주세요.'; end if;

  perform set_config('response.headers', '[{"Cache-Control":"no-store"}]', true);

  -- 한 줄을 잠근 뒤에 기존 배정과 재고를 읽는다. 닫기와 마지막 한 장도 순서대로 처리한다.
  select * into v_switch from bingo_coupon_switch where id = 1 and is_open for update;
  if not found then return jsonb_build_object('status', 'closed'); end if;
  if not bingo__coupon_member(v_player) then return jsonb_build_object('status', 'late'); end if;

  select * into v_coupon from bingo_coupons where player_id = v_player;
  if not found then
    -- 탈퇴로 player_id가 지워져도 배정 시각은 남는다.
    if (select count(*) from bingo_coupons where assigned_at is not null) >= 100 then
      return jsonb_build_object('status', 'empty');
    end if;
    update bingo_coupons set player_id = v_player, assigned_at = clock_timestamp()
    where no = (select min(no) from bingo_coupons where assigned_at is null)
    returning * into v_coupon;
    if not found then return jsonb_build_object('status', 'empty'); end if;
  end if;
  if v_coupon.link is null or not (v_switch.ios_ready or v_switch.android_ready) then
    return jsonb_build_object('status', 'wait', 'no', v_coupon.no, 'kind', v_coupon.kind);
  end if;
  return jsonb_build_object('status', 'ready', 'no', v_coupon.no, 'kind', v_coupon.kind,
                            'ios', v_switch.ios_ready, 'android', v_switch.android_ready,
                            'link', v_coupon.link, 'opened_at', v_coupon.opened_at);
end $$;

create or replace function public.bingo_coupon_tap(p_token text)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_player uuid := bingo__player(p_token);
begin
  if v_player is null then raise exception '로그인이 풀렸습니다. 다시 로그인해 주세요.'; end if;
  update bingo_coupons set opened_at = clock_timestamp()
  where player_id = v_player and opened_at is null;
end $$;

revoke execute on function public.bingo__coupon_member(uuid), public.bingo_coupon_open(text), public.bingo_coupon(text), public.bingo_coupon_tap(text) from public;
revoke execute on function public.bingo__coupon_member(uuid) from anon, authenticated;
grant execute on function public.bingo_coupon_open(text), public.bingo_coupon(text), public.bingo_coupon_tap(text) to anon, authenticated;
