/* AiWalker — service blueprint, before and after.
   The "before" lanes are what I observed. The "after" lanes are my proposed
   service: research delivered, service proposed. Both are labelled as such. */

(function () {
  "use strict";

  var mount = document.getElementById("aw-bp");
  if (!mount) return;

  var PHASES = [
    { k: "admit",  n: "Admission",   s: "assessment & fitting" },
    { k: "clinic", n: "In clinic",   s: "supervised therapy" },
    { k: "hand",   n: "Discharge",   s: "the handoff" },
    { k: "day1",   n: "Day 1 home",  s: "first session alone" },
    { k: "weeks",  n: "Weeks 2–12", s: "unsupervised" },
    { k: "review", n: "Review",      s: "progress or plateau" }
  ];

  /* b = before (observed) · a = after (proposed); a omitted means unchanged */
  var LANES = [
    {
      k: "evidence", n: "Physical evidence", sub: "what is actually there",
      cells: [
        { b: "Gait lab, consent forms" },
        { b: "Device, parallel bars, a therapist’s hands" },
        { b: "A printed manual and a carry case",
          a: "Manual, case — and a setup card the caregiver filled in themselves" },
        { b: "The device, a living room, no bars",
          a: "Device, home-mode screen, the setup card on the wall" },
        { b: "Nothing new. The manual, if it was kept",
          a: "A weekly session summary, visible to both sides" },
        { b: "A clinic appointment, if one happens",
          a: "A review built from twelve weeks of session data" }
      ]
    },
    {
      k: "patient", n: "Patient", sub: "the person recovering",
      cells: [
        { b: "Assessed, measured, fitted" },
        { b: "Walks with the therapist present" },
        { b: "Discharged. Told to keep going." },
        { b: "Waits while someone else straps the device on",
          a: "Follows the same step order they watched in clinic" },
        { b: "Trains, or doesn’t. Nobody knows which.",
          a: "Trains; every session is logged without extra effort" },
        { b: "Reports how it went from memory",
          a: "Reviews what actually happened, against the record" }
      ]
    },
    {
      k: "caregiver", n: "Family caregiver", sub: "the accidental operator",
      cells: [
        { b: "—", a: "Identified at admission as the future operator" },
        { b: "Watches, if they happen to be in the room",
          a: "Trained beside the patient, on the real device",
          fix: "01" },
        { b: "Handed a manual",
          a: "Completes a supervised setup, signed off before discharge",
          fail: { id: "F1", t: "Operating knowledge does not transfer" } },
        { b: "Straps a medical device onto a person for the first time, alone",
          a: "Runs the guided setup; the app verifies each strap",
          fail: { id: "F2", t: "First use is untrained and unverified" } },
        { b: "Guesses. Carries the risk.",
          a: "Flags anything that feels wrong in two taps",
          fail: { id: "F4", t: "No route back to a professional" } },
        { b: "—", a: "Asked what broke down — and the plan changes" }
      ]
    },
    {
      k: "clinic", n: "Therapist & clinic", sub: "frontstage",
      cells: [
        { b: "Assesses, prescribes, fits" },
        { b: "Operates the device, corrects gait every session" },
        { b: "Hands over. The case effectively closes.",
          a: "Signs off the caregiver, not only the patient" },
        { b: "Absent", a: "Still absent — but reachable, and the setup is already verified" },
        { b: "No contact. No visibility.",
          a: "Scheduled remote check-in; reads the session log",
          fail: { id: "F3", t: "Care goes dark" }, fix: "03" },
        { b: "Starts again from what the patient remembers",
          a: "Arrives holding the data; adjusts the programme" }
      ]
    },
    {
      k: "system", n: "Device, app & record", sub: "backstage",
      cells: [
        { b: "Patient record opened" },
        { b: "Clinic settings configured by a professional" },
        { b: "Settings travel home. Knowledge does not.",
          a: "Ships in home mode, clinic settings locked" },
        { b: "Full clinical interface — every option exposed",
          a: "Home mode: five steps, no clinical settings",
          fix: "02" },
        { b: "Logs nothing that anyone sees",
          a: "Logs each session, and escalates a flag to the clinic",
          fix: "04" },
        { b: "No data to review", a: "Twelve weeks of adherence and fault history" }
      ]
    }
  ];

  /* where the service-design rules fall between lanes */
  var RULES = {
    patient: { after: true, label: "line of interaction" },
    clinic:  { after: true, label: "line of visibility" }
  };

  var FIX = {
    "01": "Caregiver onboarding",
    "02": "Simplified home-mode UI",
    "03": "Remote tele-rehab check-in",
    "04": "Error loop back to the therapist"
  };

  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };

  /* ------------------------------------------------------------- build */
  var html = '<div class="awbp__scroll"><div class="awbp__grid">';

  html += '<div class="awbp__corner"></div>';
  PHASES.forEach(function (p, i) {
    html += '<div class="awbp__ph"><span class="awbp__ph-i">0' + (i + 1) + "</span>" +
            '<span class="awbp__ph-n">' + esc(p.n) + "</span>" +
            '<span class="awbp__ph-s">' + esc(p.s) + "</span></div>";
  });

  LANES.forEach(function (ln) {
    html += '<div class="awbp__lane"><span class="awbp__lane-n">' + esc(ln.n) +
            '</span><span class="awbp__lane-s">' + esc(ln.sub) + "</span></div>";

    ln.cells.forEach(function (c, i) {
      var changed = c.a != null && c.a !== c.b;
      html += '<div class="awbp__cell' + (changed ? " is-changed" : "") + '"' +
              ' data-lane="' + ln.k + '" data-phase="' + PHASES[i].k + '">';

      if (c.fail) {
        html += '<span class="awbp__fail" data-fail title="' + esc(c.fail.t) + '">' +
                esc(c.fail.id) + "</span>";
      }
      if (c.fix) {
        html += '<span class="awbp__fix" data-fix title="' + esc(FIX[c.fix]) + '">' +
                esc(c.fix) + "</span>";
      }

      html += '<p class="awbp__t awbp__t--b">' + esc(c.b) + "</p>";
      html += '<p class="awbp__t awbp__t--a">' + esc(c.a != null ? c.a : c.b) + "</p>";
      html += "</div>";
    });

    if (RULES[ln.k]) {
      html += '<div class="awbp__rule"><span>' + esc(RULES[ln.k].label) + "</span></div>";
    }
  });

  html += "</div></div>";
  mount.innerHTML = html;

  /* --------------------------------------------------------- behaviour */
  var root  = document.getElementById("aw-bp-root"),
      ctrls = root ? root.querySelectorAll(".awbp__ctrls button") : [],
      note  = document.getElementById("aw-bp-note");

  var NOTE = {
    before: "What I observed. The caregiver lane is empty while help is available, " +
            "and fully loaded the moment it is not.",
    after:  "What I proposed. Four interventions, each placed at the phase where the " +
            "break actually happens — not where it is first noticed.",
    diff:   "Only the lanes that change are lit — 21 of 30 cells. The two clinic " +
            "phases barely move; everything after discharge does."
  };

  function setMode(m) {
    root.setAttribute("data-mode", m);
    Array.prototype.forEach.call(ctrls, function (b) {
      var on = b.getAttribute("data-mode") === m;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (note) note.textContent = NOTE[m];
  }

  Array.prototype.forEach.call(ctrls, function (b) {
    b.addEventListener("click", function () {
      setMode(b.getAttribute("data-mode"));
    });
  });

  setMode("before");

  /* markers explain themselves on click, for touch and keyboard */
  var read = document.getElementById("aw-bp-read");
  mount.addEventListener("click", function (e) {
    var m = e.target.closest("[data-fail],[data-fix]");
    if (!m || !read) return;
    var isFail = m.hasAttribute("data-fail");
    read.innerHTML =
      '<span class="awbp__read-tag' + (isFail ? " is-fail" : " is-fix") + '">' +
      (isFail ? "failure point " : "intervention ") + esc(m.textContent) + "</span>" +
      '<span class="awbp__read-t">' + esc(m.getAttribute("title")) + "</span>";
    read.hidden = false;
  });
})();
