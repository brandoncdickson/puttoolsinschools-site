/* Where a ticket checkout returns. */
import { createOrderStore } from "/js/wix/events-order-store.js";
import { esc, param } from "/js/pages/ui.js";

var box = document.querySelector("[data-order]");
var order = createOrderStore({ orderNumber: param("orderNumber"), eventId: param("eventId") });
order.subscribe(function (s) {
  if (s.loading) return;
  var h = "<h2>You're registered" + (s.event ? " for " + esc(s.event.title) : "") + ".</h2>";
  if (s.order) {
    h += "<p>Order " + esc(s.order.number) + (s.order.email ? ", sent to " + esc(s.order.email) : "") + ".</p>";
    if (s.order.ticketsReady && s.order.ticketsPdfUrl) h += '<p><a class="btn btn-primary" href="' + esc(s.order.ticketsPdfUrl) + '">Download your tickets</a></p>';
    else if (s.polling) h += "<p>Your tickets are being prepared…</p>";
  } else {
    h += "<p>Your tickets are on their way to your email.</p>";
  }
  box.innerHTML = h;
});
order.start();
