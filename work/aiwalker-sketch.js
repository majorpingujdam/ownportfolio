/* AiWalker — the setup sequence, as an annotated sketch.
   Schematic only: it shows where the service touches the device, not how the
   device is built. The "after" column is my proposed home mode, not shipped. */

(function () {
  "use strict";

  var mount = document.getElementById("aw-sk");
  if (!mount) return;

  var STEPS = [
    {
      k: "frame", n: "Seat and align the frame",
      tag: "before a single strap",
      b: "The manual opens on the device standing upright, on nobody. The first " +
         "real decision — where the patient sits, and how the frame meets them " +
         "— is not in it.",
      a: "Home mode opens on the thing the clinic always does first: patient seated, " +
         "frame behind them, nothing fastened yet."
    },
    {
      k: "belt", n: "Pelvis belt",
      tag: "the anchor for everything above",
      b: "Tightened by feel. Too loose and the whole frame hangs off the hips; too " +
         "tight and it is the first thing the patient complains about.",
      a: "A two-finger check, drawn rather than specified as a number. The next step " +
         "does not unlock until the caregiver confirms it."
    },
    {
      k: "thigh", n: "Thigh cuffs",
      tag: "order matters, and nothing says so",
      b: "Two straps on each leg, no stated sequence. Fasten the lower one first and " +
         "the cuff pulls out of position — and nothing tells you it has.",
      a: "The order is enforced: upper, then lower. The step will not advance until " +
         "both are confirmed."
    },
    {
      k: "knee", n: "Knee axis",
      tag: "the step that cannot be rushed",
      b: "The hinge has to sit on the patient’s knee centre. A centimetre out and " +
         "every step fights the joint instead of assisting it. In clinic a therapist " +
         "checks this by eye in a second. At home, nobody knows it is a thing.",
      a: "One landmark, not a measurement: the bony point on the side of the knee " +
         "lines up with a mark on the hinge. Photographed once in clinic and kept on " +
         "the setup card."
    },
    {
      k: "shin", n: "Shin and foot",
      tag: "easy, and over-explained",
      b: "The simplest straps to get right — and the ones the manual spends most " +
         "of its diagrams on.",
      a: "Deliberately fast. The time saved here is spent on the knee."
    },
    {
      k: "power", n: "Power on and confirm",
      tag: "which interface opens",
      b: "The device wakes into the same full clinical interface the therapist used. " +
         "Every parameter is reachable by anyone.",
      a: "Wakes into home mode: clinic settings locked, one button to begin, and the " +
         "session logged from the first step."
    }
  ];

  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };

  /* ---------------------------------------------------------- the drawing */
  var SVG = [
    '<svg class="awsk__svg" id="awsk-svg" viewBox="0 0 340 396"',
    '     role="img" aria-label="Schematic sketch of a lower-limb exoskeleton,',
    '     with the part for the current setup step picked out">',
    '  <defs>',
    '    <filter id="awsk-rough" x="-12%" y="-12%" width="124%" height="124%">',
    '      <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="3"',
    '                    seed="7" result="n"/>',
    '      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.8"',
    '                         xChannelSelector="R" yChannelSelector="G"/>',
    '    </filter>',
    '  </defs>',

    '  <g filter="url(#awsk-rough)">',

    /* the person, faint — so the knee-axis step reads */
    '    <g class="awsk__body">',
    '      <circle cx="170" cy="26" r="15"/>',
    '      <path d="M170 41 L170 96"/>',
    '      <path d="M150 58 L190 58"/>',
    '      <path d="M170 96 L142 222 M170 96 L198 222"/>',
    '      <path d="M142 222 L140 352 M198 222 L200 352"/>',
    '    </g>',

    /* frame */
    '    <g class="awsk__p" data-p="frame">',
    '      <rect x="112" y="52" width="116" height="44" rx="14"/>',
    '      <rect x="127" y="100" width="26" height="112" rx="11"/>',
    '      <rect x="187" y="100" width="26" height="112" rx="11"/>',
    '      <rect x="127" y="240" width="26" height="108" rx="11"/>',
    '      <rect x="187" y="240" width="26" height="108" rx="11"/>',
    '    </g>',

    /* highlightable parts */
    '    <g class="awsk__p" data-p="belt">',
    '      <rect x="104" y="64" width="132" height="18" rx="9"/>',
    '      <path d="M162 73 L178 73"/>',
    '    </g>',

    '    <g class="awsk__p" data-p="thigh">',
    '      <rect x="119" y="116" width="42" height="14" rx="7"/>',
    '      <rect x="119" y="176" width="42" height="14" rx="7"/>',
    '      <rect x="179" y="116" width="42" height="14" rx="7"/>',
    '      <rect x="179" y="176" width="42" height="14" rx="7"/>',
    '    </g>',

    '    <g class="awsk__p" data-p="knee">',
    '      <circle cx="140" cy="226" r="16"/>',
    '      <circle cx="200" cy="226" r="16"/>',
    '      <path d="M140 218 L140 234 M132 226 L148 226"/>',
    '      <path d="M200 218 L200 234 M192 226 L208 226"/>',
    '    </g>',

    '    <g class="awsk__p" data-p="shin">',
    '      <rect x="119" y="262" width="42" height="14" rx="7"/>',
    '      <rect x="119" y="312" width="42" height="14" rx="7"/>',
    '      <rect x="179" y="262" width="42" height="14" rx="7"/>',
    '      <rect x="179" y="312" width="42" height="14" rx="7"/>',
    '      <rect x="116" y="356" width="48" height="22" rx="7"/>',
    '      <rect x="176" y="356" width="48" height="22" rx="7"/>',
    '    </g>',

    '    <g class="awsk__p" data-p="power">',
    '      <rect x="232" y="58" width="30" height="32" rx="7"/>',
    '      <circle cx="247" cy="74" r="6"/>',
    '    </g>',
    '  </g>',

    /* annotation, drawn outside the filter so the type stays crisp */
    '  <g class="awsk__ann" id="awsk-ann" opacity="0">',
    '    <path class="awsk__lead" id="awsk-lead" d=""/>',
    '    <circle class="awsk__pin" id="awsk-pin" r="3.5"/>',
    '    <text class="awsk__lbl" id="awsk-lbl" x="0" y="0"></text>',
    '  </g>',
    '</svg>'
  ].join("\n");

  /* where each step's annotation points, and which side the label sits */
  var ANN = {
    frame: { x: 228, y: 104, lx: 262, ly: 104, anchor: "start" },
    belt:  { x: 104, y: 73,  lx: 96,  ly: 70,  anchor: "end" },
    thigh: { x: 221, y: 150, lx: 252, ly: 150, anchor: "start" },
    knee:  { x: 124, y: 226, lx: 112, ly: 222, anchor: "end" },
    shin:  { x: 221, y: 300, lx: 252, ly: 300, anchor: "start" },
    power: { x: 262, y: 74,  lx: 272, ly: 52,  anchor: "start" }
  };

  mount.innerHTML =
    '<div class="awsk__stage">' + SVG +
    '  <p class="awsk__cap">Schematic. It shows where the service touches the ' +
    '  device, not how the device is built.</p>' +
    "</div>" +
    '<div class="awsk__side">' +
    '  <ol class="awsk__steps" id="awsk-steps">' +
    STEPS.map(function (s, i) {
      return '<li><button type="button" data-i="' + i + '">' +
             '<span class="awsk__i">0' + (i + 1) + "</span>" +
             '<span class="awsk__n">' + esc(s.n) + "</span>" +
             "</button></li>";
    }).join("") +
    "  </ol>" +
    '  <div class="awsk__read">' +
    '    <p class="awsk__tag" id="awsk-tag"></p>' +
    '    <p class="awsk__txt" id="awsk-txt"></p>' +
    "  </div>" +
    "</div>";

  var svg   = document.getElementById("awsk-svg"),
      root  = document.getElementById("aw-sk-root"),
      steps = document.getElementById("awsk-steps"),
      ann   = document.getElementById("awsk-ann"),
      lead  = document.getElementById("awsk-lead"),
      pin   = document.getElementById("awsk-pin"),
      lbl   = document.getElementById("awsk-lbl"),
      tag   = document.getElementById("awsk-tag"),
      txt   = document.getElementById("awsk-txt"),
      modes = root ? root.querySelectorAll(".awsk__modes button") : [];

  var cur = 0, mode = "b";

  function paint() {
    var s = STEPS[cur], a = ANN[s.k];

    Array.prototype.forEach.call(svg.querySelectorAll(".awsk__p"), function (g) {
      g.classList.toggle("is-on", g.getAttribute("data-p") === s.k);
    });

    pin.setAttribute("cx", a.x); pin.setAttribute("cy", a.y);
    lead.setAttribute("d", "M" + a.x + " " + a.y + " L" + a.lx + " " + a.ly);
    lbl.setAttribute("x", a.anchor === "start" ? a.lx + 6 : a.lx - 6);
    lbl.setAttribute("y", a.ly + 4);
    lbl.setAttribute("text-anchor", a.anchor);
    lbl.textContent = s.n;
    ann.setAttribute("opacity", "1");

    tag.textContent = s.tag;
    txt.textContent = mode === "b" ? s.b : s.a;

    Array.prototype.forEach.call(steps.querySelectorAll("button"), function (b, i) {
      var on = i === cur;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-current", on ? "step" : "false");
    });
  }

  steps.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]");
    if (b) { cur = +b.getAttribute("data-i"); paint(); }
  });

  /* clicking a part of the drawing jumps to its step */
  svg.addEventListener("click", function (e) {
    var g = e.target.closest(".awsk__p");
    if (!g) return;
    var k = g.getAttribute("data-p");
    for (var i = 0; i < STEPS.length; i++) {
      if (STEPS[i].k === k) { cur = i; paint(); return; }
    }
  });

  Array.prototype.forEach.call(modes, function (b) {
    b.addEventListener("click", function () {
      mode = b.getAttribute("data-m");
      root.setAttribute("data-mode", mode);
      Array.prototype.forEach.call(modes, function (x) {
        var on = x === b;
        x.classList.toggle("is-on", on);
        x.setAttribute("aria-pressed", on ? "true" : "false");
      });
      paint();
    });
  });

  /* arrow keys walk the sequence once the list has focus */
  steps.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    cur = (cur + (e.key === "ArrowDown" ? 1 : STEPS.length - 1)) % STEPS.length;
    paint();
    steps.querySelectorAll("button")[cur].focus();
  });

  paint();
})();
