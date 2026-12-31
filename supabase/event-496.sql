-- 1월 496km 이벤트 (2027-01-01 ~ 01-31). supabase.sql 뒤에 한 번 실행한다. 여러 번 실행해도 된다.
-- 표는 밖에서 바로 못 읽는다. 공개 현황은 bingo_496_state(), 초대 코드와 캡처는 본인·운영진만 받는다.

create table if not exists public.bingo_496_entries (
  player_id uuid primary key references public.bingo_players(id) on delete cascade,
  cats text[] not null check (cardinality(cats) between 1 and 4 and cats <@ array['classic','mile','duo','team']),
  created_at timestamptz not null default now()
);
create table if not exists public.bingo_496_teams (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('duo','team')),
  name text not null check (char_length(name) between 1 and 14),
  code text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  owner_id uuid references public.bingo_players(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists bingo_496_teams_name on public.bingo_496_teams (kind, lower(name));
create table if not exists public.bingo_496_members (
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  kind text not null check (kind in ('duo','team')),
  team_id uuid not null references public.bingo_496_teams(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (player_id, kind)
);
create index if not exists bingo_496_members_team on public.bingo_496_members (team_id);
create table if not exists public.bingo_496_records (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  run_at timestamptz not null check (run_at >= '2027-01-01 00:00:00+09' and run_at < '2027-02-01 00:00:00+09'), -- 운동을 마친 시각
  km numeric(6,2) not null check (km >= 0.1 and km <= 300),
  photos text[] not null check (cardinality(photos) between 1 and 10),
  created_at timestamptz not null default now(),
  unique (player_id, run_at, km)
);
create table if not exists public.bingo_496_awards (
  kind text primary key check (kind in ('classic','mile','duo','team','name')),
  player_id uuid references public.bingo_players(id) on delete cascade,
  team_id uuid references public.bingo_496_teams(id) on delete cascade,
  created_at timestamptz not null default now(),
  check ((player_id is null) <> (team_id is null))
);

alter table public.bingo_496_entries enable row level security;
alter table public.bingo_496_teams enable row level security;
alter table public.bingo_496_members enable row level security;
alter table public.bingo_496_records enable row level security;
alter table public.bingo_496_awards enable row level security;
revoke all on public.bingo_496_entries, public.bingo_496_teams, public.bingo_496_members, public.bingo_496_records, public.bingo_496_awards from anon, authenticated;

-- 신청·팀 구성 마감 1/7, 기록 접수 마감 1/31 밤 12시 (한국 시간)
create or replace function public.bingo_496__me(p_token text, p_join boolean)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := bingo__player(p_token);
begin
  if v is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_join and now() >= timestamptz '2027-01-08 00:00:00+09' then raise exception '참가 신청은 1월 7일에 마감됐습니다'; end if;
  return v;
end $$;

create or replace function public.bingo_496__leave(p_player uuid, p_kind text)
returns void language plpgsql security definer set search_path = public as $$
declare v_team uuid;
begin
  delete from bingo_496_members where player_id = p_player and kind = p_kind returning team_id into v_team;
  if v_team is null then return; end if;
  perform 1 from bingo_496_teams where id = v_team for update;
  if not exists (select 1 from bingo_496_members where team_id = v_team) then
    delete from bingo_496_teams where id = v_team;
  else
    update bingo_496_teams t set owner_id = (select player_id from bingo_496_members where team_id = v_team order by joined_at, player_id limit 1)
    where id = v_team and (owner_id is null or owner_id = p_player);
  end if;
end $$;

create or replace function public.bingo_496__name(p_name text, p_kind text, p_except uuid)
returns text language plpgsql stable security definer set search_path = public as $$
declare v text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if char_length(v) not between 1 and 14 then raise exception '팀명은 1~14자로 적어 주십시오'; end if;
  if exists (select 1 from bingo_496_teams where kind = p_kind and lower(name) = lower(v) and id is distinct from p_except) then
    raise exception '이미 있는 팀명입니다. 다른 이름을 적어 주십시오'; end if;
  return v;
end $$;

revoke execute on function public.bingo_496__me(text, boolean), public.bingo_496__leave(uuid, text), public.bingo_496__name(text, text, uuid) from public, anon, authenticated;

-- 참가 신청·종목 바꾸기. 뺀 팀 종목은 팀에서도 나간다.
create or replace function public.bingo_496_join(p_token text, p_cats text[])
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, true); v_cats text[];
begin
  select array_agg(c order by c) into v_cats from (select distinct unnest(p_cats) c) x;
  if v_cats is null or not v_cats <@ array['classic','mile','duo','team'] then raise exception '종목을 하나 이상 골라 주십시오'; end if;
  insert into bingo_496_entries (player_id, cats) values (v, v_cats)
  on conflict (player_id) do update set cats = excluded.cats;
  if not 'duo' = any(v_cats) then perform bingo_496__leave(v, 'duo'); end if;
  if not 'team' = any(v_cats) then perform bingo_496__leave(v, 'team'); end if;
end $$;

create or replace function public.bingo_496_quit(p_token text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, true);
begin
  if exists (select 1 from bingo_496_records where player_id = v) then raise exception '올린 기록이 있어 신청을 취소할 수 없습니다. 기록을 먼저 지워 주십시오'; end if;
  perform bingo_496__leave(v, 'duo'); perform bingo_496__leave(v, 'team');
  delete from bingo_496_entries where player_id = v;
end $$;

create or replace function public.bingo_496_team_create(p_token text, p_kind text, p_name text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v uuid := bingo_496__me(p_token, true); v_name text; v_code text; v_id uuid; v_abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; v_b bytea;
begin
  if p_kind is null or p_kind not in ('duo','team') then raise exception '없는 종목입니다'; end if;
  if not exists (select 1 from bingo_496_entries where player_id = v and p_kind = any(cats)) then raise exception '종목을 먼저 신청해 주십시오'; end if;
  if exists (select 1 from bingo_496_members where player_id = v and kind = p_kind) then raise exception '이미 팀이 있습니다'; end if;
  v_name := bingo_496__name(p_name, p_kind, null);
  loop
    v_b := gen_random_bytes(6);
    select string_agg(substr(v_abc, get_byte(v_b, i) % 32 + 1, 1), '' order by i) into v_code from generate_series(0, 5) i;
    exit when not exists (select 1 from bingo_496_teams where code = v_code);
  end loop;
  insert into bingo_496_teams (kind, name, code, owner_id) values (p_kind, v_name, v_code, v) returning id into v_id;
  insert into bingo_496_members (player_id, kind, team_id) values (v, p_kind, v_id);
  return v_code;
end $$;

-- 초대 코드가 어느 팀 것인지
create or replace function public.bingo_496_team_peek(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', t.id, 'kind', t.kind, 'name', t.name) from bingo_496_teams t where t.code = upper(btrim(p_code));
$$;

-- 합류하면 그 종목 신청까지 같이 된다
create or replace function public.bingo_496_team_join(p_token text, p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, true); t bingo_496_teams;
begin
  select * into t from bingo_496_teams where code = upper(btrim(coalesce(p_code, ''))) for update;
  if not found then raise exception '맞는 팀이 없습니다. 코드를 다시 확인해 주십시오'; end if;
  if exists (select 1 from bingo_496_members where player_id = v and team_id = t.id) then return; end if;
  if exists (select 1 from bingo_496_members where player_id = v and kind = t.kind) then raise exception '이미 다른 팀에 있습니다. 그 팀에서 나온 뒤 합류할 수 있습니다'; end if;
  if (select count(*) from bingo_496_members where team_id = t.id) >= (case t.kind when 'duo' then 2 else 4 end) then raise exception '이미 다 찬 팀입니다'; end if;
  insert into bingo_496_entries (player_id, cats) values (v, array[t.kind])
  on conflict (player_id) do update set cats = case when t.kind = any(bingo_496_entries.cats) then bingo_496_entries.cats else bingo_496_entries.cats || t.kind end;
  insert into bingo_496_members (player_id, kind, team_id) values (v, t.kind, t.id);
end $$;

create or replace function public.bingo_496_team_leave(p_token text, p_kind text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform bingo_496__leave(bingo_496__me(p_token, true), p_kind);
end $$;

create or replace function public.bingo_496_team_rename(p_token text, p_team uuid, p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, false); v_kind text;
begin
  select kind into v_kind from bingo_496_teams where id = p_team and owner_id = v;
  if not found then raise exception '팀명은 팀장만 바꿀 수 있습니다'; end if;
  if now() >= timestamptz '2027-02-01 00:00:00+09' then raise exception '이벤트가 끝나 팀명을 바꿀 수 없습니다'; end if;
  update bingo_496_teams set name = bingo_496__name(p_name, v_kind, p_team) where id = p_team;
end $$;

-- 기록 올리기. 하루치든 한 달치든 같은 함수. p_rows = [{"at": 마친 시각, "km": 거리}], 캡처는 그 기록들이 함께 쓴다.
create or replace function public.bingo_496_add(p_token text, p_rows jsonb, p_photos text[])
returns int language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, false); r record; v_n int := 0; p text;
begin
  if now() >= timestamptz '2027-02-01 00:00:00+09' then raise exception '기록 접수는 1월 31일 밤 12시에 마감됐습니다'; end if;
  perform 1 from bingo_496_entries where player_id = v for update;
  if not found then raise exception '참가 신청을 먼저 해 주십시오'; end if;
  if p_photos is null or cardinality(p_photos) not between 1 and 10 then raise exception '기록 캡처를 1~10장 올려 주십시오'; end if;
  foreach p in array p_photos loop
    if p is null or p !~ ('^' || v::text || '/96-[0-9]{10,16}\.jpg$')
       or not exists (select 1 from storage.objects where bucket_id = 'bingo-proofs' and name = p) then raise exception '사진 경로가 맞지 않습니다'; end if;
  end loop;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) not between 1 and 62 then raise exception '올릴 기록이 없습니다'; end if;
  for r in select (x ->> 'at')::timestamptz as at, round((x ->> 'km')::numeric, 2) as km from jsonb_array_elements(p_rows) x loop
    if r.at is null or r.at < timestamptz '2027-01-01 00:00:00+09' or r.at >= timestamptz '2027-02-01 00:00:00+09' then raise exception '1월 1일부터 31일까지 달린 기록만 올릴 수 있습니다'; end if;
    if r.at > now() + interval '5 minutes' then raise exception '아직 지나지 않은 시각입니다. 마친 시각을 확인해 주십시오'; end if;
    if r.km is null or r.km < 0.1 or r.km > 300 then raise exception '거리를 확인해 주십시오'; end if;
    begin
      insert into bingo_496_records (player_id, run_at, km, photos) values (v, r.at, r.km, p_photos);
    exception when unique_violation then raise exception '이미 올린 기록입니다'; end;
    v_n := v_n + 1;
  end loop;
  if (select count(*) from bingo_496_records where player_id = v) > 150 then raise exception '기록은 150개까지 올릴 수 있습니다'; end if;
  return v_n;
end $$;

create or replace function public.bingo_496_delete(p_token text, p_record uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if bingo__is_admin(p_token) then delete from bingo_496_records where id = p_record; return; end if;
  v := bingo_496__me(p_token, false);
  if now() >= timestamptz '2027-02-01 00:00:00+09' then raise exception '기록 접수가 끝나 지울 수 없습니다'; end if;
  delete from bingo_496_records where id = p_record and player_id = v;
  if not found then raise exception '내 기록만 지울 수 있습니다'; end if;
end $$;

-- 공개 현황: 누구나. 초대 코드와 캡처 경로는 들어가지 않는다.
create or replace function public.bingo_496_state()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'entries', coalesce((select jsonb_agg(jsonb_build_object('p', player_id, 'c', cats) order by created_at) from bingo_496_entries), '[]'),
    'teams', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'kind', t.kind, 'name', t.name, 'owner', t.owner_id,
        'm', (select jsonb_agg(m.player_id order by m.joined_at, m.player_id) from bingo_496_members m where m.team_id = t.id)) order by t.created_at)
      from bingo_496_teams t where exists (select 1 from bingo_496_members m where m.team_id = t.id)), '[]'),
    'records', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'p', player_id, 't', extract(epoch from run_at)::bigint, 'k', km) order by run_at, created_at) from bingo_496_records), '[]'),
    'awards', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'p', player_id, 'team', team_id)) from bingo_496_awards), '[]'));
$$;

-- 내 팀 초대 코드
create or replace function public.bingo_496_codes(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(t.kind, t.code), '{}') from bingo_496_teams t join bingo_496_members m on m.team_id = t.id where m.player_id = bingo__player(p_token);
$$;
-- 캡처: 내 것, 운영진은 p_player의 것
create or replace function public.bingo_496_photos(p_token text, p_player uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(id, photos), '{}') from bingo_496_records
  where player_id = p_player and (p_player = bingo__player(p_token) or bingo__is_admin(p_token));
$$;

-- 31일까지 매일 합산 거리를 채운 듀오
create or replace function public.bingo_496__duo_done()
returns setof uuid language sql stable security definer set search_path = public as $$
  select t.id from bingo_496_teams t
  where t.kind = 'duo' and (select count(*) from bingo_496_members m where m.team_id = t.id) = 2
    and not exists (select 1 from generate_series(1, 31) d where d > coalesce((
      select sum(r.km) from bingo_496_records r join bingo_496_members m on m.player_id = r.player_id and m.team_id = t.id
      where extract(day from r.run_at at time zone 'Asia/Seoul') = d), 0));
$$;
revoke execute on function public.bingo_496__duo_done() from public, anon, authenticated;

-- 운영진: 1등 확정·팀명 선정(p_target이 null이면 취소)
create or replace function public.bingo_496_award(p_token text, p_kind text, p_target uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  if p_kind is null or p_kind not in ('classic','mile','duo','team','name') then raise exception '없는 종목입니다'; end if;
  delete from bingo_496_awards where kind = p_kind;
  if p_target is null then return; end if;
  if p_kind = 'duo' then raise exception '듀오는 추첨으로 정합니다'; end if;
  if p_kind in ('classic','mile') then insert into bingo_496_awards (kind, player_id) values (p_kind, p_target);
  else
    if not exists (select 1 from bingo_496_teams where id = p_target and (p_kind = 'name' or kind = 'team')) then raise exception '없는 팀입니다'; end if;
    insert into bingo_496_awards (kind, team_id) values (p_kind, p_target);
  end if;
end $$;

create or replace function public.bingo_496_draw(p_token text)
returns uuid language plpgsql volatile security definer set search_path = public as $$
declare v uuid;
begin
  if not bingo__is_admin(p_token) then raise exception '운영진 로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  select x into v from bingo_496__duo_done() x order by random() limit 1;
  if v is null then raise exception '31일까지 채운 듀오가 아직 없습니다'; end if;
  insert into bingo_496_awards (kind, team_id) values ('duo', v) on conflict (kind) do update set team_id = excluded.team_id, player_id = null, created_at = now();
  return v;
end $$;

grant execute on function
  public.bingo_496_join(text, text[]), public.bingo_496_quit(text),
  public.bingo_496_team_create(text, text, text), public.bingo_496_team_peek(text), public.bingo_496_team_join(text, text),
  public.bingo_496_team_leave(text, text), public.bingo_496_team_rename(text, uuid, text),
  public.bingo_496_add(text, jsonb, text[]), public.bingo_496_delete(text, uuid),
  public.bingo_496_state(), public.bingo_496_codes(text), public.bingo_496_photos(text, uuid),
  public.bingo_496_award(text, text, uuid), public.bingo_496_draw(text)
to anon, authenticated;
notify pgrst, 'reload schema';
