/* Small helpers shared by the page scripts. */
export function esc(t) {
  return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}

export function param(name) {
  return new URLSearchParams(location.search).get(name) || "";
}

export function monthYear(iso) {
  if (!iso) return "";
  var d = new Date(iso);
  if (isNaN(d)) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(d);
}

export function setMeta(title, description) {
  if (title) document.title = title + " | Put Tools In Schools";
  if (description) {
    var m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", description);
  }
}

/* Re-run the scroll-in animation hook on content added after load. */
export function reveal(root) {
  (root || document).querySelectorAll(".reveal:not(.in)").forEach(function (el) { el.classList.add("in"); });
}
