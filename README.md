# Votongy (static PWA, ready for Vercel)

Event voting, nominations, tickets, WhatsApp voting and role-based dashboards. No build step.

## Deploy on Vercel (fixes the blank white page)
All files sit in one flat folder (no sub-folders), so a plain drag-and-drop upload works. `index.html` alone is enough to show the full site; the other files add the video, app icons and offline support.
1. **Delete the old project files in your GitHub repo first** (the previous Next.js `package.json`, `src/`, `next.config.ts`, etc.). If they stay, Vercel keeps building the old Next.js app.
2. Upload everything from this zip to the repo root and commit to `main`.
3. In Vercel: Project > Settings > Build & Development: Framework Preset **Other**, leave Build Command, Output Directory and Install Command empty (`vercel.json` already sets this).
4. Redeploy. Open the site once, then hard-refresh (Ctrl+Shift+R). On a phone that visited before, clear site data once.
5. If the app can't start it now shows a message and a **Reset and reload** button instead of a blank page.

## Demo logins (change before going live)
| Role | Username | Password |
|---|---|---|
| Super Admin | superadmin | 1234 |
| Admin | admin | 1234 |
| Finance | finance | 1234 |
| Organiser | organizer | 1234 |

Sign in at `#login`. The organiser sign-up page is `#organizer` (header "Organiser" button).

## Important: demo mode
Data (events, votes, accounts, hero media) is stored in each visitor's browser. Super Admin edits
are therefore visible only on that browser, and the logins above are checked in the browser.
Payments are simulated. For a real launch, connect a backend (your original Next.js + Supabase +
Paystack project is a good fit). All data access goes through `js/store.js`, so it is the one file to swap.

## Editing
- Colours and design tokens: top of `css/styles.css`.
- WhatsApp number (0554558981), phones, emails, home video: Super Admin > Website & content.
- Logo: `assets/logo.png`. Note the logo image spells "Vontongy" (with an n); replace it if the brand is "Votongy".
