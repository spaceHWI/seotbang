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
