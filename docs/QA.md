# Bean Voyage - final QA and security record (24 Nov 2026)

## What was checked and how

| Area | What the site does | How it was checked | Result |
|------|--------------------|--------------------|--------|
| Persistent sessions | Login sessions are rows in `tblSession`. Only a SHA-256 hash of the cookie token is stored. A session lasts 7 days and is extended when used. | Unit tests Q01-Q11; site check: log in, restart the server, still logged in | Pass |
| Logging out everywhere | Changing a password ends the user's other sessions. Admin reset, closing or anonymising a customer ends that customer's sessions. | Q09, Q10; site check with two devices | Pass |
| CSRF protection | Every POST form carries a hidden token that must match the `csrf` cookie. Posts from another website (Origin header) are refused. | Q12-Q16; 7 site checks (no token, wrong token, cookie only, field only, junk, cross-site Origin, same-site Origin) | Pass |
| Cookie settings | `HttpOnly`, `SameSite=Lax`, `Secure` over https (or behind a proxy that sends `x-forwarded-proto: https`, or with `BV_SECURE=1`). | Q17-Q20; site checks on the real `Set-Cookie` header | Pass |
| Wrong-password limit | 5 wrong passwords for one login name block it for 10 minutes (HTTP 429). | Q21-Q24; site check (6th attempt blocked, other names unaffected) | Pass |
| Browser protections | Content-Security-Policy (only our own files, Google fonts, inline styles), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`. Inline scripts were removed. | Site checks on pages and assets | Pass |
| Pagination | Catalogue 12 per page; customers, stock and orders 10 per page. Bad page numbers are corrected. Filters are kept in the links. | Q25-Q31; site checks with 36 customers and 22 coffees | Pass |
| Phone, tablet and desktop | No page scrolls sideways at 390, 768 and 1280 px. | `docs/qa/mobile-check.py`: 87 page views as visitor, customer, admin and stock | Pass |
| Backups | `deno task db:backup` writes a consistent copy to `backup/` and keeps the newest 10. | Q32-Q33 | Pass |
| Regression | All earlier features still work with CSRF switched on. | `docs/qa/site-checks.sh`: 134 checks | Pass |

## Problems found and fixed during QA
- Anonymising a customer failed once sessions were stored in the database (the login row was still referenced). The sessions are now removed first.
- The whole site could scroll sideways on phones (a grid column grew to fit wide tables). Fixed for every page.
- Hidden form labels inside tables widened the stock orders page on phones. Fixed.
- Two inline `onchange` handlers would have been blocked by the content policy. They now use `assets/auto-submit.js`.

- Sessions did not work with the real SQLite library: session times were stored as large numbers (milliseconds) that the library cannot store reliably, so every login looked expired and sent you back to the login page. Times are now stored as ISO text (migration 6). The lesson: the test setup uses a different SQLite library from the real one, so `deno task test` must be run on the real machine.

## How to restore a backup
1. Stop the site (Ctrl+C).
2. Copy the chosen file from `backup/` over `beanVoyageDB.db`.
3. Run `deno task db:migrate` (it only adds anything missing), then `deno task serve`.

## Known limits (be honest about these)
- The site runs on plain http for development. For real use it must be put behind https; the cookies then become `Secure` automatically.
- The wrong-password counter is kept in memory, so a restart clears it, and it counts per login name, not per computer.
- The CSRF token stays the same for a browser until the cookie is removed (it is not renewed at login).
- Passwords are stored as salted PBKDF2 hashes; there is no email-based "forgot password" (an admin resets it).
