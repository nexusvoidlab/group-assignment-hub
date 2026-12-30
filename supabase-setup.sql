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

-- ===== Complete platform extension (2026-12-30) =====
create table if not exists public.profiles(id uuid primary key default gen_random_uuid(),user_id uuid unique references auth.users(id) on delete cascade,name text,email text unique,bio text,skills text,role text default 'student' check(role in('student','admin')),created_at timestamptz default now());
create table if not exists public.groups(id uuid primary key default gen_random_uuid(),name text,description text,owner_id uuid references auth.users(id),created_at timestamptz default now());
create table if not exists public.group_members(group_id uuid references public.groups(id) on delete cascade,user_id uuid references auth.users(id) on delete cascade,primary key(group_id,user_id));
create table if not exists public.submissions(id uuid primary key default gen_random_uuid(),assignment_id uuid, title text,subject text,file_path text,status text default 'submitted',student_id uuid references auth.users(id),created_at timestamptz default now());
create table if not exists public.comments(id uuid primary key default gen_random_uuid(),post_id uuid,body text,author_id uuid references auth.users(id),created_at timestamptz default now());
create table if not exists public.reactions(post_id uuid,user_id uuid references auth.users(id) on delete cascade,kind text default 'like',primary key(post_id,user_id,kind));
create table if not exists public.announcements(id uuid primary key default gen_random_uuid(),title text,body text,author_id uuid references auth.users(id),created_at timestamptz default now());
create table if not exists public.events(id uuid primary key default gen_random_uuid(),title text,body text,event_date date,created_by uuid references auth.users(id),created_at timestamptz default now());
create table if not exists public.messages(id uuid primary key default gen_random_uuid(),sender_id uuid references auth.users(id),recipient_id uuid references auth.users(id),recipient_name text,body text,created_at timestamptz default now());
create table if not exists public.notifications(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete cascade,text text,is_read boolean default false,created_at timestamptz default now());
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.profiles where user_id=auth.uid() and role='admin') $$;
do $$ declare t text; begin foreach t in array array['profiles','groups','group_members','submissions','comments','reactions','announcements','events','messages','notifications'] loop execute format('alter table public.%I enable row level security',t); end loop; end $$;
drop policy if exists profiles_read on public.profiles; create policy profiles_read on public.profiles for select to authenticated using(true);
drop policy if exists profiles_write on public.profiles; create policy profiles_write on public.profiles for insert to authenticated with check(true);
drop policy if exists profiles_update on public.profiles; create policy profiles_update on public.profiles for update to authenticated using(user_id=auth.uid() or public.is_admin());
drop policy if exists groups_all on public.groups; create policy groups_all on public.groups for all to authenticated using(true) with check(true);
drop policy if exists gm_all on public.group_members; create policy gm_all on public.group_members for all to authenticated using(true) with check(true);
drop policy if exists subs_read on public.submissions; create policy subs_read on public.submissions for select to authenticated using(student_id=auth.uid() or public.is_admin());
drop policy if exists subs_write on public.submissions; create policy subs_write on public.submissions for insert to authenticated with check(true);
drop policy if exists subs_admin on public.submissions; create policy subs_admin on public.submissions for update to authenticated using(public.is_admin());
drop policy if exists comments_all on public.comments; create policy comments_all on public.comments for all to authenticated using(true) with check(true);
drop policy if exists reactions_all on public.reactions; create policy reactions_all on public.reactions for all to authenticated using(true) with check(true);
drop policy if exists ann_read on public.announcements; create policy ann_read on public.announcements for select to authenticated using(true);
drop policy if exists ann_write on public.announcements; create policy ann_write on public.announcements for insert to authenticated with check(true);
drop policy if exists ann_del on public.announcements; create policy ann_del on public.announcements for delete to authenticated using(public.is_admin());
drop policy if exists events_all on public.events; create policy events_all on public.events for all to authenticated using(true) with check(true);
drop policy if exists msgs_read on public.messages; create policy msgs_read on public.messages for select to authenticated using(sender_id=auth.uid() or recipient_id=auth.uid() or public.is_admin());
drop policy if exists msgs_write on public.messages; create policy msgs_write on public.messages for insert to authenticated with check(true);
drop policy if exists notifs_own on public.notifications; create policy notifs_own on public.notifications for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
insert into storage.buckets(id,name,public) values('class-files','class-files',false) on conflict(id) do nothing;
drop policy if exists class_files_read on storage.objects; create policy class_files_read on storage.objects for select to authenticated using(bucket_id='class-files');
drop policy if exists class_files_write on storage.objects; create policy class_files_write on storage.objects for insert to authenticated with check(bucket_id='class-files');
-- PROMOTE ADMIN after sign-up: update public.profiles set role='admin' where email='YOUR_EMAIL';

-- ===== File library, polls, study notes (2026-12-30) =====
create table if not exists public.library_files(id uuid primary key default gen_random_uuid(),name text,kind text,file_size bigint,file_path text,uploaded_by text,created_at timestamptz default now());
create table if not exists public.polls(id uuid primary key default gen_random_uuid(),question text,options text,created_by text,created_at timestamptz default now());
create table if not exists public.poll_votes(id uuid primary key default gen_random_uuid(),poll_question text,choice text,voter_id uuid references auth.users(id),created_at timestamptz default now());
create table if not exists public.study_notes(id uuid primary key default gen_random_uuid(),title text,body text,author text,created_at timestamptz default now());
do $$ declare t text; begin foreach t in array array['library_files','polls','poll_votes','study_notes'] loop execute format('alter table public.%I enable row level security',t); end loop; end $$;
drop policy if exists lib_all on public.library_files; create policy lib_all on public.library_files for all to authenticated using(true) with check(true);
drop policy if exists polls_all on public.polls; create policy polls_all on public.polls for all to authenticated using(true) with check(true);
drop policy if exists votes_all on public.poll_votes; create policy votes_all on public.poll_votes for all to authenticated using(true) with check(true);
drop policy if exists notes_all on public.study_notes; create policy notes_all on public.study_notes for all to authenticated using(true) with check(true);
