drop table if exists interactions;
drop table if exists techniques;
drop table if exists mitigations;

create table techniques (
  technique_id text primary key,
  name         text not null,
  tactic       text not null,
  description  text not null,
  url          text not null
);

create table mitigations (
  mitigation_id text primary key,         
  name          text not null,
  description   text not null
);

create table interactions (
  technique_id   text not null references techniques (technique_id),
  target_node    text not null check (target_node in
                   ('edge', 'api_gateway', 'compute', 'iam', 'storage', 'database', 'logging')),
  base_damage    int  not null check (base_damage > 0),
  mitigation_id  text not null references mitigations (mitigation_id),
  defense_damage int  not null check (defense_damage > 0),
  primary key (technique_id, target_node, mitigation_id),
  check (defense_damage < base_damage)
);
