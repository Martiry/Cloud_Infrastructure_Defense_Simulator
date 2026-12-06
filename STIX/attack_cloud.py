#!/usr/bin/env python3
"""
attack_cloud.py

Pulls MITRE ATT&CK Enterprise STIX data and builds the game's lookup data:

  1. Writes seed/techniques_mitigations.sql with names, tactics, descriptions and
     URLs for the attack pool and the defense catalog (MITRE's own wording).
  2. Checks every row in seed/interactions.sql against ATT&CK's "mitigates"
     relationships, so no defense in the game blocks a technique MITRE doesn't
     link it to.

Uses only the Python standard library (3.8+).

Usage (from the STIX folder):
    python attack_cloud.py                 # downloads the pinned version
    python attack_cloud.py --file x.json   # uses a local copy instead
"""

import argparse
import json
import re
import sys
import urllib.request
from pathlib import Path

VERSION = "20.1"
URL = (
    "https://raw.githubusercontent.com/mitre-attack/attack-stix-data/master/"
    f"enterprise-attack/enterprise-attack-{VERSION}.json"
)

# The game's attack pool
TECHNIQUE_IDS = [
    "T1190", "T1078", "T1059", "T1552.005", "T1606",
    "T1040", "T1685", "T1530", "T1048", "T1485",
]

# Every mitigation in the defense catalog (unique IDs; some sit on two nodes).
# M1051 Update Software is a decoy with no interaction rows, but it still needs
# its text for the defense popup.
MITIGATION_IDS = [
    "M1037", "M1030", "M1031",  # Edge
    "M1050", "M1035", "M1013",  # API Gateway
    "M1042", "M1051", "M1038",  # Compute
    "M1018", "M1032", "M1026",  # IAM (M1026 also Database)
    "M1022", "M1041", "M1057",  # Storage (M1022 also Logging, M1041 also Database)
    "M1053",                    # Database
    "M1047", "M1054",           # Logging
]

HERE = Path(__file__).resolve().parent
SEED_DIR = HERE / "seed"
OUTPUT_SQL = SEED_DIR / "techniques_mitigations.sql"
INTERACTIONS_SQL = SEED_DIR / "interactions.sql"

# Matches one value tuple in interactions.sql: ('T1190', 'edge', 4, 'M1037', 2)
ROW_PATTERN = re.compile(
    r"\(\s*'(T[\d.]+)'\s*,\s*'(\w+)'\s*,\s*\d+\s*,\s*'(M\d+)'\s*,\s*\d+\s*\)"
)


def load_bundle(path):
    if path:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    print(f"Downloading ATT&CK Enterprise v{VERSION}...", file=sys.stderr)
    with urllib.request.urlopen(URL) as response:
        return json.load(response)


def is_live(obj):
    return not obj.get("revoked") and not obj.get("x_mitre_deprecated")


def attack_ref(obj):
    for ref in obj.get("external_references", []):
        if ref.get("source_name") == "mitre-attack":
            return ref
    return {}


def clean(text):
    """First paragraph only, with citations, markdown links and code tags removed."""
    first = re.split(r"\n\s*\n", text or "")[0]
    first = re.sub(r"\(Citation:[^)]*\)", "", first)
    first = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", first)
    first = re.sub(r"</?code>", "", first)
    return re.sub(r"\s+", " ", first).strip()


def sql(value):
    return "'" + str(value).replace("'", "''") + "'"


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--file", help="local enterprise-attack JSON instead of downloading")
    args = parser.parse_args()

    objects = load_bundle(args.file)["objects"]

    # Current techniques and mitigations, indexed by STIX id and by ATT&CK id
    by_attack_id = {}
    stix_to_attack = {}
    for obj in objects:
        if obj.get("type") not in ("attack-pattern", "course-of-action") or not is_live(obj):
            continue
        attack_id = attack_ref(obj).get("external_id")
        if attack_id:
            by_attack_id[attack_id] = obj
            stix_to_attack[obj["id"]] = attack_id

    # Tactic shortname ("defense-impairment") -> display name ("Defense Impairment")
    tactic_names = {
        obj["x_mitre_shortname"]: obj["name"]
        for obj in objects
        if obj.get("type") == "x-mitre-tactic" and is_live(obj)
    }

    # Every (technique, mitigation) pair MITRE links with "mitigates"
    mitigates = set()
    for obj in objects:
        if (
            obj.get("type") == "relationship"
            and obj.get("relationship_type") == "mitigates"
            and is_live(obj)
        ):
            mitigation = stix_to_attack.get(obj["source_ref"])
            technique = stix_to_attack.get(obj["target_ref"])
            if mitigation and technique:
                mitigates.add((technique, mitigation))

    missing = [i for i in TECHNIQUE_IDS + MITIGATION_IDS if i not in by_attack_id]
    if missing:
        sys.exit(f"Not found in ATT&CK v{VERSION}: {', '.join(missing)}")

    # ---- techniques ----
    technique_rows = []
    for tid in TECHNIQUE_IDS:
        t = by_attack_id[tid]
        name = t["name"]
        if "." in tid:  # sub-technique: prefix the parent's name
            parent = by_attack_id.get(tid.split(".")[0])
            if parent:
                name = f"{parent['name']}: {name}"

        tactics = []
        for phase in t.get("kill_chain_phases", []):
            if phase.get("kill_chain_name") == "mitre-attack":
                label = tactic_names.get(phase["phase_name"], phase["phase_name"])
                if label not in tactics:
                    tactics.append(label)

        technique_rows.append(
            f"  ({sql(tid)}, {sql(name)}, {sql(', '.join(tactics))}, "
            f"{sql(clean(t.get('description')))}, {sql(attack_ref(t).get('url', ''))})"
        )

    # ---- mitigations ----
    mitigation_rows = [
        f"  ({sql(mid)}, {sql(by_attack_id[mid]['name'])}, "
        f"{sql(clean(by_attack_id[mid].get('description')))})"
        for mid in MITIGATION_IDS
    ]

    technique_values = ",\n".join(technique_rows)
    mitigation_values = ",\n".join(mitigation_rows)

    SEED_DIR.mkdir(exist_ok=True)
    OUTPUT_SQL.write_text(
        f"""-- techniques_mitigations.sql
-- Generated by attack_cloud.py from MITRE ATT&CK Enterprise v{VERSION} (attack-stix-data).
-- Do not edit by hand; rerun the script instead.
-- {len(technique_rows)} techniques, {len(mitigation_rows)} mitigations

insert into techniques (technique_id, name, tactic, description, url) values
{technique_values}
on conflict (technique_id) do update
  set name = excluded.name,
      tactic = excluded.tactic,
      description = excluded.description,
      url = excluded.url;

insert into mitigations (mitigation_id, name, description) values
{mitigation_values}
on conflict (mitigation_id) do update
  set name = excluded.name,
      description = excluded.description;
""",
        encoding="utf-8",
    )
    print(f"Wrote {OUTPUT_SQL.relative_to(HERE)} "
          f"({len(technique_rows)} techniques, {len(mitigation_rows)} mitigations)")

    # ---- check interaction rows against MITRE's links ----
    if not INTERACTIONS_SQL.exists():
        print(f"Skipped check: {INTERACTIONS_SQL.relative_to(HERE)} not found")
        return

    rows = ROW_PATTERN.findall(INTERACTIONS_SQL.read_text(encoding="utf-8"))
    problems = []
    for technique, node, mitigation in rows:
        if technique not in TECHNIQUE_IDS:
            problems.append(f"{technique} ({node}): technique not in the attack pool")
        if mitigation not in MITIGATION_IDS:
            problems.append(f"{technique} ({node}): {mitigation} not in the defense catalog")
        if (technique, mitigation) not in mitigates:
            problems.append(f"{technique} ({node}): MITRE does not link {mitigation} to it")

    if problems:
        print(f"\nInteraction check found {len(problems)} problem(s):")
        for p in problems:
            print(f"  - {p}")
        sys.exit(1)
    print(f"Interaction check passed: all {len(rows)} rows match ATT&CK v{VERSION}")


if __name__ == "__main__":
    main()
