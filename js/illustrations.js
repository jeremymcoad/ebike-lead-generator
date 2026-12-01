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

  /*
   * Store mascot for the landing-page ride-by: a cartoon of the Electrified
   * guy (gray beard, glasses, dark cap with sunglasses on the brim, neon
   * shirt) on a black moto-style fat-tire eBike.
   *
   * State is driven by classes on the <svg>:
   *   .moving     wheels spin, legs pedal
   *   .face-front head turns to face the viewer
   *   .waving     near arm leaves the bars and waves
   *   .standing   rider is off the bike, standing beside it (kickstand down)
   *   .cheer      (while standing) both hands up, like "get ELECTRIFIED!"
   */
  const GUY = {
    shirt: "#d6f23a", shirtShade: "#b9d327", shorts: "#1e2125", skin: "#e8b08a",
    skinShade: "#d4966e", beard: "#eceae6", cap: "#2f3439", glasses: "#1b1b1b",
    shoe: "#f2f2f2", frame: "#1d2126", frame2: "#2c3238", accent: "#ff7a1a"
  };

  function guyHeadProfile(cx, cy) {
    const g = GUY;
    return `
      <g class="head-profile">
        <path d="M${cx - 6} ${cy + 14} l2 12 h10 l-1 -12z" fill="${g.skinShade}"/>
        <circle cx="${cx}" cy="${cy}" r="18" fill="${g.skin}"/>
        <path d="M${cx + 2} ${cy + 2} q16 2 17 6 q-2 14 -14 16 q-12 1 -16 -8 q4 -4 13 -14z" fill="${g.beard}"/>
        <path d="M${cx + 8} ${cy + 9} q6 1 10 -1" stroke="#b8b2aa" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="${cx - 5}" cy="${cy + 1}" r="4" fill="${g.skinShade}"/>
        <path d="M${cx - 2} ${cy - 3} L${cx + 12} ${cy - 3}" stroke="${g.glasses}" stroke-width="2"/>
        <rect x="${cx + 9}" y="${cy - 6}" width="9" height="7" rx="2.5" fill="rgba(70,80,90,.55)" stroke="${g.glasses}" stroke-width="2"/>
        <path d="M${cx - 19} ${cy - 4} q2 -18 19 -19 q16 0 19 15 z" fill="${g.cap}"/>
        <path d="M${cx + 14} ${cy - 7} q10 -1 18 3 q-8 3 -18 2z" fill="${g.cap}"/>
        <rect x="${cx - 4}" y="${cy - 17}" width="12" height="4" rx="2" fill="#5b636b"/>
      </g>`;
  }

  function guyHeadFront(cx, cy) {
    const g = GUY;
    return `
      <g class="head-front">
        <path d="M${cx - 7} ${cy + 14} v12 h14 v-12z" fill="${g.skinShade}"/>
        <ellipse cx="${cx - 17}" cy="${cy + 1}" rx="4" ry="5" fill="${g.skinShade}"/>
        <ellipse cx="${cx + 17}" cy="${cy + 1}" rx="4" ry="5" fill="${g.skinShade}"/>
        <ellipse cx="${cx}" cy="${cy}" rx="17" ry="19" fill="${g.skin}"/>
        <path d="M${cx - 16} ${cy + 2} q1 20 16 22 q15 -2 16 -22 q-4 6 -9 7 q-7 -3 -14 0 q-5 -1 -9 -7z" fill="${g.beard}"/>
        <path d="M${cx - 9} ${cy + 8} q9 -5 18 0" stroke="${g.beard}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M${cx - 5} ${cy + 13} q5 4 10 0" stroke="#9c5a4a" stroke-width="2" fill="none" stroke-linecap="round"/>
        <rect x="${cx - 15}" y="${cy - 5}" width="12" height="9" rx="3.5" fill="rgba(70,80,90,.35)" stroke="${g.glasses}" stroke-width="2.2"/>
        <rect x="${cx + 3}" y="${cy - 5}" width="12" height="9" rx="3.5" fill="rgba(70,80,90,.35)" stroke="${g.glasses}" stroke-width="2.2"/>
        <path d="M${cx - 3} ${cy - 1} h6" stroke="${g.glasses}" stroke-width="2"/>
        <circle cx="${cx - 9}" cy="${cy}" r="1.6" fill="#222"/><circle cx="${cx + 9}" cy="${cy}" r="1.6" fill="#222"/>
        <path d="M${cx - 13} ${cy - 9} q4 -3 8 -1 M${cx + 5} ${cy - 10} q4 -2 8 1" stroke="#cfcac4" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M${cx - 18} ${cy - 8} q0 -20 18 -20 q18 0 18 20 z" fill="${g.cap}"/>
        <path d="M${cx - 21} ${cy - 9} q21 -5 42 0 q-21 6 -42 0z" fill="#23282c"/>
        <ellipse cx="${cx - 6}" cy="${cy - 18}" rx="5.5" ry="3.5" fill="#111"/>
        <ellipse cx="${cx + 6}" cy="${cy - 18}" rx="5.5" ry="3.5" fill="#111"/>
        <path d="M${cx - 1} ${cy - 18} h2" stroke="#111" stroke-width="2"/>
      </g>`;
  }

  /* Arm made of a sleeve (shirt), forearm (skin) and hand. */
  function guyArm(sx, sy, ex, ey, hx, hy, cls, forearmCls) {
    const g = GUY;
    const mx = sx + (ex - sx) * 0.45, my = sy + (ey - sy) * 0.45;
    return `
      <g class="${cls || ""}">
        <path d="M${sx} ${sy} L${ex} ${ey}" stroke="${g.skin}" stroke-width="9" stroke-linecap="round"/>
        <path d="M${sx} ${sy} L${mx} ${my}" stroke="${g.shirt}" stroke-width="15" stroke-linecap="round"/>
        <g class="${forearmCls || ""}" style="transform-origin:${ex}px ${ey}px">
          <path d="M${ex} ${ey} L${hx} ${hy}" stroke="${g.skin}" stroke-width="8.5" stroke-linecap="round"/>
          <circle cx="${hx}" cy="${hy}" r="6" fill="${g.skin}"/>
        </g>
      </g>`;
  }

  function dealerRiderSVG() {
    const g = GUY;
    const rW = { x: 80, y: 242 }, fW = { x: 264, y: 242 };
    const bike = `
      <g class="bike">
        ${wheel(rW.x, rW.y, 44, 15, "spin")}
        ${wheel(fW.x, fW.y, 44, 15, "spin")}
        <path d="M38 226 A48 48 0 0 1 120 208" stroke="${g.frame}" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M222 206 A48 48 0 0 1 300 214" stroke="${g.frame}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M${rW.x} ${rW.y} L160 214" stroke="${g.frame}" stroke-width="9" stroke-linecap="round"/>
        <path d="M72 168 L96 206" stroke="${g.frame2}" stroke-width="7" stroke-linecap="round"/>
        <path d="M150 164 L240 124" stroke="${g.frame}" stroke-width="10" stroke-linecap="round"/>
        <path d="M160 214 L240 132" stroke="${g.frame}" stroke-width="10" stroke-linecap="round"/>
        <rect x="112" y="166" width="88" height="40" rx="9" fill="${g.frame2}"/>
        <rect x="120" y="182" width="56" height="5" rx="2.5" fill="${g.accent}"/>
        <rect x="60" y="154" width="116" height="16" rx="8" fill="#0f1113"/>
        <path d="M240 122 L264 242 M246 122 L270 242" stroke="#8d99ae" stroke-width="5" stroke-linecap="round"/>
        <path d="M240 124 L230 94 L212 90" stroke="#15181b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="252" cy="140" r="10" fill="#fff3b0" stroke="#15181b" stroke-width="3"/>
        <path class="kickstand" d="M150 216 L128 286" stroke="#4a525a" stroke-width="5" stroke-linecap="round"/>
        <circle cx="160" cy="214" r="9" fill="#3e4c59"/>
      </g>`;

    // Riding pose: hip on the seat, hands on the grip at (212, 90).
    const ride = `
      <g class="ride-pose">
        <g class="leg-far"><path class="thigh" stroke="${g.shorts}" stroke-width="17" stroke-linecap="round" fill="none" opacity=".8"/><path class="shin" stroke="${g.skinShade}" stroke-width="10" stroke-linecap="round" fill="none"/><path class="shoe" stroke="#cfcfcf" stroke-width="8" stroke-linecap="round"/></g>
        ${guyArm(168, 100, 192, 122, 212, 92, "arm-far", "")}
        <path d="M126 150 L162 92" stroke="${g.shirt}" stroke-width="34" stroke-linecap="round"/>
        <path d="M128 156 L150 120" stroke="${g.shirtShade}" stroke-width="10" stroke-linecap="round" opacity=".5"/>
        <path d="M118 158 h26" stroke="${g.shorts}" stroke-width="16" stroke-linecap="round"/>
        <g class="leg-near"><path class="thigh" stroke="${g.shorts}" stroke-width="18" stroke-linecap="round" fill="none"/><path class="shin" stroke="${g.skin}" stroke-width="10.5" stroke-linecap="round" fill="none"/><path class="shoe" stroke="${g.shoe}" stroke-width="9" stroke-linecap="round"/></g>
        <g class="crank"><path stroke="#8d99ae" stroke-width="5" stroke-linecap="round"/></g>
        ${guyArm(164, 98, 190, 120, 212, 92, "arm-bars", "")}
        ${guyArm(166, 96, 186, 64, 196, 34, "arm-wave", "forearm-wave")}
        <g class="heads">
          ${guyHeadProfile(172, 64)}
          ${guyHeadFront(172, 64)}
        </g>
      </g>`;

    // Standing pose: off the bike, in front of it, facing the viewer.
    const stand = `
      <g class="stand-pose">
        <path d="M100 226 L98 276 M122 226 L124 276" stroke="${g.skin}" stroke-width="11" stroke-linecap="round"/>
        <ellipse cx="96" cy="282" rx="11" ry="6" fill="${g.shoe}"/><ellipse cx="126" cy="282" rx="11" ry="6" fill="${g.shoe}"/>
        <path d="M88 176 h46 l4 52 h-24 l-3 -14 l-3 14 h-24z" fill="${g.shorts}"/>
        ${guyArm(138, 118, 152, 150, 162, 162, "stand-rest", "")}
        <path d="M84 112 q27 -9 54 0 l6 22 l-10 4 l-2 44 h-48 l-2 -44 l-10 -4z" fill="${g.shirt}"/>
        <path d="M96 140 h30" stroke="${g.accent}" stroke-width="5" stroke-linecap="round"/>
        <path d="M100 150 h22" stroke="${g.accent}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
        ${guyArm(84, 118, 64, 92, 58, 60, "stand-wave", "forearm-wave")}
        <g class="stand-cheer">
          ${guyArm(86, 118, 62, 98, 44, 70, "", "")}
          ${guyArm(136, 118, 160, 98, 178, 70, "", "")}
          <path d="M38 64 l-4 -7 M44 61 l0 -8 M50 63 l4 -7 M172 63 l-4 -7 M178 61 l0 -8 M184 64 l4 -7" stroke="${g.skin}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        ${guyHeadFront(111, 84)}
      </g>`;

    return `
      <svg viewBox="0 0 340 300" class="dealer-rider moving" aria-hidden="true">
        <ellipse cx="172" cy="288" rx="150" ry="8" fill="rgba(0,0,0,.18)"/>
        ${bike}
        ${ride}
        ${stand}
      </svg>`;
  }

  /* Pedaling for the mascot (two-bone IK, feet stay on the pedals). */
  function animateDealerRider(svg) {
    const hip = { x: 130, y: 156 }, bb = { x: 160, y: 214 }, crank = 17;
    const L1 = 45, L2 = 46;
    const parts = (sel) => ({
      thigh: svg.querySelector(`${sel} .thigh`),
      shin: svg.querySelector(`${sel} .shin`),
      shoe: svg.querySelector(`${sel} .shoe`)
    });
    const near = parts(".leg-near"), far = parts(".leg-far");
    const crankPath = svg.querySelector(".crank path");

    function solve(angle) {
      const f = { x: bb.x + Math.cos(angle) * crank, y: bb.y + Math.sin(angle) * crank };
      const dx = f.x - hip.x, dy = f.y - hip.y;
      const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.01);
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(L1 * L1 - a * a, 0));
      const mx = hip.x + (a * dx) / d, my = hip.y + (a * dy) / d;
      const k1 = { x: mx + (h * dy) / d, y: my - (h * dx) / d };
      const k2 = { x: mx - (h * dy) / d, y: my + (h * dx) / d };
      return { f, knee: k1.x > k2.x ? k1 : k2 };
    }
    function drawLeg(p, s) {
      p.thigh.setAttribute("d", `M${hip.x} ${hip.y} L${s.knee.x} ${s.knee.y}`);
      p.shin.setAttribute("d", `M${s.knee.x} ${s.knee.y} L${s.f.x} ${s.f.y}`);
      p.shoe.setAttribute("d", `M${s.f.x - 4} ${s.f.y + 2} l14 0`);
    }
    let angle = 0.6, last = null, id = null;
    function draw() {
      const n = solve(angle), fr = solve(angle + Math.PI);
      drawLeg(near, n); drawLeg(far, fr);
      crankPath.setAttribute("d", `M${fr.f.x} ${fr.f.y} L${n.f.x} ${n.f.y}`);
    }
    function loop(t) {
      if (last != null && svg.classList.contains("moving")) angle += ((t - last) / 1000) * Math.PI * 2 * 1.3;
      last = t;
      draw();
      id = requestAnimationFrame(loop);
    }
    draw();
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }

  window.Illustrations = { bikeSVG, riderSVG, animateRider, dealerRiderSVG, animateDealerRider };
})();
