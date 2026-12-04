/* AiWalker — the setup sequence, as an annotated sketch.
   Schematic only: it shows where the service touches the device, not how the
   device is built. The "after" column is my proposed home mode, not shipped. */

(function () {
  "use strict";

  var mount = document.getElementById("aw-sk");
  if (!mount) return;

  var STEPS = [
    {
      k: "frame", lab: "frame", n: "Seat and align the frame",
      tag: "before a single strap",
      b: "The manual opens on the device standing upright, on nobody. The first " +
         "real decision — where the patient sits, and how the frame meets them " +
         "— is not in it.",
      a: "Home mode opens on the thing the clinic always does first: patient seated, " +
         "frame behind them, nothing fastened yet."
    },
    {
      k: "belt", lab: "pelvis brace", n: "Pelvis belt",
      tag: "the anchor for everything above",
      b: "Tightened by feel. Too loose and the whole frame hangs off the hips; too " +
         "tight and it is the first thing the patient complains about.",
      a: "A two-finger check, drawn rather than specified as a number. The next step " +
         "does not unlock until the caregiver confirms it."
    },
    {
      k: "thigh", lab: "thigh cuffs", n: "Thigh cuffs",
      tag: "order matters, and nothing says so",
      b: "Two straps on each leg, no stated sequence. Fasten the lower one first and " +
         "the cuff pulls out of position — and nothing tells you it has.",
      a: "The order is enforced: upper, then lower. The step will not advance until " +
         "both are confirmed."
    },
    {
      k: "knee", lab: "knee axis", n: "Knee axis",
      tag: "the step that cannot be rushed",
      b: "The hinge has to sit on the patient’s knee centre. A centimetre out and " +
         "every step fights the joint instead of assisting it. In clinic a therapist " +
         "checks this by eye in a second. At home, nobody knows it is a thing.",
      a: "One landmark, not a measurement: the bony point on the side of the knee " +
         "lines up with a mark on the hinge. Photographed once in clinic and kept on " +
         "the setup card."
    },
    {
      k: "shin", lab: "calf + foot", n: "Shin and foot",
      tag: "easy, and over-explained",
      b: "The simplest straps to get right — and the ones the manual spends most " +
         "of its diagrams on.",
      a: "Deliberately fast. The time saved here is spent on the knee."
    },
    {
      k: "power", lab: "control unit", n: "Power on and confirm",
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

  /* ---------------------------------------------------------- the drawing
     Drawn from the component photo: a curved pelvis brace, two lateral rails
     carrying the knee actuators, and white cuff shells that strap to the limb.
     Still a schematic \u2014 proportions are read off the photo, not measured. */
  var SVG = [
    '<svg class="awsk__svg" id="awsk-svg" viewBox="0 0 360 404"',
    '     role="img" aria-label="Sketch of the exoskeleton: pelvis brace, lateral',
    '     rails, knee actuators and cuff shells, with the current step picked out">',
    '  <defs>',
    '    <filter id="awsk-rough" x="-10%" y="-10%" width="120%" height="120%">',
    '      <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3"',
    '                    seed="11" result="n"/>',
    '      <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"',
    '                         xChannelSelector="R" yChannelSelector="G"/>',
    '    </filter>',
    '  </defs>',

    /* the person underneath, so the knee-axis step reads */
    '  <g class="awsk__ghost">',
    '    <circle cx="180" cy="22" r="13"/>',
    '    <path d="M180 35 L180 90"/>',
    '    <path d="M160 52 L200 52"/>',
    '    <path d="M180 90 L150 204 M180 90 L210 204"/>',
    '    <path d="M150 204 L148 342 M210 204 L212 342"/>',
    '  </g>',

    '  <g filter="url(#awsk-rough)">',

    /* lateral rails \u2014 the structure runs down the outside of each leg */
    '    <g class="awsk__p" data-p="frame">',
    '      <rect class="awsk__rail" x="113" y="90" width="13" height="104" rx="6.5"/>',
    '      <rect class="awsk__rail" x="234" y="90" width="13" height="104" rx="6.5"/>',
    '      <rect class="awsk__rail" x="113" y="230" width="13" height="100" rx="6.5"/>',
    '      <rect class="awsk__rail" x="234" y="230" width="13" height="100" rx="6.5"/>',
    '      <path class="awsk__rail" d="M119 330 L119 352 Q119 360 130 360 L140 360"/>',
    '      <path class="awsk__rail" d="M241 330 L241 352 Q241 360 230 360 L220 360"/>',
    '    </g>',

    /* pelvis brace: a curved band with a padded centre and two drop lugs */
    '    <g class="awsk__p" data-p="belt">',
    '      <path class="awsk__rail" d="M106 94 L106 76 C106 54 140 42 180 42',
    '            C220 42 254 54 254 76 L254 94 L240 94 L240 78 C240 62 214 56 180 56',
    '            C146 56 120 62 120 78 L120 94 Z"/>',
    '      <path class="awsk__pad" d="M152 46 L208 46 C212 46 214 49 214 52 L214 60',
    '            C214 63 212 65 208 65 L152 65 C148 65 146 63 146 60 L146 52',
    '            C146 49 148 46 152 46 Z"/>',
    '      <path class="awsk__hair" d="M168 52 L192 52 M168 58 L192 58"/>',
    '    </g>',

    /* thigh cuff shells, with their strap bands */
    '    <g class="awsk__p" data-p="thigh">',
    '      <path class="awsk__cuff" d="M128 112 L166 112 C171 112 174 116 174 121',
    '            L174 168 C174 173 171 177 166 177 L128 177',
    '            C132 156 132 133 128 112 Z"/>',
    '      <path class="awsk__hair" d="M138 118 C142 138 142 152 138 172"/>',
    '      <path class="awsk__cuff" d="M232 112 L194 112 C189 112 186 116 186 121',
    '            L186 168 C186 173 189 177 194 177 L232 177',
    '            C228 156 228 133 232 112 Z"/>',
    '      <path class="awsk__hair" d="M222 118 C218 138 218 152 222 172"/>',
    '      <rect class="awsk__strap" x="120" y="132" width="58" height="12" rx="6"/>',
    '      <rect class="awsk__strap" x="182" y="132" width="58" height="12" rx="6"/>',
    '    </g>',

    /* knee actuators \u2014 the discs that must sit on the joint centre */
    '    <g class="awsk__p" data-p="knee">',
    '      <circle class="awsk__disc" cx="119" cy="212" r="21"/>',
    '      <circle class="awsk__disc" cx="241" cy="212" r="21"/>',
    '      <circle class="awsk__hair" cx="119" cy="212" r="12"/>',
    '      <circle class="awsk__hair" cx="241" cy="212" r="12"/>',
    '      <path class="awsk__hair" d="M119 198 L119 226 M105 212 L133 212"/>',
    '      <path class="awsk__hair" d="M241 198 L241 226 M227 212 L255 212"/>',
    '    </g>',

    /* calf cuffs and the foot cradles */
    '    <g class="awsk__p" data-p="shin">',
    '      <path class="awsk__cuff" d="M128 244 L166 244 C171 244 174 248 174 253',
    '            L174 298 C174 303 171 307 166 307 L128 307',
    '            C132 287 132 264 128 244 Z"/>',
    '      <path class="awsk__hair" d="M138 250 C142 268 142 283 138 302"/>',
    '      <path class="awsk__cuff" d="M232 244 L194 244 C189 244 186 248 186 253',
    '            L186 298 C186 303 189 307 194 307 L232 307',
    '            C228 287 228 264 232 244 Z"/>',
    '      <path class="awsk__hair" d="M222 250 C218 268 218 283 222 302"/>',
    '      <rect class="awsk__strap" x="120" y="262" width="58" height="12" rx="6"/>',
    '      <rect class="awsk__strap" x="182" y="262" width="58" height="12" rx="6"/>',
    '      <path class="awsk__cuff" d="M136 346 L168 346 C172 346 174 349 174 353',
    '            L174 366 C174 370 172 373 168 373 L136 373 C139 364 139 355 136 346 Z"/>',
    '      <path class="awsk__cuff" d="M224 346 L192 346 C188 346 186 349 186 353',
    '            L186 366 C186 370 188 373 192 373 L224 373 C221 364 221 355 224 346 Z"/>',
    '    </g>',

    /* control module on the brace */
    '    <g class="awsk__p" data-p="power">',
    '      <rect class="awsk__rail" x="258" y="62" width="28" height="30" rx="7"/>',
    '      <circle class="awsk__hair" cx="272" cy="77" r="7"/>',
    '      <path class="awsk__hair" d="M272 70 L272 77"/>',
    '    </g>',
    '  </g>',

    /* annotation sits outside the filter so the type stays crisp */
    '  <g class="awsk__ann" id="awsk-ann" opacity="0">',
    '    <path class="awsk__lead" id="awsk-lead" d=""/>',
    '    <circle class="awsk__pin" id="awsk-pin" r="3.5"/>',
    '    <text class="awsk__lbl" id="awsk-lbl" x="0" y="0"></text>',
    '  </g>',
    '</svg>'
  ].join("\n");

  /* where each step's leader points, and which side the label sits */
  var ANN = {
    frame: { x: 247, y: 150, lx: 282, ly: 150, anchor: "start" },
    belt:  { x: 106, y: 84,  lx: 92,  ly: 78,  anchor: "end" },
    thigh: { x: 128, y: 120, lx: 98,  ly: 102, anchor: "end" },
    knee:  { x: 98,  y: 212, lx: 84,  ly: 206, anchor: "end" },
    shin:  { x: 232, y: 300, lx: 262, ly: 326, anchor: "start" },
    power: { x: 286, y: 70,  lx: 352, ly: 34,  anchor: "end" }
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
    lbl.textContent = s.lab;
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
