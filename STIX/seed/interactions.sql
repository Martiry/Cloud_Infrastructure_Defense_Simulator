insert into interactions (technique_id, target_node, base_damage, mitigation_id, defense_damage) values
  -- T1190 Exploit Public-Facing Application
  ('T1190',     'api_gateway', 6, 'M1050', 2),  -- Exploit Protection
  ('T1190',     'api_gateway', 6, 'M1035', 4),  -- Limit Access to Resource Over Network
  ('T1190',     'edge',        4, 'M1037', 2),  -- Filter Network Traffic
  ('T1190',     'edge',        4, 'M1030', 3),  -- Network Segmentation
  ('T1190',     'database',    2, 'M1026', 1),  -- Privileged Account Management

  -- T1078 Valid Accounts
  ('T1078',     'iam',         7, 'M1032', 2),  -- Multi-factor Authentication
  ('T1078',     'iam',         7, 'M1026', 3),  -- Privileged Account Management
  ('T1078',     'iam',         7, 'M1018', 3),  -- User Account Management
  ('T1078',     'api_gateway', 3, 'M1013', 2),  -- Application Developer Guidance

  -- T1059 Command and Scripting Interpreter
  ('T1059',     'compute',     6, 'M1038', 2),  -- Execution Prevention
  ('T1059',     'compute',     6, 'M1042', 3),  -- Disable or Remove Feature or Program
  ('T1059',     'iam',         3, 'M1026', 2),  -- Privileged Account Management

  -- T1552.005 Cloud Instance Metadata API
  ('T1552.005', 'compute',     6, 'M1042', 2),  -- Disable or Remove Feature or Program
  ('T1552.005', 'api_gateway', 3, 'M1035', 2),  -- Limit Access to Resource Over Network

  -- T1606 Forge Web Credentials
  ('T1606',     'iam',         7, 'M1026', 2),  -- Privileged Account Management
  ('T1606',     'iam',         7, 'M1018', 3),  -- User Account Management
  ('T1606',     'logging',     2, 'M1047', 1),  -- Audit

  -- T1040 Network Sniffing
  ('T1040',     'edge',        4, 'M1030', 2),  -- Network Segmentation
  ('T1040',     'database',    3, 'M1041', 2),  -- Encrypt Sensitive Information

  -- T1685 Disable or Modify Tools
  ('T1685',     'logging',     6, 'M1054', 2),  -- Software Configuration
  ('T1685',     'logging',     6, 'M1022', 3),  -- Restrict File and Directory Permissions
  ('T1685',     'iam',         3, 'M1018', 2),  -- User Account Management

  -- T1530 Data from Cloud Storage
  ('T1530',     'storage',     7, 'M1022', 2),  -- Restrict File and Directory Permissions
  ('T1530',     'storage',     7, 'M1041', 3),  -- Encrypt Sensitive Information
  ('T1530',     'iam',         3, 'M1032', 2),  -- Multi-factor Authentication
  ('T1530',     'iam',         3, 'M1018', 2),  -- User Account Management

  -- T1048 Exfiltration Over Alternative Protocol
  ('T1048',     'edge',        6, 'M1037', 2),  -- Filter Network Traffic
  ('T1048',     'edge',        6, 'M1031', 3),  -- Network Intrusion Prevention
  ('T1048',     'edge',        6, 'M1030', 3),  -- Network Segmentation
  ('T1048',     'storage',     3, 'M1057', 2),  -- Data Loss Prevention
  ('T1048',     'storage',     3, 'M1022', 2),  -- Restrict File and Directory Permissions

  -- T1485 Data Destruction
  ('T1485',     'database',    8, 'M1053', 3),  -- Data Backup
  ('T1485',     'iam',         3, 'M1032', 2),  -- Multi-factor Authentication
  ('T1485',     'iam',         3, 'M1018', 2)   -- User Account Management
on conflict (technique_id, target_node, mitigation_id) do update
  set base_damage    = excluded.base_damage,
      defense_damage = excluded.defense_damage;
