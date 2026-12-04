/* Where a card donation returns. */
import { createReceiptStore } from "/js/wix/receipt-store.js";
import { esc, param } from "/js/pages/ui.js";

var box = document.querySelector("[data-receipt]");
var store = createReceiptStore(param("orderId"));
store.subscribe(function (s) {
  if (s.loading) { box.innerHTML = "<p>One moment…</p>"; return; }
  var r = s.receipt;
  box.innerHTML = r
    ? "<h2>Thank you" + (r.donorFirstName ? ", " + esc(r.donorFirstName) : "") + ".</h2><p>Your " + (r.paid ? "donation" : "pledge") + " of " + esc(r.amount) + " is order " + esc(r.orderNumber) + ". A receipt is on its way to your email.</p>"
    : "<h2>Thank you for your gift.</h2><p>A receipt is on its way to your email.</p>";
});
store.start();
