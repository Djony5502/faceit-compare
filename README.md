# FACEIT Compare (CS2)

A mobile-friendly FACEIT player comparison site. The browser only talks to this Node/Express app; the FACEIT server-side API key is never put into client code.

## Included
- Search two players by FACEIT nickname
- Actual profile data (nickname, avatar, FACEIT URL, CS2 ELO and skill level)
- Lifetime CS2 statistics (matches, wins, win rate, K/D, headshots, average kills/deaths/assists)
- Responsive design for iPhone Safari and desktop
- One-minute in-memory cache to reduce repeat API calls

## Run locally
1. Install Node.js 18+.
2. Copy `.env.example` to `.env`.
3. Put your **server-side** FACEIT Data API key in `.env` as `FACEIT_API_KEY=...`.
4. In a terminal, run:
   ```sh
   npm install
   npm start
   ```
5. Open `http://localhost:3000`.

## Get a FACEIT API key
Create an app in FACEIT Developer Portal and generate a **server-side** Data API key. Keep it secret; do not put it into `public/index.html`, and do not commit `.env`.
- FACEIT developer docs: https://docs.faceit.com/getting-started/authentication/api-keys/
- Data API docs: https://docs.faceit.com/docs/data-api/

## Deploy publicly (Render, from GitHub)
1. Create a GitHub repository and upload the project files (excluding `.env` and `node_modules`).
2. In Render, create a **Web Service** and connect that repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. In Render service **Environment**, add `FACEIT_API_KEY` with your server-side key.
6. Deploy. Open the public `onrender.com` address in Safari.

Render’s free-plan availability and behavior may change; check its current plan details. Do not expose your API key in the browser or in a public repo.

## Notes
FACEIT may return some stat names differently or omit some fields. The UI displays unavailable metrics as `—`. API quotas and access are controlled by FACEIT.
