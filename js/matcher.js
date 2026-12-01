/*
 * Questionnaire definition and the scoring that turns answers into a ranked
 * list of bikes. No DOM code here so it can be tested in Node.
 */
(function (root) {
  const QUESTIONS = [
    {
      id: "height",
      title: "How tall are you?",
      help: "We use this to make sure the bike fits you.",
      options: [
        { value: 59, label: "Under 5'2\"", icon: "ruler" },
        { value: 64, label: "5'2\" – 5'6\"", icon: "ruler" },
        { value: 69, label: "5'7\" – 5'11\"", icon: "ruler" },
        { value: 74, label: "6'0\" or taller", icon: "ruler" }
      ]
    },
    {
      id: "use",
      title: "What will you mostly use it for?",
      help: "Pick the one that fits best.",
      options: [
        { value: "commute", label: "Commuting & errands", icon: "city" },
        { value: "leisure", label: "Cruising & fun rides", icon: "sun" },
        { value: "fitness", label: "Fitness & exercise", icon: "heart" },
        { value: "trail", label: "Off-road & trails", icon: "mountain" },
        { value: "cargo", label: "Hauling kids or cargo", icon: "box" }
      ]
    },
    {
      id: "terrain",
      title: "Where will you ride most?",
      options: [
        { value: "paved", label: "Flat streets & bike paths", icon: "road" },
        { value: "hills", label: "Steep hills", icon: "hill" },
        { value: "gravel", label: "Gravel, sand or beach", icon: "wave" },
        { value: "trail", label: "Dirt trails", icon: "mountain" }
      ]
    },
    {
      id: "distance",
      title: "How far is a typical ride?",
      help: "Round trip, before you can recharge.",
      options: [
        { value: 15, label: "Under 10 miles", icon: "bolt1" },
        { value: 25, label: "10 – 20 miles", icon: "bolt2" },
        { value: 40, label: "20 – 35 miles", icon: "bolt3" },
        { value: 60, label: "35+ miles", icon: "bolt4" }
      ]
    },
    {
      id: "speed",
      title: "How fast do you want to go?",
      options: [
        { value: "relaxed", label: "Relaxed — up to 20 mph", sub: "Pedal-assist; allowed on most bike paths", icon: "leaf" },
        { value: "throttle", label: "Up to 20 mph with a throttle", sub: "Ride without pedaling when you want", icon: "throttle" },
        { value: "fast", label: "Fast — up to 28 mph", sub: "Keeps up with traffic on longer commutes", icon: "rocket" }
      ]
    },
    {
      id: "frame",
      title: "How do you like to get on a bike?",
      options: [
        { value: "step-through", label: "Step-through", sub: "Low frame, easy on and off", icon: "stepthru" },
        { value: "step-over", label: "Step-over", sub: "Classic, sportier frame", icon: "stepover" },
        { value: "any", label: "No preference", icon: "check" }
      ]
    },
    {
      id: "musts",
      title: "Any must-haves?",
      help: "Choose all that apply, or skip.",
      multi: true,
      options: [
        { value: "folding", label: "Folds for storage or travel", icon: "fold" },
        { value: "fat", label: "Fat tires for comfort", icon: "tire" },
        { value: "light", label: "Lightweight (easy to lift)", icon: "feather" },
        { value: "trike", label: "Three wheels for stability", icon: "trike" },
        { value: "moto", label: "Moto-style look", icon: "moto" }
      ]
    },
    {
      id: "budget",
      title: "What's your budget?",
      options: [
        { value: 1000, label: "Under $1,000", icon: "dollar" },
        { value: 2000, label: "$1,000 – $2,000", icon: "dollar" },
        { value: 3500, label: "$2,000 – $3,500", icon: "dollar" },
        { value: 99999, label: "$3,500+", icon: "dollar" }
      ]
    }
  ];

  function scoreBike(bike, a) {
    let score = 0;
    const reasons = [];

    // Fit: rider height must be inside the model's size range.
    if (a.height != null) {
      if (a.height >= bike.minHeight && a.height <= bike.maxHeight) {
        score += 10;
        reasons.push("Sized to fit your height");
      } else {
        score -= 40;
      }
    }

    // Primary use.
    if (a.use) {
      const idx = bike.uses.indexOf(a.use);
      if (idx === 0) { score += 30; reasons.push(useReason(a.use)); }
      else if (idx > 0) { score += 18; reasons.push(useReason(a.use)); }
      else score -= 15;
      if (a.use === "cargo" && !bike.cargo) score -= 30;
    }

    // Terrain.
    if (a.terrain) {
      if (bike.terrain.includes(a.terrain)) {
        score += 15;
        reasons.push(terrainReason(a.terrain));
      } else score -= 15;
    }

    // Range.
    if (a.distance) {
      const [lo, hi] = bike.range;
      if (lo >= a.distance) { score += 15; reasons.push(`${lo}–${hi} miles of range covers your rides easily`); }
      else if (hi >= a.distance) { score += 8; reasons.push(`Up to ${hi} miles of range`); }
      else score -= 20;
    }

    // Speed.
    if (a.speed === "fast") {
      if (bike.topSpeed >= 28) { score += 15; reasons.push("Hits 28 mph"); }
      else score -= 12;
    } else if (a.speed === "throttle") {
      if (bike.throttle) { score += 12; reasons.push("Has a throttle"); }
      else score -= 12;
    } else if (a.speed === "relaxed") {
      if (bike.class === 1 || bike.topSpeed <= 20) score += 6;
    }

    // Frame.
    if (a.frame && a.frame !== "any") {
      if (bike.frames.includes(a.frame)) {
        score += 10;
        reasons.push(a.frame === "step-through" ? "Easy step-through frame" : "Step-over frame");
      } else score -= 15;
    }

    // Must-haves.
    const musts = a.musts || [];
    const fatTire = /x\s*(4|4\.\d|3)"/.test(bike.tires);
    const checks = {
      folding: [bike.folding, "Folds down for storage"],
      fat: [fatTire, "Fat tires soak up bumps"],
      light: [bike.weight <= 60, `Lighter build (${bike.weight} lb)`],
      trike: [bike.style === "trike", "Three wheels for extra stability"],
      moto: [bike.style === "moto", "Moto-inspired style"]
    };
    musts.forEach((m) => {
      const c = checks[m];
      if (!c) return;
      if (c[0]) { score += 14; reasons.push(c[1]); }
      else score -= 18;
    });
    // Nobody who didn't ask for a trike should get one first.
    if (bike.style === "trike" && !musts.includes("trike")) score -= 25;

    // Budget.
    if (a.budget) {
      if (bike.price <= a.budget) {
        // Within budget, lean toward the better-equipped bike the rider can afford.
        const ceiling = Math.min(a.budget, 8000);
        score += 20 + 8 * (Math.min(bike.price, ceiling) / ceiling);
        reasons.push("Within your budget");
      } else {
        const over = (bike.price - a.budget) / a.budget;
        score -= over <= 0.15 ? 8 : 25 + over * 30;
      }
    }

    return { bike, score, reasons: dedupe(reasons) };
  }

  function useReason(u) {
    return {
      commute: "Built for commuting and errands",
      leisure: "Made for relaxed, fun rides",
      fitness: "Great for fitness riding",
      trail: "Ready for off-road trails",
      cargo: "Designed to carry kids and cargo"
    }[u];
  }

  function terrainReason(t) {
    return {
      paved: "Smooth and efficient on pavement",
      hills: "Enough power for steep hills",
      gravel: "Handles gravel, sand and beach",
      trail: "Capable on dirt trails"
    }[t];
  }

  function dedupe(list) { return [...new Set(list)]; }

  function rankBikes(bikes, answers) {
    return bikes
      .map((b) => scoreBike(b, answers))
      .sort((x, y) => y.score - x.score || x.bike.price - y.bike.price);
  }

  const api = { QUESTIONS, scoreBike, rankBikes };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Matcher = api;
})(typeof window !== "undefined" ? window : globalThis);
