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

  // Test-ride scheduling. Days use JavaScript numbering: 0 = Sunday ... 6 = Saturday.
  scheduling: {
    daysAhead: 14,          // how far out customers can book
    openDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
    firstSlotHour: 10,      // 10:00 AM
    lastSlotHour: 17,       // last ride starts 5:00 PM
    slotMinutes: 60,
    rideLengthMinutes: 30,
    minLeadHours: 2         // no same-day slots sooner than this
  }
};
