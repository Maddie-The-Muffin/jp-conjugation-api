# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Two parts, each with its own `package.json` and lockfile:
- **API** (repo root): Express 5 + TypeScript. Looks up a Japanese verb in Postgres and returns it with its conjugations ("tenses"). Tests use Vitest + supertest.
- **Katsuyou Dojo** (`client/`): React 19 + Vite + Tailwind conjugation quizzer built on the API. Tests use Vitest + React Testing Library, plus Playwright end-to-end tests.

`shared/types.ts` holds the types both sides use (`VerbDefinition`, `VerbResult`, `Tenses`, `tenseNames`, `VerbType`).

`docs/implementation-plan.md` (gitignored) is the frontend's task-by-task plan; a `[HERE]` marker shows the current task. As of 2026-12-30, Phases 0-11 are done and Phase 12 (final verification) is next. The user is writing the frontend code themselves as a learning project, so default to guidance and review unless asked to implement.

## Commands

### API (repo root)

- `npm run dev` / `npm start` — both run `node src/index.ts` (Node runs the TypeScript directly via type stripping; there is no build step). Serves on port 3000.
- `npm test` — runs `vitest --typecheck`. This starts in **watch mode**; use `npx vitest run --typecheck` for a single CI-style run.
- Single test: `npx vitest run -t "Verb miru is found"` (by name) or `npx vitest run test/app.test.ts`.
- `npm run tenseTest` (`vitest app.test.ts`, DB-backed) and `npm run kanaTest` (`vitest hiraganaToRomaji.test.ts`, pure unit test, no DB needed) are watch-mode shortcuts for each test file.
- Typecheck only: `npx tsc` (`noEmit` is set in tsconfig).
- DB setup (manual, no migration tool): apply `db/schema.sql` then `db/seed.sql` with `psql`. The seed file starts with a psql-only `\encoding UTF8`, so it must be run through `psql`, not `pg`.

### Client (run in `client/`)

- `npm run dev` — Vite on port 5173, proxying `/verbs`, `/frontend` and `/quiz/verbs` to the API on port 3000 (a new API path needs a proxy entry in `client/vite.config.ts`). `npm run dev:all` in the root starts both servers.
- `npx vitest run` — unit and component tests once (`npm test` is watch mode).
- `npm run test:e2e` — Playwright, Chromium only. Starts the API and Vite itself, or reuses them if already running; Postgres must be running and seeded. `npx playwright test --ui` for debugging. Browser install: `npx playwright install chromium`.
- `npm run lint`, `npm run build` (`tsc -b` + `vite build`).
- Don't run lint and Playwright at the same time: Playwright deletes `test-results/` while ESLint scans it, and ESLint crashes.

### CI

`.github/workflows/ci.yml` runs on pull requests and pushes to `master`: API typecheck and tests, then client lint, unit tests, build and e2e tests, all in one job so they share the seeded Postgres service. The Playwright report is uploaded as an artifact on failure.

## Environment

- `DATABASE_URL` is read from `.env` (dev) via `dotenv` in `db/db.ts`. Tests load `.env.test` instead through `loadEnv` in `vitest.config.ts`. Both files are gitignored.
- API tests are **integration tests against a real Postgres database** (there is no mocking), so the test DB must be running and seeded. `fileParallelism` is disabled because test files share that DB, and `afterAll` calls `pool.end()`.

## Architecture

Request flow for `GET /verbs/:id` (`src/app.ts`):
1. Query `verbs` by the column named in `?searchMode=` (`verb`, `verbHiragana`, or `verbRomaji`; defaults to romaji). The column name is interpolated into the SQL string rather than parameterized, so only the value is safe from injection — validate `searchMode` against an allowlist if touching this.
2. `toVerbQueryResult` (`src/format.ts`) maps the raw row (`VerbSchema`) to `VerbDefinition`.
3. `toVerbFinalResult` adds `tenses` via `getTenses` (`src/tenses.ts`).
4. Response is always an **array** of `VerbResult` since one reading can match several verbs (e.g. かえる).

`GET /verbs` returns every row, unconverted. `GET /quiz/verbs` returns every verb with its tenses (`VerbResult[]`, 404 if there are none); it is the client's only request.

### Conjugation engine

- `src/tenses.ts` — `getTenses` builds the `Tenses` object (17 forms: past, negative, pastNegative, te, negativeTe, volitional, politePresent/Past/Negative/PastNegative/Volitional, tai, causative, passive, command, potential, conditional). Each form has a `getXForm` function that dispatches on `VerbDefinition.type` and hard-codes the irregular exceptions.
- `lib/tenseHelpers.ts` — the shared helpers those functions call (godan ending tables as `Record<string, string>`, `getIchidanConjugation`, `getVerbStem`, `getMasuForms`, `getGodanEForms`, etc.). Helpers build results via `concatEnding` / `getNewVerbEndings` (chop the last kana, append a new ending, derive romaji with `hiraganaToRomaji`).
- `lib/hiraganaToRomaji.ts` — hiragana → romaji converter, returns `{ result, error }`.
- Every conjugation returns a `TenseResult` (`{ tenses: TenseInfo | null, error: string | null }`) rather than throwing; errors propagate through derived forms (past-negative, te and negative-te are derived from the `TenseResult` of past/negative via `getPastNegTense`, `teConverter`, `getNegTeTense`).
- `getGodanEForms(verb, "command" | "potential" | "conditional")` shares the e-row shift for those three godan forms.
- Exceptions currently hard-coded: `する`, `来る` (all forms; irregulars not in that list return an error), `行く` (past), `ある` (negative → `ない`), `くれる` (command → `くれ`). Potential of `する` is `出来る`.

Things that are easy to trip over:
- **Column casing:** `db/schema.sql` creates columns unquoted (`verbHiragana`), so Postgres lowercases them. Rows come back as `verbhiragana`/`verbromaji` (`VerbSchema`), and `toVerbQueryResult` is what restores camelCase (`VerbDefinition`). Keep the two interfaces and that mapper in sync with the schema.
- **Adding a tense:** add the name to `tenseNames` and the `Tenses` interface in `shared/types.ts`, add a `getXForm` + entry in `getTenses` (`src/tenses.ts`), and add a `describe` block calling `verbTestSuite("<name>")` in `test/app.test.ts` — which requires an expected value for that form in every `TestVerb` fixture (one per godan ending, ichidan eru/iru, `する`, `来る`). The client also needs the new name in `client/data/labels.ts` (`tenseLabels`, `tenseOrder`), `client/data/conjugationInfo.ts` and the fixtures in `client/src/test/verbs.ts`.
- Verb conjugation data is Japanese strings (kanji, hiragana, romaji triple in `TenseInfo`); conjugation logic keys off `VerbDefinition.type` (`godan` | `ichidan` | `irregular`).
- Imports use explicit `.ts` extensions (`rewriteRelativeImportExtensions`, `erasableSyntaxOnly` — so no enums/namespaces/parameter properties).

### Client

- `client/src/App.tsx` owns all state: `isLoading`, `error`, the verbs and the quiz options. It fetches once through `getVerbs` (`client/hooks/fetchVerbs.ts`), which returns the verbs or an error message string and never throws. `Quizzer` and `OptionsPanel` only render once verbs have loaded.
- The effect in `App` ignores aborted requests. StrictMode runs effects twice in dev and cancels the first request, which would otherwise show up as an error.
- `Quizzer` is remounted through its `key` whenever the selected tenses or classes change; that is what replaces the current question.
- `client/lib/quiz.ts` has the pure quiz logic. Components are in `client/components/`, labels and conjugation rules in `client/data/`.
- **Import extensions:** files imported from `client/e2e/` are also typechecked by `tsconfig.node.json` (`nodenext`), so they and everything they import need explicit `.ts` extensions or `npm run build` fails.

### Client tests

- `client/src/test/` — Vitest + jsdom. `setup.ts` fakes `showModal`/`close`, which jsdom lacks. `components.test.tsx` mocks `getVerbs`, so tests rendering `<App />` must wait for the options with `findBy...`.
- `client/e2e/` — `smoke.spec.ts` uses the real API and database. `quiz`, `options` and `api-failure` replace `/quiz/verbs` with `page.route()`, set up before `page.goto()`, to make the random questions predictable. They reuse the fixtures in `client/src/test/verbs.ts`.
- Playwright matches names by case-insensitive substring: use `exact: true` for tense names ("Negative" also matches "Past Negative"), and "Correct!" with the `!` ("Correct" also matches "Incorrect").

## Known gaps

The past/negative/past-negative/te/polite/tai/volitional/causative/passive/command/potential/conditional forms are all wired up in `getTenses` and covered by `test/app.test.ts`. Remaining rough edges:
- Godan verbs that are irregular beyond `行く`/`ある` (e.g. ござる, いらっしゃる — see the todo in `getVerbStem`) are not handled; `行く` is only special-cased for past (and therefore te) — `getTeForm` goes through `getPastTense`.
- Test cases for exception verbs (行く, ある, くれる) are still todo/commented out in `test/app.test.ts`.
- `fetchRandomQuestion` can repeat the last question.
- The app name is inconsistent: "Katsuyo Dojo" in the `<h1>` (`App.tsx`), "Katsuyou Dojo" in the tab title (`client/index.html`).
- The conjugation rules in `client/data/conjugationInfo.ts` and the privacy text in `Footer.tsx` are placeholders. The client is mostly unstyled.
- `docs/TODO.md` (gitignored along with `docs/`) holds the backlog: verb guesser for verbs not in the DB, splitting test fixtures into their own file, rate limiting, more seed verbs.
