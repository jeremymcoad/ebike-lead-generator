# ebike-lead-generator

Proof-of-concept lead generator for **Electrified eBikes**. A visitor watches a
rider pedal onto the screen, clicks **"Click here to find your perfect ride"**,
answers 8 quick questions, and gets a matched make and model with specs and a
"why it fits you" list. They then book a test ride on that bike by entering
their first name, cell phone and email.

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
index.html            screens: landing animation, quiz, match + scheduler, confirmation
css/styles.css        all styling (responsive, honours reduced-motion)
js/config.js          dealer name, lead webhook URL, store hours / booking slots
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
- **Set store hours.** Bookable days and time slots are in `js/config.js`
  (`scheduling`). Slots aren't checked against real availability yet. That needs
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
  "testRide": { "start": "2026-12-03T17:00:00.000Z", "localTime": "Thursday, December 3, 2026 at 12:00 PM", "minutes": 30 },
  "bike": { "id": "velotric-nomad2", "brand": "Velotric", "model": "Nomad 2", "price": 1899 },
  "quizAnswers": { "height": 69, "use": "leisure", "terrain": "hills", "distance": 40, "speed": "fast", "frame": "any", "musts": ["fat"], "budget": 2000 },
  "source": "ebike-lead-generator",
  "submittedAt": "2026-12-01T14:05:00.000Z"
}
```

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
