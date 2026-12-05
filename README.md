# Votongy (static PWA, ready for Vercel)

Event voting, nominations, tickets, WhatsApp voting and role-based dashboards. No build step.

## Deploy on Vercel
1. Unzip, push the folder to GitHub (or run `vercel` from inside it).
2. Framework preset: **Other**. Build command: none. Output directory: `./` (root).
3. Open the URL. Phones show an **Install** button on the home page.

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
