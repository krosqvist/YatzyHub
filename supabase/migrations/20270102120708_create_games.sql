create table public.games (
  id uuid primary key default gen_random_uuid(),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6}$'),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished', 'forfeited')),
  current_seat smallint not null default 0 check (current_seat between 0 and 4),
  dice smallint[] not null default '{}' check (
    cardinality(dice) in (0, 5) and dice <@ array[1, 2, 3, 4, 5, 6]::smallint[]
  ),
  rolls_left smallint not null default 3 check (rolls_left between 0 and 3),
  version integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.game_players (
  game_id uuid not null references public.games (id) on delete cascade,
  seat smallint not null check (seat between 0 and 4),
  user_id uuid references public.profiles (id) on delete set null,
  scores jsonb not null default '{}',
  wants_to_end boolean not null default false,
  primary key (game_id, seat),
  unique (game_id, user_id)
);

create index game_players_user_id_idx on public.game_players (user_id);

create function private.is_game_member(target_game uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.game_players
    where game_id = target_game and user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_game_member(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_game_member(uuid) to authenticated;

alter table public.games enable row level security;
alter table public.game_players enable row level security;

create policy "Players can read their games"
  on public.games for select to authenticated
  using (private.is_game_member(id));

create policy "Players can read everyone in their games"
  on public.game_players for select to authenticated
  using (private.is_game_member(game_id));

revoke all on public.games, public.game_players from anon, authenticated;
grant select on public.games, public.game_players to authenticated;

grant select, insert, update, delete on public.games, public.game_players to service_role;