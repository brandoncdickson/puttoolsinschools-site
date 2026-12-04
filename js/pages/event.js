/* One event, read live by its slug, with the RSVP form the organizer set up. */
import { fetchEventBySlug } from "/js/wix/events.js";
import { createRegistrationStore } from "/js/wix/registration-store.js";
import { esc, param, setMeta } from "/js/pages/ui.js";

var $ = function (sel) { return document.querySelector(sel); };
var titleEl = $("[data-ev-title]"), eyebrowEl = $("[data-ev-eyebrow]"), leadEl = $("[data-ev-lead]"),
  crumbEl = $("[data-ev-crumb]"), photoEl = $("[data-ev-photo]"), whenEl = $("[data-ev-when]"),
  whereEl = $("[data-ev-where]"), aboutEl = $("[data-ev-about]"), regEl = $("[data-ev-register]"),
  calEl = $("[data-ev-calendar]");

function notFound() {
  setMeta("Event not found");
  titleEl.textContent = "We couldn't find that event.";
  leadEl.innerHTML = 'It may have been removed. <a href="/events.html">See upcoming events</a>.';
  document.querySelector("[data-ev-details]").hidden = true;
}

function whenText(ev) {
  if (ev.dateTbd || !ev.formatted.startDate) return ev.dateTbdMessage || ev.dateLabel;
  var f = ev.formatted;
  var t = f.startDate + ", " + f.startTime;
  if (f.endTime) t += " to " + (f.endDate && f.endDate !== f.startDate ? f.endDate + ", " : "") + f.endTime;
  return t;
}

var slug = param("slug");
if (!slug) notFound();
else fetchEventBySlug(slug).then(function (ev) {
  if (!ev) { notFound(); return; }
  setMeta(ev.title, ev.shortDescription);
  titleEl.textContent = ev.title;
  crumbEl.textContent = ev.title;
  eyebrowEl.textContent = [ev.dateLabel, ev.locationName].filter(Boolean).join(" · ");
  leadEl.textContent = ev.shortDescription || "";
  if (ev.imageUrl) photoEl.innerHTML = '<img src="' + esc(ev.imageUrl) + '" alt="' + esc(ev.title) + '">';
  else photoEl.hidden = true;
  whenEl.textContent = whenText(ev);
  whereEl.innerHTML = esc(ev.locationName) + (ev.address ? "<br>" + esc(ev.address) : "");
  if (ev.aboutHtml) aboutEl.innerHTML = ev.aboutHtml;
  else if (ev.aboutParagraphs.length) aboutEl.innerHTML = ev.aboutParagraphs.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  else aboutEl.closest(".card").hidden = true;
  if (ev.addToCalendar && ev.addToCalendar.google && ev.status !== "ENDED" && ev.status !== "CANCELED") {
    calEl.href = ev.addToCalendar.google;
    calEl.hidden = false;
  }
  registration(ev);
}).catch(function () {
  leadEl.textContent = "We couldn't load this event right now. Please try again in a moment.";
});

function registration(ev) {
  if (ev.status === "CANCELED") { regEl.innerHTML = '<p class="event-status">This event was canceled.</p>'; return; }
  if (ev.status === "ENDED") { regEl.innerHTML = '<p class="event-status">This event has ended.</p>'; return; }
  if (ev.registrationClosed) { regEl.innerHTML = '<p class="event-status">' + (ev.soldOut ? "This event is full." : "RSVPs for this event are closed.") + "</p>"; return; }
  if (ev.registrationStatus === "SCHEDULED_RSVP") { regEl.innerHTML = '<p class="event-status">RSVPs open ' + esc(ev.registrationOpensAtLabel) + ".</p>"; return; }
  if (ev.registrationPaused) { regEl.innerHTML = '<p class="event-status">RSVPs are paused for now.</p>'; return; }
  if (!ev.registrationOpen) { regEl.hidden = true; return; }
  if (ev.registrationType === "EXTERNAL") {
    regEl.innerHTML = '<a class="btn btn-primary" href="' + esc(ev.externalUrl) + '">Register <span class="arrow" aria-hidden="true">&rarr;</span></a>';
    return;
  }
  if (ev.registrationType !== "RSVP") { regEl.hidden = true; return; }
  rsvp(ev);
}

function inputType(input) {
  if (/email/i.test(input.name)) return "email";
  if (/phone/i.test(input.name)) return "tel";
  if (input.type === "NUMBER") return "number";
  if (input.type === "DATE_TIME") return "date";
  return "text";
}

function controlHtml(c) {
  return c.inputs.map(function (inp) {
    var id = "rsvp-" + inp.name;
    var label = esc(inp.label) + (inp.mandatory ? "" : ' <span class="hint">(optional)</span>');
    var req = inp.mandatory ? " required" : "";
    var max = inp.maxLength ? ' maxlength="' + inp.maxLength + '"' : "";
    if (c.type === "DROPDOWN") {
      return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '" name="' + esc(inp.name) + '"' + req + '><option value="">Choose…</option>' +
        inp.options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + "</option>"; }).join("") + "</select></div>";
    }
    if (c.type === "RADIO" || c.type === "CHECKBOX") {
      var t = c.type === "RADIO" ? "radio" : "checkbox";
      return '<fieldset class="field choice-group"><legend>' + label + "</legend>" + inp.options.map(function (o) {
        return '<label class="check"><input type="' + t + '" name="' + esc(inp.name) + '" value="' + esc(o) + '"><span>' + esc(o) + "</span></label>";
      }).join("") + "</fieldset>";
    }
    if (c.type === "TEXTAREA") {
      return '<div class="field"><label for="' + id + '">' + label + '</label><textarea id="' + id + '" name="' + esc(inp.name) + '"' + req + max + "></textarea></div>";
    }
    return '<div class="field"><label for="' + id + '">' + label + '</label><input id="' + id + '" name="' + esc(inp.name) + '" type="' + inputType(inp) + '"' + req + max + "></div>";
  }).join("");
}

function rsvp(ev) {
  var store = createRegistrationStore(ev, { paths: { confirmation: "/event-confirmation.html", event: "/event.html?slug=" + encodeURIComponent(ev.slug) } });
  var s0 = store.getState();
  var form = s0.rsvpForm;
  var html = '<form class="form rsvp-form" novalidate><h3>' + (ev.waitlistOnly ? "Join the waitlist" : "RSVP") + "</h3>";
  if (ev.membersOnly) html += '<p class="small-note">Only signed-in members can RSVP to this event.</p>';
  html += form.controls.map(controlHtml).join("");
  if (form.guestControl) {
    var g = form.guestControl, opts = "";
    for (var i = 0; i <= g.maxGuests; i++) opts += '<option value="' + i + '">' + i + "</option>";
    html += '<div class="field"><label for="rsvp-guests">' + esc(g.label || "Guests") + '</label><select id="rsvp-guests" data-guests>' + opts + "</select></div><div data-guest-names></div>";
  }
  html += '<div class="form-status" role="status" aria-live="polite"></div><div class="btn-row" style="margin-top:6px">' +
    '<button class="btn btn-primary" type="submit" data-rsvp="yes">' + (ev.waitlistOnly ? "Join waitlist" : "RSVP") + ' <span class="arrow" aria-hidden="true">&rarr;</span></button>' +
    (ev.rsvpResponseType === "YES_AND_NO" ? '<button class="btn btn-ghost" type="button" data-rsvp="no">I can\'t make it</button>' : "") + "</div></form>";
  regEl.innerHTML = html;
  var formEl = regEl.querySelector("form");
  var statusEl = formEl.querySelector(".form-status");
  var namesEl = formEl.querySelector("[data-guest-names]");
  var yesBtn = formEl.querySelector('[data-rsvp="yes"]');

  function checked(name) {
    return Array.prototype.map.call(formEl.querySelectorAll('input[name="' + CSS.escape(name) + '"]:checked'), function (i) { return i.value; });
  }
  formEl.addEventListener("input", function (e) {
    var t = e.target;
    if ("guests" in t.dataset) {
      store.setGuestCount(Number(t.value));
      var n = Number(t.value), h = "";
      for (var k = 0; k < n; k++) h += '<div class="field"><label for="guest-' + k + '">' + esc((form.guestControl.namesLabel || "Guest name") + " " + (k + 1)) + '</label><input id="guest-' + k + '" data-guest-name="' + k + '" type="text"></div>';
      namesEl.innerHTML = h;
    } else if (t.dataset.guestName !== undefined) store.setGuestName(Number(t.dataset.guestName), t.value);
    else if (t.name) store.setRsvpValue(t.name, t.type === "checkbox" ? checked(t.name) : t.value);
  });
  formEl.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name && (t.type === "radio" || t.type === "checkbox")) store.setRsvpValue(t.name, t.type === "checkbox" ? checked(t.name) : t.value);
  });
  formEl.addEventListener("submit", function (e) { e.preventDefault(); store.rsvp(true).catch(function () {}); });
  formEl.addEventListener("click", function (e) {
    var b = e.target.closest('[data-rsvp="no"]');
    if (b) store.rsvp(false).catch(function () {});
  });

  function render(s) {
    if (s.confirmed) {
      var st = s.confirmed.status;
      regEl.innerHTML = '<div class="form-status show ok">' + (st === "WAITLIST" ? "You're on the waitlist. We'll email you if a spot opens." : st === "NO" ? "Thanks for letting us know." : "You're in! A confirmation is on its way to your email.") + "</div>";
      return;
    }
    yesBtn.disabled = s.submitting || !s.canRsvp;
    statusEl.className = "form-status" + (s.error ? " show warn" : "");
    statusEl.textContent = s.error || "";
  }
  store.subscribe(render);
  render(store.getState());
  store.start();
}
