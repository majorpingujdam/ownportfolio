/* AiWalker case study — interactive secondary research.
   Three pieces: a world risk atlas, three evidence cards, a capacity unit chart.
   Every figure here is published; see the sources section at the foot of the page. */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ data
     GBD 2016 lifetime risk of stroke from age 25, both sexes, per cent.
     The ten highest countries in the world, via the IHME summary of the
     NEJM 2018 paper. ids are ISO 3166-1 numeric, matching world-atlas. */
  var RISK = [
    { id: 156, rank: 1,  name: "China",                  v: 39.3 },
    { id: 428, rank: 2,  name: "Latvia",                 v: 37.0 },
    { id: 642, rank: 3,  name: "Romania",                v: 36.2 },
    { id: 499, rank: 4,  name: "Montenegro",             v: 36.0 },
    { id: 70,  rank: 5,  name: "Bosnia and Herzegovina", v: 35.7 },
    { id: 807, rank: 6,  name: "North Macedonia",        v: 35.2,
      note: "listed as Macedonia in the 2016 data" },
    { id: 688, rank: 7,  name: "Serbia",                 v: 33.8 },
    { id: 100, rank: 8,  name: "Bulgaria",               v: 33.4 },
    { id: 8,   rank: 9,  name: "Albania",                v: 33.4 },
    { id: 191, rank: 10, name: "Croatia",                v: 33.0 }
  ];

  var WORLD_AVG = 24.9;
  var BY_ID = {};
  RISK.forEach(function (d) { BY_ID[d.id] = d; });

  var ORD = ["", "1st", "2nd", "3rd", "4th", "5th",
             "6th", "7th", "8th", "9th", "10th"];

  /* how a value is said in words, so the number is never alone */
  function phrase(v) {
    var n = Math.round(v);
    if (n >= 38) return "Close to <strong>two in every five</strong> people alive at 25 will have a stroke in their lifetime.";
    if (n >= 33) return "Around <strong>one in three</strong> people alive at 25 will have a stroke in their lifetime.";
    return "About <strong>" + n + " in every 100</strong> people alive at 25 will have a stroke in their lifetime.";
  }

  /* --------------------------------------------------------------- helpers */
  function ramp(v) {
    /* pale sand at the world average, through to the site red at the top */
    var t = Math.max(0, Math.min(1, (v - WORLD_AVG) / (39.3 - WORLD_AVG)));
    var c0 = [245, 221, 200], c1 = [216, 69, 29];
    return "rgb(" + c0.map(function (a, i) {
      return Math.round(a + (c1[i] - a) * t);
    }).join(",") + ")";
  }

  function dots(host, filled, total) {
    total = total || 100;
    if (!host) return;
    var html = "";
    for (var i = 0; i < total; i++) {
      html += '<i class="aw-dot' + (i < filled ? " is-on" : "") + '"></i>';
    }
    host.innerHTML = html;
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================================================================= ATLAS */
  (function atlas() {
    var root = document.getElementById("aw-atlas");
    if (!root) return;

    var svg      = document.getElementById("aw-map"),
        list     = document.getElementById("aw-list"),
        fallback = document.getElementById("aw-fallback"),
        hint     = document.getElementById("aw-hint"),
        elName   = document.getElementById("aw-name"),
        elVal    = document.getElementById("aw-val"),
        elRank   = document.getElementById("aw-rank-tag"),
        elSay    = document.getElementById("aw-say"),
        elDots   = document.getElementById("aw-dots");

    var current = 156;

    function select(id) {
      var d = BY_ID[id];
      if (!d) return;
      current = id;

      elName.textContent = d.name;
      elVal.textContent  = d.v.toFixed(1);
      elRank.textContent = ORD[d.rank] + " in the world";
      elSay.innerHTML    = phrase(d.v) +
        (d.note ? ' <span class="aw-atlas__fine">(' + d.note + ")</span>" : "");

      var n = Math.round(d.v);
      dots(elDots, n);
      elDots.setAttribute("aria-label",
        "Grid of 100 figures, " + n + " highlighted, representing " +
        d.v.toFixed(1) + " per cent");

      Array.prototype.forEach.call(
        root.querySelectorAll("[data-id]"), function (el) {
          var on = +el.getAttribute("data-id") === id;
          el.classList.toggle("is-on", on);
          if (el.tagName.toLowerCase() === "button") {
            el.setAttribute("aria-current", on ? "true" : "false");
          }
        });
    }

    /* ranked list — the map's twin, and the whole component without a network */
    list.innerHTML = RISK.map(function (d) {
      return '<li><button type="button" data-id="' + d.id + '">' +
             '<span class="aw-atlas__li-r">' + d.rank + "</span>" +
             '<span class="aw-atlas__li-n">' + d.name + "</span>" +
             '<span class="aw-atlas__li-bar"><i style="width:' +
               ((d.v - 30) / (39.3 - 30) * 82 + 18).toFixed(1) +
               "%;background:" + ramp(d.v) + '"></i></span>' +
             '<span class="aw-atlas__li-v">' + d.v.toFixed(1) + "%</span>" +
             "</button></li>";
    }).join("");

    list.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-id]");
      if (b) select(+b.getAttribute("data-id"));
    });

    select(156);

    /* ---- the map itself, drawn only if the libraries and data arrive ---- */
    function drawMap() {
      if (!window.d3 || !window.d3.geoNaturalEarth1 || !window.topojson) {
        return giveUp();
      }
      fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json")
        .then(function (r) {
          if (!r.ok) throw new Error("world-atlas " + r.status);
          return r.json();
        })
        .then(function (topo) {
          var geo = topojson.feature(topo, topo.objects.countries);
          var proj = d3.geoNaturalEarth1();
          var path = d3.geoPath(proj);

          var NS = "http://www.w3.org/2000/svg";
          var frag = document.createDocumentFragment();

          geo.features = geo.features.filter(function (f) {
            return +f.id !== 10;   /* Antarctica: all map, no people */
          });

          /* fit to inhabited land, then draw the sphere behind it */
          proj.fitExtent([[8, 8], [752, 362]], geo);

          var sph = document.createElementNS(NS, "path");
          sph.setAttribute("d", path({ type: "Sphere" }));
          sph.setAttribute("class", "aw-map__sphere");
          frag.appendChild(sph);

          geo.features.forEach(function (f) {
            var d = BY_ID[+f.id];
            var el = document.createElementNS(NS, "path");
            var dStr = path(f);
            if (!dStr) return;
            el.setAttribute("d", dStr);
            el.setAttribute("class", "aw-map__c" + (d ? " is-data" : ""));
            if (d) {
              el.style.fill = ramp(d.v);
              el.setAttribute("data-id", d.id);
              el.setAttribute("tabindex", "0");
              el.setAttribute("role", "button");
              el.setAttribute("aria-label",
                d.name + ", " + d.v.toFixed(1) + " per cent, ranked " + d.rank);
              /* tiny Balkan states are unclickable at this scale —
                 the ranked list below is the accessible path to all ten */
              el.addEventListener("click", function () { select(d.id); });
              el.addEventListener("keydown", function (ev) {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault(); select(d.id);
                }
              });
              el.addEventListener("mouseenter", function () { select(d.id); });
            }
            frag.appendChild(el);
          });

          /* a ring marking the current country, for the ones too small to see */
          var ring = document.createElementNS(NS, "circle");
          ring.setAttribute("class", "aw-map__ring");
          ring.setAttribute("r", "13");
          frag.appendChild(ring);

          svg.appendChild(frag);
          svg.classList.add("is-ready");

          var centroids = {};
          geo.features.forEach(function (f) {
            if (BY_ID[+f.id]) centroids[+f.id] = path.centroid(f);
          });

          function moveRing() {
            var c = centroids[current];
            if (!c || isNaN(c[0])) { ring.style.opacity = 0; return; }
            ring.style.opacity = 1;
            ring.setAttribute("cx", c[0]);
            ring.setAttribute("cy", c[1]);
          }
          moveRing();
          var _select = select;
          select = function (id) { _select(id); moveRing(); };
          list.addEventListener("click", moveRing);

          hint.textContent = window.matchMedia("(hover: none)").matches
            ? "Tap the map, or pick from the list"
            : "Hover the map, or pick from the list";
        })
        .catch(giveUp);
    }

    function giveUp() {
      if (fallback) fallback.hidden = false;
      svg.setAttribute("hidden", "");
      root.classList.add("is-nomap");
      hint.textContent = "Select a country";
    }

    if (document.readyState === "complete") drawMap();
    else window.addEventListener("load", drawMap);
  })();

  /* ============================================================== EVIDENCE */
  (function evidence() {
    var root = document.getElementById("aw-ev");
    if (!root) return;

    Array.prototype.forEach.call(root.querySelectorAll(".aw-dots[data-dots]"),
      function (host) { dots(host, +host.getAttribute("data-dots")); });

    root.addEventListener("click", function (e) {
      var btn = e.target.closest(".aw-ev__row");
      if (!btn) return;
      var item = btn.parentElement;
      var open = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  })();

  /* ============================================================== CAPACITY */
  (function capacity() {
    var root = document.getElementById("aw-cap");
    if (!root) return;

    var grid = document.getElementById("aw-cap-grid"),
        val  = document.getElementById("aw-cap-val"),
        say  = document.getElementById("aw-cap-say"),
        btns = Array.prototype.slice.call(root.querySelectorAll(".aw-cap__ctrls button"));

    var SAY = {
      now:   "Official figure for China &mdash; roughly one therapist for every " +
             "<strong>23,000 people</strong>, alongside 2.2 rehabilitation physicians " +
             "per 100,000.",
      bench: "The international benchmark cited alongside that figure is " +
             "<strong>8&ndash;10 therapists</strong> per 100,000. China sits at about " +
             "half the bottom of that range.",
      t2025: "The 2021 National Health Commission target for 2025 was " +
             "<strong>12 per 100,000</strong>. The reported figure is roughly a third of it.",
      t2030: "The October 2026 national plan sets <strong>16 per 100,000</strong> by 2030. " +
             "Even fully met, that is a clinic system sized for a fraction of the need."
    };

    /* 100 slots = 100,000 people. Fractional therapists are drawn as a part-dot. */
    var SLOTS = 100;

    function render(v) {
      var whole = Math.floor(v), frac = v - whole, html = "";
      for (var i = 0; i < SLOTS; i++) {
        var cls = "aw-cap__u";
        if (i < whole) cls += " is-on";
        else if (i === whole && frac > 0.05) cls += " is-part";
        html += '<i class="' + cls + '"' +
                (i === whole && frac > 0.05
                  ? ' style="--f:' + (frac * 100).toFixed(0) + '%"' : "") +
                "></i>";
      }
      grid.innerHTML = html;
    }

    var raf = null, settle = null;

    function fmt(n) { return n.toFixed(1).replace(/\.0$/, ""); }

    function count(to) {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      if (settle) { clearTimeout(settle); settle = null; }
      if (reduceMotion) { val.textContent = fmt(to); return; }

      /* if rAF is throttled (background tab), land on the value anyway */
      settle = setTimeout(function () { val.textContent = fmt(to); }, 600);

      var from = parseFloat(val.textContent) || 0, t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min(1, (ts - t0) / 420);
        var e = 1 - Math.pow(1 - p, 3);
        val.textContent = fmt(from + (to - from) * e);
        if (p < 1) raf = requestAnimationFrame(step);
        else {
          raf = null;
          clearTimeout(settle); settle = null;
          val.textContent = fmt(to);
        }
      }
      raf = requestAnimationFrame(step);
    }

    function pick(btn) {
      var v = parseFloat(btn.getAttribute("data-v"));
      var k = btn.getAttribute("data-k");
      btns.forEach(function (b) { b.classList.toggle("is-on", b === btn); });
      render(v);
      count(v);
      say.innerHTML = SAY[k];
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () { pick(b); });
    });

    render(4.3);
  })();
})();
