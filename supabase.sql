-- 《歪果 Why Go?》專屬邀請函票號：依序 0001、0002…，同一個信箱永遠同一個號碼
-- 貼到 Supabase 的 SQL Editor，按 Run 一次即可。
create table if not exists tickets (
  no         int primary key,
  email      text unique not null,
  name       text,
  created_at timestamptz default now(),
  last_at    timestamptz default now(),
  times      int default 1
);
alter table tickets enable row level security;   -- 外人無法直接讀取名單，只能透過下面的函式領號

create or replace function get_ticket(p_email text, p_name text)
returns text language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email)); n int;
begin
  if e is null or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'bad email'; end if;
  perform pg_advisory_xact_lock(114);              -- 同時很多人登記時排隊，號碼不重複
  select no into n from tickets where email = e;
  if found then
    update tickets set last_at = now(), times = times + 1 where email = e;
  else
    select coalesce(max(no), 0) + 1 into n from tickets;
    insert into tickets(no, email, name) values (n, e, left(coalesce(p_name, ''), 60));
  end if;
  return lpad(n::text, 4, '0');
end $$;

revoke all on function get_ticket(text, text) from public;
grant execute on function get_ticket(text, text) to anon;
-- 更新：記錄每個信箱是否已寄過邀請函，避免重複寄信浪費 EmailJS 額度
-- 貼到 Supabase 的 SQL Editor，按 Run 一次即可（不會影響已發出的號碼）。
alter table tickets add column if not exists sent_at timestamptz;

create or replace function claim_ticket(p_email text, p_name text)
returns json language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email)); n int; s timestamptz;
begin
  if e is null or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'bad email'; end if;
  perform pg_advisory_xact_lock(114);
  select no, sent_at into n, s from tickets where email = e;
  if found then
    update tickets set last_at = now(), times = times + 1 where email = e;
  else
    select coalesce(max(no), 0) + 1 into n from tickets;
    insert into tickets(no, email, name) values (n, e, left(coalesce(p_name, ''), 60));
  end if;
  return json_build_object('no', lpad(n::text, 4, '0'), 'sent', s is not null);
end $$;

create or replace function mark_sent(p_email text)
returns void language sql security definer set search_path = public as $$
  update tickets set sent_at = now() where email = lower(trim(p_email)) and sent_at is null;
$$;

revoke all on function claim_ticket(text, text) from public;
revoke all on function mark_sent(text) from public;
grant execute on function claim_ticket(text, text) to anon;
grant execute on function mark_sent(text) to anon;
