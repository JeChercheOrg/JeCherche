create role anon;
create role authenticated;
create role service_role;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.jwt() returns jsonb language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true), '')::jsonb
$$;
create function auth.uid() returns uuid language sql stable as $$
  select (auth.jwt() ->> 'sub')::uuid
$$;
grant usage on schema auth to anon, authenticated;

create table public.listings (id uuid primary key, user_id uuid not null, status text not null);
create table public.responses (id uuid primary key, listing_id uuid not null, user_id uuid not null);
create table public.profiles (id uuid primary key);
grant select on public.listings, public.responses, public.profiles to authenticated;
alter table public.listings enable row level security;
alter table public.responses enable row level security;
alter table public.profiles enable row level security;
create policy listing_reads on public.listings for select to authenticated using (true);
create policy offer_reads on public.responses for select to authenticated using (true);
create policy profile_reads on public.profiles for select to authenticated using (true);

insert into auth.users (id) values
  ('00000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000003');
insert into public.profiles select id from auth.users;
insert into public.listings values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'active'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'found'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'hidden');
insert into public.responses values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003');

alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
