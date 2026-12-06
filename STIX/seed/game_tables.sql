-- ---------------------------------------------------------------------------
-- Default game state: a single row holding the starting state for every run.
-- POST /api/runs copies this into game_runs, then draws the first wave's attacks.
-- ---------------------------------------------------------------------------
create table if not exists default_game_state (
  id    int   primary key default 1 check (id = 1),   -- guarantees exactly one row
  state jsonb not null
);

insert into default_game_state (id, state) values (1, '{
  "wave": 1,
  "points": 15,
  "netHealth": 20,
  "maxNetHealth": 20,
  "intensity": 1.0,
  "nodes": {
    "edge":        { "owned": 1 },
    "api_gateway": { "owned": 1 },
    "compute":     { "owned": 1 },
    "iam":         { "owned": 1 },
    "storage":     { "owned": 1 },
    "database":    { "owned": 1 },
    "logging":     { "owned": 1 }
  },
  "defenses": [],
  "completedAttacks": [],
  "incomingAttacks": []
}')
on conflict (id) do update set state = excluded.state;

-- ---------------------------------------------------------------------------
-- Current game state: one row per run. The run's id is stored in the player's
-- cookie. Every route handler loads this row, passes state to the engine, and
-- writes the returned state back.
-- ---------------------------------------------------------------------------
create table if not exists game_runs (
  id         uuid        primary key default gen_random_uuid(),
  state      jsonb       not null,
  status     text        not null default 'active' check (status in ('active', 'ended')),
  started_at timestamptz not null default now(),       -- set by the server, used for run time
  ended_at   timestamptz,                              -- set when net health reaches 0
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Leaderboard: one entry per finished run. Top 10 is a query (order + limit),
-- not a table limit. time_seconds is computed on the server from the run's
-- started_at and ended_at, never sent by the browser.
-- ---------------------------------------------------------------------------
create table if not exists leaderboard (
  id           bigint      generated always as identity primary key,
  run_id       uuid        not null unique references game_runs (id) on delete cascade,
  name         text        not null check (name ~ '^[A-Z]{3}$'),
  wave         int         not null check (wave >= 0),
  time_seconds int         not null check (time_seconds >= 0),
  created_at   timestamptz not null default now()
);

create index if not exists leaderboard_rank_idx
  on leaderboard (wave desc, time_seconds asc);

-- ---------------------------------------------------------------------------
-- Row Level Security: on for every table, with no public policies. The browser's
-- anon key can't read or write anything directly; only the route handlers, using
-- the service role key on the server, can.
-- ---------------------------------------------------------------------------
alter table default_game_state enable row level security;
alter table game_runs          enable row level security;
alter table leaderboard        enable row level security;
alter table techniques         enable row level security;
alter table mitigations        enable row level security;
alter table interactions       enable row level security;