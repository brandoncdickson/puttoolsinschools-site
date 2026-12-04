/* Put Tools In Schools: small page behaviours.
   The timeline progress line and the trade switcher. The switcher only changes when someone picks a trade. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Timeline progress line ---------- */
  var timelines = document.querySelectorAll(".timeline");
  if (timelines.length && !reduceMotion) {
    var tickTimeline = function () {
      timelines.forEach(function (t) {
        var r = t.getBoundingClientRect();
        var p = (window.innerHeight * 0.6 - r.top) / r.height;
        t.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
      });
    };
    window.addEventListener("scroll", tickTimeline, { passive: true });
    window.addEventListener("resize", tickTimeline);
    tickTimeline();
  }

  /* ---------- Trade switcher ---------- */
  document.querySelectorAll("[data-trades]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-trade-tab]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-trade-panel]"));
    var index = 0;

    function show(i) {
      index = (i + tabs.length) % tabs.length;
      var name = tabs[index].getAttribute("data-trade-tab");
      tabs.forEach(function (t, j) {
        t.setAttribute("aria-selected", String(j === index));
        t.tabIndex = j === index ? 0 : -1;
      });
      panels.forEach(function (p) {
        var on = p.getAttribute("data-trade-panel") === name;
        p.hidden = !on;
        if (on) {
          if (!reduceMotion) {
            p.classList.remove("swap");
            void p.offsetWidth;
            p.classList.add("swap");
          }
        }
      });
    }

    tabs.forEach(function (t, j) {
      t.addEventListener("click", function () { show(j); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { show(j + 1); tabs[index].focus(); }
        if (e.key === "ArrowLeft") { show(j - 1); tabs[index].focus(); }
      });
    });

    show(0);
  });
})();
