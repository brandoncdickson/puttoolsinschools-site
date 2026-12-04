# Put Tools In Schools: website

A multi-page static site (plain HTML, CSS, and JavaScript). There is no build step, so GitHub Pages can serve it directly from the repo root.

Content comes from the organization's current site (About, Events, Support, Sponsors, Resources, and blog) and the WCCB Charlotte segment. The pages that used to send visitors to the Wix site (Donate, Support, Sponsors, Resources, the blog posts, and the event pages) are now pages in this site. A few things still use outside services because a static site can't run them: see "Still on outside services" below.

## Pages

- `index.html`: home (purpose, recent field news, giving, Career Day call to action)
- `about.html`: purpose and where we show up
- `programs.html`: Trades Career Days, the Tool Box, the Mobile Tool Box, the podcast studio, and what's next
- `events.html`: next-event countdown and the upcoming events list
- `get-involved.html`: give, volunteer, sponsor, and industry sign-up
- `news.html`: links to recent posts
- `blog.html`: every blog post, newest first
- `posts/`: one page per blog post (37), copied from the Wix blog
- `event/`: one page per event in `events.js` (time, place, about the event, RSVP)
- `donate.html`: PayPal and card giving, newsletter sign-up
- `support.html`: volunteer, donate, share, sponsor, and industry/host forms
- `sponsors.html`: partner with us and the current sponsors
- `resources.html`: apprenticeship resources, the training list PDF, and the add-a-resource form
- `contact.html`: message form, phone, and mailing address
- `404.html`: not-found page

The rebuilt pages also load `pages.css`, which styles blog posts, event pages, the sponsor list, and the extra forms.

Shared styles are in `styles.css`. Behaviour (menu, reveals, counters, form checks) is in `main.js`. Decorative effects (hero sparks, cursor ring, magnetic buttons, letter reveals, trade switcher) are in `effects.js`, which does nothing when a visitor has reduced motion turned on. Colours and fonts are CSS variables at the top of `styles.css`.

The home page also loads four files of its own: `story.css` and `story.js` run the pinned photo story near the top, and `tour.css` and `tour.js` lay the sections below it (mission, trades, podcast, news, giving) side by side. On screens at least 900px wide the tour pins and scrolling moves it sideways; on phones, and when a visitor has reduced motion turned on, it is a swipeable row. The story photos are in `images/`.

Every page loads `kit.css`, which holds the shared photo pieces: the photo beside each page heading, photos on cards, the moving photo ribbon, and sideways rails. `kit.js` runs the rails (the About timeline). The Programs page reuses `tour.css` and `tour.js` to show the programs side by side.

## Updating styles or scripts

Every page loads `styles.css?v=9`, `main.js?v=9`, and `effects.js?v=9`, and the home and events pages also load `events.js?v=10`. When you change any of those files, raise the number in every page (for example to `?v=10`). Otherwise browsers can mix new HTML with a cached old stylesheet and the layout breaks.

## Logo and colors

The logo currently loads from the organization's Wix image server (`static.wixstatic.com/.../5fabbb_0d6992d029d3422f8bc377b1ca70987f~mv2.png`). To make the site independent of Wix, add the logo to this repo as `logo.png` and replace that URL with `logo.png` in every page.

The color scheme comes from the logo: toolbox red (`--accent`), tool-handle gold (`--accent-2`), steel (`--accent-3`), and deep red (`--deep`). Change them at the top of `styles.css`.

## Updating events

Upcoming events live in one list at the top of `events.js`. Each entry has a title, start and end time (Charlotte local time, `-05:00` in winter and `-04:00` in summer), place, address, an optional note, and a link to the event's page in `event/`. To add an event, add it to the list and copy one of the pages in `event/` for it. The home page countdown and both event lists read from that list, and past events hide themselves automatically.

## Before launch

- **Forms**: none are connected yet. That covers the contact form, the newsletter sign-up (Donate and Support), the volunteer, sponsor, and host-a-Career-Day forms (Support), and the add-a-resource form (Resources). Paste a form endpoint (for example a Formspree URL, or a Wix form once the site moves to Wix) into each form's `data-endpoint` attribute. Until then each form tells visitors to call Ray Terry, and the rebuilt forms also link to the matching form on the current Wix site.

## Still on outside services

- **Donations**: `donate.html` links to the organization's PayPal donate button and to the current Wix donation form (for weekly, monthly, and yearly card gifts). A static page can't take payments itself.
- **Event RSVPs**: each event page's RSVP button opens that event's RSVP form on the current Wix site, which runs on Wix Events.
- **Files and media**: the training programs PDF, the Apprenticeship 2000 letter PDF, the logo, and every image and video in the blog posts and event pages still load from Wix's servers (`static.wixstatic.com`, `video.wixstatic.com`, and `puttoolsinschools.org/_files`). Download them into `images/` before turning the Wix site off.
- **Sponsor logos**: `sponsors.html` lists sponsors by name. The logos weren't copied.
- **Contact details**: the phone number and mailing address come from the donate page. Confirm they are current, and add an email address if you want one shown.
- **Donation amounts**: the $5, $10, $25, $50, and $100 buttons mirror the donate page. Update them if the donate page changes.
- **Recent field news**: titles and short descriptions are paraphrased from the posts. Check them against the posts before launch.

## GitHub Pages

1. Push these files to the root of a public repo on `main`.
2. In the repo, go to **Settings > Pages**. Set Source to "Deploy from a branch", Branch to `main`, and folder to `/ (root)`.
3. The site will be at `https://<your-username>.github.io/<repo-name>/`. Open `index.html` if the bare address is cached from an earlier redirect.

### Custom domain

- To use a custom domain, add a file named `CNAME` in the root with that one domain on its own line, such as `vigilantintegratedsecurity.xyz`. Also set the same domain under **Settings > Pages > Custom domain**.
- At your DNS provider, point the domain to GitHub Pages. For an apex domain, add GitHub's four A records. For `www`, add a CNAME to `<your-username>.github.io`. GitHub's Pages documentation lists the current IP addresses.
- Enforce HTTPS once the certificate is ready.

## Test locally

From this folder, run `python3 -m http.server 8080` and open `http://localhost:8080`.
