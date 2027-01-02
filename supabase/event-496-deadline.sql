-- 496 기록 접수 마감을 2월 1일 밤 12시로(1월에 달린 기록만). 표와 기록은 건드리지 않고 함수 2개만 바꾼다.
create or replace function public.bingo_496_add(p_token text, p_rows jsonb, p_photos text[])
returns int language plpgsql security definer set search_path = public as $$
declare v uuid := bingo_496__me(p_token, false); r record; v_n int := 0; p text;
begin
  if now() >= timestamptz '2027-02-02 00:00:00+09' then raise exception '기록 접수는 2월 1일 밤 12시에 마감됐습니다'; end if;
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
  if now() >= timestamptz '2027-02-02 00:00:00+09' then raise exception '기록 접수가 끝나 지울 수 없습니다'; end if;
  delete from bingo_496_records where id = p_record and player_id = v;
  if not found then raise exception '내 기록만 지울 수 있습니다'; end if;
end $$;
