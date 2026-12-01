/* Homepage scroll story: progress bar, active beat, and small interactions. */
(function () {
  "use strict";

  var story = document.querySelector("[data-story]");
  if (!story) return;

  // Progress bar across the story section
  var bar = story.querySelector(".story-progress span");
  var beats = Array.prototype.slice.call(story.querySelectorAll(".story-beat"));
  var dotsWrap = story.querySelector(".story-dots");

  if (dotsWrap) {
    beats.forEach(function (beat, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Go to step " + (i + 1));
      b.addEventListener("click", function () {
        beat.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      dotsWrap.appendChild(b);
    });
  }

  function setActive(index) {
    if (dotsWrap) {
      Array.prototype.forEach.call(dotsWrap.children, function (d, i) {
        d.setAttribute("aria-current", i === index ? "true" : "false");
      });
    }
    beats.forEach(function (beat, i) {
      beat.classList.toggle("is-active", i === index);
    });
  }

  function onScroll() {
    var rect = story.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var done = Math.min(Math.max(-rect.top / (total || 1), 0), 1);
    if (bar) bar.style.width = (done * 100).toFixed(1) + "%";

    var mid = window.innerHeight / 2;
    var current = 0;
    beats.forEach(function (beat, i) {
      var r = beat.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) current = i;
    });
    setActive(current);
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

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
      var state = btn.getAttribute("data-state");
      Array.prototype.forEach.call(toggle.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      reply.textContent = texts[state];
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
      var trade = btn.getAttribute("data-trade");
      Array.prototype.forEach.call(choice.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      tradeReply.textContent = trades[trade];
    });
  }

  // Beat 3: tap a tool to see what it is for
  Array.prototype.forEach.call(story.querySelectorAll(".story-tool"), function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });
})();
