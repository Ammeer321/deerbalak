create extension if not exists pgcrypto;

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9]{5}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  created_at timestamptz not null default now()
);

create table if not exists public.room_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null default 'لاعب',
  joined_at timestamptz not null default now(),
  unique(room_id, user_id)
);

create table if not exists public.leaderboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'لاعب ديربالك',
  total_score integer not null default 0 check (total_score >= 0),
  updated_at timestamptz not null default now()
);

create index if not exists room_players_room_id_idx on public.room_players(room_id);
create index if not exists rooms_code_status_idx on public.rooms(code, status);
create index if not exists rooms_host_id_idx on public.rooms(host_id);
create index if not exists room_players_user_id_idx on public.room_players(user_id);
create index if not exists leaderboard_score_idx on public.leaderboard(total_score desc);

alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.leaderboard enable row level security;

create policy "rooms_select_authenticated" on public.rooms for select to authenticated using (true);
create policy "rooms_insert_host" on public.rooms for insert to authenticated with check ((select auth.uid()) = host_id);
create policy "rooms_update_host" on public.rooms for update to authenticated using ((select auth.uid()) = host_id) with check ((select auth.uid()) = host_id);
create policy "rooms_delete_host" on public.rooms for delete to authenticated using ((select auth.uid()) = host_id);

create policy "room_players_select_authenticated" on public.room_players for select to authenticated using (true);
create policy "room_players_insert_self" on public.room_players for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "room_players_update_self" on public.room_players for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "room_players_delete_self" on public.room_players for delete to authenticated using ((select auth.uid()) = user_id);

create policy "leaderboard_read_all" on public.leaderboard for select to anon, authenticated using (true);
create policy "leaderboard_insert_self" on public.leaderboard for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "leaderboard_update_self" on public.leaderboard for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select on public.rooms to authenticated;
grant insert, update, delete on public.rooms to authenticated;
grant select, insert, update, delete on public.room_players to authenticated;
grant select on public.leaderboard to anon, authenticated;
grant insert, update on public.leaderboard to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.rooms;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.room_players;
exception when duplicate_object then null; when undefined_object then null; end $$;
