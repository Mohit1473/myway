"""Show the last 20 contact messages: python -m server.messages
It reads the online database if .env has the Turso settings, and the test one on this PC if not."""
from dotenv import load_dotenv

from . import database


def main():
    load_dotenv(database.ROOT / ".env")
    db = database.connect()
    database.make_tables(db)
    rows = db.run(("SELECT created_at, name, email, country, topic, message FROM enquiries "
                   "ORDER BY id DESC LIMIT 20", ()))[0]
    print("Online database" if isinstance(db, database.Turso) else "Test database on this PC")
    for when, name, email, country, topic, message in rows:
        print(f"\n{when} UTC | {name} <{email}> from {country} | {topic}\n{message}")
    if not rows:
        print("No messages yet.")


if __name__ == "__main__":
    main()
