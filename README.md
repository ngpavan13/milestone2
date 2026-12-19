# PantryPal: eat it before it expires

A Next.js web app that helps households cut food waste. Track what is in your kitchen with its use-by date, see what is about to expire, and get AI-written recipes that use those ingredients up.

**Problem:** food is thrown away mostly because people forget what they own, not because they never wanted to eat it.
**Users:** students, families and anyone who shops for groceries weekly.

## Features

- **Dashboard**: a live headline ("2 items need your attention in the next 3 days"), a fresh/soon/expired bar and the items to use first.
- **Pantry (full CRUD)**: add, edit, delete, search, filter by category and status, sort by expiry.
- **AI feature 1, Smart add**: type "2 L milk, use within 4 days" and the form is filled in for you (AI-assisted form filling).
- **AI feature 2, Recipes**: choose the ingredients you want to use up and get three recipes built around them (AI-based content generation).
- Works without an API key: if no key is set (or the AI call fails) the app falls back to basic built-in suggestions and tells the user.

## Requirement checklist

| Requirement | Where |
|---|---|
| Functional components, JSX, component architecture | `components/`, `app/**/page.js` |
| Props and destructuring, reusable components | `ItemCard`, `ItemList`, `DateStamp`, `Modal`, `Feedback` |
| Conditional rendering, dynamic lists | `ItemList`, `app/page.js`, `app/pantry/page.js` |
| Routing and navigation | App Router: `/`, `/pantry`, `/recipes`, `Navbar` |
| `useState`, `useEffect`, event handling | every page and `context/PantryContext.js` |
| Objects and arrays in state | `items`, `values`, `selected` |
| Controlled forms + validation | `components/ItemForm.js`, `lib/validate.js` (shared with the server) |
| Context API (`createContext`, Provider, `useContext`) | `context/PantryContext.js`, used by Navbar and all pages |
| Tailwind CSS, Flexbox/Grid, responsive | `tailwind.config.js`, all components |
| REST API, fetch, loading and error handling, CRUD | `app/api/items`, `lib/api.js`, `components/Feedback.js` |
| AI integration (Gemini / OpenAI / Ollama) | `lib/ai.js`, `app/api/ai/recipes`, `app/api/ai/parse` |
| No secrets in the repo | `.env.example`, `.gitignore` ignores `.env*` |

## Run it locally

```bash
npm install
cp .env.example .env.local     # then add your key
npm run dev
```

Open http://localhost:3000.

### Choosing the AI provider (in `.env.local`)

```
AI_PROVIDER=gemini      # or openai, or ollama
GEMINI_API_KEY=your-key
```

- **Gemini**: free key at https://aistudio.google.com/app/apikey
- **OpenAI**: set `AI_PROVIDER=openai` and `OPENAI_API_KEY`
- **Ollama**: install Ollama, run `ollama pull llama3.2`, set `AI_PROVIDER=ollama` and `OLLAMA_BASE_URL=http://localhost:11434` (local only, not for Vercel)

Model names can be changed with `GEMINI_MODEL`, `OPENAI_MODEL`, `OLLAMA_MODEL`.

## Deploy to Vercel

1. Push this folder to a GitHub repository (the `.gitignore` already keeps `.env` and `data/` out).
2. On https://vercel.com choose **Add New, Project** and import the repo.
3. Under **Environment Variables** add `AI_PROVIDER` and `GEMINI_API_KEY` (or your provider's key).
4. Deploy and copy the live link.

**Data storage note:** items are stored in a JSON file per browser (`data/pantry.json` locally). Vercel only allows temporary writes, so the live site can reset data after a while. This is fine for a demo. For permanent storage, replace `lib/store.js` with Supabase, MongoDB or Postgres; the API routes and UI do not change.

## Screenshots to submit

Take these on the deployed site: Home, Pantry list, Add item (with errors shown), Smart add result, Recipes result, and a phone-width view.

## Project structure

```
app/            pages and API routes (App Router)
components/     reusable UI
context/        PantryContext (global state)
lib/            validation, dates, API client, AI helper, storage
```
