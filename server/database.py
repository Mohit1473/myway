"""The database connection. The same SQL runs in both places:

- on your PC, a SQLite file (data/myway.db), made the first time it's needed
- online, Turso, which is SQLite over the internet, when TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are set
"""
import os
import sqlite3
from contextlib import closing
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parent.parent
TABLES = [s for s in (Path(__file__).parent / "tables.sql").read_text(encoding="utf-8").split(";") if s.strip()]


class NotSetUp(Exception):
    """The live site has no database settings yet."""


class SqliteFile:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)

    def run(self, *statements):
        """Run (sql, values) pairs together. Returns the rows of each one."""
        with closing(sqlite3.connect(self.path, timeout=10)) as db, db:
            return [db.execute(sql, values).fetchall() for sql, values in statements]


class Turso:
    def __init__(self, url, token, client=None):
        self.url = url.strip().rstrip("/").replace("libsql://", "https://", 1) + "/v2/pipeline"
        self.client = client or httpx.Client(timeout=15)
        self.headers = {"Authorization": f"Bearer {token.strip()}"}

    @staticmethod
    def _send(value):
        if value is None:
            return {"type": "null"}
        if isinstance(value, int):
            return {"type": "integer", "value": str(value)}
        return {"type": "text", "value": value}

    @staticmethod
    def _read(cell):
        return int(cell["value"]) if cell["type"] == "integer" else cell.get("value")

    def run(self, *statements):
        """Run (sql, values) pairs together. Returns the rows of each one."""
        steps = [{"type": "execute", "stmt": {"sql": sql, "args": [self._send(v) for v in values]}}
                 for sql, values in statements]
        reply = self.client.post(self.url, headers=self.headers, json={"requests": [*steps, {"type": "close"}]})
        reply.raise_for_status()
        rows = []
        for result in reply.json()["results"][:len(steps)]:
            if result["type"] != "ok":
                raise RuntimeError(f"Turso refused a statement: {result['error'].get('message', 'no reason given')}")
            rows.append([tuple(self._read(c) for c in row) for row in result["response"]["result"]["rows"]])
        return rows


def connect(env=os.environ):
    url, token = env.get("TURSO_DATABASE_URL"), env.get("TURSO_AUTH_TOKEN")
    if url and token:
        return Turso(url, token)
    if env.get("RENDER"):
        # Render's free disk is wiped on every restart, so never pretend to save there
        raise NotSetUp("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in Render")
    return SqliteFile(env.get("MYWAY_DB") or ROOT / "data" / "myway.db")


def make_tables(db):
    db.run(*((sql, ()) for sql in TABLES))


def tidy(db):
    """Delete what we promise not to keep."""
    db.run(("DELETE FROM enquiries WHERE created_at < datetime('now', '-6 months')", ()),
           ("DELETE FROM trips WHERE created_at < datetime('now', '-1 year')", ()),
           ("DELETE FROM hits WHERE day < date('now')", ()))
