begin;

create table public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('listing', 'offer', 'profile')),
  -- Keep the reference after content is removed; do not copy the content.
  target_id uuid not null,
  reason text not null check (reason in ('illegal', 'scam', 'duplicate', 'spam', 'other')),
  details text check (char_length(details) between 1 and 500),
  created_at timestamptz not null default now(),
  reviewed boolean not null default false,
  unique (reporter_id, target_type, target_id)
);

create index moderation_reports_pending_idx on public.moderation_reports (created_at, id)
  where not reviewed;

alter table public.moderation_reports enable row level security;

revoke all on table public.moderation_reports from public, anon, authenticated, service_role;
grant insert (target_type, target_id, reason, details) on table public.moderation_reports to authenticated;
grant select (id, target_type, target_id, reason, details, created_at, reviewed)
  on table public.moderation_reports to authenticated;
grant update (reviewed) on table public.moderation_reports to authenticated;

create policy "Signed-in members can report eligible targets"
  on public.moderation_reports for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and case target_type
      when 'listing' then exists (
        select 1 from public.listings l
        where l.id = moderation_reports.target_id and l.user_id <> (select auth.uid())
          and l.status in ('active', 'found')
      )
      when 'offer' then exists (
        select 1 from public.responses r join public.listings l on l.id = r.listing_id
        where r.id = moderation_reports.target_id and r.user_id <> (select auth.uid())
          and l.user_id = (select auth.uid())
      )
      when 'profile' then exists (
        select 1 from public.profiles p
        where p.id = moderation_reports.target_id and p.id <> (select auth.uid())
      )
      else false
    end
  );

create policy "Admins can see reports"
  on public.moderation_reports for select to authenticated
  using (
    (select auth.uid()) is not null
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create policy "Admins can mark pending reports reviewed"
  on public.moderation_reports for update to authenticated
  using (
    not reviewed and (select auth.uid()) is not null
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    reviewed and (select auth.uid()) is not null
    and (select auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

commit;