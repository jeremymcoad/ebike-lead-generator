/*
 * Dealer settings. Edit these without touching the app code.
 */
window.APP_CONFIG = {
  dealerName: "Electrified eBikes",
  dealerUrl: "https://www.electrifiedebikes.com/",

  // Where test-ride requests go. Leave empty for the proof of concept:
  // requests are then kept in this browser (localStorage) and logged to the console.
  // Point it at any endpoint that accepts a JSON POST (Zapier/Make webhook,
  // CRM form endpoint, serverless function, etc.).
  leadWebhookUrl: "",

  // Landing-page attention grabber.
  rideBy: {
    startDelayMs: 1500,   // wait after page load before the first pass
    passes: 2,            // times the rider crosses the screen
    passMs: 7000,         // duration of one crossing
    gapMs: 900,           // pause between crossings
    popupDelayMs: 400     // pause after the last pass before the pop-out
  },

  stores: [
    {
      id: "st-pete",
      name: "St. Petersburg",
      address: "3951 Tyrone Blvd N #801, St. Petersburg, FL 33709",
      phone: "(727) 238-0819",
      note: "Right next to the Pinellas Trail"
    },
    {
      id: "clearwater",
      name: "Clearwater",
      address: "1602 Gulf to Bay Boulevard, Clearwater, FL 33755",
      phone: "(727) 557-8135"
    }
  ],

  // Test-ride scheduling.
  scheduling: {
    tileDays: 10,           // date tiles shown before the "More dates" picker
    maxDaysAhead: 90,       // furthest date the picker allows
    slotMinutes: 60,
    rideLengthMinutes: 30,
    minLeadHours: 2,        // no same-day slots sooner than this
    // Bookable start times per weekday (0 = Sunday ... 6 = Saturday), 24h clock.
    // Matches store hours: M-F 10-7, Sat 10-5, Sun 11-5 (last ride an hour before close).
    // Use null for a closed day.
    hours: {
      0: [11, 16],
      1: [10, 18], 2: [10, 18], 3: [10, 18], 4: [10, 18], 5: [10, 18],
      6: [10, 16]
    }
  }
};
