-- RLS va trigger sinovlari. Ishga tushirish: supabase/tests/README.md
-- Har bir tekshiruv muvaffaqiyatsiz bo'lsa, xato bilan to'xtaydi.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@test.uz', '{"full_name":"User A","preferred_locale":"ru"}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@test.uz', '{"full_name":"Admin B"}'),
  ('00000000-0000-0000-0000-00000000000c', 'c@test.uz', '{}');
update public.profiles set role = 'admin' where email = 'b@test.uz';

create or replace function pg_temp.as_user(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', uid::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  execute 'set local role authenticated';
end $$;

create or replace function pg_temp.check(cond boolean, label text) returns void language plpgsql as $$
begin
  if not cond then raise exception 'FAIL: %', label; end if;
  raise notice 'ok: %', label;
end $$;

-- 1. Trigger profil yaratdi, til meta'dan olindi
select pg_temp.check((select preferred_locale from public.profiles where email = 'a@test.uz') = 'ru', 'profile created with locale');

-- 2. Anon faqat faol tariflarni ko'radi
set local role anon;
select pg_temp.check((select count(*) from public.plans) = 3, 'anon sees active plans');
select pg_temp.check((select count(*) from public.profiles) = 0, 'anon sees no profiles');
reset role;

-- 3. Service role murojaat yozadi (server action yo'li)
set local role service_role;
insert into public.support_tickets (id, user_id, type, name, email, subject, message, ip_hash)
values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'bug', 'User A', 'a@test.uz', 'Mic broken', 'Microphone does not work at all', 'ipA'),
       ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000c', 'question', 'User C', 'c@test.uz', 'Hello', 'Question from user C here', 'ipC');
reset role;

-- 4. Foydalanuvchi A
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.check((select count(*) from public.profiles) = 1, 'A sees only own profile');
select pg_temp.check((select count(*) from public.support_tickets) = 1, 'A sees only own ticket');
update public.profiles set full_name = 'User A2' where id = auth.uid();
select pg_temp.check((select full_name from public.profiles where id = auth.uid()) = 'User A2', 'A updates own name');
insert into public.support_messages (ticket_id, author_id, body) values ('10000000-0000-0000-0000-000000000001', auth.uid(), 'more info');
select pg_temp.check(true, 'A replies to own ticket');
select pg_temp.check((select count(*) from public.audit_logs) = 0, 'A cannot read audit');
reset role;

do $$ begin
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  set local role authenticated;
  begin
    update public.profiles set role = 'admin' where id = auth.uid();
    raise exception 'FAIL: A escalated role';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
    raise notice 'ok: A cannot change own role (%)', sqlerrm;
  end;
  begin
    insert into public.support_tickets (type, name, email, subject, message) values ('bug', 'xx', 'a@test.uz', 'abc', 'direct insert attempt');
    raise exception 'FAIL: direct ticket insert allowed';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
    raise notice 'ok: direct ticket insert blocked';
  end;
  begin
    insert into public.support_messages (ticket_id, author_id, body) values ('10000000-0000-0000-0000-000000000002', auth.uid(), 'intrude');
    raise exception 'FAIL: A wrote to C ticket';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
    raise notice 'ok: A cannot write to C ticket';
  end;
  begin
    insert into public.support_messages (ticket_id, author_id, body, is_staff) values ('10000000-0000-0000-0000-000000000001', auth.uid(), 'fake staff', true);
    raise exception 'FAIL: A posed as staff';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
    raise notice 'ok: A cannot pose as staff';
  end;
  begin
    update public.plans set price_monthly = 1 where code = 'pro';
    if found then raise exception 'FAIL: A changed plan'; end if;
    raise notice 'ok: A cannot change plans';
  end;
end $$;
reset role;

-- 5. Admin B
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.check((select count(*) from public.profiles) = 3, 'admin sees all profiles');
select pg_temp.check((select count(*) from public.support_tickets) = 2, 'admin sees all tickets');
update public.profiles set role = 'support' where email = 'c@test.uz';
select pg_temp.check((select role from public.profiles where email = 'c@test.uz') = 'support', 'admin changes role');
insert into public.audit_logs (actor_id, action, target) values (auth.uid(), 'user.role_changed', 'c');
select pg_temp.check((select count(*) from public.audit_logs) = 1, 'admin writes + reads audit');
update public.support_tickets set status = 'in_progress' where id = '10000000-0000-0000-0000-000000000001';
select pg_temp.check((select status from public.support_tickets where id = '10000000-0000-0000-0000-000000000001') = 'in_progress', 'admin updates ticket');
reset role;

-- 6. DB rate limit: 6-murojaat rad etiladi
set local role service_role;
insert into public.support_tickets (type, name, email, subject, message, ip_hash)
select 'other', 'Spam', 's@test.uz', 'sub' || g, 'message number ' || g, 'ipX' from generate_series(1, 5) g;
do $$ begin
  begin
    insert into public.support_tickets (type, name, email, subject, message, ip_hash) values ('other', 'Spam', 's@test.uz', 'sub6', 'message number 6', 'ipX');
    raise exception 'FAIL: rate limit not enforced';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
    raise notice 'ok: DB rate limit (%)', sqlerrm;
  end;
end $$;
reset role;

-- 7. Narx valyutasiz bo'lishi mumkin emas
do $$ begin
  begin
    update public.plans set price_monthly = 9.99, currency = null where code = 'pro';
    raise exception 'FAIL: price without currency';
  exception when check_violation then raise notice 'ok: price requires currency';
  end;
end $$;

rollback;
