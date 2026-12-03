-- Duo: initial schema. One couple, two users. RLS on every table.
-- Run in Supabase: SQL Editor > paste this file > Run (or `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  couple_id uuid not null references public.couples (id) on delete cascade,
  person text not null unique check (person in ('yoel', 'shirelle')),
  display_name text not null check (char_length(display_name) between 1 and 40),
  accent_color text not null default 'vert'
    check (accent_color in ('vert', 'lavande', 'peche', 'ciel', 'beurre', 'rose')),
  photo_path text,
  created_at timestamptz not null default now()
);

create table public.couple_photos (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  photo_path text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null default 'chat' check (kind in ('chat', 'rewrite')),
  title text,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  sources jsonb,
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

create table public.memory_summaries (
  user_id uuid primary key references auth.users (id) on delete cascade,
  summary text not null default '',
  updated_at timestamptz not null default now()
);

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topic text not null check (char_length(topic) between 1 and 200),
  status text not null default 'open' check (status in ('open', 'shared', 'private', 'resolved')),
  created_at timestamptz not null default now()
);

create table public.dispute_inputs (
  id uuid primary key default gen_random_uuid(),
  dispute_id uuid not null references public.disputes (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  raw_text text,
  own_summary jsonb,
  share_choice text not null default 'pending' check (share_choice in ('pending', 'share', 'keep_private')),
  updated_at timestamptz not null default now(),
  unique (dispute_id, user_id)
);

create table public.dispute_syntheses (
  dispute_id uuid primary key references public.disputes (id) on delete cascade,
  content jsonb not null,
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  title text not null,
  youtube_url text not null,
  youtube_id text not null,
  created_at timestamptz not null default now()
);

create table public.course_passages (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  start_seconds int not null check (start_seconds >= 0),
  title text not null,
  idea text not null,
  tags text[] not null default '{}'
);

-- ---------------------------------------------------------------------------
-- Helpers (security definer so policies can look up the caller's couple
-- without recursive RLS on profiles)
-- ---------------------------------------------------------------------------

create or replace function public.my_couple_id()
returns uuid
language sql stable security definer set search_path = public
as $$ select couple_id from public.profiles where id = auth.uid() $$;

create or replace function public.is_couple_member(cid uuid)
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and couple_id = cid) $$;

revoke all on function public.my_couple_id() from public, anon;
revoke all on function public.is_couple_member(uuid) from public, anon;
grant execute on function public.my_couple_id() to authenticated;
grant execute on function public.is_couple_member(uuid) to authenticated;

-- What the partner may know about a dispute: whether each person wrote and
-- what they chose, never the content.
create or replace function public.dispute_progress(did uuid)
returns table (user_id uuid, has_written boolean, share_choice text)
language sql stable security definer set search_path = public
as $$
  select i.user_id, coalesce(length(i.raw_text), 0) > 0, i.share_choice
  from public.dispute_inputs i
  join public.disputes d on d.id = i.dispute_id
  where i.dispute_id = did and public.is_couple_member(d.couple_id)
$$;
revoke all on function public.dispute_progress(uuid) from public, anon;
grant execute on function public.dispute_progress(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.couples enable row level security;
alter table public.profiles enable row level security;
alter table public.couple_photos enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.memory_summaries enable row level security;
alter table public.disputes enable row level security;
alter table public.dispute_inputs enable row level security;
alter table public.dispute_syntheses enable row level security;
alter table public.courses enable row level security;
alter table public.course_passages enable row level security;

-- anon gets nothing at all
revoke all on all tables in schema public from anon;

-- couples
create policy couples_select on public.couples for select to authenticated
  using (public.is_couple_member(id));

-- profiles: both read, each edits only a few of their own columns
create policy profiles_select on public.profiles for select to authenticated
  using (public.is_couple_member(couple_id));
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (display_name, accent_color, photo_path) on public.profiles to authenticated;

-- couple_photos
create policy couple_photos_all on public.couple_photos for all to authenticated
  using (public.is_couple_member(couple_id))
  with check (public.is_couple_member(couple_id));

-- conversations / messages / memory: owner only
create policy conversations_owner on public.conversations for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy messages_owner on public.messages for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid())
  );

create policy memory_owner on public.memory_summaries for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- disputes: couple members
create policy disputes_select on public.disputes for select to authenticated
  using (public.is_couple_member(couple_id));
create policy disputes_insert on public.disputes for insert to authenticated
  with check (public.is_couple_member(couple_id) and created_by = auth.uid());
create policy disputes_update on public.disputes for update to authenticated
  using (public.is_couple_member(couple_id)) with check (public.is_couple_member(couple_id));

-- dispute_inputs: author only (the partner never reads raw text or own summary)
create policy dispute_inputs_owner on public.dispute_inputs for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.disputes d where d.id = dispute_id and public.is_couple_member(d.couple_id))
  );

-- dispute_syntheses: read by members, written only by the server (service role)
create policy dispute_syntheses_select on public.dispute_syntheses for select to authenticated
  using (exists (select 1 from public.disputes d where d.id = dispute_id and public.is_couple_member(d.couple_id)));

-- courses / passages: couple members
create policy courses_all on public.courses for all to authenticated
  using (public.is_couple_member(couple_id)) with check (public.is_couple_member(couple_id));
create policy course_passages_all on public.course_passages for all to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and public.is_couple_member(c.couple_id)))
  with check (exists (select 1 from public.courses c where c.id = course_id and public.is_couple_member(c.couple_id)));

-- ---------------------------------------------------------------------------
-- Storage: private bucket "photos", files under "<couple_id>/..."
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do update set public = false;

create policy photos_select on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = public.my_couple_id()::text);
create policy photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = public.my_couple_id()::text);
create policy photos_update on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = public.my_couple_id()::text);
create policy photos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = public.my_couple_id()::text);
