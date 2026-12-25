# MyWay

[![CI](https://github.com/Mohit1473/myway/actions/workflows/ci.yml/badge.svg)](https://github.com/Mohit1473/myway/actions/workflows/ci.yml)

**Plan a trip around Australia, hour by hour, with a price for every stop.**

MyWay asks for your dates, budget, pace and interests, then plans the whole trip: which
places to visit, what to do each morning, afternoon and evening, where to stay, and
roughly what each stop costs. Change any answer and the plan redraws straight away. When
you're happy with it, download it as a printable PDF.

![The MyWay home page: the Twelve Apostles at dusk behind the words One lap at a time, with a Plan my trip button](docs/screenshots/web-home.png)

## How it works

1. **Tell it about your trip.** Who's going, when, for how long (3 to 28 days), your
   budget, how you like to travel and what you enjoy.
2. **Get a route.** MyWay picks from twelve places across Australia by season, interests,
   distance and budget. You can add, remove or reorder them, or plan just one city.
3. **Read it day by day.** Each day has dates, times, places and prices. Full-day trips,
   such as Phillip Island, are broken into timed stops.
4. **Choose hotels.** 3, 4 and 5-star options are listed at the end of each stop with a
   rough price a night. Pick one and the total updates.
5. **Take it with you.** Download the PDF, or save the trip and share its link.

![A five-day Melbourne trip: the total per person, the price of each stop, and a map of Australia with Melbourne marked](docs/screenshots/web-plan.png)

```mermaid
flowchart LR
    V[Your answers] --> P[Planner<br/>in the browser]
    G[(Guide: places, times,<br/>prices, hotels)] --> P
    P --> D[Day-by-day plan]
    D --> F[Printable PDF]
    D -->|Save and share| W[Cloudflare Worker]
    C[Contact form] --> W
    W --> B[(D1 database)]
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
- **Free to run.** Built to fit Cloudflare's free plan, with no paid services.
- **Checked before it goes live.** Every push runs the tests and a security scan, and
  automatic deploys only go ahead if both pass.
- **Private by default.** The plan stays in your browser unless you save it, and a saved
  trip holds no names or contact details.

## See it in action

One day of the Melbourne plan, with the Phillip Island trip broken into timed stops:

![The Phillip Island day, opened to show each stop with its time, and the price of the day](docs/screenshots/web-day.png)

The same trip as a PDF:

![The Melbourne PDF: a photo cover with a boarding-pass summary, then the day-by-day pages and hotels](docs/screenshots/pdf-melbourne.png)

To run it yourself, every command is in the [technical reference](docs/technical.md).
To put it online, see [putting MyWay online](docs/deploy.md).

## Limitations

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
the automated tests and security scan before it is merged. Please report security issues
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
