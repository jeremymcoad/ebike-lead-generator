(function () {
  const cfg = window.APP_CONFIG;
  const { QUESTIONS, rankBikes } = window.Matcher;
  const { bikeSVG } = window.Illustrations;
  const $ = (s, el = document) => el.querySelector(s);

  const ICONS = {
    ruler: "📏", city: "🏙️", sun: "☀️", heart: "💪", mountain: "⛰️", box: "📦",
    road: "🛣️", hill: "⛰️", wave: "🏖️", bolt1: "🔋", bolt2: "🔋", bolt3: "🔋", bolt4: "🔋",
    leaf: "🍃", throttle: "🎚️", rocket: "🚀", stepthru: "🚲", stepover: "🚴", check: "👍",
    fold: "🧳", tire: "🛞", feather: "🪶", trike: "🛺", moto: "🏍️", dollar: "💵"
  };

  const state = {
    step: 0,
    answers: {},
    ranked: [],
    selected: null,
    store: cfg.stores[0],
    day: null,        // Date (midnight)
    slot: null,       // Date
    lead: null
  };

  // ---------- matcher window ----------
  const matcher = $("#matcher");
  const scroller = $("#matcher-scroll");
  let lastFocus = null;

  function openMatcher() {
    lastFocus = document.activeElement;
    matcher.hidden = false;
    document.body.classList.add("matcher-open");
    requestAnimationFrame(() => matcher.classList.add("open"));
    window.dispatchEvent(new Event("matcher:open"));
    startQuiz();
  }
  function closeMatcher() {
    matcher.classList.remove("open");
    document.body.classList.remove("matcher-open");
    setTimeout(() => { matcher.hidden = true; }, 250);
    window.dispatchEvent(new Event("matcher:close"));
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  matcher.querySelectorAll("[data-close-matcher]").forEach((el) => el.addEventListener("click", closeMatcher));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !matcher.hidden) closeMatcher(); });
  window.BikeApp = { open: openMatcher, close: closeMatcher };

  function show(id) {
    matcher.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === id));
    scroller.scrollTo({ top: 0 });
  }

  /* ---------- V1 full-screen hero (disabled; see index.html to restore) ----------
  const { riderSVG, animateRider } = window.Illustrations;
  $("#rider").innerHTML = riderSVG();
  animateRider($("#rider svg"));
  $("#start-btn").addEventListener("click", startQuiz);
  $("#brand-link").addEventListener("click", (e) => { e.preventDefault(); show("view-hero"); });
  ------------------------------------------------------------------------------- */

  function startQuiz() {
    state.step = 0;
    state.answers = {};
    renderQuestion();
    show("view-quiz");
  }

  // ---------- quiz ----------
  function renderQuestion() {
    const q = QUESTIONS[state.step];
    const total = QUESTIONS.length;
    $("#step-label").textContent = `Question ${state.step + 1} of ${total}`;
    const pct = Math.round((state.step / total) * 100);
    $("#progress-bar").style.width = pct + "%";
    $(".progress").setAttribute("aria-valuenow", pct);

    const current = state.answers[q.id];
    const selected = (v) => q.multi ? (current || []).includes(v) : current === v;

    const el = $("#question");
    el.innerHTML = `
      <h2 tabindex="-1">${q.title}</h2>
      ${q.help ? `<p class="help">${q.help}</p>` : ""}
      <div class="options ${q.options.length > 4 ? "options-5" : ""}" role="${q.multi ? "group" : "radiogroup"}" aria-label="${q.title}">
        ${q.options.map((o, i) => `
          <button type="button" class="option ${selected(o.value) ? "selected" : ""}"
            role="${q.multi ? "checkbox" : "radio"}" aria-checked="${selected(o.value)}" data-i="${i}">
            <span class="opt-icon" aria-hidden="true">${ICONS[o.icon] || "•"}</span>
            <span class="opt-text"><strong>${o.label}</strong>${o.sub ? `<small>${o.sub}</small>` : ""}</span>
          </button>`).join("")}
      </div>
      ${q.multi ? `<div class="multi-actions"><button class="cta" id="next-btn">${(current || []).length ? "Continue" : "Skip"} →</button></div>` : ""}
    `;
    el.classList.remove("enter");
    void el.offsetWidth;
    el.classList.add("enter");

    el.querySelectorAll(".option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const o = q.options[+btn.dataset.i];
        if (q.multi) {
          const list = new Set(state.answers[q.id] || []);
          list.has(o.value) ? list.delete(o.value) : list.add(o.value);
          state.answers[q.id] = [...list];
          btn.classList.toggle("selected");
          btn.setAttribute("aria-checked", list.has(o.value));
          $("#next-btn").textContent = list.size ? "Continue →" : "Skip →";
        } else {
          state.answers[q.id] = o.value;
          el.querySelectorAll(".option").forEach((b) => { b.classList.remove("selected"); b.setAttribute("aria-checked", "false"); });
          btn.classList.add("selected");
          btn.setAttribute("aria-checked", "true");
          setTimeout(next, 260);
        }
      });
    });
    if (q.multi) $("#next-btn").addEventListener("click", next);
    const sel = el.querySelector(".option.selected");
    (sel || el.querySelector("h2")).focus({ preventScroll: true });
  }

  function next() {
    if (state.step < QUESTIONS.length - 1) {
      state.step++;
      renderQuestion();
    } else {
      $("#progress-bar").style.width = "100%";
      showResults();
    }
  }

  $("#back-btn").addEventListener("click", () => {
    if (state.step === 0) return closeMatcher();
    state.step--;
    renderQuestion();
  });

  // ---------- results ----------
  const money = (n) => "$" + n.toLocaleString("en-US");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function showResults() {
    state.ranked = rankBikes(window.BIKES, state.answers);
    selectBike(0);
    renderSchedule();
    show("view-results");
    showMascot();
  }

  // The Electrified guy stands by his bike above the scheduler, hands up:
  // "Don't just ride, get ELECTRIFIED!" The bubble pops when he scrolls into view.
  let mascotObserver = null;
  function showMascot() {
    const wrap = $("#sched-mascot");
    $("#sched-guy").innerHTML = window.Illustrations.dealerRiderSVG();
    const svg = $("#sched-guy svg");
    svg.classList.remove("moving");
    svg.classList.add("standing", "face-front", "cheer");
    wrap.classList.remove("show");
    if (mascotObserver) mascotObserver.disconnect();
    if (!("IntersectionObserver" in window)) { wrap.classList.add("show"); return; }
    mascotObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        wrap.classList.add("show");
        mascotObserver.disconnect();
      }
    }, { root: scroller, threshold: 0.6 });
    mascotObserver.observe(wrap);
  }

  function selectBike(idx) {
    const top = state.ranked[idx];
    state.selected = top.bike;
    const b = top.bike;
    const maxScore = state.ranked[0].score;
    const pct = Math.max(60, Math.min(99, Math.round(70 + (top.score / Math.max(maxScore, 1)) * 28)));

    $("#match").innerHTML = `
      <div class="match-art" style="--accent:${b.color}">
        ${bikeSVG(b, { className: "big" })}
        <span class="match-badge">${idx === 0 ? `${pct}% match` : "Alternate pick"}</span>
      </div>
      <div class="match-body">
        ${idx !== 0 ? `<button type="button" class="back-to-top">← Back to your top match: ${state.ranked[0].bike.brand} ${state.ranked[0].bike.model}</button>` : ""}
        <p class="match-brand">${b.brand}</p>
        <h2 class="match-model">${b.model}</h2>
        <p class="match-tag">${b.tagline}</p>
        <p class="match-price">${money(b.price)} <small>MSRP</small></p>
        <ul class="specs">
          <li><span>Top speed</span><strong>${b.topSpeed} mph</strong></li>
          <li><span>Range</span><strong>${b.range[0]}–${b.range[1]} mi</strong></li>
          <li><span>Motor</span><strong>${b.motor}</strong></li>
          <li><span>Battery</span><strong>${b.battery}</strong></li>
          <li><span>Weight</span><strong>${b.weight} lb</strong></li>
          <li><span>Tires</span><strong>${b.tires}</strong></li>
          <li><span>Class</span><strong>Class ${b.class}${b.throttle ? " · throttle" : ""}</strong></li>
          <li><span>Frame</span><strong>${b.frames.map(cap).join(" / ")}${b.folding ? " · folding" : ""}</strong></li>
        </ul>
        ${top.reasons.length ? `
        <h3>Why it fits you</h3>
        <ul class="reasons">${top.reasons.slice(0, 5).map((r) => `<li>${r}</li>`).join("")}</ul>` : ""}
        <button class="cta cta-block book-jump" type="button">Book a free test ride on this bike</button>
      </div>`;
    const back = $("#match .back-to-top");
    back && back.addEventListener("click", () => {
      selectBike(0);
      $("#match").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#match .book-jump").addEventListener("click", () =>
      $("#sched-mascot").scrollIntoView({ behavior: "smooth", block: "start" }));

    const alts = state.ranked
      .map((r, i) => ({ r, i }))
      .filter(({ i }) => i !== idx)
      .slice(0, 3);
    $("#alt-list").innerHTML = alts.map(({ r, i }) => `
      <button class="alt ${i === 0 ? "is-top" : ""}" data-i="${i}">
        ${i === 0 ? `<span class="alt-badge">Top match</span>` : ""}
        ${bikeSVG(r.bike, { className: "small" })}
        <span class="alt-brand">${r.bike.brand}</span>
        <strong>${r.bike.model}</strong>
        <span class="alt-price">${money(r.bike.price)}</span>
      </button>`).join("");
    $("#alt-list").querySelectorAll(".alt").forEach((btn) =>
      btn.addEventListener("click", () => {
        selectBike(+btn.dataset.i);
        $("#match").scrollIntoView({ behavior: "smooth", block: "start" });
      }));

    $("#sched-bike").textContent = `${b.brand} ${b.model}`;
  }

  // ---------- scheduler ----------
  const S = cfg.scheduling;
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sameDay = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function slotsFor(day) {
    const h = S.hours[day.getDay()];
    if (!h) return [];
    const earliest = Date.now() + S.minLeadHours * 3600e3;
    const out = [];
    for (let m = h[0] * 60; m <= h[1] * 60; m += S.slotMinutes) {
      const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m);
      if (d.getTime() >= earliest) out.push(d);
    }
    return out;
  }

  function tileDays() {
    const days = [];
    const today = startOfDay(new Date());
    for (let i = 0; days.length < S.tileDays && i < 60; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      if (slotsFor(d).length) days.push(d);
    }
    return days;
  }

  function renderSchedule() {
    renderStores();
    state.day = tileDays()[0];
    state.slot = null;
    renderDays();
    renderTimes();
  }

  function renderStores() {
    $("#store-list").innerHTML = cfg.stores.map((s, i) => `
      <button type="button" class="store ${s.id === state.store.id ? "selected" : ""}" role="radio"
        aria-checked="${s.id === state.store.id}" data-i="${i}">
        <strong>${s.name}</strong>
        <span>${s.address}</span>
        ${s.note ? `<em>${s.note}</em>` : ""}
      </button>`).join("");
    $("#store-list").querySelectorAll(".store").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.store = cfg.stores[+btn.dataset.i];
        renderStores();
      }));
  }

  function dayTile(d, extra = "") {
    const sel = sameDay(d, state.day);
    return `
      <button type="button" class="day ${sel ? "selected" : ""} ${extra}" role="radio" aria-checked="${sel}" data-date="${isoDate(d)}">
        <span>${d.toLocaleDateString("en-US", { weekday: "short" })}</span>
        <strong>${d.getDate()}</strong>
        <span>${d.toLocaleDateString("en-US", { month: "short" })}</span>
      </button>`;
  }

  function renderDays() {
    const days = tileDays();
    const picked = state.day && !days.some((d) => sameDay(d, state.day)) ? state.day : null;
    $("#day-list").innerHTML =
      days.map((d) => dayTile(d)).join("") +
      (picked ? dayTile(picked, "picked") : "") +
      `<button type="button" class="day more" id="more-dates" aria-label="Choose another date">
         <span class="cal" aria-hidden="true">
           <svg viewBox="0 0 24 24" width="26" height="26"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.6"/></svg>
         </span>
         <span>More dates</span>
       </button>`;

    $("#day-list").querySelectorAll(".day[data-date]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const [y, m, d] = btn.dataset.date.split("-").map(Number);
        pickDay(new Date(y, m - 1, d));
      }));
    $("#more-dates").addEventListener("click", openDatePicker);
  }

  // "More dates": native date picker limited to the booking window.
  const dateInput = $("#date-input");
  function openDatePicker() {
    const today = startOfDay(new Date());
    const max = new Date(today.getFullYear(), today.getMonth(), today.getDate() + S.maxDaysAhead);
    dateInput.min = isoDate(today);
    dateInput.max = isoDate(max);
    dateInput.value = state.day ? isoDate(state.day) : "";
    if (typeof dateInput.showPicker === "function") {
      try { dateInput.showPicker(); return; } catch (_) { /* falls through */ }
    }
    // Fallback for browsers without showPicker(): reveal the input.
    dateInput.classList.add("visible");
    dateInput.focus();
  }
  dateInput.addEventListener("change", () => {
    if (!dateInput.value) return;
    const [y, m, d] = dateInput.value.split("-").map(Number);
    const day = new Date(y, m - 1, d);
    const today = startOfDay(new Date());
    const max = new Date(today.getFullYear(), today.getMonth(), today.getDate() + S.maxDaysAhead);
    if (day < today || day > max) {
      $("#date-error").textContent = `Please choose a date within the next ${S.maxDaysAhead} days.`;
      return;
    }
    if (!slotsFor(day).length) {
      $("#date-error").textContent = "No test-ride times are left that day. Please choose another date.";
      return;
    }
    dateInput.classList.remove("visible");
    pickDay(day);
    const tile = $(`#day-list .day[data-date="${isoDate(day)}"]`);
    tile && tile.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  });

  function pickDay(day) {
    state.day = day;
    state.slot = null;
    $("#date-error").textContent = "";
    renderDays();
    renderTimes();
  }

  function renderTimes() {
    const slots = slotsFor(state.day);
    $("#time-list").innerHTML = slots.map((d, i) => `
      <button type="button" class="time" role="radio" aria-checked="false" data-i="${i}">
        ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
      </button>`).join("");
    $("#time-list").querySelectorAll(".time").forEach((btn) =>
      btn.addEventListener("click", () => {
        $("#time-list").querySelectorAll(".time").forEach((b) => { b.classList.remove("selected"); b.setAttribute("aria-checked", "false"); });
        btn.classList.add("selected");
        btn.setAttribute("aria-checked", "true");
        state.slot = slots[+btn.dataset.i];
        $("#slot-error").textContent = "";
      }));
  }

  // ---------- form ----------
  const phoneEl = $("#phone");
  phoneEl.addEventListener("input", () => {
    const d = phoneEl.value.replace(/\D/g, "").replace(/^1/, "").slice(0, 10);
    let out = d;
    if (d.length > 6) out = `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
    else if (d.length > 3) out = `(${d.slice(0, 3)}) ${d.slice(3)}`;
    else if (d.length > 0) out = `(${d}`;
    phoneEl.value = out;
  });

  const validators = {
    firstName: (v) => v.trim().length >= 1 ? "" : "Please enter your first name.",
    phone: (v) => v.replace(/\D/g, "").replace(/^1/, "").length === 10 ? "" : "Please enter a 10-digit cell number.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."
  };

  function validateField(input) {
    const msg = validators[input.name](input.value);
    input.closest(".field").querySelector(".field-error").textContent = msg;
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  Object.keys(validators).forEach((n) => {
    const el = $("#" + n);
    el.addEventListener("blur", () => el.value && validateField(el));
  });

  $("#lead-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("#form-error").textContent = "";
    let ok = true;
    let firstBad = null;
    Object.keys(validators).forEach((n) => {
      const el = $("#" + n);
      if (!validateField(el)) { ok = false; firstBad = firstBad || el; }
    });
    if (!state.slot) {
      ok = false;
      $("#slot-error").textContent = "Please choose a time for your test ride.";
      firstBad = firstBad || $("#time-list .time");
    }
    if (!ok) { firstBad && firstBad.focus(); return; }

    const b = state.selected;
    const lead = {
      firstName: $("#firstName").value.trim(),
      phone: "+1" + $("#phone").value.replace(/\D/g, "").replace(/^1/, ""),
      email: $("#email").value.trim(),
      smsConsent: $("#smsConsent").checked,
      store: { id: state.store.id, name: state.store.name, address: state.store.address },
      testRide: {
        start: state.slot.toISOString(),
        localTime: state.slot.toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" }),
        minutes: S.rideLengthMinutes
      },
      bike: { id: b.id, brand: b.brand, model: b.model, price: b.price },
      quizAnswers: state.answers,
      source: "ebike-lead-generator",
      submittedAt: new Date().toISOString()
    };

    const btn = $("#submit-btn");
    btn.disabled = true;
    btn.textContent = "Booking…";
    try {
      await submitLead(lead);
      state.lead = lead;
      showDone(lead);
    } catch (err) {
      console.error(err);
      $("#form-error").textContent = `Sorry, we couldn't book that right now. Please try again or call ${state.store.phone}.`;
    } finally {
      btn.disabled = false;
      btn.textContent = "Book my test ride";
    }
  });

  async function submitLead(lead) {
    if (cfg.leadWebhookUrl) {
      const res = await fetch(cfg.leadWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead)
      });
      if (!res.ok) throw new Error("Lead webhook returned " + res.status);
      return;
    }
    // POC fallback: keep the lead in this browser.
    try {
      const key = "ebike-leads";
      const all = JSON.parse(localStorage.getItem(key) || "[]");
      all.push(lead);
      localStorage.setItem(key, JSON.stringify(all));
    } catch (_) { /* storage unavailable; ignore */ }
    console.info("[lead captured]", lead);
  }

  // ---------- confirmation ----------
  function showDone(lead) {
    $("#done-name").textContent = lead.firstName;
    $("#done-summary").innerHTML =
      `Your test ride on the <strong>${lead.bike.brand} ${lead.bike.model}</strong> is set for <strong>${lead.testRide.localTime}</strong> at our <strong>${lead.store.name}</strong> store, ${lead.store.address}.`;
    $("#done-bike").innerHTML = bikeSVG(state.selected, { className: "done-art" });
    show("view-done");
  }

  $("#ics-btn").addEventListener("click", () => {
    const l = state.lead;
    if (!l) return;
    const start = new Date(l.testRide.start);
    const end = new Date(start.getTime() + l.testRide.minutes * 60e3);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc = (s) => s.replace(/([,;\\])/g, "\\$1");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ebike-lead-generator//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@ebike-lead-generator`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${esc(`eBike test ride - ${l.bike.brand} ${l.bike.model}`)}`,
      `LOCATION:${esc(`${cfg.dealerName} ${l.store.name}, ${l.store.address}`)}`,
      `DESCRIPTION:${esc(`Test ride at ${cfg.dealerName}. ${cfg.dealerUrl}`)}`,
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "test-ride.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  const restart = () => { $("#lead-form").reset(); startQuiz(); };
  $("#restart-btn").addEventListener("click", restart);
  $("#again-btn").addEventListener("click", restart);
})();
