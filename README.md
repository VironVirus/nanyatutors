# Nanya Tutors (Enugu)

A clean, zero-dependency static website for **Nanya Tutors** launching in **Enugu**, organized into **3 dedicated pages** with shared live state (`localStorage`) so Parents/Students and Teachers each have their own portal.

No Node.js, no bundler, and no build step required — ready to host directly on Hostinger.

## Pages

- `index.html` — Enugu landing page with coverage neighborhoods, portal overview, and a 2-tab signup form (**Parent / Student** or **Teacher**). Returning users see a quick-return banner and pre-filled fields for easy editing.
- `parent.html` — **Parent / Student Portal** for requesting in-person or online tutors in Enugu, seeing upfront `₦` pricing, tracking each request across 4 stages (`Requested → Matched → In Progress → Completed`) with click-to-copy 4-digit Start PIN, and viewing learning progress updates logged by teachers.
- `teacher.html` — **Teacher Portal** with an Online/Offline toggle, live Enugu updates feed, incoming requests (**Accept** / **Decline**), student contact/address details after matching, lesson start/completion controls, inline progress logging (topic, score, rating, note for the parent), and earnings summary.
- `404.html` — Branded fallback page configured in `.htaccess`.

## Shared Files

- `store.js` — Enugu neighborhoods, subjects, levels, pricing rules, starter demo data, and shared `localStorage` helpers (`nanya_enugu_state_v1`). Open `parent.html` and `teacher.html` in two tabs side-by-side to see live cross-tab updates automatically.
- `styles.css` — Shared responsive design system (`360px` to desktop) used across all pages.
- `favicon.svg` — Site icon.
- `.htaccess` — Hostinger Apache/LiteSpeed rules (default index, 404 page, security headers, caching).

## Deploying to Hostinger (Git)

1. Log in to **Hostinger hPanel** → select your domain → **Advanced → Git**.
2. Create a new repository deployment:
   - **Repository**: `https://github.com/VironVirus/nanyatutors.git`
   - **Branch**: `main`
   - **Install Path**: leave blank (deploys straight into `public_html`).
3. Click **Create** (and **Deploy**).
4. Optional: click **Auto Deployment** to copy the webhook URL into GitHub (**Settings → Webhooks**) so future pushes to `main` update Hostinger automatically.

*(If your domain uses Hostinger's static site setup, simply pointing to the root of `main` works out of the box with no build command.)*

## Local Preview

Double-click `index.html`, or run a local static server:

```bash
python3 -m http.server 8080 --directory "/Users/mac/Desktop/nanya-tutors"
```

Then visit `http://localhost:8080`.
