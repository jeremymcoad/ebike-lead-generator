(function () {
  const cfg = window.APP_CONFIG;
  const { QUESTIONS, rankBikes } = window.Matcher;
  const { bikeSVG, riderSVG, animateRider } = window.Illustrations;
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
    slot: null,       // Date
    lead: null
  };

  // ---------- views ----------
  function show(id) {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- hero ----------
  $("#dealer-name").textContent = cfg.dealerName;
  document.title = `Find Your Perfect Ride | ${cfg.dealerName}`;
  $("#rider").innerHTML = riderSVG();
  animateRider($("#rider svg"));

  $("#start-btn").addEventListener("click", startQuiz);
  $("#brand-link").addEventListener("click", (e) => { e.preventDefault(); show("view-hero"); });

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
      <h2>${q.title}</h2>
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
    $("#back-btn").style.visibility = "visible";
    const first = el.querySelector(".option.selected") || el.querySelector(".option");
    first && first.focus({ preventScroll: true });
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
    if (state.step === 0) return show("view-hero");
    state.step--;
    renderQuestion();
  });

  // ---------- results ----------
  const money = (n) => "$" + n.toLocaleString("en-US");
  const classLabel = (b) => `Class ${b.class}`;

  function showResults() {
    state.ranked = rankBikes(window.BIKES, state.answers);
    selectBike(0);
    renderSchedule();
    show("view-results");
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
          <li><span>Class</span><strong>${classLabel(b)}${b.throttle ? " · throttle" : ""}</strong></li>
          <li><span>Frame</span><strong>${b.frames.map(cap).join(" / ")}${b.folding ? " · folding" : ""}</strong></li>
        </ul>
        ${top.reasons.length ? `
        <h3>Why it fits you</h3>
        <ul class="reasons">${top.reasons.slice(0, 5).map((r) => `<li>${r}</li>`).join("")}</ul>` : ""}
      </div>`;

    const alts = state.ranked
      .map((r, i) => ({ r, i }))
      .filter(({ i }) => i !== idx)
      .slice(0, 3);
    $("#alt-list").innerHTML = alts.map(({ r, i }) => `
      <button class="alt" data-i="${i}">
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

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- scheduler ----------
  function openDays() {
    const s = cfg.scheduling;
    const days = [];
    const now = new Date();
    for (let i = 0; days.length < s.daysAhead && i < 60; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (!s.openDays.includes(d.getDay())) continue;
      if (slotsFor(d).length) days.push(d);
    }
    return days;
  }

  function slotsFor(day) {
    const s = cfg.scheduling;
    const earliest = Date.now() + s.minLeadHours * 3600e3;
    const out = [];
    for (let m = s.firstSlotHour * 60; m <= s.lastSlotHour * 60; m += s.slotMinutes) {
      const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, m);
      if (d.getTime() >= earliest) out.push(d);
    }
    return out;
  }

  let activeDay = null;
  function renderSchedule() {
    const days = openDays();
    activeDay = days[0];
    state.slot = null;
    $("#day-list").innerHTML = days.map((d, i) => `
      <button type="button" class="day ${i === 0 ? "selected" : ""}" role="radio" aria-checked="${i === 0}" data-i="${i}">
        <span>${d.toLocaleDateString("en-US", { weekday: "short" })}</span>
        <strong>${d.getDate()}</strong>
        <span>${d.toLocaleDateString("en-US", { month: "short" })}</span>
      </button>`).join("");
    $("#day-list").querySelectorAll(".day").forEach((btn) =>
      btn.addEventListener("click", () => {
        $("#day-list").querySelectorAll(".day").forEach((b) => { b.classList.remove("selected"); b.setAttribute("aria-checked", "false"); });
        btn.classList.add("selected");
        btn.setAttribute("aria-checked", "true");
        activeDay = days[+btn.dataset.i];
        state.slot = null;
        renderTimes();
      }));
    renderTimes();
  }

  function renderTimes() {
    const slots = slotsFor(activeDay);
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
      testRide: {
        start: state.slot.toISOString(),
        localTime: state.slot.toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" }),
        minutes: cfg.scheduling.rideLengthMinutes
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
      $("#form-error").textContent = "Sorry, we couldn't book that right now. Please try again or call the store.";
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
      `Your test ride on the <strong>${lead.bike.brand} ${lead.bike.model}</strong> is set for <strong>${lead.testRide.localTime}</strong> at ${cfg.dealerName}.`;
    $("#done-bike").innerHTML = bikeSVG(state.selected, { className: "done-art" });
    show("view-done");
  }

  $("#ics-btn").addEventListener("click", () => {
    const l = state.lead;
    if (!l) return;
    const start = new Date(l.testRide.start);
    const end = new Date(start.getTime() + l.testRide.minutes * 60e3);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ebike-lead-generator//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@ebike-lead-generator`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:eBike test ride - ${l.bike.brand} ${l.bike.model}`,
      `DESCRIPTION:Test ride at ${cfg.dealerName}. ${cfg.dealerUrl}`,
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
