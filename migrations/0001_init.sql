CREATE TABLE enquiries (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	name TEXT NOT NULL,
	email TEXT NOT NULL,
	country TEXT NOT NULL,
	topic TEXT NOT NULL,
	message TEXT NOT NULL
);
CREATE INDEX enquiries_created ON enquiries (created_at);

-- plan settings only, never names or contact details
CREATE TABLE trips (
	id TEXT PRIMARY KEY,
	created_at TEXT NOT NULL DEFAULT (datetime('now')),
	plan TEXT NOT NULL
);
CREATE INDEX trips_created ON trips (created_at);

-- daily counters that slow down spam; key is a one-way hash that changes every day
CREATE TABLE hits (
	key TEXT PRIMARY KEY,
	day TEXT NOT NULL,
	n INTEGER NOT NULL
);
