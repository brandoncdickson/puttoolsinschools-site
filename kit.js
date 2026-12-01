/* Shared behaviour for sideways rails: arrow buttons, drag to scroll, and a progress bar. */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-rail]"), function (rail) {
    var track = rail.querySelector(".rail-track");
    if (!track) return;
    var prev = rail.querySelector("[data-rail-prev]");
    var next = rail.querySelector("[data-rail-next]");
    var bar = rail.querySelector(".rail-bar span");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function step() {
      var first = track.children[0];
      if (!first) return 300;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first.getBoundingClientRect().width + gap;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 1;
      var shown = max > 0 ? track.clientWidth / track.scrollWidth : 1;
      if (bar) bar.style.width = Math.min(100, (shown + (1 - shown) * p) * 100).toFixed(1) + "%";
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max - 2;
    }
    function go(dir) { track.scrollBy({ left: dir * step(), behavior: reduce ? "auto" : "smooth" }); }
    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    // Drag with a mouse. Touch already scrolls natively.
    var down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false; track.classList.remove("is-dragging");
    });
    track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);

    update();
  });
})();
