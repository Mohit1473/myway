# MyWay: technical reference

The [README](../README.md) is the overview. This page has every command and how each part works.

## Every command

Needs [Node.js](https://nodejs.org) 22.19 or newer.

| Command | What it does |
|---|---|
| `npm install` | Installs Wrangler, the only dependency |
| `npm run dev` | Creates the local test database and starts the site at http://localhost:8787 |
| `npm test` | Runs the tests |
| `npm run enquiries:local` | Shows the last 20 test messages |
| `npm run enquiries` | Shows the last 20 messages on the live site |
| `npm run db:create` | Creates the live database (once) |
| `npm run db:migrate` | Creates or updates the live tables |
| `npm run deploy` | Puts the site online |

## Files

| Path | What it does |
|---|---|
| `public/index.html` | The page |
| `public/style.css` | The styles, for dark and light mode |
| `public/app.js` | The trip planner and everything you can click |
| `public/guide.js` | Places, activities, prices, hotels and day trips. Edit this to update prices |
| `public/weather.js` | Gets and words the daily forecast |
| `public/pdf.js`, `public/pdf-fonts.js` | Make the PDF in the visitor's browser |
| `src/index.js` | The server: saves messages and trips |
| `src/email.js` | Emails you a copy of each contact message |
| `src/validate.js` | Checks everything visitors send |
| `migrations/` | Database tables |
| `test/` | Tests for the guide's data, the weather, the emails and the server's checks |

There is no framework and no build step: the files in `public/` are served as they are.

## Pages

The site is one HTML file that shows one page at a time. The address says which: `#home`,
`#plan-1` to `#plan-7`, `#explore`, `#tours`, `#about`, `#credits` and `#contact`. On the days
and hotels pages a last number picks the stop, so `#plan-5-2` is day by day for the second
stop. The code is at the end of `public/app.js`, under "pages".

## How a trip is planned

1. **Choosing places.** Each place scores points for matching interests, good months and
   being close to the route so far. Places are then ordered by shortest distance.
2. **Filling days.** Each day has a morning, afternoon and evening. Activities score
   points for being a must-see, for being near the rest of that day's plan, and for
   matching your interests. Two
   full-day trips in a row are avoided when another must-see fits.
3. **Pricing.** Stay, food, activities and transport are added up for each stop and
   rounded to the nearest $50.

## Weather

When a trip starts within 16 days, the visitor's browser asks Open-Meteo for all twelve
places in one request, once a visit. No key is needed. The request holds the places'
coordinates, never the visitor's plan or location, though Open-Meteo sees the visitor's IP
address as any website does. If it fails, the plan still works and the page says so.
The free service is for non-commercial use, so a version with ads or bookings would need
their paid plan.

## The server

| Request | What it does | Limit per visitor per day |
|---|---|---|
| `POST /api/enquiries` | Saves a contact message | 5 |
| `POST /api/trips` | Saves a trip and returns its link id | 30 |
| `GET /api/trips/:id` | Opens a saved trip | none |

Change the limits at the top of `src/index.js`.

## What is stored

| Table | What | Kept for |
|---|---|---|
| `enquiries` | Name, email, country, topic, message | 6 months |
| `trips` | Plan settings only | 1 year |
| `hits` | Daily counters under a one-way hash, no IP addresses | 1 day |

A daily clean-up deletes anything older.
