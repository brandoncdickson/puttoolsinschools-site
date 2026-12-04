/* Homepage scroll story: pinned stage, diagonal wipes, word highlights, and small interactions. */
(function () {
  "use strict";

  var story = document.querySelector("[data-story]");
  if (!story) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Phones and small tablets get the stacked layout from story.css, with nothing to drive.
  var narrow = window.matchMedia ? window.matchMedia("(max-width: 899px)") : { matches: false };
  var beats = Array.prototype.slice.call(story.querySelectorAll(".story-beat"));
  var bar = story.querySelector(".story-progress span");
  var dotsWrap = story.querySelector(".story-dots");

  // Give each step a blurred copy of its own photo as the backdrop.
  beats.forEach(function (beat) {
    var bg = beat.querySelector(".story-beat-bg");
    var img = bg && bg.querySelector("img");
    if (img && img.getAttribute("src")) bg.style.setProperty("--img", 'url("' + img.getAttribute("src") + '")');
  });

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
        var top = story.offsetTop + (total * (i + 0.8)) / beats.length;
        window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      });
      dotsWrap.appendChild(b);
    });
  }

  // Reduced motion: the CSS shows every beat in normal flow, so nothing to drive.
  if (reduce) return;

  // Each step gets its own stretch of scrolling, split into four parts:
  // the photo wipes in, the photo is shown on its own, the text arrives, then it holds.
  var WIPE_END = 0.28, CLEAR_END = 0.48, COPY_END = 0.68;

  function clamp01(v) { return Math.min(Math.max(v, 0), 1); }

  function update() {
    if (narrow.matches) return;
    var rect = story.getBoundingClientRect();
    var total = story.offsetHeight - window.innerHeight;
    var p = clamp01(-rect.top / (total || 1));
    if (bar) bar.style.width = (p * 100).toFixed(1) + "%";

    var x = p * beats.length;
    var current = 0;

    beats.forEach(function (beat, i) {
      var u = x - i;                                  // progress through this step's stretch
      var wipe = i === 0 ? 1 : clamp01(u / WIPE_END);
      var copy = clamp01((u - CLEAR_END) / (COPY_END - CLEAR_END));
      beat.style.setProperty("--wipe", wipe.toFixed(3));
      beat.style.setProperty("--copy", copy.toFixed(3));
      beat.style.zIndex = String(i + 1);
      beat.style.visibility = wipe > 0 ? "visible" : "hidden";

      var words = beat._words || [];
      words.forEach(function (w, k) {
        w.classList.toggle("is-lit", copy >= (k + 1) / (words.length + 1));
      });

      if (u >= 0) current = i;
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
      before: "Most students have never thought about having a trade job. You can’t be what they don’t see.",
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
      construction: "Carpentry, electrical, plumbing, HVAC and masonry. Students try the tools with the pros who build Charlotte.",
      manufacturing: "Welding, production and robotics. Students see how things get made, then try the tools themselves.",
      automotive: "Auto repair and apprenticeships. Students learn how to start a career with steady hours and benefits."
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
