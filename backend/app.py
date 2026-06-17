"""
Flask API for newssystem React app (json-server style queries on port 5000).
Data source: MySQL (see sql/001_schema.sql, sql/002_seed_data.sql).
"""
from __future__ import annotations

import copy
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

import mysql_store

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")

RESOURCES = ("users", "news", "roles", "regions", "categories", "rights", "children")


def coerce_val(v):
    if v is None:
        return None
    if isinstance(v, (list, dict)):
        return v
    if isinstance(v, bool):
        return v
    if isinstance(v, str):
        if v == "true":
            return True
        if v == "false":
            return False
    return v


def loose_eq(stored, wanted) -> bool:
    if stored == wanted:
        return True
    if isinstance(stored, bool) or isinstance(wanted, bool):
        return bool(stored) is bool(wanted) and stored == wanted
    try:
        if int(stored) == int(wanted):
            return True
    except (TypeError, ValueError):
        pass
    try:
        if float(stored) == float(wanted):
            return True
    except (TypeError, ValueError):
        pass
    return str(stored) == str(wanted)


def as_number(v):
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return v
    if isinstance(v, str) and re.fullmatch(r"-?\d+", v):
        return int(v)
    try:
        return int(v)
    except (TypeError, ValueError):
        try:
            return float(v)
        except (TypeError, ValueError):
            return None


def id_match(a, b) -> bool:
    return str(a) == str(b)


def get_list(resource: str) -> list:
    if resource == "users":
        return mysql_store.fetch_all_users()
    if resource == "news":
        return mysql_store.fetch_all_news()
    if resource == "roles":
        return mysql_store.fetch_all_roles()
    if resource == "regions":
        return mysql_store.fetch_all_regions()
    if resource == "categories":
        return mysql_store.fetch_all_categories()
    if resource == "rights":
        return mysql_store.fetch_all_rights()
    if resource == "children":
        return mysql_store.fetch_all_children()
    return []


def find_item(resource: str, rid) -> dict | None:
    if resource == "users":
        return mysql_store.fetch_user_by_id(rid)
    if resource == "news":
        return mysql_store.fetch_news_by_id(rid)
    if resource == "roles":
        return mysql_store.fetch_role_by_id(rid)
    if resource == "categories":
        return mysql_store.fetch_category_by_id(rid)
    if resource == "rights":
        return mysql_store.fetch_right_by_id(rid)
    if resource == "children":
        return mysql_store.fetch_child_by_id(rid)
    if resource == "regions":
        for r in mysql_store.fetch_all_regions():
            if id_match(r.get("id"), rid):
                return r
        return None
    return None


def apply_filters(items: list, args) -> list:
    reserved = {"_sort", "_order", "_limit", "_expand", "_embed"}
    result = items
    for key, raw_vals in args.lists():
        if key in reserved:
            continue
        op = "eq"
        field = key
        for suffix, sop in (
            ("_ne", "ne"),
            ("_lte", "lte"),
            ("_gte", "gte"),
        ):
            if key.endswith(suffix):
                field = key[: -len(suffix)]
                op = sop
                break
        if not field:
            continue
        vals = [coerce_val(v) for v in raw_vals]

        def match_one(item):
            cur = item.get(field)
            for v in vals:
                if op == "eq" and loose_eq(cur, v):
                    return True
                if op == "ne" and not loose_eq(cur, v):
                    return True
                if op in ("lte", "gte") and cur is not None and v is not None:
                    cn, vn = as_number(cur), as_number(v)
                    if cn is not None and vn is not None:
                        if op == "lte" and cn <= vn:
                            return True
                        if op == "gte" and cn >= vn:
                            return True
            return False

        if op == "eq" and len(vals) == 1:
            v = vals[0]
            result = [x for x in result if loose_eq(x.get(field), v)]
        else:
            result = [x for x in result if match_one(x)]
    return result


def apply_sort_limit(items: list, args) -> list:
    out = list(items)
    sort_field = args.get("_sort")
    order = (args.get("_order") or "asc").lower()
    if sort_field:
        reverse = order == "desc"

        def sort_key(x):
            v = x.get(sort_field)
            if v is None:
                return (1, "")
            return (0, v)

        try:
            out.sort(key=sort_key, reverse=reverse)
        except TypeError:
            out.sort(key=lambda x: str(sort_key(x)), reverse=reverse)
    lim = args.get("_limit")
    if lim is not None:
        try:
            out = out[: int(lim)]
        except (TypeError, ValueError):
            pass
    return out


def embed_user_role(user: dict) -> dict:
    u = copy.deepcopy(user)
    rid = u.get("roleId")
    if rid is None:
        return u
    role = mysql_store.fetch_role_by_id(rid)
    if role:
        u["role"] = copy.deepcopy(role)
    return u


def embed_news(news_item: dict, expands: list[str]) -> dict:
    n = copy.deepcopy(news_item)
    if "category" in expands:
        cid = n.get("categoryId")
        cat = mysql_store.fetch_category_by_id(cid) if cid is not None else None
        if cat:
            n["category"] = copy.deepcopy(cat)
    if "role" in expands:
        rid = n.get("roleId")
        role = mysql_store.fetch_role_by_id(rid) if rid is not None else None
        if role:
            n["role"] = copy.deepcopy(role)
    return n


def rights_with_embedded_children() -> list:
    return mysql_store.rights_with_embedded_children()


def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/*": {"origins": "*"}})

    @app.get("/")
    def root():
        err = None
        try:
            with mysql_store.get_conn() as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
            mysql_ok = True
        except Exception as exc:  # noqa: BLE001
            mysql_ok = False
            err = str(exc)
        return jsonify(
            {
                "ok": True,
                "service": "newssystem-api",
                "mysql": mysql_ok,
                "error": err,
                "database": os.environ.get("MYSQL_DATABASE", "newssystem"),
            }
        )

    @app.route("/<resource>", methods=["GET", "POST"])
    def collection(resource: str):
        if resource not in RESOURCES:
            return jsonify({"error": "Unknown resource"}), 404

        if request.method == "GET":
            items = copy.deepcopy(get_list(resource))
            if resource == "rights" and request.args.get("_embed") == "children":
                items = rights_with_embedded_children()
            items = apply_filters(items, request.args)
            expands = request.args.getlist("_expand")
            if resource == "users" and "role" in expands:
                items = [embed_user_role(x) for x in items]
            elif resource == "news" and ("category" in expands or "role" in expands):
                items = [embed_news(x, expands) for x in items]
            items = apply_sort_limit(items, request.args)
            return jsonify(items)

        body = request.get_json(silent=True) or {}
        if resource == "users":
            new_item = mysql_store.insert_user(body)
        elif resource == "news":
            new_item = mysql_store.insert_news(body)
        else:
            return jsonify({"error": "POST not supported for this resource"}), 400

        if resource == "users" and "role" in request.args.getlist("_expand"):
            new_item = embed_user_role(new_item)
        return jsonify(new_item), 201

    @app.route("/<resource>/<rid>", methods=["GET", "PATCH", "DELETE"])
    def item(resource: str, rid: str):
        if resource not in RESOURCES:
            return jsonify({"error": "Unknown resource"}), 404

        if request.method == "GET":
            obj = find_item(resource, rid)
            if obj is None:
                return jsonify({}), 404
            obj = copy.deepcopy(obj)
            expands = request.args.getlist("_expand")
            if resource == "news":
                obj = embed_news(obj, expands)
            return jsonify(obj)

        if request.method == "DELETE":
            ok = False
            if resource == "users":
                ok = mysql_store.delete_user(rid)
            elif resource == "news":
                ok = mysql_store.delete_news(rid)
            elif resource == "roles":
                ok = mysql_store.delete_role(rid)
            elif resource == "rights":
                ok = mysql_store.delete_right(rid)
            elif resource == "children":
                ok = mysql_store.delete_child(rid)
            elif resource == "categories":
                ok = mysql_store.delete_category(rid)
            else:
                return jsonify({"error": "DELETE not supported"}), 400
            if not ok:
                return jsonify({}), 404
            return jsonify({}), 200

        patch = request.get_json(silent=True) or {}
        merged = None
        if resource == "users":
            merged = mysql_store.patch_user(rid, patch)
        elif resource == "news":
            merged = mysql_store.patch_news(rid, patch)
        elif resource == "roles":
            merged = mysql_store.patch_role(rid, patch)
        elif resource == "rights":
            merged = mysql_store.patch_right(rid, patch)
        elif resource == "children":
            merged = mysql_store.patch_child(rid, patch)
        elif resource == "categories":
            merged = mysql_store.patch_category(rid, patch)
        else:
            return jsonify({"error": "PATCH not supported"}), 400

        if merged is None:
            return jsonify({}), 404
        return jsonify(copy.deepcopy(merged))

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "5000")), debug=True)
