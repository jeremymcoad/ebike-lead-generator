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

  // Landing-page attention grabber (the Electrified guy on his eBike).
  rideBy: {
    startDelayMs: 1200,   // wait after page load before the first pass
    passMs: 4000,         // one crossing (pass 1 left-to-right, pass 2 right-to-left)
    gapMs: 500,           // pause between passes
    waveFrom: 0.3,        // during each crossing he faces the screen and waves
    waveTo: 0.72,         //   between these fractions of the pass
    parkMs: 2200,         // pass 3: ride in from the left and brake to a stop
    bubbleDelayMs: 900    // after hopping off, wave, then show the speech bubble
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
