/* Homepage tour: pins the stage on larger screens and turns vertical scrolling
   into sideways movement between panels. Elsewhere it is a swipeable rail. */
(function () {
  "use strict";

  var tour = document.querySelector("[data-tour]");
  if (!tour) return;

  var track = tour.querySelector(".tour-track");
  var panels = Array.prototype.slice.call(tour.querySelectorAll(".tour-panel"));
  var tabsWrap = tour.querySelector(".tour-tabs");
  var prev = tour.querySelector("[data-tour-prev]");
  var next = tour.querySelector("[data-tour-next]");
  var bar = tour.querySelector(".tour-bar span");
  var n = panels.length;
  if (!track || n < 2) return;

  var STEP = 0.75;   // viewport heights of scrolling per panel
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var roomy = window.matchMedia("(min-width: 900px) and (min-height: 800px)");
  var pinned = false;
  var active = 0;
  var settleTimer = null;

  var tabs = panels.map(function (panel, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = panel.getAttribute("data-tour-label") || "Part " + (i + 1);
    b.addEventListener("click", function () { go(i); });
    tabsWrap.appendChild(b);
    return b;
  });

  function stepPx() { return window.innerHeight * STEP; }
  function tourTop() { return tour.getBoundingClientRect().top + window.pageYOffset; }

  function setActive(i) {
    active = i;
    tabs.forEach(function (b, k) { b.setAttribute("aria-current", k === i ? "true" : "false"); });
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === n - 1;
    var tab = tabs[i];
    if (tab && tabsWrap.scrollWidth > tabsWrap.clientWidth) {
      tabsWrap.scrollLeft = tab.offsetLeft - (tabsWrap.clientWidth - tab.offsetWidth) / 2;
    }
  }

  function go(i) {
    i = Math.min(Math.max(i, 0), n - 1);
    var smooth = reduce.matches ? "auto" : "smooth";
    if (pinned) {
      window.scrollTo({ top: tourTop() + i * stepPx(), behavior: smooth });
    } else if (stacked()) {
      var top = panels[i].getBoundingClientRect().top + window.pageYOffset - 96;
      window.scrollTo({ top: top, behavior: smooth });
    } else {
      var p = panels[i];
      track.scrollTo({ left: p.offsetLeft - (track.clientWidth - p.offsetWidth) / 2, behavior: smooth });
    }
  }

  function updatePinned() {
    var total = (n - 1) * stepPx();
    var y = window.pageYOffset - tourTop();
    var p = Math.min(Math.max(y / total, 0), 1);
    var x = p * (n - 1);
    track.style.transform = "translate3d(" + (-x * 100).toFixed(3) + "vw,0,0)";
    if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
    panels.forEach(function (panel, i) {
      var d = Math.min(Math.abs(x - i), 1);
      panel.style.setProperty("--focus", (1 - d * 0.6).toFixed(3));
    });
    var i = Math.round(x);
    if (i !== active) setActive(i);

    // When scrolling stops between two panels, ease to the nearer one.
    clearTimeout(settleTimer);
    if (y > 0 && y < total) {
      settleTimer = setTimeout(function () {
        var target = tourTop() + Math.round(x) * stepPx();
        if (Math.abs(window.pageYOffset - target) > 3) window.scrollTo({ top: target, behavior: "smooth" });
      }, 170);
    }
  }

  // On phones tour.css stacks the panels in a column.
  function stacked() { return window.getComputedStyle(track).flexDirection === "column"; }

  function updateRail() {
    if (stacked()) {
      var best = 0;
      panels.forEach(function (p, i) { if (p.getBoundingClientRect().top < window.innerHeight * 0.4) best = i; });
      if (best !== active) setActive(best);
      return;
    }
    var mid = track.scrollLeft + track.clientWidth / 2;
    var best = 0, bestD = Infinity;
    panels.forEach(function (p, i) {
      var d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== active) setActive(best);
  }

  function layout() {
    var want = roomy.matches && !reduce.matches;
    if (want !== pinned) {
      pinned = want;
      tour.classList.toggle("is-pinned", pinned);
      if (!pinned) {
        clearTimeout(settleTimer);
        tour.style.height = "";
        track.style.transform = "";
        panels.forEach(function (p) { p.style.removeProperty("--focus"); });
      } else {
        track.scrollLeft = 0;
      }
    }
    if (pinned) {
      tour.style.height = Math.round(window.innerHeight + (n - 1) * stepPx()) + "px";
      updatePinned();
    } else {
      updateRail();
    }
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (pinned) updatePinned(); else if (stacked()) updateRail();
      ticking = false;
    });
  }, { passive: true });
  track.addEventListener("scroll", function () { if (!pinned) updateRail(); }, { passive: true });
  window.addEventListener("resize", layout);
  [reduce, roomy].forEach(function (mq) {
    if (mq.addEventListener) mq.addEventListener("change", layout);
  });

  if (prev) prev.addEventListener("click", function () { go(active - 1); });
  if (next) next.addEventListener("click", function () { go(active + 1); });

  // Keyboard focus landing in an off-screen panel brings that panel in.
  panels.forEach(function (panel, i) {
    panel.addEventListener("focusin", function () {
      if (pinned) {
        tour.querySelector(".tour-stage").scrollLeft = 0;
        if (i !== active) go(i);
      }
    });
  });

  setActive(0);
  layout();
})();
