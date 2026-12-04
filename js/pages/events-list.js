/* Upcoming events and the next-event countdown, read live from the site's events. */
import { fetchEvents } from "/js/wix/events.js";
import { esc } from "/js/pages/ui.js";

var TZ_DEFAULT = "America/New_York";

function fmt(iso, tz, opts) {
  var o = { timeZone: tz || TZ_DEFAULT };
  for (var k in opts) o[k] = opts[k];
  return new Intl.DateTimeFormat("en-US", o).format(new Date(iso));
}
function timeRange(e) {
  if (!e.startDateIso) return e.dateTbdMessage || e.dateLabel;
  var t = fmt(e.startDateIso, e.timeZoneId, { hour: "numeric", minute: "2-digit" });
  if (e.endDateIso && !e.hideEndDate) t += " to " + fmt(e.endDateIso, e.timeZoneId, { hour: "numeric", minute: "2-digit" });
  return t;
}
function link(e) { return "/event.html?slug=" + encodeURIComponent(e.slug); }

var listBoxes = document.querySelectorAll("[data-events]");
var countdowns = document.querySelectorAll("[data-countdown]");

fetchEvents({ limit: 50 }).then(function (events) {
  var dated = events.filter(function (e) { return e.startDateIso && e.status !== "CANCELED"; });

  listBoxes.forEach(function (box) {
    var limit = parseInt(box.getAttribute("data-limit") || "0", 10);
    var list = limit ? dated.slice(0, limit) : dated;
    if (!list.length) {
      box.innerHTML = '<p class="events-empty">No upcoming events are listed right now. <a href="/support.html#host">Ask us to host a Trades Career Day</a>.</p>';
      return;
    }
    var thisYear = String(new Date().getFullYear());
    box.innerHTML = '<ul class="event-list">' + list.map(function (e) {
      var tz = e.timeZoneId;
      var yr = fmt(e.startDateIso, tz, { year: "numeric" });
      return '<li class="event-row">' +
        '<div class="date-tile"><span class="m">' + fmt(e.startDateIso, tz, { month: "short" }) + '</span><span class="d">' + fmt(e.startDateIso, tz, { day: "numeric" }) + '</span><span class="w">' + fmt(e.startDateIso, tz, { weekday: "short" }) + (yr !== thisYear ? " " + yr : "") + "</span></div>" +
        "<div><h3>" + esc(e.title) + "</h3>" +
        '<p class="meta">' + esc(timeRange(e)) + (e.locationName ? " &middot; " + esc(e.locationName) : "") + "</p>" +
        (e.shortDescription ? "<p>" + esc(e.shortDescription) + "</p>" : "") + "</div>" +
        '<a class="btn btn-ghost" href="' + link(e) + '">Details &amp; RSVP</a></li>';
    }).join("") + "</ul>";
  });

  countdowns.forEach(function (box) {
    var next = dated[0];
    if (!next) { box.hidden = true; return; }
    var q = function (sel) { return box.querySelector(sel); };
    q("[data-cd-title]").textContent = next.title;
    q("[data-cd-when]").textContent = fmt(next.startDateIso, next.timeZoneId, { weekday: "long", month: "long", day: "numeric" }) + ", " + timeRange(next);
    q("[data-cd-where]").textContent = next.locationName;
    var a = q("[data-cd-link]");
    if (a) a.href = link(next);
    var label = q("[data-cd-label]");
    var start = new Date(next.startDateIso);
    var dEl = q("[data-cd-d]"), hEl = q("[data-cd-h]"), mEl = q("[data-cd-m]"), sEl = q("[data-cd-s]");
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function tick() {
      var ms = start - new Date();
      if (ms <= 0) { ms = 0; if (label) label.textContent = "Happening now"; }
      var sec = Math.floor(ms / 1000);
      dEl.textContent = Math.floor(sec / 86400);
      hEl.textContent = pad(Math.floor((sec % 86400) / 3600));
      mEl.textContent = pad(Math.floor((sec % 3600) / 60));
      sEl.textContent = pad(sec % 60);
    }
    tick();
    setInterval(tick, 1000);
  });
}).catch(function () {
  listBoxes.forEach(function (box) {
    box.innerHTML = '<p class="events-empty">We couldn\'t load the events right now. Call Ray Terry at <a href="tel:+17047124644">(704) 712-4644</a>.</p>';
  });
});
