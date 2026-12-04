# Put Tools In Schools email templates

Branded, email-safe templates based on the Dec 1, 2026 "Help us keep tools in students' hands" email.
Same look: dark header with the logo, orange rule, orange button, gray footer.

| File | Use it for |
| --- | --- |
| `template.html` | Blank master. Start here for anything new. |
| `appeal.html` | Donation asks (Giving Tuesday, year-end, spring drive). |
| `update.html` | Newsletters and updates: photo, two stories, "Coming up" events box. |
| `thank-you.html` | Thank-yous to donors, sponsors or volunteers, with an optional gift-details box. |

Every version has a **Donate** button in the footer that goes to the site's donate page.

## How to use one

1. Copy the file and change only the text in `[[DOUBLE BRACKETS]]`.
2. Delete any block marked OPTIONAL that you don't need (from its `<tr>` to its `</tr>`).
3. Put the subject line in your mailing tool, and fill in the PREHEADER line near the top.
4. The four templates are also saved as drafts in the site's email marketing, titled "TEMPLATE - PTIS ...". To use one, duplicate that draft there (or paste this file into a new custom HTML email), edit it, send yourself a test, then send.
5. Send a test to yourself and open it on your phone before it goes to the list.

## Rules that keep it looking right

- Use full `https://` addresses for every link and image.
- Photos: each photo shows a sample from the site. Change its src link to your own photo, 600px wide for the wide photo, 400px wide for story photos. A link that isn't a real https address gets removed when you save.
- Brand colors: dark `#1c1f24`, orange `#d9531e`, gold `#f3a43b`. Font: Arial.
- The mailing tool adds the unsubscribe line itself, below the footer.
- The logo loads from `https://www.puttoolsinschools.org/images/ptis-logo.png`, so keep that file on the site.
