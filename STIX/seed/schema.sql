drop table if exists interactions;
drop table if exists techniques;
drop table if exists mitigations;

-- One row per technique in the attack pool (text from MITRE ATT&CK)
create table techniques (
  technique_id text primary key,          -- 'T1190'
  name         text not null,
  tactic       text not null,             -- comma-separated when a technique has several
  description  text not null,
  url          text not null
);

-- One row per mitigation in the defense catalog (text from MITRE ATT&CK)
create table mitigations (
  mitigation_id text primary key,         -- 'M1050'
  name          text not null,
  description   text not null
);

-- Engine lookup: one row per technique, target node, and linked defense.
-- Pairs come from ATT&CK "mitigates" relationships; damage values are game design.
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
