# ebike-lead-generator

Proof-of-concept lead generator for **Electrified eBikes**.

1. **Landing page.** A copy of the electrifiedebikes.com homepage (header,
   slideshow, brand marquee, store sections, locations, footer). Images and
   links point at the live store.
2. **Ride-by.** Shortly after the page loads, a cartoon of the Electrified guy
   (gray beard, glasses, cap with sunglasses on the brim, neon shirt) rides a
   black moto-style eBike along the bottom of the screen, left to right and then
   right to left. Mid-screen on each pass he turns to face the viewer and waves.
   Clicking him starts the quiz.
3. **Parked call to action.** On the third pass he rides in from the left, brakes,
   hops off and stands next to his bike (kickstand down) in the bottom-right
   corner, with a green **"Click here to find your perfect ride"** button beside
   him. If it's dismissed (×), a small green "Find your perfect ride" button
   stays in the bottom-left corner. The store's own "Book a Test Ride" buttons also open
   the quiz.
4. **Bike matcher.** Opens full screen in its own style: 8 questions, then a
   matched make and model with specs, a "why it fits you" list and alternates.
   After switching to an alternate, a "Back to your top match" button (and a
   "Top match" tag in the alternates list) returns to the original pick.
5. **Test-ride booking.** Above the scheduler, the same cartoon guy stands by
   his bike with both hands up, saying **"Don't just ride, get ELECTRIFIED!"**
   (the bubble pops when the scheduler scrolls into view). Pick the
   St. Petersburg or Clearwater store, then a day (date tiles plus a
   **More dates** calendar up to 90 days out), then a time. First name, cell
   phone and email are required.

Brands in the catalog: Velotric, Himiway, Lectric, Jasion, Heybike, Emojo,
REVIBIKES, Super73, Pedego.

## Run it

It's a static site with no build step or dependencies.

- Open `index.html` in a browser, or
- serve the folder: `python3 -m http.server 8000`, then visit http://localhost:8000

## The questions

| # | Question | Used for |
|---|----------|----------|
| 1 | Rider height | Frame fit (size) |
| 2 | Main use: commute, cruise, fitness, trails, cargo | Bike category |
| 3 | Terrain: flat, hills, gravel/beach, dirt trails | Motor and tire suitability |
| 4 | Typical ride distance | Battery range |
| 5 | Speed: 20 mph pedal-assist, 20 mph with throttle, or 28 mph | eBike class and top speed |
| 6 | Step-through or step-over frame | Frame style |
| 7 | Must-haves (multi-select): folding, fat tires, lightweight, three wheels, moto style | Special features |
| 8 | Budget | Price |

Each bike gets a score for every answer (see `js/matcher.js`). The best score
is shown as the match, the next three are offered as alternates, and the
visitor can switch to any of them before booking.

## Project layout

```
index.html            landing page copy, ride-by + pop-out, matcher (quiz, match + scheduler, confirmation)
css/landing.css       landing-page styles that mirror electrifiedebikes.com
css/styles.css        matcher, ride-by, pop-out and launcher styles
js/config.js          dealer name, lead webhook URL, ride-by timing, stores, store hours / booking slots
js/landing.js         slideshow, mobile menu, ride-by animation, pop-out, launcher
js/bikes.js           the bike catalog (edit this to change models, prices and specs)
js/matcher.js         questions + scoring (no DOM; tested in Node)
js/illustrations.js   generated SVG bikes and the animated rider
js/app.js             screen flow, scheduler, form validation, lead submission
tests/                node --test tests/*.test.js
```

## Before going live

- **Check the catalog.** Models, prices and specs in `js/bikes.js` are
  approximate and need to be checked against current inventory. Each bike can be
  edited without changing any other code.
- **Send leads somewhere.** Set `leadWebhookUrl` in `js/config.js` to any endpoint
  that accepts a JSON POST (a Zapier/Make webhook, CRM form endpoint or serverless
  function). Until then, leads stay in the visitor's browser (`localStorage`
  key `ebike-leads`) and are logged to the console.
- **Store hours.** Bookable times per weekday are in `js/config.js`
  (`scheduling.hours`), currently matching the posted hours (M-F 10-7, Sat 10-5,
  Sun 11-5, last ride an hour before close). Slots aren't checked against real availability yet. That needs
  a calendar or booking system behind the webhook.
- **Photos.** Bikes are drawn as SVG so the POC needs no image assets. Product
  photos can replace them later.

Lead payload example:

```json
{
  "firstName": "Sam",
  "phone": "+15555551234",
  "email": "sam@example.com",
  "smsConsent": true,
  "store": { "id": "st-pete", "name": "St. Petersburg", "address": "3951 Tyrone Blvd N #801, St. Petersburg, FL 33709" },
  "testRide": { "start": "2026-12-03T17:00:00.000Z", "localTime": "Thursday, December 3, 2026 at 12:00 PM", "minutes": 30 },
  "bike": { "id": "velotric-nomad2", "brand": "Velotric", "model": "Nomad 2", "price": 1899 },
  "quizAnswers": { "height": 69, "use": "leisure", "terrain": "hills", "distance": 40, "speed": "fast", "frame": "any", "musts": ["fat"], "budget": 2000 },
  "source": "ebike-lead-generator",
  "submittedAt": "2026-12-01T14:05:00.000Z"
}
```

## Landing page

The landing page copies the dealer's homepage for demo purposes, and its images
are loaded straight from electrifiedebikes.com. Get the dealer's OK before
sharing it publicly (for example on GitHub Pages). For production, the ride-by,
pop-out and matcher are meant to be embedded in the real store site rather than
served alongside a copy of it.

Ride-by timing (start delay, crossing speed, when he waves, the park-in) is in
`js/config.js` under `rideBy`. Visitors who have turned on reduced motion skip
the riding and see him already parked with the button beside him.

The earlier pop-out card (V2) that appeared after the passes is kept commented
out in `index.html` and `js/landing.js`.

## Restoring the original full-screen hero

The first version opened on a full-screen animated scene (sky, hills, road) with
the call to action in the middle. It is kept, commented out, in three places,
each marked **V1**:

- `index.html`: the `view-hero` section
- `css/styles.css`: the "V1 FULL-SCREEN HERO" block at the end
- `js/app.js`: the V1 hero code near the top

The V1 hero and the ride-by both draw the rider into an element with id `rider`,
so remove the ride-by block from `index.html` (and `js/landing.js`) when restoring it.

## Tests

```bash
node --test tests/*.test.js
```

The tests check that typical riders get sensible matches (cargo, budget, folding,
trail, trike, moto) and that every bike in the catalog is the top match for at
least one set of answers, so no brand is left out.

## Deploy

`.github/workflows/pages.yml` publishes the site to GitHub Pages on every push
to `main`. Turn it on once: repo **Settings → Pages → Source: GitHub Actions**.
