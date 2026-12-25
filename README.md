# MyWay

[![CI](https://github.com/Mohit1473/myway/actions/workflows/ci.yml/badge.svg)](https://github.com/Mohit1473/myway/actions/workflows/ci.yml)

**Plan a trip around Australia, hour by hour, with a price for every stop.**

MyWay asks for your dates, budget, pace and interests, then plans the whole trip: which
places to visit, what to do each morning, afternoon and evening, where to stay, and
roughly what each stop costs. Change any answer and the plan redraws straight away. When
you're happy with it, download it as a printable PDF.

**Live demo:** [myway-z5kt.onrender.com](https://myway-z5kt.onrender.com) (free hosting: the
first visit after a quiet spell takes about a minute while the server wakes up)

![The MyWay home page: the Twelve Apostles at dusk behind the words One lap at a time, with a Plan my trip button](docs/screenshots/web-home.png)

## How it works

The planner is seven short pages, one question at a time, with the price per person always
in view:

1. **Trip.** Who's going, where from, where to (or let MyWay choose), when and for how long
   (3 to 28 days).
2. **Style.** Pace, comfort level and budget.
3. **Interests.** Beaches, wildlife, hiking, food, culture or snow.
4. **Route.** MyWay picks from twelve places across Australia by season, interests,
   distance and budget, and shows them on a map.
5. **Days.** Dates, times, places and prices for each stop. Full-day trips, such as Phillip
   Island, are broken into timed stops. Swap or remove a stop here.
6. **Hotels.** 3, 4 and 5-star options with a rough price a night. Pick one and the total
   updates.
7. **Finish.** Download the PDF, or save the trip and share its link.

![Step 2 of 7: pace, where you stay and budget, with a progress bar above and Back and Continue below](docs/screenshots/web-steps.png)

![A five-day Melbourne trip: the total per person, the price of each stop, and a map of Australia with Melbourne marked](docs/screenshots/web-plan.png)

```mermaid
flowchart LR
    V[Your answers] --> P[Planner<br/>in the browser]
    G[(Guide: places, times,<br/>prices, hotels)] --> P
    P --> D[Day-by-day plan]
    D --> F[Printable PDF]
    D -->|Save and share| W[FastAPI on Render]
    C[Contact form] --> W
    W --> B[(Turso<br/>online SQLite)]
    W -->|copy of each message| E[Owner's email]
```

## What makes it different

- **A real plan, not a list of places.** Every day is dated and timed, with travel days
  and arrival times allowed for.
- **Famous places first.** The planner favours must-see sights, and lists only a couple of
  popular restaurants per stop.
- **Knows the season.** It favours places in their good months, and leaves out
  activities that don't run in the month you travel.
- **Weather for each day.** Trips within the next 16 days show a daily forecast, with a
  tip for very hot, wet or stormy days.
- **A PDF worth printing.** A photo cover, a boarding-pass summary, a colour for each
  stop, and the hotels at the end. It's made in your browser, so nothing is uploaded.
- **Free to run.** Built to fit the free plans of Render, Turso and Resend.
- **Checked before it goes live.** Every push runs the tests and security scans, and Render
  only updates the site if they pass.
- **Private by default.** The plan stays in your browser unless you save it, and a saved
  trip holds no names or contact details.

## See it in action

One day of the Melbourne plan, with the Phillip Island trip broken into timed stops:

![The Phillip Island day, opened to show each stop with its time, and the price of the day](docs/screenshots/web-day.png)

Hotels have their own page:

![Hotels in Melbourne by star rating, each with a price a night and a Choose button](docs/screenshots/web-hotels.png)

The same trip as a PDF:

![The Melbourne PDF: a photo cover with a boarding-pass summary, then the day-by-day pages and hotels](docs/screenshots/pdf-melbourne.png)

To run it yourself, every command is in the [technical reference](docs/technical.md).
To put it online, see [putting MyWay online](docs/deploy.md).

## Limitations

- **The free server sleeps.** After 15 quiet minutes, the next visit takes about a minute to
  load. Saved trips and messages are safe: they're in a separate online database.
- **Prices are a guide.** Main ticket prices were checked in December 2026. Hotel, food,
  flight and car prices are estimates, and nothing is booked.
- **Prices don't update themselves.** They live in `public/guide.js` and are refreshed by hand.
- **Day-trip stop times are suggestions.** Stops that depend on a train, ferry, tour or
  opening hours were checked in December 2026; confirm them before you go.
- **Distances are straight lines,** so real drives are longer.
- **Weather reaches 16 days ahead** and is for the main town of each stop, not every
  day-trip location.
- **Twelve places,** not all of Australia.
- **Saved trips last a year,** then they're deleted.
- **Email copies depend on Resend's free plan,** up to 100 a day. Every message is also
  saved in the database, so none are lost if an email fails.

## Contributing

Suggestions are welcome as issues or pull requests from a fork. Every change must pass
the automated tests and security scans before it is merged. Please report security issues
privately (see [SECURITY.md](SECURITY.md)).

## Author

Designed and built by [Mohit Shivashankar](https://github.com/Mohit1473).

## Credits

Photos are from Wikimedia Commons, credited on the site and in the PDF under their own
licences. Fonts: Lora, Montserrat and Roboto (SIL Open Font License). PDFs:
[jsPDF](https://github.com/parallax/jsPDF) (MIT). Layout inspired by
[tourism-website](https://github.com/PritamSarbajna/tourism-website) (MIT).

Weather: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0), whose free service is for
non-commercial use.

The code is under the [Apache 2.0 licence](LICENSE). MyWay is a personal project, not
affiliated with any tourism body, tour operator or hotel, or with Canberra's MyWay+
transport service.
