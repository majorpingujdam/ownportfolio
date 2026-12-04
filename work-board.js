// Owen Chen — the work board
// The home page lays its selected projects on a drafting table. Click, hold
// and drag it sideways: the table carries your speed when you let go, eases
// to a stop, and springs back if you pull it past either end.
//
// Dragging is never the only way across — the arrow buttons, the keyboard and
// a native touch swipe all do the same job (WCAG 2.5.7).

(function workBoard() {
  "use strict";

  var mount = document.querySelector("[data-work]");
  if (!mount) return;

  var board = mount.querySelector("[data-wb-board]");
  var rail  = mount.querySelector("[data-wb-rail]");
  var row   = mount.querySelector(".wb__row");
  var all   = mount.querySelector("[data-work-all]");
  if (!board || !rail || !row || !all) return;

  var prev = mount.querySelector("[data-wb-prev]");
  var next = mount.querySelector("[data-wb-next]");
  var prog = mount.querySelector("[data-wb-prog]");
  var hint = mount.querySelector("[data-wb-hint]");
  var head = mount.querySelector(".wb__head");

  var smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------- the surface
     `pos` is where the table sits, and it is allowed to leave the rails:
     anything past either end is held as a transform on the row, which is
     what gives the pull its resistance and the release its bounce. */

  var pos = 0;          // virtual position, may fall outside [0, max]
  var vel = 0;          // px per frame, positive = table travelling left
  var raf = null;

  function maxScroll() { return Math.max(0, rail.scrollWidth - rail.clientWidth); }

  function apply() {
    var max = maxScroll();
    var on  = Math.min(max, Math.max(0, pos));
    var off = pos - on;
    rail.scrollLeft = on;
    row.style.transform = off ? "translateX(" + (-off) + "px)" : "";
    report();
  }

  function report() {
    var max = maxScroll();
    var at  = max > 0 ? Math.min(max, Math.max(0, pos)) / max : 1;
    if (prog) prog.style.transform = "scaleX(" + at + ")";
    if (prev) prev.disabled = pos <= 2;
    if (next) next.disabled = pos >= max - 2;
  }

  var FRICTION = 0.94;  // how quickly a fling runs out
  var SPRING   = 0.16;  // how hard the ends pull the table back
  var PULL     = 0.35;  // how far the table gives when hauled past an end

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    vel = 0;
  }

  function glide() {
    var max = maxScroll();

    if (pos < 0 || pos > max) {
      // out past an end: the spring takes over and the fling is spent
      var edge = pos < 0 ? 0 : max;
      pos += (edge - pos) * SPRING;
      vel *= 0.5;
      if (Math.abs(edge - pos) < 0.4) { pos = edge; apply(); stop(); return; }
    } else {
      pos += vel;
      vel *= FRICTION;
      if (pos < 0 || pos > max) vel *= 0.3;   // most of the speed goes into the bounce
      else if (Math.abs(vel) < 0.3) { apply(); stop(); return; }
    }

    apply();
    raf = requestAnimationFrame(glide);
  }

  /* ------------------------------------------------------------- the drag
     Pointer drag for mouse and pen. Touch keeps the native swipe, which has
     momentum and rubber-banding of its own that no script should imitate. */

  var down = false, startX = 0, startPos = 0, travelled = 0, swallow = false;
  var lastX = 0, lastT = 0;

  rail.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.button !== 0) return;
    stop();
    down = true;
    travelled = 0;
    startX = lastX = e.clientX;
    lastT = e.timeStamp;
    pos = rail.scrollLeft;
    startPos = pos;
    rail.classList.add("is-dragging");
    e.preventDefault();          // stop text and image drag starting instead
  });

  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    var dx = e.clientX - startX;
    travelled = Math.max(travelled, Math.abs(dx));
    if (travelled > 4) used();

    var max = maxScroll();
    var raw = startPos - dx;
    // past an end the table still moves, just reluctantly
    if (raw < 0)        pos = smooth ? raw * PULL : 0;
    else if (raw > max) pos = smooth ? max + (raw - max) * PULL : max;
    else                pos = raw;
    apply();

    var dt = e.timeStamp - lastT;
    if (dt > 0) vel = (lastX - e.clientX) / dt * 16;   // px per 60fps frame
    lastX = e.clientX;
    lastT = e.timeStamp;
  });

  function release() {
    if (!down) return;
    down = false;
    rail.classList.remove("is-dragging");

    // a drag that moved is not a click: swallow the one the browser sends next
    if (travelled > 6) {
      swallow = true;
      setTimeout(function () { swallow = false; }, 0);
    }

    if (!smooth) { pos = Math.min(maxScroll(), Math.max(0, pos)); apply(); return; }
    vel = Math.max(-60, Math.min(60, vel));
    if (Math.abs(vel) > 0.3 || pos < 0 || pos > maxScroll()) {
      raf = requestAnimationFrame(glide);
    }
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  rail.addEventListener("click", function (e) {
    if (!swallow) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  /* ------------------------------------------------------- the other ways */

  // one "step" is the distance between two sheets on the table
  function step() {
    var items = rail.querySelectorAll(".wb__item");
    if (items.length > 1) return items[1].offsetLeft - items[0].offsetLeft;
    return items.length ? items[0].offsetWidth : 320;
  }

  // Arrow clicks aim at a running target rather than nudging from wherever the
  // animation happens to be, so two quick clicks really do move two sheets.
  var target = null, settle = null;
  function nudge(dir) {
    stop();
    var from = target === null ? rail.scrollLeft : target;
    target = Math.min(maxScroll(), Math.max(0, from + dir * step()));
    pos = target;
    rail.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
    report();
    clearTimeout(settle);
    settle = setTimeout(function () { target = null; }, 700);
  }

  if (prev) prev.addEventListener("click", function () { nudge(-1); used(); });
  if (next) next.addEventListener("click", function () { nudge(1);  used(); });

  // touch swipes, the keyboard and the wheel all move the rail themselves
  rail.addEventListener("scroll", function () {
    if (down || raf) return;
    pos = rail.scrollLeft;
    report();
  }, { passive: true });

  window.addEventListener("resize", function () {
    stop();
    pos = Math.min(maxScroll(), Math.max(0, rail.scrollLeft));
    apply();
  });

  // the hint retires once the table has actually been moved
  var hasMoved = false;
  function used() {
    if (hasMoved) return;
    hasMoved = true;
    if (hint) hint.classList.add("is-done");
  }

  /* ------------------------------------------------- board <-> archive */

  function setView(v) {
    var toAll = v === "all";
    mount.setAttribute("data-view", toAll ? "all" : "board");
    board.hidden = toAll;
    if (head) head.hidden = toAll;
    all.hidden = !toAll;
    if (toAll) {
      // land on the head of the archive, not wherever the board left us
      var nav = (document.querySelector(".nav") || {}).offsetHeight || 0;
      var y = mount.getBoundingClientRect().top + window.scrollY - nav - 8;
      window.scrollTo({ top: y, behavior: smooth ? "smooth" : "auto" });
    } else {
      pos = rail.scrollLeft;
      report();
    }
  }

  function viewFromHash() {
    return location.hash === "#work-all" ? "all" : "board";
  }

  var more = mount.querySelector("[data-wb-more]");
  var back = mount.querySelector("[data-wb-back]");

  // routed through the hash, so the browser's back button works both ways
  if (more) more.addEventListener("click", function () { location.hash = "work-all"; });
  if (back) back.addEventListener("click", function () { location.hash = "work"; });
  window.addEventListener("hashchange", function () { setView(viewFromHash()); });

  setView(viewFromHash());
  report();
})();
