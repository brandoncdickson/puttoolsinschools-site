/* All posts: the blog list, read live from the site's blog. */
import { createBlogFeedStore } from "/js/wix/blog-feed-store.js";
import { esc, monthYear } from "/js/pages/ui.js";

var listEl = document.querySelector("[data-blog-list]");
var moreEl = document.querySelector("[data-blog-more]");
var statusEl = document.querySelector("[data-blog-status]");

function card(p) {
  return '<a class="res in" href="/post.html?slug=' + encodeURIComponent(p.slug) + '">' +
    '<span class="kind">' + esc(monthYear(p.dateISO) || p.dateLabel) + "</span>" +
    "<div><h3>" + esc(p.title) + "</h3>" + (p.excerpt ? "<p>" + esc(p.excerpt) + "</p>" : "") + "</div>" +
    '<span class="go" aria-hidden="true">&rarr;</span></a>';
}

var feed = createBlogFeedStore();
function render(s) {
  if (s.posts === null) {
    statusEl.textContent = s.error ? "We couldn't load the posts right now. Please try again in a moment." : "Loading posts…";
  } else {
    statusEl.textContent = s.error && !s.posts.length ? "We couldn't load the posts right now. Please try again in a moment." : !s.posts.length ? "No posts yet." : "";
    listEl.innerHTML = s.posts.map(card).join("");
  }
  statusEl.hidden = !statusEl.textContent;
  moreEl.hidden = !s.hasMore;
  moreEl.disabled = s.loadingMore;
  moreEl.textContent = s.loadingMore ? "Loading…" : "Load more posts";
}
moreEl.addEventListener("click", function () { feed.loadMore().catch(function () {}); });
feed.subscribe(render);
render(feed.getState());
feed.start();
