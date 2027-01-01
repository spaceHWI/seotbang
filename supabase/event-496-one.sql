-- 496 참가 신청을 한 사람 한 종목으로. 표와 이미 들어온 신청은 건드리지 않고 함수 2개만 바꾼다.
create or replace function public.bingo_496_join(p_token text, p_cats text[])
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, true); v_cats text[];
begin
  select array_agg(c order by c) into v_cats from (select distinct unnest(p_cats) c) x;
  if v_cats is null or not v_cats <@ array['classic','mile','duo','team'] then raise exception '종목을 골라 주십시오'; end if;
  if cardinality(v_cats) > 1 then raise exception '종목은 하나만 신청할 수 있습니다'; end if;
  insert into bingo_496_entries (player_id, cats) values (v, v_cats)
  on conflict (player_id) do update set cats = excluded.cats;
  if not 'duo' = any(v_cats) then perform bingo_496__leave(v, 'duo'); end if;
  if not 'team' = any(v_cats) then perform bingo_496__leave(v, 'team'); end if;
end $$;

create or replace function public.bingo_496_team_join(p_token text, p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, true); t bingo_496_teams;
begin
  select * into t from bingo_496_teams where code = upper(btrim(coalesce(p_code, ''))) for update;
  if not found then raise exception '맞는 팀이 없습니다. 코드를 다시 확인해 주십시오'; end if;
  if exists (select 1 from bingo_496_members where player_id = v and team_id = t.id) then return; end if;
  if exists (select 1 from bingo_496_members where player_id = v) then raise exception '이미 다른 팀에 있습니다. 그 팀에서 나온 뒤 합류할 수 있습니다'; end if;
  if (select count(*) from bingo_496_members where team_id = t.id) >= (case t.kind when 'duo' then 2 else 4 end) then raise exception '이미 다 찬 팀입니다'; end if;
  insert into bingo_496_entries (player_id, cats) values (v, array[t.kind])
  on conflict (player_id) do update set cats = excluded.cats;
  insert into bingo_496_members (player_id, kind, team_id) values (v, t.kind, t.id);
end $$;
