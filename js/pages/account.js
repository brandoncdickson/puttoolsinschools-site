/* My account: sign-in landing page, the member's name and plans, and Log out. */
import { wixRequest } from "/js/wix/client.js";
import { isMember, startLogin, finishLogin, logout } from "/js/pages/member.js";
import { esc } from "/js/pages/ui.js";

var box = document.querySelector("[data-account]");
var title = document.querySelector("[data-account-title]");

var STATUS = { ACTIVE: "Active", PENDING: "Starts soon", PAUSED: "Paused", ENDED: "Ended", CANCELED: "Canceled" };

function day(iso) {
  if (!iso) return "";
  var d = new Date(iso);
  if (isNaN(d)) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(d);
}

function showLoggedOut(msg) {
  title.textContent = "Member login";
  box.innerHTML = (msg ? '<div class="form-status show warn" role="status">' + esc(msg) + "</div>" : "") +
    '<p class="lead">Log in with the email, Google or Facebook account you use with Put Tools In Schools. New here? You can create an account on the same page.</p>' +
    '<p style="margin-top:24px"><button class="btn btn-primary" type="button" data-login>Log in <span class="arrow" aria-hidden="true">&rarr;</span></button></p>';
}

function orderLine(o) {
  var label = STATUS[o.status] || "";
  var when = "";
  if (o.status === "ACTIVE" || o.status === "PAUSED") {
    when = "Since " + day(o.startDate) + (o.endDate ? ", ends " + day(o.endDate) : o.autoRenewCanceled ? "" : ", renews until you cancel");
  } else if (o.status === "PENDING") {
    when = "Starts " + day(o.startDate);
  } else if (o.endDate) {
    when = "Ended " + day(o.endDate);
  }
  return '<li class="card" style="padding:20px 22px;list-style:none;margin-top:12px">' +
    "<strong>" + esc(o.planName || "Plan") + "</strong>" + (label ? " &middot; " + esc(label) : "") +
    (when ? '<br><span class="small-note">' + esc(when) + "</span>" : "") + "</li>";
}

async function showMember() {
  title.textContent = "My account";
  box.innerHTML = "<p>Loading your account…</p>";
  var res = await Promise.allSettled([
    wixRequest("/members/v1/members/my", { method: "GET", query: { fieldsets: "FULL" } }),
    wixRequest("/pricing-plans/v2/member/orders", { method: "GET", query: { limit: "50" } })
  ]);
  if (res[0].status !== "fulfilled") {
    if (!isMember()) { showLoggedOut("Your session ended. Please log in again."); return; }
    box.innerHTML = '<div class="form-status show warn" role="status">We couldn\'t load your account right now. Please try again in a moment.</div>' +
      '<p style="margin-top:24px"><button class="btn btn-ghost" type="button" data-logout>Log out</button></p>';
    return;
  }
  var m = res[0].value.member || {};
  var c = m.contact || {};
  var name = [c.firstName, c.lastName].filter(Boolean).join(" ") || (m.profile && m.profile.nickname) || "";
  var orders = res[1].status === "fulfilled" ? (res[1].value.orders || []).filter(function (o) { return STATUS[o.status]; }) : null;
  var plans;
  if (orders === null) plans = '<p class="small-note">We couldn\'t load your plans right now.</p>';
  else if (!orders.length) plans = '<p>You don\'t have a membership or sponsorship plan yet.</p>';
  else plans = '<ul style="padding:0;margin:0">' + orders.map(orderLine).join("") + "</ul>";
  box.innerHTML =
    '<p class="lead">' + (name ? "Welcome, " + esc(name) + "." : "Welcome back.") + "</p>" +
    (m.loginEmail ? '<p class="small-note">Signed in as ' + esc(m.loginEmail) + "</p>" : "") +
    '<h2 style="margin-top:36px;font-size:1.4rem">Your plans</h2>' + plans +
    '<p class="small-note" style="margin-top:16px">To change or cancel a plan, <a href="contact.html">send us a message</a>.</p>' +
    '<p style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-primary" href="plans.html">See plans <span class="arrow" aria-hidden="true">&rarr;</span></a>' +
    '<button class="btn btn-ghost" type="button" data-logout>Log out</button></p>';
}

document.addEventListener("click", function (e) {
  var b = e.target.closest("[data-login], [data-logout]");
  if (!b) return;
  b.disabled = true;
  if (b.hasAttribute("data-logout")) { b.textContent = "Logging out…"; logout(); return; }
  b.textContent = "Opening…";
  startLogin().catch(function () { showLoggedOut("Login couldn't start. Please try again in a moment."); });
});

finishLogin().then(function () {
  if (isMember()) showMember();
  else showLoggedOut("");
}).catch(function () {
  showLoggedOut("That login didn't finish. Please try again.");
});
