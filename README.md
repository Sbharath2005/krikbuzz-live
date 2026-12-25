# Krikbuzz Live · Frontend

Real-time cricket match centre frontend, implemented from the Krikbuzz Live Figma designs.
This phase covers the **frontend only**. Data comes from a demonstration data service and is not real cricket data.

## Stack
- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4 with design tokens from Figma (`app/globals.css`)
- shadcn-style UI primitives (`components/ui`), built to the same conventions
- Lucide React icons
- Inter and Source Code Pro via Fontsource (bundled, no runtime font requests)

## Run
```bash
npm install
npm run dev        # development server on http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
npm run lint
npx tsc --noEmit   # typecheck
```

## Screens and routes
| Screen | Route |
|---|---|
| Home Dashboard | `/` |
| Live Match Centre | `/matches/ind-aus-t20i-3` (`/matches` redirects here) |
| Ball-by-ball Commentary | `/matches/[matchId]/commentary` |
| Predictions | `/predictions` |
| Leaderboard | `/leaderboard` |
| Fan Zone / Live Chat | `/fan-zone/[matchId]` |
| Ask the Match AI | `/ask/[matchId]` |
| Login | `/login` |
| Sign up | `/signup` |
| Admin Dashboard | `/admin` |

Other demonstration matches: `eng-nz-2nd-odi`, `sa-pak-1st-test`.

## Architecture
- `lib/api/service.ts` is the **only** data boundary. Screens call `dataService` and never import demo data directly. The `DataService` interface defines every operation. To connect the Express/Socket.IO backend later, implement the same interface over `fetch` (using `NEXT_PUBLIC_API_URL`, no secrets in the browser) and switch the export.
- `lib/data/demo-data.ts` holds clearly labelled demonstration content modelled on the Figma copy.
- `lib/types.ts` holds the domain types.
- Route pages are server components that load data. Interactive surfaces are client components.

## Security notes
- No API keys, tokens or credentials are in the repository or the browser bundle.
- Sign-in and sign-up are demonstration-only. Nothing is sent or stored.
- The Admin route has no access control in this phase. Role checks belong to the backend.

## Known limitations
- Unknown match IDs show the not-found page, but the HTTP status is 200. Under Cache Components, `notFound()` after the streamed shell can't change the status. Resolve this when the backend returns 404s before rendering.
- The Figma file has no mobile frames. Responsive behaviour follows the desktop designs using Tailwind breakpoints (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).
