begin;

create function pg_temp.expect_failure(statement text, expected text) returns void language plpgsql as $$
begin
  execute statement;
  raise exception 'Expected SQLSTATE %', expected;
exception
  when others then
    if sqlstate <> expected then raise; end if;
end
$$;

set local role anon;
select pg_temp.expect_failure('select id from public.moderation_reports', '42501');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('profile', '00000000-0000-0000-0000-000000000002', 'spam')
$q$, '42501');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","user_metadata":{"role":"admin"}}';
insert into public.moderation_reports (target_type, target_id, reason, details) values
  ('listing', '10000000-0000-0000-0000-000000000002', 'spam', null),
  ('offer', '20000000-0000-0000-0000-000000000001', 'scam', 'Offre fictive'),
  ('profile', '00000000-0000-0000-0000-000000000002', 'other', null);

do $$
begin
  if exists (select id from public.moderation_reports) then raise exception 'Regular member can read reports'; end if;
  update public.moderation_reports set reviewed = true;
  if found then raise exception 'Regular member can review reports'; end if;
end
$$;

select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('profile', '00000000-0000-0000-0000-000000000002', 'scam')
$q$, '23505');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('profile', '00000000-0000-0000-0000-000000000001', 'spam')
$q$, '42501');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('profile', '00000000-0000-0000-0000-000000000099', 'spam')
$q$, '42501');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('listing', '10000000-0000-0000-0000-000000000003', 'spam')
$q$, '42501');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('offer', '20000000-0000-0000-0000-000000000002', 'spam')
$q$, '42501');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason, reporter_id, reviewed)
    values ('profile', '00000000-0000-0000-0000-000000000003', 'spam', '00000000-0000-0000-0000-000000000002', true)
$q$, '42501');
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason, details)
    values ('profile', '00000000-0000-0000-0000-000000000003', 'spam', repeat('a', 501))
$q$, '23514');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002","is_anonymous":true}';
select pg_temp.expect_failure($q$
  insert into public.moderation_reports (target_type, target_id, reason)
    values ('profile', '00000000-0000-0000-0000-000000000003', 'spam')
$q$, '42501');

set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000003","app_metadata":{"role":"admin"}}';
select pg_temp.expect_failure('select reporter_id from public.moderation_reports', '42501');
select pg_temp.expect_failure('update public.moderation_reports set reason = ''spam''', '42501');
select pg_temp.expect_failure('delete from public.moderation_reports', '42501');

do $$
declare updated_id uuid;
begin
  if (select count(id) from public.moderation_reports where not reviewed) <> 3 then
    raise exception 'Admin does not see all pending reports';
  end if;
  update public.moderation_reports set reviewed = true where target_type = 'offer' returning id into strict updated_id;
  update public.moderation_reports set reviewed = false where id = updated_id;
  if found then raise exception 'Admin could reopen a reviewed report'; end if;
end
$$;

rollback;
