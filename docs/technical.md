# MyWay: technical reference

The [README](../README.md) is the overview. This page has every command and how each part works.

## Languages

| Part | Built with |
|---|---|
| Website | HTML, CSS and JavaScript, with no framework and no build step |
| Server | Python, with FastAPI |
| Database | SQLite on your PC, [Turso](https://turso.tech) (SQLite online) when live |

## Every command

Needs Python 3.11 or newer. In PowerShell, in this folder:

```
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

| Command | What it does |
|---|---|
| `python -m server` | Starts the site at http://127.0.0.1:8000 |
| `python -m server.messages` | Shows the last 20 contact messages |
| `python -m unittest discover -s tests` | Runs the server tests |
| `npm test` | Runs the website tests (needs Node.js 22, nothing to install) |

## Files

| Path | What it does |
|---|---|
| `public/index.html` | The page |
| `public/style.css` | The styles, for dark and light mode |
| `public/app.js` | The trip planner and everything you can click |
| `public/guide.js` | Places, activities, prices, hotels and day trips. Edit this to update prices |
| `public/weather.js` | Gets and words the daily forecast |
| `public/dates.js` | Works with dates, and moves a trip whose start date has passed |
| `public/pdf.js`, `public/pdf-fonts.js` | Make the PDF in the visitor's browser |
| `server/main.py` | The server: sends the pages, saves messages and trips |
| `server/database.py` | The database connection |
| `server/tables.sql` | The database tables |
| `server/checks.py` | Checks everything visitors send |
| `server/mail.py` | Emails you a copy of each contact message |
| `tests/` | Tests for the guide, the weather, the dates and the server |
| `render.yaml` | Tells Render how to run the site |

## Pages

The site is one HTML file that shows one page at a time. The address says which: `#home`,
`#plan-1` to `#plan-7`, `#explore`, `#tours`, `#about`, `#credits` and `#contact`. On the days
and hotels pages a last number picks the stop, so `#plan-5-2` is day by day for the second
stop. The code is at the end of `public/app.js`, under "pages".

## How a trip is planned

1. **Choosing places.** The visitor's destination comes first, if they picked one. Other
   places score points for matching interests, good months and being close to the route so
   far. Trips of 2 or 3 days lean towards places near home. Places are then ordered by
   shortest distance.
2. **Filling days.** Each day has a morning, afternoon and evening. Activities score
   points for being a must-see, for being near the rest of that day's plan, and for
   matching your interests. Two full-day trips in a row are avoided when another must-see
   fits.
3. **Pricing.** Stay, food, activities and transport are added up for each stop and
   rounded to the nearest $50. The budget slider covers all three styles for the
   chosen days, and sits on the plan's price until the visitor moves it. Moved below what
   the chosen style costs, the plan steps down to a style that fits.

## How the database is connected

1. `public/app.js` sends a trip or a message to the server.
2. `server/checks.py` refuses anything that isn't on its list of allowed fields.
3. `server/main.py` hands the SQL to `server/database.py`.
4. `server/database.py` picks the database from the settings:
   - **On your PC:** a SQLite file, `data/myway.db`, made the first time it's needed.
   - **Online:** Turso, over HTTPS, using `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.

The SQL is the same for both. The tables are created automatically. Render's free disk is
wiped whenever the server restarts, so without the Turso settings the live site refuses to
save instead of losing data later.

| Request | What it does | Limit per visitor per day |
|---|---|---|
| `POST /api/enquiries` | Saves a contact message | 5 (90 for the whole site) |
| `POST /api/trips` | Saves a trip and returns its link id | 30 (2,000 for the whole site) |
| `GET /api/trips/{id}` | Opens a saved trip | none |
| `GET /api/health` | Lets Render check the server is up | none |

Change the limits at the top of `server/main.py`.

| Table | What | Kept for |
|---|---|---|
| `enquiries` | Name, email, country, topic, message | 6 months |
| `trips` | Plan settings only | 1 year |
| `hits` | Daily counters under a one-way hash, no IP addresses | 1 day |

Anything older is deleted when the server starts, and then at most once a day when it's used.

## Weather

When a trip starts within 16 days, the visitor's browser asks Open-Meteo for all twelve
places in one request, once a visit. No key is needed. The request holds the places'
coordinates, never the visitor's plan or location, though Open-Meteo sees the visitor's IP
address as any website does. If it fails, the plan still works and the page says so.
The free service is for non-commercial use, so a version with ads or bookings would need
their paid plan.
