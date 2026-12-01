/*
 * eBike catalog used by the matcher.
 *
 * Brands carried: Velotric, Himiway, Lectric, Jasion, Heybike, Emojo,
 * REVIBIKES, Super73, Pedego.
 *
 * PROOF-OF-CONCEPT DATA: models, prices and specs are approximate and must be
 * checked against the dealer's current inventory before launch. To change the
 * lineup, edit this list only; the quiz and results read from it.
 *
 * Field reference
 *   price        MSRP in USD
 *   class        1 = pedal assist to 20 mph, 2 = throttle to 20 mph, 3 = pedal assist to 28 mph
 *   topSpeed     assisted top speed, mph (as delivered or unlockable)
 *   range        [low, high] estimated miles per charge
 *   uses         commute | fitness | trail | leisure | cargo
 *   terrain      paved | hills | gravel | trail
 *   frames       step-through | step-over
 *   minHeight / maxHeight   rider height in inches the model fits
 *   folding, cargo, throttle   booleans
 *   style        illustration: city | fat | folding | cargo | moto | mtb | trike
 *   color        accent color for the illustration
 */
window.BIKES = [
  // ---------------- Velotric ----------------
  {
    id: "velotric-discover2", brand: "Velotric", model: "Discover 2",
    tagline: "Long-range commuter with torque sensing and throttle",
    price: 1499, class: 3, topSpeed: 28, range: [50, 80],
    motor: "750W peak rear hub, torque sensor", battery: "692Wh", weight: 64, tires: '27.5" x 2.4"',
    uses: ["commute", "fitness", "leisure"], terrain: ["paved", "hills", "gravel"],
    frames: ["step-through", "step-over"], minHeight: 60, maxHeight: 77,
    folding: false, cargo: false, throttle: true, style: "city", color: "#ff6b35"
  },
  {
    id: "velotric-nomad2", brand: "Velotric", model: "Nomad 2",
    tagline: "Full-power fat-tire explorer with huge range",
    price: 1899, class: 3, topSpeed: 28, range: [60, 100],
    motor: "750W rear hub, torque sensor", battery: "960Wh", weight: 79, tires: '26" x 4"',
    uses: ["leisure", "trail", "commute"], terrain: ["gravel", "trail", "hills", "paved"],
    frames: ["step-through", "step-over"], minHeight: 61, maxHeight: 77,
    folding: false, cargo: false, throttle: true, style: "fat", color: "#3a5a40"
  },
  {
    id: "velotric-fold1", brand: "Velotric", model: "Fold 1",
    tagline: "Folding bike for small spaces, cars and RVs",
    price: 1099, class: 2, topSpeed: 20, range: [40, 55],
    motor: "500W rear hub", battery: "540Wh", weight: 67, tires: '20" x 4"',
    uses: ["commute", "leisure"], terrain: ["paved", "gravel"],
    frames: ["step-through"], minHeight: 59, maxHeight: 75,
    folding: true, cargo: false, throttle: true, style: "folding", color: "#e63946"
  },

  // ---------------- Himiway ----------------
  {
    id: "himiway-cruiser", brand: "Himiway", model: "Cruiser",
    tagline: "Best-selling all-terrain fat tire with long range",
    price: 1299, class: 2, topSpeed: 25, range: [45, 60],
    motor: "750W rear hub", battery: "840Wh", weight: 77, tires: '26" x 4"',
    uses: ["leisure", "commute", "trail"], terrain: ["paved", "gravel", "hills", "trail"],
    frames: ["step-through", "step-over"], minHeight: 61, maxHeight: 77,
    folding: false, cargo: false, throttle: true, style: "fat", color: "#1d3557"
  },
  {
    id: "himiway-cobra-pro", brand: "Himiway", model: "Cobra Pro",
    tagline: "Full-suspension fat-tire bike built for rough terrain",
    price: 2599, class: 3, topSpeed: 28, range: [50, 80],
    motor: "1000W peak mid-drive", battery: "960Wh", weight: 88, tires: '26" x 4.8"',
    uses: ["trail", "leisure"], terrain: ["trail", "gravel", "hills"],
    frames: ["step-over"], minHeight: 64, maxHeight: 78,
    folding: false, cargo: false, throttle: true, style: "mtb", color: "#2b2d42"
  },
  {
    id: "himiway-big-dog", brand: "Himiway", model: "Big Dog",
    tagline: "Fat-tire cargo hauler for kids, groceries and gear",
    price: 1699, class: 2, topSpeed: 20, range: [45, 80],
    motor: "750W rear hub", battery: "960Wh", weight: 82, tires: '20" x 4"',
    uses: ["cargo", "commute", "leisure"], terrain: ["paved", "gravel", "hills"],
    frames: ["step-through"], minHeight: 60, maxHeight: 77,
    folding: false, cargo: true, throttle: true, style: "cargo", color: "#f4a261"
  },

  // ---------------- Lectric ----------------
  {
    id: "lectric-xp3", brand: "Lectric", model: "XP 3.0",
    tagline: "America's go-to folding eBike at a hard-to-beat price",
    price: 999, class: 3, topSpeed: 28, range: [45, 65],
    motor: "500W rear hub (1310W peak)", battery: "48V 14Ah", weight: 64, tires: '20" x 3"',
    uses: ["commute", "leisure"], terrain: ["paved", "gravel"],
    frames: ["step-through", "step-over"], minHeight: 58, maxHeight: 76,
    folding: true, cargo: false, throttle: true, style: "folding", color: "#2196f3"
  },
  {
    id: "lectric-xpedition", brand: "Lectric", model: "XPedition",
    tagline: "Long-tail cargo bike for families on a budget",
    price: 1399, class: 2, topSpeed: 20, range: [40, 75],
    motor: "750W rear hub", battery: "672Wh (dual-battery ready)", weight: 75, tires: '20" x 3"',
    uses: ["cargo", "commute"], terrain: ["paved", "hills"],
    frames: ["step-through"], minHeight: 60, maxHeight: 77,
    folding: false, cargo: true, throttle: true, style: "cargo", color: "#00a6a6"
  },
  {
    id: "lectric-xp-trike", brand: "Lectric", model: "XP Trike",
    tagline: "Stable folding three-wheeler with a big rear basket",
    price: 1499, class: 2, topSpeed: 20, range: [35, 60],
    motor: "500W rear hub", battery: "48V 10.4Ah", weight: 75, tires: '20" x 3"',
    uses: ["leisure", "cargo"], terrain: ["paved"],
    frames: ["step-through"], minHeight: 56, maxHeight: 76,
    folding: true, cargo: true, throttle: true, style: "trike", color: "#7b2cbf"
  },
  {
    id: "lectric-one", brand: "Lectric", model: "ONE",
    tagline: "Premium commuter with a Pinion gearbox and belt drive",
    price: 1999, class: 3, topSpeed: 28, range: [45, 90],
    motor: "750W rear hub, torque sensor", battery: "48V 15Ah", weight: 70, tires: '27.5" x 2.4"',
    uses: ["commute", "fitness"], terrain: ["paved", "hills", "gravel"],
    frames: ["step-over"], minHeight: 63, maxHeight: 78,
    folding: false, cargo: false, throttle: true, style: "city", color: "#0d1b2a"
  },

  // ---------------- Jasion ----------------
  {
    id: "jasion-eb5", brand: "Jasion", model: "EB5",
    tagline: "Light, simple, affordable first eBike",
    price: 699, class: 2, topSpeed: 20, range: [25, 40],
    motor: "350W rear hub", battery: "360Wh", weight: 50, tires: '26" x 1.95"',
    uses: ["leisure", "commute", "fitness"], terrain: ["paved", "gravel"],
    frames: ["step-over"], minHeight: 60, maxHeight: 74,
    folding: false, cargo: false, throttle: true, style: "city", color: "#6c757d"
  },
  {
    id: "jasion-eb7", brand: "Jasion", model: "EB7 2.0",
    tagline: "Easy-mount step-through for casual rides",
    price: 799, class: 2, topSpeed: 20, range: [30, 45],
    motor: "350W rear hub", battery: "360Wh", weight: 52, tires: '26" x 2.1"',
    uses: ["leisure", "commute"], terrain: ["paved"],
    frames: ["step-through"], minHeight: 58, maxHeight: 74,
    folding: false, cargo: false, throttle: true, style: "city", color: "#e5989b"
  },

  // ---------------- Heybike ----------------
  {
    id: "heybike-ranger-s", brand: "Heybike", model: "Ranger S",
    tagline: "Folding fat tire that rides anywhere and stores anywhere",
    price: 999, class: 2, topSpeed: 20, range: [40, 55],
    motor: "500W rear hub (750W peak)", battery: "48V 15Ah", weight: 70, tires: '20" x 4"',
    uses: ["leisure", "commute"], terrain: ["paved", "gravel", "trail"],
    frames: ["step-through"], minHeight: 59, maxHeight: 76,
    folding: true, cargo: false, throttle: true, style: "folding", color: "#ffb703"
  },
  {
    id: "heybike-cityscape", brand: "Heybike", model: "Cityscape",
    tagline: "Low-cost upright commuter with an easy step-through",
    price: 799, class: 2, topSpeed: 20, range: [30, 50],
    motor: "350W rear hub", battery: "36V 10.4Ah", weight: 55, tires: '27.5" x 2.2"',
    uses: ["commute", "leisure"], terrain: ["paved"],
    frames: ["step-through"], minHeight: 59, maxHeight: 75,
    folding: false, cargo: false, throttle: true, style: "city", color: "#8ecae6"
  },

  // ---------------- Emojo ----------------
  {
    id: "emojo-lynx-pro", brand: "Emojo", model: "Lynx Pro",
    tagline: "Rugged folding fat-tire bike with front suspension",
    price: 1299, class: 2, topSpeed: 20, range: [35, 50],
    motor: "750W rear hub", battery: "48V 15Ah", weight: 68, tires: '20" x 4"',
    uses: ["leisure", "commute"], terrain: ["paved", "gravel", "trail", "hills"],
    frames: ["step-through"], minHeight: 59, maxHeight: 76,
    folding: true, cargo: false, throttle: true, style: "folding", color: "#06d6a0"
  },
  {
    id: "emojo-caddy-pro", brand: "Emojo", model: "Caddy Pro",
    tagline: "Comfortable electric trike for errands and stability",
    price: 1999, class: 2, topSpeed: 20, range: [30, 45],
    motor: "500W rear hub", battery: "48V 13Ah", weight: 88, tires: '24" x 3"',
    uses: ["leisure", "cargo"], terrain: ["paved"],
    frames: ["step-through"], minHeight: 56, maxHeight: 76,
    folding: false, cargo: true, throttle: true, style: "trike", color: "#118ab2"
  },

  // ---------------- REVIBIKES ----------------
  {
    id: "revi-cheetah", brand: "REVIBIKES", model: "Cheetah",
    tagline: "Moto-styled fat tire with bench seat and dual suspension",
    price: 2199, class: 2, topSpeed: 20, range: [35, 60],
    motor: "750W rear hub", battery: "48V 20Ah", weight: 80, tires: '20" x 4"',
    uses: ["leisure", "commute"], terrain: ["paved", "gravel"],
    frames: ["step-over"], minHeight: 60, maxHeight: 76,
    folding: false, cargo: false, throttle: true, style: "moto", color: "#d62828"
  },
  {
    id: "revi-rebel", brand: "REVIBIKES", model: "Rebel",
    tagline: "Powerful all-terrain fat tire for trails and beach",
    price: 2399, class: 3, topSpeed: 28, range: [40, 60],
    motor: "750W rear hub", battery: "48V 17.5Ah", weight: 78, tires: '26" x 4"',
    uses: ["trail", "leisure", "commute"], terrain: ["trail", "gravel", "hills", "paved"],
    frames: ["step-over"], minHeight: 63, maxHeight: 78,
    folding: false, cargo: false, throttle: true, style: "fat", color: "#495057"
  },

  // ---------------- Super73 ----------------
  {
    id: "super73-zx", brand: "Super73", model: "ZX",
    tagline: "Super73 style in a lighter, more affordable package",
    price: 1995, class: 2, topSpeed: 20, range: [30, 50],
    motor: "750W rear hub", battery: "48V 15Ah", weight: 63, tires: '20" x 4"',
    uses: ["leisure", "commute"], terrain: ["paved", "gravel"],
    frames: ["step-over"], minHeight: 61, maxHeight: 76,
    folding: false, cargo: false, throttle: true, style: "moto", color: "#f77f00"
  },
  {
    id: "super73-s2", brand: "Super73", model: "S2",
    tagline: "The iconic moto-style eBike with front suspension and app tuning",
    price: 3295, class: 3, topSpeed: 28, range: [40, 75],
    motor: "750W rear hub (2000W peak)", battery: "48V 20Ah", weight: 73, tires: '20" x 4"',
    uses: ["commute", "leisure"], terrain: ["paved", "gravel", "hills"],
    frames: ["step-over"], minHeight: 63, maxHeight: 78,
    folding: false, cargo: false, throttle: true, style: "moto", color: "#212529"
  },
  {
    id: "super73-r-adventure", brand: "Super73", model: "R Adventure",
    tagline: "Full-suspension moto bike for dirt, sand and everything else",
    price: 3995, class: 3, topSpeed: 28, range: [40, 75],
    motor: "750W rear hub (2000W peak)", battery: "48V 20Ah", weight: 82, tires: '20" x 4.5"',
    uses: ["trail", "leisure"], terrain: ["trail", "gravel", "hills", "paved"],
    frames: ["step-over"], minHeight: 64, maxHeight: 78,
    folding: false, cargo: false, throttle: true, style: "moto", color: "#606c38"
  },

  // ---------------- Pedego ----------------
  {
    id: "pedego-boomerang", brand: "Pedego", model: "Boomerang Plus",
    tagline: "Ultra-low step-through for effortless, confident rides",
    price: 3695, class: 2, topSpeed: 20, range: [30, 70],
    motor: "500W rear hub, torque sensor", battery: "48V 15Ah", weight: 62, tires: '26" x 2.35"',
    uses: ["leisure", "commute"], terrain: ["paved", "hills"],
    frames: ["step-through"], minHeight: 56, maxHeight: 74,
    folding: false, cargo: false, throttle: true, style: "city", color: "#bc6c25"
  },
  {
    id: "pedego-interceptor", brand: "Pedego", model: "Interceptor",
    tagline: "Classic beach-cruiser comfort with dealer-backed quality",
    price: 3495, class: 2, topSpeed: 20, range: [30, 70],
    motor: "500W rear hub", battery: "48V 15Ah", weight: 60, tires: '26" x 2.35"',
    uses: ["leisure", "fitness"], terrain: ["paved", "gravel"],
    frames: ["step-through", "step-over"], minHeight: 60, maxHeight: 78,
    folding: false, cargo: false, throttle: true, style: "city", color: "#0077b6"
  },
  {
    id: "pedego-ridge-rider", brand: "Pedego", model: "Ridge Rider",
    tagline: "Mid-drive mountain bike for climbing and trail rides",
    price: 4995, class: 1, topSpeed: 20, range: [30, 60],
    motor: "Mid-drive, 90Nm", battery: "48V 15Ah", weight: 60, tires: '27.5" x 2.8"',
    uses: ["trail", "fitness"], terrain: ["trail", "hills", "gravel"],
    frames: ["step-over"], minHeight: 63, maxHeight: 78,
    folding: false, cargo: false, throttle: false, style: "mtb", color: "#386641"
  },
  {
    id: "pedego-stretch", brand: "Pedego", model: "Stretch",
    tagline: "Premium long-tail cargo bike for passengers and serious hauling",
    price: 5995, class: 2, topSpeed: 20, range: [30, 70],
    motor: "Mid-drive", battery: "48V 15Ah", weight: 90, tires: '24" x 2.6"',
    uses: ["cargo", "commute"], terrain: ["paved", "hills"],
    frames: ["step-through"], minHeight: 60, maxHeight: 77,
    folding: false, cargo: true, throttle: true, style: "cargo", color: "#9b2226"
  }
];
