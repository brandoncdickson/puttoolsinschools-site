/* Put Tools In Schools: trades-themed transitions (see trades-fx.css). */
(function () {
  "use strict";
  if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var doc = document;

  /* ---------- 1. Tape measure ---------- */
  var tape = doc.createElement("div");
  tape.className = "fx-tape";
  tape.setAttribute("aria-hidden", "true");
  doc.body.appendChild(tape);
  var ticking = false;
  function sizeTape() {
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(Math.max(window.pageYOffset / max, 0), 1) : 0;
    tape.style.width = (p * 100).toFixed(2) + "%";
    tape.style.display = p > 0.002 ? "block" : "none";
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(sizeTape); }
  }, { passive: true });
  window.addEventListener("resize", sizeTape);
  sizeTape();

  if (!("IntersectionObserver" in window)) return;

  /* ---------- 2. Dimension line under section headings ---------- */
  var skip = ".hero, .page-hero, .story, .cta-band, .panel, .tour, .footer, .post-body";
  var dims = [];
  doc.querySelectorAll("main .section h2").forEach(function (h) {
    if (h.closest(skip)) return;
    var d = doc.createElement("span");
    d.className = "fx-dim";
    d.setAttribute("aria-hidden", "true");
    if (window.getComputedStyle(h).textAlign === "center") d.classList.add("is-center");
    h.insertAdjacentElement("afterend", d);
    dims.push(h);
  });
  var dio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      // Watch the heading, not the line: a clipped line never counts as visible.
      if (e.isIntersecting) { e.target.nextElementSibling.classList.add("drawn"); dio.unobserve(e.target); }
    });
  }, { threshold: 0.6, rootMargin: "0px 0px -12% 0px" });
  dims.forEach(function (h) { dio.observe(h); });

  /* ---------- 3. Saw cut when a program panel comes up ---------- */
  doc.querySelectorAll("[data-tour]").forEach(function (tour) {
    var panels = Array.prototype.slice.call(tour.querySelectorAll(".tour-panel"));
    var tabsWrap = tour.querySelector(".tour-tabs");
    if (!panels.length || !tabsWrap) return;
    var current = -1, live = false;
    function cut() {
      if (!live) return;
      var tabs = Array.prototype.slice.call(tabsWrap.querySelectorAll("button"));
      var i = tabs.findIndex(function (b) { return b.getAttribute("aria-current") === "true"; });
      if (i < 0 || i === current) return;
      current = i;
      panels.forEach(function (p, k) { if (k !== i) p.classList.remove("fx-cut"); });
      var p = panels[i];
      if (!p) return;
      p.classList.remove("fx-cut");
      void p.offsetWidth;
      p.classList.add("fx-cut");
    }
    // tour.js marks the active tab; cut the panel it points to.
    new MutationObserver(function () { cut(); }).observe(tabsWrap, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    // Only cut while the tour is on screen, so each cut is seen.
    var tio = new IntersectionObserver(function (entries) {
      live = entries[0].isIntersecting;
      if (live) cut(); else current = -1;
    }, { threshold: 0, rootMargin: "-20% 0px -20% 0px" });
    tio.observe(tour);
  });
})();
