-- 개인 페이지·경험치·레벨·아바타(잣밤)·댓글. supabase.sql, event-496.sql 뒤에 실행한다. 여러 번 실행해도 된다.
-- 경험치는 이미 있는 표(인증샷·496·두근·사진첩·GPX)와 댓글에서 셈해 장부(bingo_xp)에 적는다. 기존 표와 함수는 건드리지 않는다.
-- 장부는 본인이 들어올 때 맞춘다. 한 번 적힌 점수는 7일이 지나면 원래 글을 지워도 남는다(7일 안에 지우면 되돌린다).

create table if not exists public.bingo_xp (
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  kind text not null,
  ref text not null,
  pts int not null,
  at timestamptz not null default now(),
  primary key (player_id, kind, ref)
);
create table if not exists public.bingo_avatars (
  player_id uuid primary key references public.bingo_players(id) on delete cascade,
  ch text,                                  -- 아직 안 골랐으면 null
  worn jsonb not null default '{}'::jsonb,
  seen int not null default 0               -- 레벨업 축하를 본 마지막 레벨
);
create table if not exists public.bingo_avatar_shop (
  id text primary key, slot text not null, price int not null default 0, lv int not null default 1,
  ev text                                   -- 이벤트를 끝내야 받는 것(장부의 finish ref)
);
create table if not exists public.bingo_avatar_items (
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  item_id text not null references public.bingo_avatar_shop(id),
  price int not null, at timestamptz not null default now(),
  primary key (player_id, item_id)
);
create table if not exists public.bingo_comments (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.bingo_players(id) on delete cascade,
  page_id uuid references public.bingo_players(id) on delete cascade,
  shot_id uuid references public.bingo_shots(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now(),
  check ((page_id is null) <> (shot_id is null))
);
create index if not exists bingo_comments_page on public.bingo_comments (page_id, created_at desc);
create index if not exists bingo_comments_shot on public.bingo_comments (shot_id, created_at desc);
create index if not exists bingo_comments_player on public.bingo_comments (player_id, created_at desc);
create table if not exists public.bingo_page_views (
  page_id uuid not null references public.bingo_players(id) on delete cascade,
  viewer_id uuid not null references public.bingo_players(id) on delete cascade,
  day date not null,
  primary key (page_id, viewer_id, day)
);
alter table public.bingo_xp enable row level security;
alter table public.bingo_avatars enable row level security;
alter table public.bingo_avatar_shop enable row level security;
alter table public.bingo_avatar_items enable row level security;
alter table public.bingo_comments enable row level security;
alter table public.bingo_page_views enable row level security;
revoke all on public.bingo_xp, public.bingo_avatars, public.bingo_avatar_shop, public.bingo_avatar_items, public.bingo_comments, public.bingo_page_views from anon, authenticated;

-- 상점. 값과 레벨은 avatar.js의 ITEMS·HEADS와 똑같이 맞출 것. slot 'ch'는 캐릭터.
insert into public.bingo_avatar_shop (id, slot, price, lv, ev) values
  ('deer', 'ch', 0, 1, null),
  ('boar', 'ch', 0, 1, null),
  ('dog', 'ch', 0, 1, null),
  ('cat', 'ch', 0, 1, null),
  ('pony', 'ch', 0, 1, null),
  ('dolphin', 'ch', 0, 5, null),
  ('dol', 'ch', 0, 15, null),
  ('halla', 'ch', 0, 1, null),
  ('crow', 'ch', 0, 3, null),
  ('conch', 'ch', 0, 10, null),
  ('octo', 'ch', 0, 7, null),
  ('nut', 'ch', 0, 20, null),
  ('band', 'hat', 20, 1, null),
  ('cap', 'hat', 30, 1, null),
  ('bucket', 'hat', 40, 2, null),
  ('lamp', 'hat', 60, 4, null),
  ('nutcap', 'hat', 90, 6, null),
  ('laurel', 'hat', 200, 15, null),
  ('shade', 'eye', 40, 2, null),
  ('goggle', 'eye', 80, 7, null),
  ('basic', 'top', 0, 1, null),
  ('yel', 'top', 30, 1, null),
  ('red', 'top', 30, 1, null),
  ('crew', 'top', 50, 3, null),
  ('jacket', 'top', 90, 5, null),
  ('tang', 'top', 120, 8, null),
  ('vest', 'vest', 100, 5, null),
  ('socks', 'sock', 20, 1, null),
  ('white', 'shoe', 0, 1, null),
  ('slip', 'shoe', 20, 1, null),
  ('trail', 'shoe', 70, 3, null),
  ('carbon', 'shoe', 150, 10, null),
  ('watch', 'wrist', 80, 4, null),
  ('water', 'hand', 20, 1, null),
  ('ramen', 'hand', 60, 3, null),
  ('flag', 'hand', 50, 2, null),
  ('poles', 'hand', 90, 6, null),
  ('medal', 'neck', 0, 1, '496'),
  ('medal25', 'neck', 0, 1, 'bingo12'),
  ('track', 'bg', 0, 1, null),
  ('oreum', 'bg', 60, 2, null),
  ('snow', 'bg', 120, 5, null),
  ('sea', 'bg', 100, 4, null)
on conflict (id) do update set slot = excluded.slot, price = excluded.price, lv = excluded.lv, ev = excluded.ev;

-- 경험치 셈: 한 사람이 지금까지 한 일
create or replace function public.bingo_level__events(p uuid)
returns table (kind text, ref text, pts int, at timestamptz) language sql stable security definer set search_path = public as $$
  with cert as (  -- 이벤트 인증: 하루 3개까지. 빙고는 올린 날, 496은 달린 날로 센다
    select 'b:' || cell ref, created_at at, (created_at at time zone 'Asia/Seoul')::date d from bingo_submissions where player_id = p and status = 'approved'
    union all select 'r:' || id, created_at, (run_at at time zone 'Asia/Seoul')::date from bingo_496_records where player_id = p
  ), e496 as (select cats[1] cat from bingo_496_entries where player_id = p),
  crew as (  -- 496에서 같이 합산하는 사람들
    select p id where (select cat from e496) in ('classic', 'mile')
    union select m.player_id from bingo_496_members m join bingo_496_members me on me.team_id = m.team_id and me.player_id = p where m.kind = (select cat from e496)
  ), runs as (select (run_at at time zone 'Asia/Seoul')::date d, sum(km) km, max(created_at) at from bingo_496_records where player_id in (select id from crew) group by 1)
  -- 이벤트 첫 참여
  select 'join', 'bingo12', 50, min(created_at) from bingo_submissions where player_id = p and status = 'approved' and cell < 100 having count(*) > 0
  union all select 'join', 'bingo27', 50, min(created_at) from bingo_submissions where player_id = p and status = 'approved' and cell >= 100 having count(*) > 0
  union all select 'join', '496', 50, created_at from bingo_496_entries where player_id = p
  union all select 'cert', c.ref, 10, c.at from (select *, row_number() over (partition by d order by at, ref) n from cert) c where n <= 3
  -- 완주: 올빙고, 496(종목 규칙대로. 듀오·4인은 팀이 다 차야 한다)
  union all select 'finish', 'bingo12', 200, max(created_at) from bingo_submissions where player_id = p and status = 'approved' and cell < 100 having count(*) >= 25
  union all select 'finish', 'bingo27', 200, max(created_at) from bingo_submissions where player_id = p and status = 'approved' and cell >= 100 having count(*) >= 49
  union all select 'finish', '496', 200, max(at) from runs
    having (select count(*) from crew) = (case (select cat from e496) when 'duo' then 2 when 'team' then 4 else 1 end)
      and case when (select cat from e496) in ('classic', 'duo') then count(*) filter (where km >= extract(day from d)) = 31 else sum(km) >= 496 end
  -- 댓글·방명록: 남의 페이지와 사진에 쓴 것만, 하루 3개까지, 같은 곳은 하루 1번
  union all select 'comment', id::text, 10, created_at from (
    select id, created_at, row_number() over (partition by (created_at at time zone 'Asia/Seoul')::date order by created_at, id) n from (
      select distinct on ((c.created_at at time zone 'Asia/Seoul')::date, coalesce(c.page_id, c.shot_id)) c.id, c.created_at
      from bingo_comments c left join bingo_shots s on s.id = c.shot_id
      where c.player_id = p and c.page_id is distinct from p and s.player_id is distinct from p
      order by (c.created_at at time zone 'Asia/Seoul')::date, coalesce(c.page_id, c.shot_id), c.created_at) x) y where n <= 3
  -- 사진첩·GPX 올리기: 하루 1개
  union all select 'share', ref, 15, at from (
    select ref, at, row_number() over (partition by (at at time zone 'Asia/Seoul')::date order by at, ref) n from (
      select 's:' || id ref, created_at at from bingo_shots where player_id = p
      union all select 'g:' || id, created_at from bingo_gpx where player_id = p and status = 'open') x) y where n = 1
  -- 두근: 올리기는 한 주에 2개까지, 거래는 같은 두 사람이 한 달에 1번
  union all select 'sell', id::text, 20, created_at from (
    select id, created_at, row_number() over (partition by date_trunc('week', created_at at time zone 'Asia/Seoul') order by created_at, id) n from bingo_items where player_id = p) x where n <= 2
  union all select 'deal', id::text, 40, created_at from (
    select distinct on (date_trunc('month', created_at at time zone 'Asia/Seoul'), least(player_id, buyer_id), greatest(player_id, buyer_id)) id, created_at
    from bingo_items where status = 'done' and buyer_id is not null and p in (player_id, buyer_id) and player_id <> buyer_id
    order by date_trunc('month', created_at at time zone 'Asia/Seoul'), least(player_id, buyer_id), greatest(player_id, buyer_id), created_at, id) x
$$;

create or replace function public.bingo_level__sync(p uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  with e as materialized (select * from bingo_level__events(p)),
  gone as (delete from bingo_xp x where x.player_id = p and x.kind not in ('visit', 'week') and x.at > now() - interval '7 days'
    and not exists (select 1 from e where e.kind = x.kind and e.ref = x.ref))
  insert into bingo_xp (player_id, kind, ref, pts, at) select p, kind, ref, pts, at from e on conflict do nothing;
end $$;

-- 레벨 L → L+1에 L×50점. L레벨까지 모두 25×L×(L-1)점. 30레벨이 끝.
create or replace function public.bingo_level__of(xp bigint)
returns int language sql immutable set search_path = public as $$ select least(30, floor((1 + sqrt(1 + 4 * greatest(xp, 0) / 25.0::float8)) / 2)::int) $$;
-- 레벨업마다 잣밤 50개, 5·10·15…레벨에는 50개 더
create or replace function public.bingo_level__nuts(lv int)
returns int language sql immutable set search_path = public as $$ select 50 * (lv - 1) + 50 * (lv / 5) $$;

create or replace function public.bingo_level__who(p_token text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid := bingo__player(p_token);
begin
  if v is null then raise exception '로그인이 풀렸습니다. 다시 들어와 주십시오'; end if;
  insert into bingo_avatars (player_id) values (v) on conflict do nothing;
  return v;
end $$;

create or replace function public.bingo_level__mine(p uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  with t as (select coalesce(sum(pts), 0) xp from bingo_xp where player_id = p), l as (select xp, bingo_level__of(xp) lv from t)
  select jsonb_build_object('xp', l.xp, 'lv', l.lv, 'ch', a.ch, 'worn', a.worn, 'seen', a.seen,
    'nuts', greatest(0, bingo_level__nuts(l.lv) - coalesce((select sum(price) from bingo_avatar_items where player_id = p), 0)),
    'own', (select coalesce(jsonb_agg(item_id), '[]') from bingo_avatar_items where player_id = p),
    'fin', (select coalesce(jsonb_agg(ref), '[]') from bingo_xp where player_id = p and kind = 'finish'),
    'log', (select coalesce(jsonb_agg(jsonb_build_object('k', kind, 'r', ref, 'n', pts, 't', at) order by at desc), '[]') from (select * from bingo_xp where player_id = p order by at desc limit 30) x),
    'notes', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'p', c.player_id, 'shot', c.shot_id, 't', c.created_at) order by c.created_at desc), '[]')
      from (select c.* from bingo_comments c left join bingo_shots s on s.id = c.shot_id where (c.page_id = p or s.player_id = p) and c.player_id <> p order by c.created_at desc limit 30) c))
  from l, bingo_avatars a where a.player_id = p
$$;
revoke execute on function public.bingo_level__events(uuid), public.bingo_level__sync(uuid), public.bingo_level__of(bigint), public.bingo_level__nuts(int),
  public.bingo_level__who(text), public.bingo_level__mine(uuid) from public, anon, authenticated;

-- 들어올 때마다 부른다: 오늘 방문을 적고(하루 1번 5점, 한 주에 5일이면 25점 더), 장부를 맞추고, 내 것을 돌려준다
create or replace function public.bingo_level_visit(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_level__who(p_token); v_day date := (now() at time zone 'Asia/Seoul')::date; v_week text := to_char(v_day, 'IYYY-IW');
begin
  insert into bingo_xp (player_id, kind, ref, pts) values (v, 'visit', v_day::text, 5) on conflict do nothing;
  if (select count(*) from bingo_xp where player_id = v and kind = 'visit' and to_char(ref::date, 'IYYY-IW') = v_week) >= 5 then
    insert into bingo_xp (player_id, kind, ref, pts) values (v, 'week', v_week, 25) on conflict do nothing;
  end if;
  perform bingo_level__sync(v);
  return bingo_level__mine(v);
end $$;

-- 공개 현황: 캐릭터·옷·경험치, 사진마다 댓글 수
create or replace function public.bingo_level_state()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'a', (select coalesce(jsonb_agg(jsonb_build_object('p', p.id, 'ch', a.ch, 'w', coalesce(a.worn, '{}'), 'xp', coalesce(x.xp, 0), 'lv', bingo_level__of(coalesce(x.xp, 0)), 'g', coalesce(g.g, '{}')) order by p.id), '[]')
      from bingo_players p left join bingo_avatars a on a.player_id = p.id left join (select player_id, sum(pts) xp from bingo_xp group by 1) x on x.player_id = p.id
      left join (select player_id, jsonb_object_agg(ref, n) g from (select player_id, ref, max(case kind when 'finish' then 2 else 1 end) n from bingo_xp where kind in ('join', 'finish') group by 1, 2) r group by 1) g on g.player_id = p.id),  -- 기념품: 참여 1, 완주 2
    'c', (select coalesce(jsonb_object_agg(shot_id, n), '{}') from (select shot_id, count(*) n from bingo_comments where shot_id is not null group by 1) c))
$$;

create or replace function public.bingo_avatar_buy(p_token text, p_item text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_level__who(p_token); s bingo_avatar_shop; m jsonb;
begin
  perform 1 from bingo_avatars where player_id = v for update;  -- 동시에 두 번 사지 못하게
  select * into s from bingo_avatar_shop where id = p_item and slot <> 'ch' and price > 0 and ev is null;
  if not found then raise exception '살 수 없는 용품입니다'; end if;
  if exists (select 1 from bingo_avatar_items where player_id = v and item_id = s.id) then return bingo_level__mine(v); end if;
  m := bingo_level__mine(v);
  if (m->>'lv')::int < s.lv then raise exception 'Lv.%부터 살 수 있습니다', s.lv; end if;
  if (m->>'nuts')::int < s.price then raise exception '잣밤이 %개 모자랍니다', s.price - (m->>'nuts')::int; end if;
  insert into bingo_avatar_items (player_id, item_id, price) values (v, s.id, s.price);
  return bingo_level__mine(v);
end $$;

create or replace function public.bingo_avatar_save(p_token text, p_ch text, p_worn jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_level__who(p_token); m jsonb := bingo_level__mine(v); k text; i text; s bingo_avatar_shop;
begin
  select * into s from bingo_avatar_shop where id = p_ch and slot = 'ch';
  if not found then raise exception '없는 캐릭터입니다'; end if;
  if s.lv > (m->>'lv')::int and p_ch is distinct from m->>'ch' then raise exception 'Lv.%부터 고를 수 있습니다', s.lv; end if;
  if jsonb_typeof(p_worn) is distinct from 'object' then raise exception '없는 용품입니다'; end if;
  for k, i in select * from jsonb_each_text(p_worn) loop
    select * into s from bingo_avatar_shop where id = i and slot = k and slot <> 'ch';
    if not found then raise exception '없는 용품입니다'; end if;
    if s.ev is not null then
      if not (m->'fin') ? s.ev then raise exception '이벤트를 끝내야 받는 용품입니다'; end if;
    elsif s.price > 0 and not (m->'own') ? i then raise exception '먼저 사야 입을 수 있습니다'; end if;
  end loop;
  update bingo_avatars set ch = p_ch, worn = p_worn where player_id = v;
  return bingo_level__mine(v);
end $$;

create or replace function public.bingo_level_seen(p_token text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_level__who(p_token);
begin update bingo_avatars set seen = (bingo_level__mine(v)->>'lv')::int where player_id = v; end $$;

-- 댓글·방명록
create or replace function public.bingo_comment_list(p_kind text, p_target uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'p', player_id, 'b', body, 't', created_at) order by created_at desc), '[]')
  from (select * from bingo_comments where case p_kind when 'page' then page_id = p_target when 'shot' then shot_id = p_target else false end order by created_at desc limit 100) c
$$;
create or replace function public.bingo_comment_add(p_token text, p_kind text, p_target uuid, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_level__who(p_token); b text := btrim(regexp_replace(coalesce(p_body, ''), '\s+', ' ', 'g'));
begin
  if char_length(b) not between 1 and 200 then raise exception '1~200자로 적어 주십시오'; end if;
  if (select count(*) from bingo_comments where player_id = v and created_at > now() - interval '10 minutes') >= 10 then raise exception '너무 빨리 쓰고 있습니다. 잠시 뒤 다시 써 주십시오'; end if;
  if p_kind = 'page' and exists (select 1 from bingo_players where id = p_target) then insert into bingo_comments (player_id, page_id, body) values (v, p_target, b);
  elsif p_kind = 'shot' and exists (select 1 from bingo_shots where id = p_target) then insert into bingo_comments (player_id, shot_id, body) values (v, p_target, b);
  else raise exception '지워진 곳입니다'; end if;
  perform bingo_level__sync(v);
  return bingo_level__mine(v);
end $$;
-- 쓴 사람, 그 페이지·사진의 주인, 운영진이 지울 수 있다
create or replace function public.bingo_comment_delete(p_token text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo__player(p_token); c bingo_comments;
begin
  select * into c from bingo_comments where id = p_id; if not found then return; end if;
  if not bingo__is_admin(p_token) and (v is null or (v <> c.player_id and v is distinct from c.page_id and not exists (select 1 from bingo_shots where id = c.shot_id and player_id = v))) then
    raise exception '내가 쓴 글이나 내 페이지의 글만 지울 수 있습니다'; end if;
  delete from bingo_comments where id = p_id;
  perform bingo_level__sync(c.player_id);
end $$;

-- 페이지 방문자 수: 로그인한 다른 사람만, 하루 1번
create or replace function public.bingo_page_view(p_token text, p_page uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v uuid := bingo__player(p_token); d date := (now() at time zone 'Asia/Seoul')::date;
begin
  if v is not null and v <> p_page and exists (select 1 from bingo_players where id = p_page) then
    insert into bingo_page_views values (p_page, v, d) on conflict do nothing; end if;
  return (select jsonb_build_object('today', count(*) filter (where day = d), 'total', count(*)) from bingo_page_views where page_id = p_page);
end $$;

grant execute on function public.bingo_level_visit(text), public.bingo_level_state(), public.bingo_avatar_buy(text, text), public.bingo_avatar_save(text, text, jsonb), public.bingo_level_seen(text),
  public.bingo_comment_list(text, uuid), public.bingo_comment_add(text, text, uuid, text), public.bingo_comment_delete(text, uuid), public.bingo_page_view(text, uuid) to anon, authenticated;

-- 지난 활동(12월 빙고·두근 등)을 한꺼번에 적는다
do $$ declare r record; begin for r in select id from public.bingo_players loop perform public.bingo_level__sync(r.id); end loop; end $$;
