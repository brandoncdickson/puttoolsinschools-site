/* Homepage scroll story: pinned stage, diagonal wipes, word highlights, and small interactions. */
(function () {
  "use strict";

  var story = document.querySelector("[data-story]");
  if (!story) return;

  // Share of each step's scroll that is a pause before the next photo wipes in.
  var HOLD = 0.35;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var beats = Array.prototype.slice.call(story.querySelectorAll(".story-beat"));
  var bar = story.querySelector(".story-progress span");
  var dotsWrap = story.querySelector(".story-dots");

  // Split each headline into words so they can light up one by one.
  beats.forEach(function (beat) {
    var h = beat.querySelector("h2");
    if (!h) return;
    h.innerHTML = h.innerHTML.split(/(<br\s*\/?>)/i).map(function (part) {
      if (/^<br/i.test(part)) return part;
      return part.split(/\s+/).filter(Boolean).map(function (w) {
        return '<span class="story-word">' + w + "</span>";
      }).join(" ");
    }).join("");
    beat._words = Array.prototype.slice.call(h.querySelectorAll(".story-word"));
  });

  if (dotsWrap) {
    beats.forEach(function (beat, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Go to step " + (i + 1));
      b.addEventListener("click", function () {
        var total = story.offsetHeight - window.innerHeight;
        var top = story.offsetTop + (total * i) / Math.max(beats.length - 1, 1);
        window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      });
      dotsWrap.appendChild(b);
    });
  }

  // Reduced motion: the CSS shows every beat in normal flow, so nothing to drive.
  if (reduce) return;

  function update() {
    var rect = story.getBoundingClientRect();
    var total = story.offsetHeight - window.innerHeight;
    var p = Math.min(Math.max(-rect.top / (total || 1), 0), 1);
    if (bar) bar.style.width = (p * 100).toFixed(1) + "%";

    // x runs from 0 (first beat) to beats.length - 1 (last beat).
    var x = p * (beats.length - 1);
    var current = 0;

    beats.forEach(function (beat, i) {
      // Beat 0 is always in place. Later beats wipe in over the previous one.
      var t = i === 0 ? 1 : Math.min(Math.max((x - (i - 1) - HOLD) / (1 - HOLD), 0), 1);
      beat.style.setProperty("--wipe", t.toFixed(3));
      beat.style.zIndex = String(i + 1);
      beat.style.visibility = t > 0 ? "visible" : "hidden";

      // Copy fades in during the second half of the wipe.
      var copy = Math.min(Math.max((t - 0.5) / 0.5, 0), 1);
      var copyEl = beat.querySelector(".story-beat-copy");
      if (copyEl) copyEl.style.setProperty("--copy", copy.toFixed(3));

      // Words light up one at a time as the copy arrives.
      var words = beat._words || [];
      words.forEach(function (w, k) {
        var threshold = 0.5 + (k / Math.max(words.length, 1)) * 0.5;
        w.classList.toggle("is-lit", t >= 1 || (t > 0.5 && t >= threshold));
      });

      if (t >= 0.5) current = i;
    });

    if (dotsWrap) {
      Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
        d.setAttribute("aria-current", i === current ? "true" : "false");
      });
    }
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      update();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", update);
  update();

  // Beat 1: before and after a Career Day
  var toggle = story.querySelector("[data-before-after]");
  var reply = story.querySelector("[data-before-after-reply]");
  if (toggle && reply) {
    var texts = {
      before: "Most of these 8th graders had never seen a trade up close before that day.",
      after: "After one day, they had tried the tools and met the people who do this work."
    };
    toggle.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-state]");
      if (!btn) return;
      Array.prototype.forEach.call(toggle.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      reply.textContent = texts[btn.getAttribute("data-state")];
    });
  }

  // Beat 2: pick a trade
  var choice = story.querySelector("[data-trade-choice]");
  var tradeReply = story.querySelector("[data-trade-reply]");
  if (choice && tradeReply) {
    var trades = {
      construction: "Carpentry, electrical, plumbing and HVAC. Students meet the people who build Charlotte.",
      manufacturing: "Welding and production work. Careers start with knowing how to use the tools.",
      automotive: "Apprenticeships in auto repair, with steady hours and benefits."
    };
    choice.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-trade]");
      if (!btn) return;
      Array.prototype.forEach.call(choice.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      tradeReply.textContent = trades[btn.getAttribute("data-trade")];
    });
  }

  // Beat 3: tap a tool to see what it is for
  Array.prototype.forEach.call(story.querySelectorAll(".story-tool"), function (btn) {
    btn.addEventListener("click", function () {
      btn.setAttribute("aria-expanded", btn.getAttribute("aria-expanded") === "true" ? "false" : "true");
    });
  });
})();
