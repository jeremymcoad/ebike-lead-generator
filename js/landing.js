/*
 * Landing-page behavior: slideshow, mobile menu, the ride-by rider, the
 * pop-out call to action and the floating launcher.
 */
(function () {
  const cfg = window.APP_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openMatcher = () => window.BikeApp && window.BikeApp.open();

  // Anything marked data-open-matcher starts the quiz.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-matcher]");
    if (!t) return;
    e.preventDefault();
    openMatcher();
  });

  // ---------- mobile menu ----------
  const menuBtn = $("#menu-btn");
  menuBtn.addEventListener("click", () => {
    const open = document.body.classList.toggle("nav-open");
    menuBtn.setAttribute("aria-expanded", open);
  });

  // ---------- slideshow ----------
  const slides = [...document.querySelectorAll(".slide")];
  const dots = $("#slide-dots");
  let current = 0, timer = null, paused = false;
  dots.innerHTML = slides.map((_, i) =>
    `<button class="dot${i === 0 ? " active" : ""}" aria-label="Slide ${i + 1}" data-i="${i}"></button>`).join("");
  function go(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle("active", j === current));
    dots.querySelectorAll(".dot").forEach((d, j) => d.classList.toggle("active", j === current));
  }
  function play() { clearInterval(timer); if (!paused) timer = setInterval(() => go(current + 1), 6000); }
  dots.addEventListener("click", (e) => { const d = e.target.closest(".dot"); if (d) { go(+d.dataset.i); play(); } });
  $("#slide-prev").addEventListener("click", () => { go(current - 1); play(); });
  $("#slide-next").addEventListener("click", () => { go(current + 1); play(); });
  $("#slide-pause").addEventListener("click", (e) => {
    paused = !paused;
    e.currentTarget.textContent = paused ? "▶" : "❚❚";
    e.currentTarget.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    paused ? clearInterval(timer) : play();
  });
  if (!reduceMotion) play();

  // ---------- ride-by ----------
  const R = cfg.rideBy;
  const layer = $("#rideby");
  const rider = $("#rideby-rider");
  const holder = $("#rider");
  const bubble = $("#rideby-bubble");
  holder.innerHTML = window.Illustrations.dealerRiderSVG();
  const svg = holder.querySelector("svg");
  const set = (cls, on) => svg.classList.toggle(cls, on);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const matcherOpen = () => !$("#matcher").hidden;

  let stopLegs = null, anim = null, cancelled = false, parked = false;

  function stopRide() {
    if (parked) return;
    cancelled = true;
    if (anim) anim.cancel();
    if (stopLegs) stopLegs();
    layer.classList.remove("active");
  }

  // One crossing. dir = 1 left-to-right, -1 right-to-left.
  function pass(dir) {
    return new Promise((resolve) => {
      const w = rider.offsetWidth, vw = window.innerWidth;
      const from = dir > 0 ? -w - 20 : vw + 20, to = dir > 0 ? vw + 20 : -w - 20;
      holder.classList.toggle("rtl", dir < 0);
      set("moving", true);
      anim = rider.animate(
        [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
        { duration: R.passMs, easing: "linear", fill: "forwards" }
      );
      // Turn to the viewer and wave through the middle of the screen.
      const tick = () => {
        if (!anim || anim.playState !== "running") return;
        const p = anim.currentTime / R.passMs;
        const waving = p > R.waveFrom && p < R.waveTo;
        set("face-front", waving);
        set("waving", waving);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      anim.onfinish = anim.oncancel = () => { set("face-front", false); set("waving", false); resolve(); };
    });
  }

  // Third pass: ride in from the left, brake, hop off and stand by the bike.
  async function rideInAndPark() {
    const w = rider.offsetWidth, vw = window.innerWidth;
    const right = Math.min(Math.max(vw * 0.02, 8), 28); // matches .parked right: clamp(8px, 2vw, 28px)
    const stopX = vw - w - right;
    holder.classList.remove("rtl");
    set("moving", true);
    anim = rider.animate(
      [{ transform: `translateX(${-w - 20}px)` }, { transform: `translateX(${stopX}px)` }],
      { duration: R.parkMs, easing: "cubic-bezier(.25,.7,.35,1)", fill: "forwards" }
    );
    await new Promise((r) => { anim.onfinish = anim.oncancel = r; });
    if (cancelled) return;
    // Pin to the corner so it stays put if the window is resized.
    anim.cancel();
    rider.classList.add("parked", "braking");
    set("moving", false);
    parked = true;
    await wait(350);
    set("standing", true);          // hops off; kickstand down
    set("face-front", true);
    await wait(R.bubbleDelayMs);
    showBubble();
  }

  function showBubble() {
    layer.classList.add("active");
    layer.removeAttribute("aria-hidden");
    $("#rider-btn").tabIndex = 0;
    launcher.hidden = true;
    bubble.hidden = false;
  }

  function dismissParked() {
    bubble.hidden = true;
    layer.classList.remove("active");
    layer.setAttribute("aria-hidden", "true");
    if (stopLegs) stopLegs();
    launcher.hidden = false;
  }

  async function runRideBy() {
    if (reduceMotion) {
      // No riding: show him parked next to the bike with the bubble.
      rider.classList.add("parked");
      set("moving", false); set("standing", true); set("face-front", true);
      parked = true;
      await wait(1500);
      if (!matcherOpen()) showBubble();
      return;
    }
    await wait(R.startDelayMs);
    if (cancelled || matcherOpen()) return;
    layer.classList.add("active");
    stopLegs = window.Illustrations.animateDealerRider(svg);
    await pass(1);
    if (cancelled) return;
    await wait(R.gapMs);
    if (cancelled) return;
    await pass(-1);
    if (cancelled) return;
    await wait(R.gapMs);
    if (cancelled) return;
    await rideInAndPark();
  }

  // ---------- launcher (after the bubble is dismissed or the quiz is closed) ----------
  const launcher = $("#launcher");
  $("#bubble-close").addEventListener("click", dismissParked);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !bubble.hidden && !matcherOpen()) dismissParked();
  });

  /* V2 pop-out card (disabled; see index.html to restore)
  const promo = $("#promo");
  $("#promo-art").innerHTML = window.Illustrations.bikeSVG(
    { brand: "Electrified", model: "eBike", style: "fat", color: "#365bb6", frames: ["step-over"], tires: '26" x 4"' },
    { className: "promo-bike" }
  );
  function showPromo() {
    launcher.hidden = true;
    promo.hidden = false;
    requestAnimationFrame(() => promo.classList.add("open"));
  }
  function hidePromo(showLauncher = true) {
    if (promo.hidden) { if (showLauncher) launcher.hidden = false; return; }
    promo.classList.remove("open");
    setTimeout(() => { promo.hidden = true; }, 300);
    if (showLauncher) launcher.hidden = false;
  }
  $("#promo-close").addEventListener("click", () => hidePromo());
  $("#promo-later").addEventListener("click", () => hidePromo());
  */

  // Opening the quiz stops a ride in progress and tucks the parked rider away;
  // closing it leaves the launcher so the visitor can come back.
  window.addEventListener("matcher:open", () => { stopRide(); if (parked) dismissParked(); launcher.hidden = true; });
  window.addEventListener("matcher:close", () => { launcher.hidden = false; });

  runRideBy();
})();
