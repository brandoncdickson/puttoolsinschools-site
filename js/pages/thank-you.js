/* Where a card donation or a plan checkout returns. */
import { createReceiptStore } from "/js/wix/receipt-store.js";
import { esc, param } from "/js/pages/ui.js";

var box = document.querySelector("[data-receipt]");

if (param("planOrderId")) {
  box.innerHTML = "<h2>Thank you for your support.</h2><p>Your plan is set up, and a confirmation is on its way to your email.</p>";
} else {
  var store = createReceiptStore(param("orderId"));
  store.subscribe(function (s) {
    if (s.loading) { box.innerHTML = "<p>One moment…</p>"; return; }
    var r = s.receipt;
    box.innerHTML = r
      ? "<h2>Thank you" + (r.donorFirstName ? ", " + esc(r.donorFirstName) : "") + ".</h2><p>Your " + (r.paid ? "donation" : "pledge") + " of " + esc(r.amount) + " is order " + esc(r.orderNumber) + ". A receipt is on its way to your email.</p>"
      : "<h2>Thank you for your gift.</h2><p>A receipt is on its way to your email.</p>";
  });
  store.start();
}
