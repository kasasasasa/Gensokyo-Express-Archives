"""
MySQL persistence for json-server compatible Flask API.
Maps DB snake_case <-> JSON camelCase expected by the React app.
"""
from __future__ import annotations

import copy
import json
import os
from contextlib import contextmanager
from typing import Any

import pymysql
from pymysql.cursors import DictCursor

USER_PATCH = {
    "username": "username",
    "password": "password",
    "region": "region",
    "roleId": "role_id",
    "roleState": "role_state",
    "default": "is_default",
}

NEWS_PATCH = {
    "title": "title",
    "content": "content",
    "categoryId": "category_id",
    "region": "region",
    "author": "author",
    "roleId": "role_id",
    "auditState": "audit_state",
    "publishState": "publish_state",
    "createTime": "create_time_ms",
    "publishTime": "publish_time_ms",
    "view": "view_count",
    "star": "star_count",
}

ROLE_PATCH = {
    "roleName": "role_name",
    "roleType": "role_type",
    "rights": "rights_json",
    "pagepermisson": "pagepermisson",
}

RIGHT_PATCH = {"title": "title", "key": "key", "pagepermisson": "pagepermisson", "grade": "grade"}

CHILD_PATCH = {
    "title": "title",
    "key": "key",
    "grade": "grade",
    "pagepermisson": "pagepermisson",
    "routepermisson": "routepermisson",
    "rightId": "right_id",
}


def _conn_params():
    return dict(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3306")),
        user=os.environ.get("MYSQL_USER", "root"),
        password=os.environ.get("MYSQL_PASSWORD", ""),
        database=os.environ.get("MYSQL_DATABASE", "newssystem"),
        charset="utf8mb4",
        cursorclass=DictCursor,
        autocommit=False,
    )


@contextmanager
def get_conn():
    conn = pymysql.connect(**_conn_params())
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _parse_json(val):
    if val is None:
        return None
    if isinstance(val, (list, dict)):
        return val
    if isinstance(val, str):
        try:
            return json.loads(val)
        except json.JSONDecodeError:
            return val
    return val


def row_user(r: dict) -> dict:
    return {
        "id": r["id"],
        "username": r["username"],
        "password": r["password"],
        "region": r["region"] or "",
        "roleId": r["role_id"],
        "roleState": bool(r["role_state"]),
        "default": bool(r["is_default"]),
    }


def row_role(r: dict) -> dict:
    rights = _parse_json(r["rights_json"])
    return {
        "id": r["id"],
        "roleName": r["role_name"],
        "roleType": r["role_type"],
        "rights": rights if isinstance(rights, list) else [],
        "pagepermisson": r["pagepermisson"],
    }


def row_region(r: dict) -> dict:
    t = r["title"]
    return {"id": str(r["id"]), "title": t, "value": r["value"], "region": t}


def row_category(r: dict) -> dict:
    return {"id": r["id"], "title": r["title"], "value": r["value"]}


def row_right(r: dict) -> dict:
    return {
        "id": r["id"],
        "title": r["title"],
        "key": r["key"],
        "pagepermisson": r["pagepermisson"],
        "grade": r["grade"],
    }


def row_child(r: dict) -> dict:
    out = {
        "id": r["id"],
        "rightId": r["right_id"],
        "title": r["title"],
        "key": r["key"],
        "grade": r["grade"],
    }
    if r.get("pagepermisson") is not None:
        out["pagepermisson"] = r["pagepermisson"]
    if r.get("routepermisson") is not None:
        out["routepermisson"] = r["routepermisson"]
    return out


def row_news(r: dict) -> dict:
    return {
        "id": r["id"],
        "title": r["title"],
        "content": r["content"],
        "categoryId": r["category_id"],
        "region": r["region"],
        "author": r["author"],
        "roleId": r["role_id"],
        "auditState": r["audit_state"],
        "publishState": r["publish_state"],
        "createTime": r["create_time_ms"],
        "publishTime": r["publish_time_ms"],
        "view": r["view_count"],
        "star": r["star_count"],
    }


def fetch_all_users() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM users ORDER BY id")
            return [row_user(x) for x in cur.fetchall()]


def fetch_all_roles() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM roles ORDER BY id")
            return [row_role(x) for x in cur.fetchall()]


def fetch_all_regions() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM regions ORDER BY id")
            return [row_region(x) for x in cur.fetchall()]


def fetch_all_categories() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM categories ORDER BY id")
            return [row_category(x) for x in cur.fetchall()]


def fetch_all_rights() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM rights ORDER BY id")
            return [row_right(x) for x in cur.fetchall()]


def fetch_all_children() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM right_children ORDER BY id")
            return [row_child(x) for x in cur.fetchall()]


def fetch_all_news() -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM news ORDER BY id")
            return [row_news(x) for x in cur.fetchall()]


def fetch_user_by_id(uid) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM users WHERE id = %s", (int(uid),))
            r = cur.fetchone()
            return row_user(r) if r else None


def fetch_news_by_id(nid) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM news WHERE id = %s", (int(nid),))
            r = cur.fetchone()
            return row_news(r) if r else None


def fetch_role_by_id(rid) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM roles WHERE id = %s", (int(rid),))
            r = cur.fetchone()
            return row_role(r) if r else None


def fetch_category_by_id(cid) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM categories WHERE id = %s", (int(cid),))
            r = cur.fetchone()
            return row_category(r) if r else None


def fetch_right_by_id(rid) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM rights WHERE id = %s", (int(rid),))
            r = cur.fetchone()
            return row_right(r) if r else None


def fetch_child_by_id(cid) -> dict | None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM right_children WHERE id = %s", (int(cid),))
            r = cur.fetchone()
            return row_child(r) if r else None


def next_user_id() -> int:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COALESCE(MAX(id), 0) + 1 AS n FROM users")
            return int(cur.fetchone()["n"])


def next_news_id() -> int:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COALESCE(MAX(id), 0) + 1 AS n FROM news")
            return int(cur.fetchone()["n"])


def insert_user(body: dict) -> dict:
    uid = int(body.get("id") or next_user_id())
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO users (id, username, password, region, role_id, role_state, is_default)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    uid,
                    body["username"],
                    body["password"],
                    body.get("region", ""),
                    int(body["roleId"]),
                    1 if body.get("roleState", True) else 0,
                    1 if body.get("default") else 0,
                ),
            )
    return fetch_user_by_id(uid)  # type: ignore


def insert_news(body: dict) -> dict:
    nid = int(body.get("id") or next_news_id())
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO news (id, title, content, category_id, region, author, role_id,
                  audit_state, publish_state, create_time_ms, publish_time_ms, view_count, star_count)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    nid,
                    body["title"],
                    body.get("content", ""),
                    int(body["categoryId"]),
                    body.get("region", ""),
                    body.get("author", ""),
                    int(body["roleId"]),
                    int(body.get("auditState", 0)),
                    int(body.get("publishState", 0)),
                    body.get("createTime"),
                    body.get("publishTime"),
                    int(body.get("view", 0)),
                    int(body.get("star", 0)),
                ),
            )
    return fetch_news_by_id(nid)  # type: ignore


def patch_user(uid, patch: dict) -> dict | None:
    row = fetch_user_by_id(uid)
    if not row:
        return None
    merged = {**row, **patch}
    sets: list[str] = []
    vals: list[Any] = []
    for k, col in USER_PATCH.items():
        if k not in patch:
            continue
        v = merged[k]
        if k == "roleState":
            vals.append(1 if v else 0)
        elif k == "default":
            vals.append(1 if v else 0)
        elif k == "roleId":
            vals.append(int(v) if v is not None else None)
        else:
            vals.append(v)
        sets.append(f"{col} = %s")
    if not sets:
        return row
    sql = "UPDATE users SET " + ", ".join(sets) + " WHERE id = %s"
    vals.append(int(uid))
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return fetch_user_by_id(uid)


def patch_news(nid, patch: dict) -> dict | None:
    row = fetch_news_by_id(nid)
    if not row:
        return None
    merged = {**row, **patch}
    sets: list[str] = []
    vals: list[Any] = []
    for k, col in NEWS_PATCH.items():
        if k not in patch:
            continue
        sets.append(f"{col} = %s")
        vals.append(merged[k])
    if not sets:
        return row
    sql = "UPDATE news SET " + ", ".join(sets) + " WHERE id = %s"
    vals.append(int(nid))
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return fetch_news_by_id(nid)


def delete_user(uid) -> bool:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM users WHERE id = %s", (int(uid),))
            return cur.rowcount > 0


def delete_news(nid) -> bool:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM news WHERE id = %s", (int(nid),))
            return cur.rowcount > 0


def delete_role(rid) -> bool:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM roles WHERE id = %s", (int(rid),))
            return cur.rowcount > 0


def patch_role(rid, patch: dict) -> dict | None:
    if not fetch_role_by_id(rid):
        return None
    sets: list[str] = []
    vals: list[Any] = []
    for k, col in ROLE_PATCH.items():
        if k not in patch:
            continue
        v = patch[k]
        if k == "rights":
            v = json.dumps(v, ensure_ascii=False)
        sets.append(f"{col} = %s")
        vals.append(v)
    if not sets:
        return fetch_role_by_id(rid)
    sql = "UPDATE roles SET " + ", ".join(sets) + " WHERE id = %s"
    vals.append(int(rid))
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return fetch_role_by_id(rid)


def _col_sql(col: str) -> str:
    return f"`{col}`" if col == "key" else col


def patch_right(rid, patch: dict) -> dict | None:
    if not fetch_right_by_id(rid):
        return None
    sets_sql: list[str] = []
    vals: list[Any] = []
    for k, col in RIGHT_PATCH.items():
        if k not in patch:
            continue
        sets_sql.append(f"{_col_sql(col)} = %s")
        vals.append(patch[k])
    if not sets_sql:
        return fetch_right_by_id(rid)
    sql = "UPDATE rights SET " + ", ".join(sets_sql) + " WHERE id = %s"
    vals.append(int(rid))
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return fetch_right_by_id(rid)


def patch_child(cid, patch: dict) -> dict | None:
    if not fetch_child_by_id(cid):
        return None
    sets_sql: list[str] = []
    vals: list[Any] = []
    for k, col in CHILD_PATCH.items():
        if k not in patch:
            continue
        sets_sql.append(f"{_col_sql(col)} = %s")
        vals.append(patch[k])
    if not sets_sql:
        return fetch_child_by_id(cid)
    sql = "UPDATE right_children SET " + ", ".join(sets_sql) + " WHERE id = %s"
    vals.append(int(cid))
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, vals)
    return fetch_child_by_id(cid)


def delete_right(rid) -> bool:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM rights WHERE id = %s", (int(rid),))
            return cur.rowcount > 0


def delete_child(cid) -> bool:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM right_children WHERE id = %s", (int(cid),))
            return cur.rowcount > 0


def patch_category(cid, patch: dict) -> dict | None:
    sets = []
    vals: list[Any] = []
    if "title" in patch:
        sets.append("title = %s")
        vals.append(patch["title"])
    if "value" in patch:
        sets.append("value = %s")
        vals.append(patch["value"])
    if not sets:
        return fetch_category_by_id(cid)
    vals.append(int(cid))
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("UPDATE categories SET " + ", ".join(sets) + " WHERE id = %s", vals)
    return fetch_category_by_id(cid)


def delete_category(cid) -> bool:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM categories WHERE id = %s", (int(cid),))
            return cur.rowcount > 0


def rights_with_embedded_children() -> list[dict]:
    rights = fetch_all_rights()
    children = fetch_all_children()
    out = []
    for r in rights:
        rc = copy.deepcopy(r)
        rc["children"] = [copy.deepcopy(c) for c in children if int(c["rightId"]) == int(r["id"])]
        out.append(rc)
    return out
