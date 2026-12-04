/* Header link: "Log in" for visitors, "My account" for signed-in members. */
import { isMember, startLogin } from "/js/pages/member.js";

var links = document.querySelectorAll("[data-member-link]");
if (isMember()) {
  links.forEach(function (a) { a.textContent = "My account"; a.href = "account.html"; });
} else if (!/\/account\.html$/.test(location.pathname)) {
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      a.textContent = "Opening…";
      startLogin().catch(function () { location.href = "account.html"; });
    });
  });
}
