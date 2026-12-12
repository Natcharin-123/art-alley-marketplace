# Art Alley

An online art marketplace and commission platform for Thai artists. Customers can buy hand-drawn and digital artworks or commission an artist; artists manage their portfolio, orders and commission requests; admins moderate content and accounts.

Built as a team project for **DES322 Digital Business Experience** (SIIT, Thammasat University), team of 7.

> **Status:** university demo. Payments are simulated and no real emails are sent.

## My Role

UI/UX design for the platform (artist discovery, filtering artworks by style and budget, and the commission request flow), including the team survey that shaped the design (20 respondents, 70% said they struggled to find art that matches their style and budget). I also helped refine the front-end prototype in VS Code.

## AI Assistance

The code was written with AI assistance (Claude) from our prompts and design. The team tested the features, and the code was later reviewed for security issues and hardened (see [Security Notes](#security-notes)). I have not audited every file line by line, so treat this as a demo, not production software.

## Features

**Customers**
- Browse and filter artworks by style, art type, subject and budget
- Rule-based artist matching (ranked by how many tags match, no AI)
- Cart and checkout for hand-drawn (shipped) and digital (download) works, with per-artist order splitting
- Commission workflow: request, quote, agree, sketch review, delivery, review
- Private messages with artists, favorites, follows, notifications
- Thai / English interface

**Artists**
- Portfolio and listings with 1 to 8 images, stock for hand-drawn works, price options (frame, license)
- Studio settings: shipping, returns, social links, cover image
- Orders (add tracking numbers) and commission requests
- One email can hold both a customer and an artist profile

**Admins**
- Hide artworks, handle reports, suspend or reinstate accounts, act as another user
- Admin actions are recorded in an audit table

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express 4 |
| Database | MySQL (`mysql2`), 27 tables |
| Auth | JWT, passwords hashed with scrypt |
| Uploads | multer (JPG, PNG, WEBP, GIF; max 10 MB) |
| Security | helmet, express-rate-limit |
| Frontend | HTML, CSS, vanilla JavaScript (no framework) |

## Project Structure

```
artalley/
├── db/             schema.sql (creates everything), seed.sql (demo data), add_*.sql (migrations for older databases)
├── backend/        Express API
│   ├── server.js
│   ├── routes/     auth, me, artworks, artists, shop, commissions, messages, notifications, admin
│   ├── middleware/ JWT auth, suspended-account check, role checks
│   └── utils/      pricing, state, uploads, notifications, password hashing
└── frontend/       static pages served by the backend (js/pages/ has one file per page)
```

How it works: the page loads everything the user is allowed to see from `GET /api/state`, and every action calls a specific API route. **All permission checks are on the backend**; the front-end only hides buttons. Order prices are calculated on the server.

## Getting Started

Requirements: Node.js 18+ and MySQL 8+.

**1. Database.** In MySQL Workbench (or the `mysql` CLI) run `db/schema.sql`, then `db/seed.sql`.
`schema.sql` drops and recreates the `artalley` database, so do not run it against data you want to keep.

**2. Configure.**
```bash
cd backend
cp .env.example .env
```
Edit `.env`:
- `DB_PASSWORD`: your MySQL password
- `JWT_SECRET`: a random string of at least 32 characters. Generate one with
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `NODE_ENV=development` (shows the password reset link on screen instead of sending email)

The server refuses to start if `JWT_SECRET` is missing, too short, or still the example value.

**3. Run.**
```bash
npm install
npm start
```
Open http://localhost:3000.

## Demo Accounts

For local development only. All use the password `password123`.

| Role | Email |
|---|---|
| Customer | customer@artalley.local |
| Artists | ploy@, mali@, kai@, nina@, arthit@ (all `@artalley.local`) |
| Admin | admin@artalley.local |

Remove or change these accounts before putting the app anywhere public.

## Security Notes

Hardening applied after a code review:
- Password reset links are only returned or logged when `NODE_ENV=development`
- The server refuses to start without a strong `JWT_SECRET` (no built-in fallback)
- Rate limiting on login, register, forgot and reset (20 requests per 15 minutes per IP)
- `helmet` security headers with a Content Security Policy
- Private commission files (references, sketches) are only served to the two people in the commission

## Known Limitations

- **Digital files are not protected.** A digital artwork's file is its first image, which is public (`/uploads/artworks/`). Anyone with the link can download it without buying. A real deployment needs a separate private file served only to buyers.
- Payments are simulated. No real money moves and no emails are sent.
- Rate limiting is in memory, so it resets when the server restarts and does not work across multiple servers.
- The login token is kept in `sessionStorage`, which is exposed if an XSS bug is ever introduced.
- `GET /api/state` loads all visible data at once, which suits a demo but would need pagination at scale.
- No automated tests.

## Troubleshooting

- **"Cannot connect to server" in the browser:** run `npm start` and open http://localhost:3000 (do not open the HTML file directly).
- **`Access denied for user 'root'`:** `DB_PASSWORD` in `backend/.env` is wrong.
- **`Unknown database 'artalley'`:** run `db/schema.sql` first.
- **Server exits at start with a `JWT_SECRET` message:** set a long random `JWT_SECRET` in `.env`.
- **`Port 3000 is already in use`:** change `PORT` in `.env`.
- **Login returns 429:** too many attempts; restart the server (development) or wait 15 minutes.
