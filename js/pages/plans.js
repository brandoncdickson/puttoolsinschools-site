/* Memberships and sponsorship plans, read live from the site's pricing plans.
   Choosing one sends the visitor to the hosted plan checkout, which returns to thank-you.html. */
import { wixRequest } from "/js/wix/client.js";
import { esc } from "/js/pages/ui.js";

var boxes = {
  sponsor: document.querySelector('[data-plans="sponsor"]'),
  member: document.querySelector('[data-plans="member"]')
};

function money(v, cur) {
  var n = Number(v || 0);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: cur || "USD", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}

function unitWord(u, count) {
  var w = { DAY: "day", WEEK: "week", MONTH: "month", YEAR: "year" }[u] || "month";
  return count > 1 ? count + " " + w + "s" : w;
}

function priceHtml(p) {
  var pr = p.pricing || {};
  var v = pr.price && pr.price.value, cur = pr.price && pr.price.currency;
  if (!Number(v)) return '<p class="price">Free</p>';
  if (pr.subscription) {
    var c = pr.subscription.cycleDuration || {};
    var per = unitWord(c.unit, c.count || 1);
    var n = pr.subscription.cycleCount;
    return '<p class="price">' + esc(money(v, cur)) + ' <small>/ ' + esc(per) + '</small></p>' +
      '<p class="hint">' + (n ? "For " + n + " " + esc(unitWord(c.unit, 1)) + "s" : "Renews until you cancel") + "</p>";
  }
  return '<p class="price">' + esc(money(v, cur)) + ' <small>one time</small></p>';
}

function card(p) {
  var perks = (p.perks && p.perks.values) || [];
  return '<article class="tier">' +
    "<h3>" + esc(p.name) + "</h3>" + priceHtml(p) +
    (p.description ? "<p>" + esc(p.description.replace(/\s+/g, " ")) + "</p>" : "") +
    (perks.length ? "<ul>" + perks.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
    '<button class="btn btn-primary" type="button" data-plan="' + esc(p.id) + '">Choose ' + esc(p.name.replace(/ - One-Time$/, "")) + "</button>" +
    '<div class="form-status" role="status" aria-live="polite"></div></article>';
}

function isMember(p) { return /membership/i.test(p.name) && !/sponsorship donation/i.test(p.name); }

function sortKey(p) { return Number((p.pricing && p.pricing.price && p.pricing.price.value) || 0); }

function fail() {
  var msg = '<p class="small-note">We couldn\'t load the plans right now. Please try again in a moment, <a href="donate.html">donate here</a>, or call Ray Terry at <a href="tel:+17047124644">(704) 712-4644</a>.</p>';
  boxes.sponsor.innerHTML = msg;
  boxes.member.innerHTML = msg;
}

wixRequest("/pricing-plans/v2/plans/public", { method: "GET", query: { limit: "100" } }).then(function (res) {
  var plans = (res && res.plans) || [];
  if (!plans.length) { fail(); return; }
  var sponsor = plans.filter(function (p) { return !isMember(p); }).sort(function (a, b) { return sortKey(a) - sortKey(b); });
  var member = plans.filter(isMember).sort(function (a, b) { return sortKey(a) - sortKey(b); });
  boxes.sponsor.innerHTML = sponsor.map(card).join("") || '<p class="small-note">No sponsorship plans are open right now.</p>';
  boxes.member.innerHTML = member.map(card).join("") || '<p class="small-note">No membership plans are open right now.</p>';
}).catch(fail);

document.addEventListener("click", function (e) {
  var b = e.target.closest("button[data-plan]");
  if (!b) return;
  var status = b.parentNode.querySelector(".form-status");
  var label = b.textContent;
  b.disabled = true;
  b.textContent = "Redirecting…";
  status.className = "form-status";
  var origin = window.location.origin;
  var body = {
    paidPlansCheckout: { planId: b.dataset.plan },
    callbacks: {
      thankYouPageUrl: origin + "/thank-you.html",
      postFlowUrl: origin + "/plans.html"
    }
  };
  wixRequest("/headless/v1/redirect-session", { body: body }).then(function (s) {
    var url = s && s.redirectSession && s.redirectSession.fullUrl;
    if (!url) throw new Error("no url");
    window.location.assign(url);
  }).catch(function () {
    b.disabled = false;
    b.textContent = label;
    status.className = "form-status show warn";
    status.textContent = "Checkout couldn't start. Please try again in a moment.";
  });
});
