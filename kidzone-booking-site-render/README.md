# KidZone KW — Booking Site (Render-ready)

Single-folder Node/Express app with a booking form that emails via **Resend**.

## Quick Start (Local)

```bash
cp .env.example .env
# edit .env with your values (see below)
npm install
npm start
# open http://localhost:10000
```

### Required ENV
- `RESEND_API_KEY` — your Resend API key (starts with `re_`).
- `MAIL_FROM` — a verified sender in Resend, e.g. `KidZone <booking@yourdomain.com>`.
- `MAIL_TO` — where booking notifications should go (your inbox).
- `SITE_NAME` — optional, defaults to `KidZone KW`.
- `PORT` — optional, defaults to `10000`.

## Deploy on Render

1. Create a new **Web Service**.
2. Connect this repo/folder.
3. **Runtime**: Node
4. **Build Command**: `npm install`
5. **Start Command**: `node server.js`
6. Add **Environment Variables**: `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO`, `SITE_NAME`.
7. Deploy. Your form will POST to `/api/book`.

> Tip: If you get a 403 from CSP, make sure you're not loading external scripts. The site is self-contained.

## How it works

- Frontend: simple HTML/CSS/JS in `/public` with a booking form.
- Backend: Express endpoint `/api/book` validates inputs (zod) and sends two emails via Resend:
  1. One to you (`MAIL_TO`) with full details
  2. One to the customer as a receipt (best-effort)

## Customize

- Edit content in `index.html` (services cards, FAQ, contact info).
- Tweak styles in `styles.css`.
- Validation rules are in `server.js` (`bookingSchema`).

## Notes

- Ensure your `MAIL_FROM` domain is verified in Resend for better deliverability.
- If you need file uploads or slot management, we can extend the API.
