/*
 * SVG drawings: a side-view bike for each catalog style, and the animated
 * rider for the landing screen. Everything is generated inline so the POC
 * needs no image assets; swap in product photos later via bike.image.
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";

  function wheel(cx, cy, r, tire, cls) {
    const spokes = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 8;
      const dx = Math.cos(a) * (r - tire / 2), dy = Math.sin(a) * (r - tire / 2);
      spokes.push(`<line x1="${cx - dx}" y1="${cy - dy}" x2="${cx + dx}" y2="${cy + dy}"/>`);
    }
    return `
      <g class="wheel ${cls || ""}" style="transform-origin:${cx}px ${cy}px">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--tire)" stroke-width="${tire}"/>
        <circle cx="${cx}" cy="${cy}" r="${r - tire / 2 - 1}" fill="none" stroke="var(--rim)" stroke-width="2"/>
        <g stroke="var(--spoke)" stroke-width="1">${spokes.join("")}</g>
        <circle cx="${cx}" cy="${cy}" r="5" fill="var(--hub)"/>
      </g>`;
  }

  /* Returns SVG markup for a bike in a 320 x 200 box. */
  function bikeSVG(bike, opts = {}) {
    const style = bike.style || "city";
    const c = bike.color || "#1f8a70";
    const stepThrough = (bike.frames || []).includes("step-through") && !(bike.frames || []).includes("step-over")
      || opts.stepThrough;

    const big = { r: 48, tire: 6 }, fat = { r: 46, tire: 13 }, small = { r: 36, tire: 11 };
    let geo;
    switch (style) {
      case "fat": geo = { w: fat, rx: 78, fx: 238, y: 140 }; break;
      case "mtb": geo = { w: { r: 48, tire: style === "mtb" && /4/.test(bike.tires) ? 12 : 9 }, rx: 76, fx: 240, y: 140 }; break;
      case "folding": geo = { w: small, rx: 90, fx: 228, y: 150 }; break;
      case "cargo": geo = { w: small, rx: 66, fx: 250, y: 150 }; break;
      case "moto": geo = { w: { r: 40, tire: 14 }, rx: 74, fx: 244, y: 146 }; break;
      case "trike": geo = { w: small, rx: 82, fx: 240, y: 150 }; break;
      default: geo = { w: big, rx: 78, fx: 238, y: 140 };
    }
    const { rx, fx, y } = geo, R = geo.w.r;
    const bb = { x: style === "cargo" ? 138 : 146, y: y + 4 };      // bottom bracket
    const seat = { x: bb.x - 18, y: y - 82 };                        // top of seat tube
    const head = { x: fx - 34, y: y - 86 };                          // top of head tube
    const headLow = { x: fx - 26, y: y - 60 };

    let frame = "";
    const fs = `stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

    if (style === "moto") {
      frame = `
        <path d="M${rx} ${y} L${bb.x} ${bb.y} L${headLow.x} ${headLow.y}" ${fs}/>
        <path d="M${rx} ${y} L${seat.x - 10} ${y - 62}" ${fs}/>
        <rect x="${bb.x - 36}" y="${y - 70}" width="76" height="46" rx="10" fill="${c}"/>
        <rect x="${bb.x - 28}" y="${y - 62}" width="60" height="8" rx="4" fill="rgba(255,255,255,.25)"/>
        <rect x="${seat.x - 46}" y="${y - 84}" width="92" height="14" rx="7" fill="var(--seat)"/>
        <path d="M${head.x} ${head.y - 4} L${fx} ${y}" stroke="var(--metal)" stroke-width="9" stroke-linecap="round"/>
        <circle cx="${head.x + 8}" cy="${head.y + 4}" r="9" fill="#ffe8a3" stroke="var(--metal)" stroke-width="3"/>
        <path d="M${head.x - 4} ${head.y - 6} l-14 -12 M${head.x - 4} ${head.y - 6} l16 -6" stroke="var(--metal)" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      const topTube = stepThrough
        ? `<path d="M${seat.x + 4} ${seat.y + 30} Q${bb.x + 10} ${bb.y - 6} ${headLow.x} ${headLow.y}" ${fs}/>`
        : `<path d="M${seat.x} ${seat.y + 6} L${head.x} ${head.y + 6}" ${fs}/>
           <path d="M${bb.x} ${bb.y} L${headLow.x} ${headLow.y}" ${fs}/>`;
      const battery = stepThrough
        ? `<rect x="${seat.x - 9}" y="${seat.y + 22}" width="16" height="44" rx="5" fill="var(--battery)" transform="rotate(12 ${seat.x} ${seat.y + 40})"/>`
        : `<rect x="${bb.x + 6}" y="${bb.y - 40}" width="52" height="15" rx="6" fill="var(--battery)" transform="rotate(-42 ${bb.x + 6} ${bb.y - 26})"/>`;
      const fork = style === "mtb"
        ? `<path d="M${head.x} ${head.y} L${headLow.x} ${headLow.y}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
           <path d="M${headLow.x} ${headLow.y} L${fx} ${y}" stroke="var(--metal)" stroke-width="8" stroke-linecap="round"/>
           <rect x="${bb.x - 4}" y="${y - 44}" width="26" height="9" rx="4" fill="var(--metal)" transform="rotate(-30 ${bb.x} ${y - 40})"/>`
        : `<path d="M${head.x} ${head.y} L${headLow.x} ${headLow.y}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
           <path d="M${headLow.x} ${headLow.y} L${fx} ${y}" stroke="var(--metal)" stroke-width="5" stroke-linecap="round"/>`;

      frame = `
        <path d="M${rx} ${y} L${bb.x} ${bb.y} L${seat.x} ${seat.y}" ${fs}/>
        <path d="M${rx} ${y} L${seat.x + 2} ${seat.y + 14}" ${fs}/>
        ${topTube}
        ${battery}
        ${fork}
        <path d="M${seat.x - 3} ${seat.y} L${seat.x - 6} ${seat.y - 14}" stroke="var(--metal)" stroke-width="4"/>
        <path d="M${seat.x - 24} ${seat.y - 16} q16 -8 34 0 l-4 6 h-26 z" fill="var(--seat)"/>
        <path d="M${head.x} ${head.y} L${head.x - 6} ${head.y - 14} l-16 -2" stroke="var(--metal)" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="${headLow.x + 6}" cy="${headLow.y - 18}" r="5" fill="#ffe8a3"/>`;
    }

    let extras = "";
    if (style === "cargo") {
      extras += `
        <rect x="${rx - 22}" y="${y - 58}" width="${bb.x - rx + 12}" height="8" rx="3" fill="var(--metal)"/>
        <path d="M${rx - 18} ${y - 50} L${rx - 4} ${y - 10} M${bb.x - 18} ${y - 50} L${bb.x - 24} ${y - 8}" stroke="var(--metal)" stroke-width="3"/>
        <rect x="${fx - 40}" y="${y - 98}" width="40" height="26" rx="4" fill="none" stroke="var(--metal)" stroke-width="3"/>`;
    }
    if (style === "trike") {
      extras += `
        <rect x="${rx - 32}" y="${y - 72}" width="62" height="34" rx="5" fill="none" stroke="var(--metal)" stroke-width="3"/>
        <path d="M${rx - 32} ${y - 60} h62 M${rx - 32} ${y - 48} h62" stroke="var(--metal)" stroke-width="1.5"/>`;
    }
    if (style === "folding") {
      extras += `<circle cx="${(bb.x + headLow.x) / 2}" cy="${(bb.y + headLow.y) / 2 - 4}" r="6" fill="var(--metal)"/>`;
    }

    const trikeBack = style === "trike"
      ? `<g opacity=".45">${wheel(rx - 18, y - 4, R - 2, geo.w.tire)}</g>` : "";

    return `
      <svg viewBox="0 0 320 200" class="bike-svg ${opts.className || ""}" role="img" aria-label="${bike.brand} ${bike.model} illustration">
        <ellipse cx="160" cy="${y + R + 4}" rx="130" ry="7" fill="var(--shadow)"/>
        ${trikeBack}
        ${wheel(rx, y, R, geo.w.tire)}
        ${wheel(fx, y, R, geo.w.tire)}
        ${extras}
        ${frame}
        <circle cx="${bb.x}" cy="${bb.y}" r="9" fill="var(--hub)"/>
        <path d="M${bb.x} ${bb.y} l12 12" stroke="var(--metal)" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }

  /*
   * Landing-screen rider. Static parts are SVG; pedaling legs are solved each
   * frame (two-bone IK) so the feet stay on the rotating pedals.
   */
  function riderSVG() {
    return `
    <svg viewBox="0 0 340 260" class="rider-svg" aria-hidden="true">
      <ellipse cx="170" cy="236" rx="140" ry="8" fill="rgba(0,0,0,.18)"/>
      <g id="rider-leg-far" stroke="#20324d" stroke-width="13" stroke-linecap="round" fill="none" opacity=".75">
        <path class="leg"/>
      </g>
      ${wheel(82, 190, 46, 10, "spin")}
      ${wheel(262, 190, 46, 10, "spin")}
      <g stroke="#00c27a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M82 190 L158 196 L140 112"/>
        <path d="M82 190 L144 126"/>
        <path d="M140 116 L226 110"/>
        <path d="M158 196 L232 132"/>
      </g>
      <rect x="166" y="152" width="58" height="16" rx="6" fill="#0d1b2a" transform="rotate(-40 166 168)"/>
      <path d="M226 106 L236 138" stroke="#00c27a" stroke-width="10" stroke-linecap="round"/>
      <path d="M236 138 L262 190" stroke="#8d99ae" stroke-width="5" stroke-linecap="round"/>
      <path d="M226 106 L218 88 L200 86" stroke="#8d99ae" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="240" cy="118" r="6" fill="#fff3b0"/>
      <path d="M116 100 q18 -8 38 0 l-4 7 h-30 z" fill="#1b1b1b"/>
      <path d="M140 108 L138 100" stroke="#8d99ae" stroke-width="4"/>
      <g id="rider-crank">
        <circle cx="158" cy="196" r="10" fill="#2b2d42"/>
        <path class="crank" stroke="#8d99ae" stroke-width="5" stroke-linecap="round"/>
      </g>
      <!-- torso, arm, head -->
      <path d="M138 96 L176 40" stroke="#ff6b35" stroke-width="24" stroke-linecap="round"/>
      <path d="M176 44 L200 70 L204 88" stroke="#e8b38a" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="190" cy="22" r="15" fill="#e8b38a"/>
      <path d="M172 20 q16 -26 38 -4 l2 6 h-40 z" fill="#0d1b2a"/>
      <path d="M200 26 l10 2" stroke="#0d1b2a" stroke-width="3" stroke-linecap="round"/>
      <g id="rider-leg-near" stroke="#2f4a73" stroke-width="14" stroke-linecap="round" fill="none">
        <path class="leg"/>
      </g>
      <g id="rider-feet"></g>
    </svg>`;
  }

  /* Animate the rider's cranks and legs. Returns a stop() function. */
  function animateRider(svg) {
    const hip = { x: 140, y: 98 }, bb = { x: 158, y: 196 }, crank = 20;
    const L1 = 60, L2 = 62;
    const near = svg.querySelector("#rider-leg-near .leg");
    const far = svg.querySelector("#rider-leg-far .leg");
    const crankPath = svg.querySelector("#rider-crank .crank");
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function leg(angle) {
      const f = { x: bb.x + Math.cos(angle) * crank, y: bb.y + Math.sin(angle) * crank };
      const dx = f.x - hip.x, dy = f.y - hip.y;
      const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01);
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
      const mx = hip.x + (a * dx) / d, my = hip.y + (a * dy) / d;
      // Two possible knee points; the knee bends forward (larger x).
      const k1 = { x: mx + (h * dy) / d, y: my - (h * dx) / d };
      const k2 = { x: mx - (h * dy) / d, y: my + (h * dx) / d };
      const knee = k1.x > k2.x ? k1 : k2;
      return { f, knee };
    }

    function draw(t) {
      const ang = reduce ? 0.6 : (t / 1000) * Math.PI * 2 * 0.9;
      const n = leg(ang), fr = leg(ang + Math.PI);
      near.setAttribute("d", `M${hip.x} ${hip.y} L${n.knee.x} ${n.knee.y} L${n.f.x} ${n.f.y} l12 0`);
      far.setAttribute("d", `M${hip.x} ${hip.y} L${fr.knee.x} ${fr.knee.y} L${fr.f.x} ${fr.f.y} l12 0`);
      crankPath.setAttribute("d", `M${fr.f.x} ${fr.f.y} L${n.f.x} ${n.f.y}`);
    }

    if (reduce) { draw(0); return () => {}; }
    let id;
    const loop = (t) => { draw(t); id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }

  window.Illustrations = { bikeSVG, riderSVG, animateRider };
})();
