create table if not exists tutorial_state (
  id    int   primary key default 1 check (id = 1),   -- guarantees exactly one row
  state jsonb not null
);

insert into tutorial_state (id, state)
select 1, jsonb_set(state, '{incomingAttacks}', '["T1078", "T1190"]')
from default_game_state
where id = 1
on conflict (id) do update set state = excluded.state;

alter table tutorial_state enable row level security;
