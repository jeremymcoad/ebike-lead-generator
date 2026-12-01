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
    hidePromo(false);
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
  const layer = $("#rideby");
  const rider = $("#rideby-rider");
  $("#rider").innerHTML = window.Illustrations.riderSVG();
  rider.addEventListener("click", () => { stopRide(); showPromo(); openMatcher(); });

  let stopLegs = null, anim = null, cancelled = false;
  function stopRide() {
    cancelled = true;
    if (anim) anim.cancel();
    if (stopLegs) stopLegs();
    layer.classList.remove("active");
  }

  function pass() {
    return new Promise((resolve) => {
      const w = rider.offsetWidth;
      anim = rider.animate(
        [
          { transform: `translateX(${-w - 20}px)` },
          { transform: `translateX(${window.innerWidth + 20}px)` }
        ],
        { duration: cfg.rideBy.passMs, easing: "linear", fill: "forwards" }
      );
      anim.onfinish = resolve;
      anim.oncancel = resolve;
    });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function runRideBy() {
    if (reduceMotion) { await wait(2000); showPromo(); return; }
    await wait(cfg.rideBy.startDelayMs);
    if (cancelled || matcherOpen()) return;
    layer.classList.add("active");
    stopLegs = window.Illustrations.animateRider($("#rider svg"));
    for (let i = 0; i < cfg.rideBy.passes && !cancelled; i++) {
      await pass();
      if (i < cfg.rideBy.passes - 1) await wait(cfg.rideBy.gapMs);
    }
    if (cancelled) return;
    stopRide();
    await wait(cfg.rideBy.popupDelayMs);
    if (!matcherOpen()) showPromo();
  }

  const matcherOpen = () => !$("#matcher").hidden;

  // ---------- pop-out ----------
  const promo = $("#promo");
  const launcher = $("#launcher");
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !promo.hidden && !matcherOpen()) hidePromo();
  });

  // When the matcher closes, leave the launcher so the visitor can come back.
  window.addEventListener("matcher:close", () => { stopRide(); launcher.hidden = false; });
  window.addEventListener("matcher:open", () => { stopRide(); launcher.hidden = true; });

  runRideBy();
})();
