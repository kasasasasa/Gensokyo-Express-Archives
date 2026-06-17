"""
Generate backend/sql/002_seed_data.sql from newssystem/src/json/db.json
Run from repo root: python backend/scripts/build_seed_sql.py
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB_JSON = ROOT / "newssystem" / "src" / "json" / "db.json"
OUT_SQL = ROOT / "backend" / "sql" / "002_seed_data.sql"


def sql_str(s: str | None) -> str:
    if s is None:
        return "NULL"
    return "N'" + str(s).replace("\\", "\\\\").replace("'", "''") + "'"


def sql_json(obj) -> str:
    return sql_str(json.dumps(obj, ensure_ascii=False))


def to_ms(v) -> str:
    if v is None:
        return "NULL"
    if isinstance(v, (int, float)):
        return str(int(v))
    if isinstance(v, str):
        vs = v.strip()
        if vs.endswith("Z"):
            dt = datetime.fromisoformat(vs.replace("Z", "+00:00"))
            return str(int(dt.timestamp() * 1000))
        try:
            return str(int(float(vs)))
        except ValueError:
            return "NULL"
    return "NULL"


def main() -> None:
    data = json.loads(DB_JSON.read_text(encoding="utf-8"))
    lines: list[str] = [
        "USE newssystem;",
        "SET NAMES utf8mb4;",
        "SET FOREIGN_KEY_CHECKS = 0;",
        "TRUNCATE TABLE news;",
        "TRUNCATE TABLE users;",
        "TRUNCATE TABLE right_children;",
        "TRUNCATE TABLE rights;",
        "TRUNCATE TABLE categories;",
        "TRUNCATE TABLE regions;",
        "TRUNCATE TABLE roles;",
        "SET FOREIGN_KEY_CHECKS = 1;",
        "",
    ]

    for r in data["roles"]:
        lines.append(
            "INSERT INTO roles (id, role_name, role_type, rights_json, pagepermisson) VALUES ("
            f"{int(r['id'])}, {sql_str(r['roleName'])}, {int(r['roleType'])}, "
            f"{sql_json(r['rights'])}, {int(r.get('pagepermisson', 0))});"
        )

    for r in data["regions"]:
        rid = int(str(r["id"]))
        lines.append(
            f"INSERT INTO regions (id, title, value) VALUES ({rid}, {sql_str(r['title'])}, {sql_str(r['value'])});"
        )

    for c in data["categories"]:
        lines.append(
            f"INSERT INTO categories (id, title, value) VALUES ({int(c['id'])}, "
            f"{sql_str(c['title'])}, {sql_str(c['value'])});"
        )

    for rt in data["rights"]:
        pid = rt.get("pagepermisson")
        psql = "NULL" if pid is None else str(int(pid))
        lines.append(
            "INSERT INTO rights (id, title, `key`, pagepermisson, grade) VALUES ("
            f"{int(rt['id'])}, {sql_str(rt['title'])}, {sql_str(rt['key'])}, {psql}, {int(rt.get('grade', 1))});"
        )

    for ch in data["children"]:
        pid = ch.get("pagepermisson")
        pps = "NULL" if pid is None else str(int(pid))
        rid = ch.get("routepermisson")
        rps = "NULL" if rid is None else str(int(rid))
        lines.append(
            "INSERT INTO right_children (id, right_id, title, `key`, grade, pagepermisson, routepermisson) VALUES ("
            f"{int(ch['id'])}, {int(ch['rightId'])}, {sql_str(ch['title'])}, {sql_str(ch['key'])}, "
            f"{int(ch.get('grade', 2))}, {pps}, {rps});"
        )

    for u in data["users"]:
        uid = int(str(u["id"]))
        lines.append(
            "INSERT INTO users (id, username, password, region, role_id, role_state, is_default) VALUES ("
            f"{uid}, {sql_str(u['username'])}, {sql_str(u['password'])}, {sql_str(u.get('region', ''))}, "
            f"{int(u['roleId'])}, {1 if u.get('roleState', True) else 0}, {1 if u.get('default') else 0});"
        )

    skip_keys = {"category", "role"}
    for n in data["news"]:
        row = {k: v for k, v in n.items() if k not in skip_keys}
        nid = int(row["id"])
        lines.append(
            "INSERT INTO news (id, title, content, category_id, region, author, role_id, "
            "audit_state, publish_state, create_time_ms, publish_time_ms, view_count, star_count) VALUES ("
            f"{nid}, {sql_str(row['title'])}, {sql_str(row.get('content', ''))}, "
            f"{int(row['categoryId'])}, {sql_str(row.get('region', ''))}, {sql_str(row.get('author', ''))}, "
            f"{int(row['roleId'])}, {int(row.get('auditState', 0))}, {int(row.get('publishState', 0))}, "
            f"{to_ms(row.get('createTime'))}, {to_ms(row.get('publishTime'))}, "
            f"{int(row.get('view', 0))}, {int(row.get('star', 0))});"
        )

    OUT_SQL.parent.mkdir(parents=True, exist_ok=True)
    OUT_SQL.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote {OUT_SQL}")


if __name__ == "__main__":
    main()
