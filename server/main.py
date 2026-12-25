"""The website (everything in public/) and its small API."""
import hashlib
import json
import logging
import os
import secrets
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from urllib.parse import urlsplit

from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from . import checks, database, mail

load_dotenv(database.ROOT / ".env")
log = logging.getLogger("uvicorn.error")

VISITOR_LIMITS = {"enquiries": 5, "trips": 30}  # per visitor per day
SITE_LIMITS = {"enquiries": 90, "trips": 2000}  # everyone together; Resend's free plan sends 100 emails a day
MAX_BYTES = 64 * 1024
LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"  # no letters that look alike


class Store:
    """Opens the database when it's first needed, so the pages still load if it's down."""

    def __init__(self):
        self.db, self.tidied = None, 0.0

    def run(self, *statements):
        if self.db is None:
            db = database.connect()
            database.make_tables(db)
            self.db = db
        if time.time() - self.tidied > 86400:
            database.tidy(self.db)
            self.tidied = time.time()
        return self.db.run(*statements)


store = Store()


@asynccontextmanager
async def lifespan(_):
    try:
        await run_in_threadpool(store.run)
    except Exception as err:  # the pages work without a database; saving tries again later
        log.error("Database not ready: %s: %s", type(err).__name__, err)
    yield


app = FastAPI(title="MyWay", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


def say(message, status):
    return JSONResponse({"error": message}, status)


@app.exception_handler(checks.Bad)
async def bad(_, err):
    return say(str(err), 400)


@app.exception_handler(database.NotSetUp)
async def not_set_up(_, err):
    log.error("%s", err)
    return say("Saving is not switched on yet. Please try again later.", 503)


@app.middleware("http")
async def every_request(request: Request, call_next):
    origin = request.headers.get("origin")
    if request.method == "POST" and origin and urlsplit(origin).netloc != request.headers.get("host"):
        return say("Not allowed.", 403)
    try:
        reply = await call_next(request)
    except Exception as err:
        log.error("%s %s failed: %s: %s", request.method, request.url.path, type(err).__name__, err)
        reply = say("Something went wrong on our side. Please try again later.", 500)
    reply.headers.update({"X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
                          "Referrer-Policy": "strict-origin-when-cross-origin",
                          "Permissions-Policy": "camera=(), microphone=(), geolocation=()"})
    path = request.url.path
    reply.headers["Cache-Control"] = ("no-store" if path.startswith("/api/") else
                                      "public, max-age=604800" if path.startswith("/img/") else "no-cache")
    return reply


async def read_json(request):
    if not request.headers.get("content-type", "").startswith("application/json"):
        raise checks.Bad("We could not read that request.")
    body = b""
    async for part in request.stream():
        body += part
        if len(body) > MAX_BYTES:
            raise checks.Bad("That is too long to send.")
    try:
        return json.loads(body)
    except (ValueError, RecursionError):
        raise checks.Bad("We could not read that request.") from None


def visitor(request):
    if os.environ.get("RENDER"):  # Render passes the real address in this header
        forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        if forwarded:
            return forwarded[:64]
    return request.client.host if request.client else "local"


def under_limit(kind, who):
    """True while this visitor, and the site as a whole, are under today's limit. Addresses are never stored."""
    day = datetime.now(timezone.utc).date().isoformat()
    salt = os.environ.get("HASH_SALT") or "myway"

    def count(name):
        key = hashlib.sha256(f"{salt}|{kind}|{day}|{name}".encode()).hexdigest()
        sql = ("INSERT INTO hits (key, day, n) VALUES (?, ?, 1) "
               "ON CONFLICT (key) DO UPDATE SET n = n + 1 RETURNING n")
        return store.run((sql, (key, day)))[0][0][0]

    return count(who) <= VISITOR_LIMITS[kind] and count("everyone") <= SITE_LIMITS[kind]


@app.get("/api/health")
async def health():
    return {"ok": True}


@app.post("/api/enquiries", status_code=201)
async def add_enquiry(request: Request, tasks: BackgroundTasks):
    data = await read_json(request)
    if isinstance(data, dict) and data.get("website"):  # hidden box: only bots fill it in
        return {"ok": True}
    e = checks.enquiry(data)
    if not await run_in_threadpool(under_limit, "enquiries", visitor(request)):
        return say("You have sent a few messages today. Please try again tomorrow.", 429)
    await run_in_threadpool(store.run, (
        "INSERT INTO enquiries (name, email, country, topic, message) VALUES (?, ?, ?, ?, ?)",
        (e["name"], e["email"], e["country"], e["topic"], e["message"])))
    tasks.add_task(mail.send_copy, e)  # after the reply, so the visitor never waits for it
    return {"ok": True}


@app.post("/api/trips", status_code=201)
async def add_trip(request: Request):
    plan = checks.trip(await read_json(request))
    if not await run_in_threadpool(under_limit, "trips", visitor(request)):
        return say("You have saved a lot of trips today. Please try again tomorrow.", 429)
    trip_id = "".join(secrets.choice(LETTERS) for _ in range(12))
    await run_in_threadpool(store.run, ("INSERT INTO trips (id, plan) VALUES (?, ?)", (trip_id, json.dumps(plan))))
    return {"id": trip_id}


@app.get("/api/trips/{trip_id}")
async def get_trip(trip_id: str):
    rows = (await run_in_threadpool(store.run, ("SELECT plan FROM trips WHERE id = ?", (trip_id[:40],))))[0]
    if not rows:
        return say("We could not find that trip. The link may be old or mistyped.", 404)
    return {"trip": json.loads(rows[0][0])}


@app.api_route("/api/{rest:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
async def no_such_api(rest: str):
    return say("Not found.", 404)


app.mount("/", StaticFiles(directory=database.ROOT / "public", html=True))
