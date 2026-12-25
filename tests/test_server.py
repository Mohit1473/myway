import json
import os
import re
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import httpx
from fastapi.testclient import TestClient

from server import checks, database, mail, main

E = {"name": " Asha ", "email": "asha@example.com", "country": "India", "topic": "A place", "message": "Hello"}
T = {"who": "couple", "pace": "full", "tier": "mid", "from": "Melbourne", "start": "2027-01-02", "days": 6,
     "bud": 3000, "nocar": False, "like": ["food"], "first": None, "stops": ["melb"],
     "hotel": {"melb": "Grand Hyatt Melbourne"}}


class Checks(unittest.TestCase):
    def test_good_data_is_kept(self):
        self.assertEqual(checks.enquiry(E)["name"], "Asha")
        self.assertEqual(checks.trip(T), T)
        self.assertNotIn("email", checks.trip({**T, "email": "a@b.co"}))

    def test_bad_enquiries_are_refused(self):
        for x in ({"name": ""}, {"email": "nope"}, {"message": "   "}, {"message": "x" * 20001}, {"name": 5}):
            with self.subTest(x=str(x)[:40]), self.assertRaises(checks.Bad):
                checks.enquiry({**E, **x})
        for x in (None, [], "hi"):
            with self.assertRaises(checks.Bad):
                checks.enquiry(x)

    def test_bad_trips_are_refused(self):
        for x in ({"stops": []}, {"stops": ["mars"]}, {"stops": ["melb", "melb"]}, {"stops": [["melb"]]},
                  {"days": 99}, {"days": 2.5}, {"days": True}, {"start": "2027-02-30"}, {"start": 5},
                  {"from": "Paris"}, {"like": "food"}, {"hotel": {"mars": "x"}}, {"hotel": [1]},
                  {"who": "<b>"}, {"who": {}}):
            with self.subTest(x=x), self.assertRaises(checks.Bad):
                checks.trip({**T, **x})

    def test_places_match_the_guide(self):
        guide = (database.ROOT / "public" / "guide.js").read_text(encoding="utf-8")
        hotels = guide[guide.index("const HOTELS"):guide.index("const MORE")]
        self.assertEqual(set(re.findall(r"\b([a-z]{3,4}):\[\[", hotels)), set(checks.PLACES))


class FakeTurso:
    """Answers like Turso's /v2/pipeline, with a SQLite database in memory behind it."""

    def __init__(self):
        self.db, self.seen = sqlite3.connect(":memory:", check_same_thread=False), []

    def __call__(self, request):
        self.seen.append(request)
        results = []
        for r in json.loads(request.content)["requests"]:
            if r["type"] == "close":
                results.append({"type": "ok", "response": {"type": "close"}})
                continue
            args = [int(a["value"]) if a["type"] == "integer" else a.get("value") for a in r["stmt"]["args"]]
            try:
                rows = self.db.execute(r["stmt"]["sql"], args).fetchall()
            except sqlite3.Error as err:
                results.append({"type": "error", "error": {"message": str(err)}})
                continue
            cells = [[{"type": "null"} if v is None else {"type": "integer", "value": str(v)}
                      if isinstance(v, int) else {"type": "text", "value": v} for v in row] for row in rows]
            results.append({"type": "ok", "response": {"type": "execute", "result": {"cols": [], "rows": cells}}})
        return httpx.Response(200, json={"baton": None, "base_url": None, "results": results})


class SameTestsOnBothDatabases:
    def test_tables_save_read_and_tidy(self):
        db = self.db
        database.make_tables(db)
        database.make_tables(db)  # safe to repeat
        db.run(("INSERT INTO trips (id, plan) VALUES (?, ?)", ("new", '{"a": "O\'Brien; DROP TABLE trips"}')),
               ("INSERT INTO trips (id, created_at, plan) VALUES (?, ?, ?)", ("old", "2020-01-01 00:00:00", "{}")),
               ("INSERT INTO hits (key, day, n) VALUES (?, ?, ?)", ("k", "2020-01-01", 7)))
        self.assertEqual(db.run(("SELECT key, n FROM hits", ())), [[("k", 7)]])
        database.tidy(db)
        self.assertEqual(db.run(("SELECT id, plan FROM trips", ()), ("SELECT key FROM hits", ())),
                         [[("new", '{"a": "O\'Brien; DROP TABLE trips"}')], []])

    def test_a_wrong_statement_is_an_error(self):
        with self.assertRaises((RuntimeError, sqlite3.Error)):
            self.db.run(("SELECT * FROM nowhere", ()))


class OnSqliteFile(SameTestsOnBothDatabases, unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.db = database.SqliteFile(Path(folder.name) / "new" / "t.db")


class OnTurso(SameTestsOnBothDatabases, unittest.TestCase):
    def setUp(self):
        self.fake = FakeTurso()
        self.addCleanup(self.fake.db.close)
        self.db = database.Turso("libsql://myway-me.turso.io/", " secret ",
                                 httpx.Client(transport=httpx.MockTransport(self.fake)))

    def test_address_and_key(self):
        self.db.run(("SELECT 1", ()))
        self.assertEqual(str(self.fake.seen[0].url), "https://myway-me.turso.io/v2/pipeline")
        self.assertEqual(self.fake.seen[0].headers["authorization"], "Bearer secret")


class WhichDatabase(unittest.TestCase):
    def test_chosen_from_the_settings(self):
        self.assertIsInstance(database.connect({"TURSO_DATABASE_URL": "libsql://x", "TURSO_AUTH_TOKEN": "t"}),
                              database.Turso)
        with self.assertRaises(database.NotSetUp):
            database.connect({"RENDER": "true"})


class Email(unittest.TestCase):
    env = {"RESEND_API_KEY": "test", "MAIL_TO": "owner@example.com"}

    def test_plain_text_copy_the_owner_can_reply_to(self):
        post = mock.Mock(return_value=httpx.Response(200))
        self.assertTrue(mail.send_copy({**E, "name": "Asha\nBcc: x@example.com", "message": "<b>Hi</b>"}, self.env, post))
        sent = post.call_args.kwargs["json"]
        self.assertEqual((sent["to"], sent["reply_to"]), (["owner@example.com"], "asha@example.com"))
        self.assertEqual(sent["subject"], "MyWay: A place from Asha Bcc: x@example.com")
        self.assertIn("<b>Hi</b>", sent["text"])
        self.assertNotIn("html", sent)

    def test_no_key_or_a_failure_never_raises(self):
        self.assertFalse(mail.send_copy(E, {}, mock.Mock(side_effect=AssertionError)))
        with self.assertLogs("uvicorn.error"):
            self.assertFalse(mail.send_copy(E, self.env, mock.Mock(return_value=httpx.Response(403))))
            self.assertFalse(mail.send_copy(E, self.env, mock.Mock(side_effect=httpx.ConnectError("offline"))))


class Site(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        clean = {k: v for k, v in os.environ.items()
                 if k not in ("RENDER", "TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN", "RESEND_API_KEY")}
        for p in (mock.patch.dict(os.environ, {**clean, "MYWAY_DB": str(Path(folder.name) / "t.db")}, clear=True),
                  mock.patch.object(main, "store", main.Store())):
            p.start()
            self.addCleanup(p.stop)
        self.web = TestClient(main.app)

    def test_pages(self):
        r = self.web.get("/")
        self.assertIn("MyWay", r.text)
        self.assertEqual((r.headers["x-frame-options"], r.headers["cache-control"]), ("DENY", "no-cache"))
        self.assertIn("604800", self.web.get("/img/syd.jpg").headers["cache-control"])
        self.assertEqual(self.web.get("/api/health").json(), {"ok": True})
        for path in ("/api/nothing", "/server/main.py", "/../server/main.py", "/.env", "/docs", "/openapi.json"):
            self.assertEqual(self.web.get(path).status_code, 404, path)

    def test_a_trip_is_saved_and_opened(self):
        r = self.web.post("/api/trips", json=T)
        self.assertEqual(r.status_code, 201)
        self.assertRegex(r.json()["id"], r"^[a-z2-9]{12}$")
        self.assertEqual(self.web.get(f"/api/trips/{r.json()['id']}").json(), {"trip": T})
        self.assertEqual(self.web.get("/api/trips/doesnotexist").status_code, 404)

    def test_a_message_is_saved_then_emailed(self):
        order = []
        real = main.Store.run

        def run(s, *statements):
            order.extend("saved" for sql, _ in statements if sql.startswith("INSERT INTO enquiries"))
            return real(s, *statements)

        with mock.patch.object(main.Store, "run", run), \
                mock.patch.object(mail, "send_copy", lambda e: order.append("email")):
            self.assertEqual(self.web.post("/api/enquiries", json=E).status_code, 201)
        self.assertEqual(order, ["saved", "email"])

    def test_bots_are_ignored_and_visitors_limited(self):
        self.assertEqual(self.web.post("/api/enquiries", json={**E, "website": "x"}).status_code, 201)
        self.assertEqual(main.store.run(("SELECT count(*) FROM enquiries", ())), [[(0,)]])
        codes = [self.web.post("/api/enquiries", json=E).status_code for _ in range(6)]
        self.assertEqual(codes, [201] * 5 + [429])

    def test_bad_requests(self):
        for r in (self.web.post("/api/trips", content="{", headers={"content-type": "application/json"}),
                  self.web.post("/api/trips", content="{}"), self.web.post("/api/trips", json=[]),
                  self.web.post("/api/enquiries", json={**E, "message": "x" * 70000})):
            self.assertEqual(r.status_code, 400)
            self.assertIn("error", r.json())
        other = self.web.post("/api/trips", json=T, headers={"origin": "https://evil.example"})
        self.assertEqual(other.status_code, 403)
        self.assertEqual(self.web.post("/api/trips", json=T, headers={"origin": "http://testserver"}).status_code, 201)

    def test_online_without_a_database_says_so(self):
        with mock.patch.dict(os.environ, {"RENDER": "true"}), self.assertLogs("uvicorn.error"):
            self.assertEqual(self.web.post("/api/trips", json=T).status_code, 503)
            self.assertEqual(self.web.get("/").status_code, 200)

    def test_a_broken_database_gives_a_clean_error(self):
        broken = mock.Mock(side_effect=RuntimeError("secret detail"))
        with mock.patch.object(main.Store, "run", broken), self.assertLogs("uvicorn.error"):
            r = self.web.post("/api/trips", json=T)
        self.assertEqual(r.status_code, 500)
        self.assertNotIn("secret", r.text)


if __name__ == "__main__":
    unittest.main()
