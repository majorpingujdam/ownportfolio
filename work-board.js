// Owen Chen — the work board
// The home page lays its selected projects on a drafting table you drag
// through sideways. "more" swaps the board for the full archive grid.
//
// Dragging is never the only way to move: the arrow buttons, the keyboard and
// a native touch swipe all do the same job (WCAG 2.5.7).

(function workBoard() {
  "use strict";

  var mount = document.querySelector("[data-work]");
  if (!mount) return;

  var board = mount.querySelector("[data-wb-board]");
  var rail  = mount.querySelector("[data-wb-rail]");
  var all   = mount.querySelector("[data-work-all]");
  if (!board || !rail || !all) return;

  var prev = mount.querySelector("[data-wb-prev]");
  var next = mount.querySelector("[data-wb-next]");
  var prog = mount.querySelector("[data-wb-prog]");
  var hint = mount.querySelector("[data-wb-hint]");
  var head = mount.querySelector(".wb__head");

  /* ----------------------------------------------------------- scrolling */

  // one "step" is the distance between two sheets on the table
  function step() {
    var items = rail.querySelectorAll(".wb__item");
    if (items.length > 1) return items[1].offsetLeft - items[0].offsetLeft;
    return items.length ? items[0].offsetWidth : 320;
  }

  function maxScroll() {
    return Math.max(0, rail.scrollWidth - rail.clientWidth);
  }

  function sync() {
    var max = maxScroll();
    var at  = max > 0 ? rail.scrollLeft / max : 1;
    if (prog) prog.style.transform = "scaleX(" + Math.min(1, Math.max(0, at)) + ")";
    if (prev) prev.disabled = rail.scrollLeft <= 2;
    if (next) next.disabled = rail.scrollLeft >= max - 2;
  }

  var smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Arrow clicks aim at a running target rather than nudging from wherever the
  // smooth scroll happens to be, so two quick clicks really do move two sheets.
  var target = null, settle = null;
  function nudge(dir) {
    var from = target === null ? rail.scrollLeft : target;
    target = Math.min(maxScroll(), Math.max(0, from + dir * step()));
    rail.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
    clearTimeout(settle);
    settle = setTimeout(function () { target = null; }, 700);
  }

  if (prev) prev.addEventListener("click", function () { nudge(-1); used(); });
  if (next) next.addEventListener("click", function () { nudge(1);  used(); });

  rail.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);

  // the hint retires once the table has actually been moved
  var hasMoved = false;
  function used() {
    if (hasMoved) return;
    hasMoved = true;
    if (hint) hint.classList.add("is-done");
  }

  /* -------------------------------------------------------------- drag */
  // Pointer drag for mouse and pen. Touch keeps the native swipe, which has
  // momentum and rubber-banding that no script should try to imitate.

  var down = false, startX = 0, startLeft = 0, travelled = 0, swallow = false;

  rail.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" || e.button !== 0) return;
    down = true;
    travelled = 0;
    startX = e.clientX;
    startLeft = rail.scrollLeft;
    rail.classList.add("is-dragging");
    target = null;               // the hand takes over from the arrows
    e.preventDefault();          // stop text and image drag starting instead
  });

  window.addEventListener("pointermove", function (e) {
    if (!down) return;
    var dx = e.clientX - startX;
    travelled = Math.max(travelled, Math.abs(dx));
    rail.scrollLeft = startLeft - dx;
    if (travelled > 4) used();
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
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  rail.addEventListener("click", function (e) {
    if (!swallow) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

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
      sync();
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
  sync();
})();
