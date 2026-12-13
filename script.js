// Owen Chen — portfolio

// ── Cursor: inverting dot ──────────────────────────────────────
const blob = document.createElement("div");
blob.className = "cursor-blob";
document.body.appendChild(blob);

let curX = -100, curY = -100;      // real mouse position
let blobX = -100, blobY = -100;    // lagging blob position

document.addEventListener("mousemove", e => {
  curX = e.clientX;
  curY = e.clientY;
  document.body.classList.add("cursor-ready");
});
document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-ready"));
document.addEventListener("mouseenter", () => document.body.classList.add("cursor-ready"));

if (window.matchMedia("(hover: hover)").matches) {
  (function cursorLoop() {
    // dot glides toward the pointer with easing
    blobX += (curX - blobX) * 0.22;
    blobY += (curY - blobY) * 0.22;
    blob.style.left = blobX + "px";
    blob.style.top  = blobY + "px";
    requestAnimationFrame(cursorLoop);
  })();
}

["a", "button", "[role='button']", ".cs__toggle", ".work__filter-item", ".card__link"].forEach(sel => {
  document.querySelectorAll(sel).forEach(el => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-active"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active"));
  });
});


// ── Nav clock: live Chicago time, e.g. "2:00:02 pm" ─────────────
const navEl = document.querySelector(".nav");
if (navEl) {
  const clock = document.createElement("span");
  clock.className = "nav__clock";
  clock.setAttribute("aria-label", "Local time in Chicago");
  clock.innerHTML = '<span class="nav__clock-city">chicago</span> <time class="nav__clock-time"></time>';
  navEl.insertBefore(clock, navEl.querySelector(".nav__links"));

  const timeEl = clock.querySelector("time");
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true,
  });
  const tick = () => {
    const now = new Date();
    const p = Object.fromEntries(fmt.formatToParts(now).map(x => [x.type, x.value]));
    timeEl.textContent = `${p.hour}:${p.minute}:${p.second} ${p.dayPeriod.toLowerCase()}`;
    timeEl.dateTime = now.toISOString();
    // re-align to the next whole second so the display never skips
    setTimeout(tick, 1000 - (now.getTime() % 1000));
  };
  tick();
}


// ── Work filter: clickable category labels ─────────────────────
// "work" shows everything; each label filters to its category (click the
// active one again to clear). Matching cards reflow to the top of the grid
// and the work section scrolls up under the fixed nav.
let currentFilter = "all";
// the unfiltered grid starts folded to its first few projects
let expanded = false;

// The fold is only ever applied to the full list. Filtering to a category
// shows every project in it, however far down the list those sit — otherwise
// picking "games" could turn up nothing at all.
const applyFold = () => {
  const grid = document.querySelector(".grid");
  const fold = document.querySelector(".work__fold");
  if (!grid) return;
  const folded = !expanded && currentFilter === "all";
  grid.toggleAttribute("data-folded", folded);
  if (fold) fold.hidden = currentFilter !== "all";

  const btn = document.querySelector("[data-fold]");
  if (!btn) return;
  btn.setAttribute("aria-expanded", expanded ? "true" : "false");
  const label = btn.querySelector("[data-fold-label]");
  const count = btn.querySelector("[data-fold-count]");
  const extra = document.querySelectorAll(".card--extra").length;
  if (label) label.textContent = expanded ? "show less" : "see more";
  if (count) count.textContent = expanded ? "↑" : String(extra);
};

const applyFilter = val => {
  document.querySelectorAll(".grid .card").forEach(card => {
    card.hidden = val !== "all" && card.dataset.category !== val;
  });
  document.querySelectorAll(".work__cat").forEach(b =>
    b.classList.toggle("is-active", b.dataset.val === val));
  document.querySelector(".work__head-title")
    ?.classList.toggle("is-active", val === "all");
  applyFold();
};

document.addEventListener("click", e => {
  const fold = e.target.closest("[data-fold]");
  if (fold) {
    expanded = !expanded;
    applyFold();
    // folding back up drops the page out from under you; follow the button
    if (!expanded) {
      const el = document.querySelector(".work__fold");
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY
                - window.innerHeight + el.offsetHeight + 48;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    }
    return;
  }

  const btn = e.target.closest(".work__cat, .work__head-title");
  if (!btn) return;
  const val = btn.dataset.val;
  // clicking the active category again clears back to all
  currentFilter = (val !== "all" && val === currentFilter) ? "all" : val;
  applyFilter(currentFilter);

  // bring the work section to the top, just under the fixed nav
  const work = document.getElementById("work");
  if (work) {
    const navH = (document.querySelector(".nav")?.offsetHeight || 0) + 8;
    const y = work.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
});

// the grid is rendered folded; let the control say so from the start
applyFold();


// ── IKEA insight toggle ─────────────────────────────────────────
const toggle = document.getElementById("insight-toggle");
if (toggle) {
  const intent = toggle.querySelector(".cs__toggle-face--intent");
  const gap    = toggle.querySelector(".cs__toggle-face--gap");
  const flip = () => {
    intent.hidden = !intent.hidden;
    gap.hidden    = !gap.hidden;
  };
  toggle.addEventListener("click", flip);
  toggle.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
  });
}


// ── Nav: translucent blur + lift once the page is scrolled ─────
const navScrollEl = document.querySelector(".nav");
if (navScrollEl) {
  let ticking = false;
  const update = () => {
    navScrollEl.classList.toggle("is-scrolled", window.scrollY > 8);
    ticking = false;
  };
  update();
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
}


// ── Reveal on scroll (fade-in as elements enter the viewport) ──
// Reduced motion: skip the effect entirely so content is simply there.
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    ".hero__media, .hero__hello, .hero__intro, .page-band, .intro__image, .intro__text > *, .home-intro, .work__head, .card, .pov, .vig, .skills__group, .contact__big, .contact__links, .contact-page > *, .resume__head, .resume__section, .project__head, .project__hero, .cs"
  );
  revealTargets.forEach(el => el.classList.add("reveal"));

  const io = new IntersectionObserver(
    (entries) => {
      // stagger only the elements that arrive together in one batch
      entries.filter(e => e.isIntersecting).forEach((entry, i) => {
        setTimeout(() => entry.target.classList.add("is-visible"), i * 70);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -6% 0px" }
  );
  revealTargets.forEach(el => io.observe(el));
}


// ── Card & hero videos ─────────────────────────────────────────
// Clips play while on screen and pause off (reduced-motion shows the poster).
const cardVideos = document.querySelectorAll(".card__panel video, .project__hero video");
if (cardVideos.length && "IntersectionObserver" in window) {
  const videoIO = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting && !prefersReducedMotion) {
        target.play().catch(() => {}); // autoplay can be refused; ignore
      } else {
        target.pause();
      }
    });
  }, { threshold: 0.2 });

  cardVideos.forEach(v => videoIO.observe(v)); // autoplay while on screen
}


// ── Landing greeting: cycles Hello / 你好 / こんにちは ──────────
const greeting = document.getElementById("greeting");
if (greeting) {
  const GREETINGS = ["Hello", "你好", "こんにちは"];
  const STAGGER = 60;   // per-character delay
  const HOLD    = 1500; // pause while fully shown
  const wait    = ms => new Promise(res => setTimeout(res, ms));
  const reduce  = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderWord = word => {
    greeting.textContent = "";
    greeting.setAttribute("aria-label", word);
    return Array.from(word).map(ch => {
      const s = document.createElement("span");
      s.className = "landing__gchar";
      s.textContent = ch;
      greeting.appendChild(s);
      return s;
    });
  };

  if (reduce) {
    let gi = 0;
    renderWord(GREETINGS[0]).forEach(c => c.classList.add("is-in"));
    setInterval(() => {
      gi = (gi + 1) % GREETINGS.length;
      renderWord(GREETINGS[gi]).forEach(c => c.classList.add("is-in"));
    }, 2800);
  } else {
    (async function loop() {
      let gi = 0;
      let chars = renderWord(GREETINGS[0]);
      while (true) {
        // reveal left → right
        chars.forEach((c, i) => setTimeout(() => c.classList.add("is-in"), i * STAGGER));
        await wait((chars.length - 1) * STAGGER + 420 + HOLD);

        // clear right → left
        const n = chars.length;
        chars.forEach((c, i) => setTimeout(() => c.classList.add("is-out"), (n - 1 - i) * STAGGER));
        await wait((n - 1) * STAGGER + 420);

        gi = (gi + 1) % GREETINGS.length;
        chars = renderWord(GREETINGS[gi]);
        await wait(60);
      }
    })();
  }
}


// ── Reading progress bar ───────────────────────────────────────
const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
document.body.appendChild(progressBar);

// use the project's accent colour on case-study pages
const projectArticle = document.querySelector("article.project");
if (projectArticle) {
  const accent = getComputedStyle(projectArticle).getPropertyValue("--red").trim();
  if (accent) progressBar.style.background = accent;
}

let progressTick = false;
window.addEventListener("scroll", () => {
  if (progressTick) return;
  progressTick = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    progressTick = false;
  });
}, { passive: true });


// ── Animated stat counters (case-study pages) ──────────────────
const statHeads = document.querySelectorAll(".cs__phase h3");
if (statHeads.length) {
  const NUM_RE = /[\d][\d,]*(?:\.\d+)?/;

  const animateCount = (el, match) => {
    const raw      = match[0];
    const target   = parseFloat(raw.replace(/,/g, ""));
    const decimals = (raw.split(".")[1] || "").length;
    const useComma = raw.includes(",");
    const before   = el.textContent.slice(0, match.index);
    const after    = el.textContent.slice(match.index + raw.length);
    const start    = performance.now();
    const DUR      = 1100;

    const step = now => {
      const t     = Math.min((now - start) / DUR, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      let val     = (target * eased).toFixed(decimals);
      if (useComma) val = Number(val).toLocaleString("en-US", {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      });
      el.textContent = before + val + after;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      counterIO.unobserve(entry.target);
      const match = entry.target.textContent.match(NUM_RE);
      if (match) animateCount(entry.target, match);
    });
  }, { threshold: 0.6 });

  statHeads.forEach(el => counterIO.observe(el));
}


// ── Hero image parallax (case-study pages) ─────────────────────
const heroImgs = document.querySelectorAll(".project__hero img");
if (heroImgs.length && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  let parallaxTick = false;
  const applyParallax = () => {
    heroImgs.forEach(img => {
      const rect = img.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = `translateY(${offset * -16}px) scale(1.05)`;
    });
    parallaxTick = false;
  };
  window.addEventListener("scroll", () => {
    if (parallaxTick) return;
    parallaxTick = true;
    requestAnimationFrame(applyParallax);
  }, { passive: true });
  applyParallax();
}


// ── Section index (table of contents) for case-study pages ────
if (document.body.dataset.page === "project") {
  const article = document.querySelector("article.project");
  const labelOf = s => s.querySelector(".cs__label, .cs__eyebrow, .cs__display");
  const sections = article
    ? [...article.querySelectorAll(".cs")].filter(labelOf)
    : [];

  if (article && sections.length >= 2) {
    const used = new Set();
    const slug = text => {
      const base = text.toLowerCase().replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      let s = base, i = 2;
      while (used.has(s)) s = `${base}-${i++}`;
      used.add(s);
      return s;
    };

    const toc = document.createElement("nav");
    toc.className = "toc";
    toc.setAttribute("aria-label", "Sections");
    const ol = document.createElement("ol");

    const links = sections.map(sec => {
      const label = labelOf(sec).textContent.trim();
      if (!sec.id) sec.id = slug(label);
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + sec.id;
      a.textContent = label;
      li.appendChild(a);
      ol.appendChild(li);
      return { sec, a };
    });

    toc.appendChild(ol);
    article.appendChild(toc); // inside .project so it inherits the accent (--red)

    const setActive = id =>
      links.forEach(({ sec, a }) => a.classList.toggle("is-active", sec.id === id));

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(entries => {
        const vis = entries.filter(e => e.isIntersecting);
        if (vis.length) {
          setActive(vis.sort((a, b) => a.target.offsetTop - b.target.offsetTop)[0].target.id);
        }
      }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
      links.forEach(({ sec }) => spy.observe(sec));
    }
    setActive(links[0].sec.id);
  }
}


// ── Hero: the three phones run as one story app ──
// One clock advances every frame and refills the lit progress segment, so
// the screens read as a single running app rather than three stray loops.
(function heroApp() {
  const stage = document.querySelector(".hero__stage");
  if (!stage) return;

  const TICK = 2600;
  document.documentElement.style.setProperty("--tick", TICK + "ms");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1 · the mark. The cursor still scrubs it, so it answers the mouse as
  // well as the clock; both share one index.
  const logoAnim = stage.querySelector(".hero__logoanim");
  const frames = logoAnim ? [...logoAnim.querySelectorAll(".hero__frame")] : [];
  let fi = 0;
  const nextFrame = () => {
    if (frames.length < 2) return;
    frames[fi].classList.remove("is-shown");
    fi = (fi + 1) % frames.length;
    frames[fi].classList.add("is-shown");
  };
  if (frames.length > 1) {
    const STEP_DIST = 400;              // px of cursor travel per frame
    let travel = 0, lastX = null, lastY = null;
    window.addEventListener("mousemove", e => {
      if (lastX !== null) travel += Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX; lastY = e.clientY;
      if (travel < STEP_DIST) return;
      travel = 0;
      nextFrame();
    }, { passive: true });
  }

  // 2 · the intro — one fact lit at a time
  const facts = [...stage.querySelectorAll("[data-hero-facts] li")];
  let xi = 0;

  // 3 · the work — read from WORK_PROJECTS so the phone can never drift out
  // of step with the grid below. Video-only entries have no still to show,
  // so they sit this one out.
  const deck = stage.querySelector("[data-hero-work]");
  let cards = [], wi = 0, list = null, rows = [];
  if (deck && typeof WORK_PROJECTS !== "undefined") {
    const CAT = {
      internship: "internship", product: "product", ai: "ai / ml",
      generative: "gen art", gaming: "gaming",
    };
    deck.innerHTML = WORK_PROJECTS
      .filter(p => p.img || p.poster).slice(0, 8)
      .map((p, i) => `
        <figure class="wcard${i ? "" : " is-on"}">
          <img src="${p.img || p.poster}" alt="" width="${p.w}" height="${p.h}"
               loading="lazy" decoding="async">
          <figcaption><b>${p.title}</b><i>${CAT[p.category] || p.category}</i></figcaption>
        </figure>`).join("");
    cards = [...deck.children];
    // the list under the cover: same projects, same order, and it scrolls
    // so the one on the cover is always the top row
    list = stage.querySelector("[data-hero-list]");
    if (list) {
      list.innerHTML = WORK_PROJECTS.filter(p => p.img || p.poster).slice(0, 8)
        .map((p, i) => `
          <li class="${i ? "" : "is-on"}">
            <img src="${p.img || p.poster}" alt="" loading="lazy" decoding="async">
            <b>${p.title}</b><i>${CAT[p.category] || p.category}</i>
          </li>`).join("");
      rows = [...list.children];
    }
  }

  // On narrow screens the stage is a snapping carousel. Open it on the
  // intro, so the first thing in view is the one that introduces him.
  const narrow = window.matchMedia("(max-width: 860px)");
  const centreLead = () => {
    const lead = stage.querySelector(".phone--lead");
    if (!narrow.matches || !lead) return;
    stage.scrollLeft = lead.offsetLeft - (stage.clientWidth - lead.offsetWidth) / 2;
  };
  const openCarousel = () => {
    centreLead();
    // only now arm the snap, so it cannot yank the carousel back to the
    // first phone while fonts and images are still settling the layout
    requestAnimationFrame(() => stage.classList.toggle("is-snap", narrow.matches));
  };
  openCarousel();
  window.addEventListener("load", openCarousel, { once: true });
  narrow.addEventListener("change", openCarousel);

  if (still) return;
  setInterval(() => {
    nextFrame();
    if (facts.length) {
      facts[xi].classList.remove("is-on");
      xi = (xi + 1) % facts.length;
      facts[xi].classList.add("is-on");
    }
    if (cards.length > 1) {
      cards[wi].classList.remove("is-on");
      wi = (wi + 1) % cards.length;
      cards[wi].classList.add("is-on");
      if (rows.length) {
        rows.forEach((r, i) => r.classList.toggle("is-on", i === wi));
        list.style.transform = `translateY(${-rows[wi].offsetTop}px)`;
      }
    }
  }, TICK);
})();

// ── Hero: the sky ──
// Clouds are not an image. A noise field decides where the weather is, and
// each point of a hex grid is printed as a dot whose size is the cloud's
// density and whose colour is how much light reaches it. Dots swell under
// the pointer, a paper plane chases it and leaves a dotted wake, and the
// three phones lean toward it.
(function heroSky() {
  const hero = document.querySelector(".hero");
  const sky = hero && hero.querySelector(".hero__skyc");
  const fx = hero && hero.querySelector(".hero__fx");
  const stage = hero && hero.querySelector(".hero__stage");
  if (!sky || !fx) return;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const narrow = window.matchMedia("(max-width: 860px)");
  const sctx = sky.getContext("2d");
  const fctx = fx.getContext("2d");

  // value noise, hashed so there is no table to build
  const hash = (x, y) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) =>
    noise(x, y) * 0.5 + noise(x * 2.03, y * 2.03) * 0.25 +
    noise(x * 4.01, y * 4.01) * 0.125 + noise(x * 8.07, y * 8.07) * 0.0625 + 0.03;

  const STEP = 7;                       // hex pitch, css px
  const ROW = STEP * 0.866;
  const SHADES = ["#7FA9D2", "#A6C5E3", "#CADDF0", "#E9F1F9", "#FFFFFF"];
  let W = 0, H = 0, dpr = 1, N = 0;
  let X, Y, R, S, P;                    // per dot: position, radius, shade, phase

  // how much cloud there is at a point: big slow masses, broken up by a
  // finer billow, and weighted so the weather banks low and to the sides
  // while the sky behind the headline stays open
  const cloud = (x, y) => {
    const u = x / W, v = y / H;
    const side = Math.abs(u - 0.5) * 2;
    const bias = -0.31 + 0.45 * Math.pow(v, 1.2) + 0.13 * side * side;
    // the billow term is folded (1 - |2n - 1|) so edges come out as rounded
    // cumulus lobes instead of smoke
    const puff = 1 - Math.abs(fbm(x * 0.0125 + 40.0, y * 0.0165 + 9.0) * 2 - 1);
    return fbm(x * 0.0027 + 7.3, y * 0.0052 + 2.1) * 0.7 + puff * 0.2 + 0.05 + bias - 0.5;
  };

  const build = () => {
    const r = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const cv of [sky, fx]) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const cols = Math.ceil(W / STEP) + 2, rows = Math.ceil(H / ROW) + 2;
    N = cols * rows;
    X = new Float32Array(N); Y = new Float32Array(N); R = new Float32Array(N);
    S = new Uint8Array(N); P = new Float32Array(N);
    let i = 0;
    for (let j = 0; j < rows; j++) {
      for (let k = 0; k < cols; k++, i++) {
        const x = k * STEP + (j & 1 ? STEP / 2 : 0) - STEP, y = j * ROW - ROW;
        const a = cloud(x, y);
        const c = Math.min(1, Math.max(0, (a - 0.01) / 0.06));
        // light falls from the upper left: a point with open sky that way
        // is lit, a point with more cloud that way sits in shade
        const lit = Math.min(1, Math.max(0, 0.6 + (a - cloud(x - 14, y - 34)) * 6));
        X[i] = x; Y[i] = y;
        R[i] = c > 0.02 ? STEP * 0.5 * (0.35 + 0.65 * c) * (0.72 + 0.28 * lit) : 0;
        S[i] = Math.min(4, Math.floor(lit * 5));
        P[i] = x * 0.021 + y * 0.034;
      }
    }
  };

  // pointer, in hero space; (-1..1) for the phones
  let px = -999, py = -999, sx = -999, sy = -999, lastMove = -1e9;
  let nx = 0, ny = 0, cx = 0, cy = 0;
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    px = e.clientX - r.left; py = e.clientY - r.top;
    if (sx < -900) { sx = px; sy = py; }
    nx = (px / r.width) * 2 - 1; ny = (py / r.height) * 2 - 1;
    lastMove = performance.now();
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { nx = 0; ny = 0; lastMove = -1e9; });

  const drawSky = (t, glow) => {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, W, H);
    const RAD = 150, RAD2 = RAD * RAD, TAU = Math.PI * 2;
    for (let s = 0; s < 5; s++) {
      sctx.fillStyle = SHADES[s];
      sctx.beginPath();
      for (let i = 0; i < N; i++) {
        // bare sky has no shade of its own: under the pointer it prints white
        if (R[i] === 0 ? s !== 4 : S[i] !== s) continue;
        let r = R[i];
        if (glow > 0.01) {
          const dx = X[i] - sx, dy = Y[i] - sy, d2 = dx * dx + dy * dy;
          if (d2 < RAD2) {
            const f = (1 - d2 / RAD2); const ff = f * f * glow;
            // cloud dots swell; bare sky prints a faint screen of its own
            r = r > 0 ? Math.min(STEP * 0.62, r * (1 + 0.55 * ff)) : STEP * 0.3 * ff;
          }
        }
        if (r < 0.35) continue;
        if (!still) r *= 1 + 0.07 * Math.sin(t * 0.0011 + P[i]);
        sctx.moveTo(X[i] + r, Y[i]);
        sctx.arc(X[i], Y[i], r, 0, TAU);
      }
      sctx.fill();
    }
  };

  // the plane
  const plane = { x: 0, y: 0, th: -0.4, trail: [], acc: 0 };
  const drawPlane = (t, chasing) => {
    let tx, ty;
    if (chasing) { tx = px; ty = py; }
    else {
      tx = W * (0.5 + 0.4 * Math.sin(t * 0.00023));
      ty = H * (0.26 + 0.17 * Math.sin(t * 0.00041 + 1.3));
    }
    const dx = tx - plane.x, dy = ty - plane.y, dist = Math.hypot(dx, dy);
    let diff = Math.atan2(dy, dx) - plane.th;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    plane.th += Math.max(-0.075, Math.min(0.075, diff));
    const sp = Math.max(1.5, Math.min(7, dist * 0.035));
    plane.x += Math.cos(plane.th) * sp; plane.y += Math.sin(plane.th) * sp;
    plane.acc += sp;
    if (plane.acc > 15) { plane.acc = 0; plane.trail.push({ x: plane.x, y: plane.y, t }); }
    while (plane.trail.length && t - plane.trail[0].t > 1500) plane.trail.shift();

    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.clearRect(0, 0, W, H);
    for (const d of plane.trail) {
      const age = (t - d.t) / 1500;                 // 0 new → 1 gone
      fctx.globalAlpha = 0.85 * (1 - age);
      fctx.fillStyle = "#EAF3FB";
      fctx.beginPath();
      fctx.arc(d.x, d.y, 2.2 + 3.4 * age, 0, Math.PI * 2);
      fctx.fill();
    }
    fctx.globalAlpha = 1;
    fctx.translate(plane.x, plane.y);
    fctx.rotate(plane.th);
    fctx.beginPath();
    fctx.moveTo(13, 0); fctx.lineTo(-10, -9.5); fctx.lineTo(-4.5, 0); fctx.lineTo(-10, 9.5);
    fctx.closePath();
    fctx.lineJoin = "round";
    fctx.fillStyle = "#fff"; fctx.fill();
    fctx.lineWidth = 1.7; fctx.strokeStyle = "#17293B"; fctx.stroke();
  };

  build();
  plane.x = W * 0.78; plane.y = H * 0.2;
  if (still) { drawSky(0, 0); return; }

  let onScreen = true, visible = true, raf = 0, glow = 0, odd = false;
  const frame = t => {
    raf = 0;
    if (!visible) return;
    const live = t - lastMove < 2600;
    glow += ((live ? 1 : 0) - glow) * 0.08;
    if (live) { sx += (px - sx) * 0.18; sy += (py - sy) * 0.18; }
    // the sky only needs half the frames; the plane wants all of them
    if ((odd = !odd)) drawSky(t, glow);
    drawPlane(t, live);
    if (stage && !narrow.matches) {
      cx += (nx - cx) * 0.07; cy += (ny - cy) * 0.07;
      stage.style.setProperty("--mx", cx.toFixed(3));
      stage.style.setProperty("--my", cy.toFixed(3));
    }
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; visible = onScreen && !document.hidden; kick(); }).observe(hero);
  document.addEventListener("visibilitychange", () => { visible = onScreen && !document.hidden; kick(); });
  let rt = 0;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 120); }).observe(hero);
  kick();
})();


// ── Nav scroll-spy (single page: light up the current section) ──
const spySections = document.querySelectorAll("main > section[id]");
const spyLinks = new Map(
  [...document.querySelectorAll('.nav__links a[href^="#"]')]
    .map(a => [a.getAttribute("href").slice(1), a])
);
if (spySections.length && spyLinks.size && "IntersectionObserver" in window) {
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      spyLinks.forEach(a => a.classList.remove("is-active"));
      const link = spyLinks.get(e.target.id);
      if (link) link.classList.add("is-active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  spySections.forEach(s => spy.observe(s));
}


// ── Page fade transitions (internal links) ─────────────────────
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || a.target === "_blank") return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = a.getAttribute("href");
  if (!href || href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return;
  e.preventDefault();
  document.body.classList.add("is-exiting");
  setTimeout(() => { window.location.href = href; }, 220);
});
// restore state when returning via back/forward cache
window.addEventListener("pageshow", () => document.body.classList.remove("is-exiting"));
