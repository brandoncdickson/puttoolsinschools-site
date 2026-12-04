/* One blog post, read live by its slug. */
import { createPostStore } from "/js/wix/post-store.js";
import { esc, param, monthYear, setMeta } from "/js/pages/ui.js";

var titleEl = document.querySelector("[data-post-title]");
var metaEl = document.querySelector("[data-post-meta]");
var crumbEl = document.querySelector("[data-post-crumb]");
var bodyEl = document.querySelector("[data-post-body]");
var coverEl = document.querySelector("[data-post-cover]");
var relatedWrap = document.querySelector("[data-post-related-wrap]");
var relatedEl = document.querySelector("[data-post-related]");

var store = createPostStore({ slug: param("slug") });
var shownId = null;

function render(s) {
  if (s.notFound || (!param("slug"))) {
    setMeta("Post not found");
    titleEl.textContent = "We couldn't find that post.";
    metaEl.textContent = "";
    bodyEl.innerHTML = '<p>It may have moved. <a href="/blog.html">See all posts</a>.</p>';
    return;
  }
  if (!s.post) {
    if (s.error) bodyEl.innerHTML = "<p>We couldn't load this post right now. Please try again in a moment.</p>";
    return;
  }
  var p = s.post;
  if (shownId !== p.referenceId + p.title) {
    shownId = p.referenceId + p.title;
    setMeta(p.seoTitle || p.title, p.seoDescription);
    titleEl.textContent = p.title;
    if (crumbEl) crumbEl.textContent = p.title;
    metaEl.textContent = [p.dateLabel, p.minutesToRead ? p.minutesToRead + " min read" : "", p.authorName ? "By " + p.authorName : ""].filter(Boolean).join(" · ");
    if (p.coverUrl && coverEl) {
      coverEl.innerHTML = '<img src="' + esc(p.coverUrl) + '" alt="' + esc(p.coverAlt || "") + '">';
      coverEl.hidden = false;
    }
    if (p.bodyHtml) bodyEl.innerHTML = p.bodyHtml;
    else bodyEl.innerHTML = (p.paragraphs || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");
  }
  if (s.related && s.related.length) {
    relatedWrap.hidden = false;
    relatedEl.innerHTML = s.related.slice(0, 3).map(function (r) {
      return '<a class="res in" href="/post.html?slug=' + encodeURIComponent(r.slug) + '"><span class="kind">' + esc(monthYear(r.dateISO) || r.dateLabel) + "</span><div><h3>" + esc(r.title) + '</h3></div><span class="go" aria-hidden="true">&rarr;</span></a>';
    }).join("");
  }
}
store.subscribe(render);
render(store.getState());
store.start();
