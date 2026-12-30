-- CLASS HUB Supabase setup
-- Run in Supabase SQL Editor as project owner.

create extension if not exists pgcrypto;

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  group_name text default '',
  subject text default 'Other',
  description text default '',
  file_path text not null,
  file_name text not null,
  file_size bigint,
  uploader_id uuid not null references auth.users(id) on delete cascade,
  uploader_name text not null default 'Classmate',
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  content text not null check (char_length(content) between 1 and 2000),
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default 'Classmate',
  created_at timestamptz not null default now()
);

alter table public.assignments enable row level security;
alter table public.posts enable row level security;

drop policy if exists "Signed-in classmates can view assignments" on public.assignments;
create policy "Signed-in classmates can view assignments"
on public.assignments for select to authenticated using (true);

drop policy if exists "Students can upload their own assignments" on public.assignments;
create policy "Students can upload their own assignments"
on public.assignments for insert to authenticated with check (auth.uid() = uploader_id);

drop policy if exists "Students can update their own assignments" on public.assignments;
create policy "Students can update their own assignments"
on public.assignments for update to authenticated using (auth.uid() = uploader_id) with check (auth.uid() = uploader_id);

drop policy if exists "Students can delete their own assignments" on public.assignments;
create policy "Students can delete their own assignments"
on public.assignments for delete to authenticated using (auth.uid() = uploader_id);

drop policy if exists "Signed-in classmates can view posts" on public.posts;
create policy "Signed-in classmates can view posts"
on public.posts for select to authenticated using (true);

drop policy if exists "Students can publish their own posts" on public.posts;
create policy "Students can publish their own posts"
on public.posts for insert to authenticated with check (auth.uid() = author_id);

drop policy if exists "Students can update their own posts" on public.posts;
create policy "Students can update their own posts"
on public.posts for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);

drop policy if exists "Students can delete their own posts" on public.posts;
create policy "Students can delete their own posts"
on public.posts for delete to authenticated using (auth.uid() = author_id);

insert into storage.buckets (id, name, public, file_size_limit)
values ('class-files', 'class-files', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "Classmates can view shared class files" on storage.objects;
create policy "Classmates can view shared class files"
on storage.objects for select to authenticated
using (bucket_id = 'class-files');

drop policy if exists "Students can upload files to their own folder" on storage.objects;
create policy "Students can upload files to their own folder"
on storage.objects for insert to authenticated
with check (bucket_id = 'class-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Students can update files in their own folder" on storage.objects;
create policy "Students can update files in their own folder"
on storage.objects for update to authenticated
using (bucket_id = 'class-files' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'class-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Students can delete files in their own folder" on storage.objects;
create policy "Students can delete files in their own folder"
on storage.objects for delete to authenticated
using (bucket_id = 'class-files' and (storage.foldername(name))[1] = auth.uid()::text);

-- Extended CLASS HUB features: class profiles, events, project groups, announcements.
create table if not exists public.class_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Classmate',
  created_at timestamptz not null default now()
);

create or replace function public.class_hub_profile_on_signup()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.class_profiles (id, full_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'full_name',''), split_part(new.email,'@',1)))
  on conflict (id) do update set full_name = excluded.full_name;
  return new;
end;
$$;
drop trigger if exists class_hub_user_created on auth.users;
create trigger class_hub_user_created after insert on auth.users
for each row execute procedure public.class_hub_profile_on_signup();

-- Backfill profiles for accounts that already exist.
insert into public.class_profiles (id, full_name)
select id, coalesce(nullif(raw_user_meta_data->>'full_name',''), split_part(email,'@',1))
from auth.users on conflict (id) do nothing;

create table if not exists public.class_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  event_date date not null,
  event_time time,
  details text default '',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_by_name text not null default 'Classmate',
  created_at timestamptz not null default now()
);

create table if not exists public.project_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  subject text default '',
  members text default '',
  description text default '',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_by_name text not null default 'Classmate',
  created_at timestamptz not null default now()
);

create table if not exists public.class_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author_name text not null default 'Class representative',
  created_at timestamptz not null default now()
);

alter table public.class_profiles enable row level security;
alter table public.class_events enable row level security;
alter table public.project_groups enable row level security;
alter table public.class_announcements enable row level security;

drop policy if exists "Classmates can view member profiles" on public.class_profiles;
create policy "Classmates can view member profiles" on public.class_profiles for select to authenticated using (true);
drop policy if exists "Students can update own profile" on public.class_profiles;
create policy "Students can update own profile" on public.class_profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Classmates can view events" on public.class_events;
create policy "Classmates can view events" on public.class_events for select to authenticated using (true);
drop policy if exists "Signed-in students can add events" on public.class_events;
create policy "Signed-in students can add events" on public.class_events for insert to authenticated with check (auth.uid() = created_by);

drop policy if exists "Classmates can view groups" on public.project_groups;
create policy "Classmates can view groups" on public.project_groups for select to authenticated using (true);
drop policy if exists "Signed-in students can create groups" on public.project_groups;
create policy "Signed-in students can create groups" on public.project_groups for insert to authenticated with check (auth.uid() = created_by);

drop policy if exists "Classmates can view announcements" on public.class_announcements;
create policy "Classmates can view announcements" on public.class_announcements for select to authenticated using (true);

-- Announcements are intentionally read-only from the student website.
-- The class representative can publish them from the Supabase SQL editor until an admin-role UI is configured.

insert into public.class_announcements (title, body, author_name)
select 'Welcome to CLASS HUB', 'Use this private workspace to share finished assignments, coordinate project groups, check class deadlines and discuss your work respectfully.', 'Class representative'
where not exists (select 1 from public.class_announcements);

-- Example: publish a class notice from the SQL Editor (edit the text first):
-- insert into public.class_announcements (title, body, author_name)
-- values ('Assignment submission reminder', 'Please upload your completed project before the agreed deadline.', 'Class representative');

-- CLASS HUB: allow signed-in students to post announcements from website
drop policy if exists "Signed-in students can post announcements" on public.class_announcements;
create policy "Signed-in students can post announcements"
on public.class_announcements for insert to authenticated with check (true);
