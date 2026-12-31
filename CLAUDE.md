# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Express 5 + TypeScript API that looks up a Japanese verb in Postgres and returns it with its conjugations ("tenses"). Tests use Vitest + supertest.

## Commands

- `npm run dev` / `npm start` — both run `node src/index.ts` (Node runs the TypeScript directly via type stripping; there is no build step). Serves on port 3000.
- `npm test` — runs `vitest --typecheck`. This starts in **watch mode**; use `npx vitest run --typecheck` for a single CI-style run.
- Single test: `npx vitest run -t "Verb miru is found"` (by name) or `npx vitest run test/app.test.ts`.
- `npm run tenseTest` (`vitest app.test.ts`, DB-backed) and `npm run kanaTest` (`vitest hiraganaToRomaji.test.ts`, pure unit test, no DB needed) are watch-mode shortcuts for each test file.
- Typecheck only: `npx tsc` (`noEmit` is set in tsconfig).
- DB setup (manual, no migration tool): apply `db/schema.sql` then `db/seed.sql` with `psql`. The seed file starts with a psql-only `\encoding UTF8`, so it must be run through `psql`, not `pg`.

## Environment

- `DATABASE_URL` is read from `.env` (dev) via `dotenv` in `db/db.ts`. Tests load `.env.test` instead through `loadEnv` in `vitest.config.ts`. Both files are gitignored.
- Tests are **integration tests against a real Postgres database** (there is no mocking), so the test DB must be running and seeded. `fileParallelism` is disabled because test files share that DB, and `afterAll` calls `pool.end()`.

## Architecture

Request flow for `GET /verbs/:id` (`src/app.ts`):
1. Query `verbs` by the column named in `?searchMode=` (`verb`, `verbHiragana`, or `verbRomaji`; defaults to romaji). The column name is interpolated into the SQL string rather than parameterized, so only the value is safe from injection — validate `searchMode` against an allowlist if touching this.
2. `toVerbQueryResult` (`src/format.ts`) maps the raw row (`VerbSchema`) to `VerbDefinition`.
3. `toVerbFinalResult` adds `tenses` via `getTenses` (`src/tenses.ts`).
4. Response is always an **array** of `VerbResult` since one reading can match several verbs (e.g. かえる).

`GET /verbs` returns every row, unconverted.

### Conjugation engine

- `src/tenses.ts` — `getTenses` builds the `Tenses` object (17 forms: past, negative, pastNegative, te, negativeTe, volitional, politePresent/Past/Negative/PastNegative/Volitional, tai, causative, passive, command, potential, conditional). Each form has a `getXForm` function that dispatches on `VerbDefinition.type` and hard-codes the irregular exceptions.
- `lib/tenseHelpers.ts` — the shared helpers those functions call (godan ending tables as `Record<string, string>`, `getIchidanConjugation`, `getVerbStem`, `getMasuForms`, `getGodanEForms`, etc.). Helpers build results via `concatEnding` / `getNewVerbEndings` (chop the last kana, append a new ending, derive romaji with `hiraganaToRomaji`).
- `lib/hiraganaToRomaji.ts` — hiragana → romaji converter, returns `{ result, error }`.
- Every conjugation returns a `TenseResult` (`{ tenses: TenseInfo | null, error: string | null }`) rather than throwing; errors propagate through derived forms (past-negative, te and negative-te are derived from the `TenseResult` of past/negative via `getPastNegTense`, `teConverter`, `getNegTeTense`).
- `getGodanEForms(verb, "command" | "potential" | "conditional")` shares the e-row shift for those three godan forms.
- Exceptions currently hard-coded: `する`, `来る` (all forms; irregulars not in that list return an error), `行く` (past), `ある` (negative → `ない`), `くれる` (command → `くれ`). Potential of `する` is `出来る`.

Things that are easy to trip over:
- **Column casing:** `db/schema.sql` creates columns unquoted (`verbHiragana`), so Postgres lowercases them. Rows come back as `verbhiragana`/`verbromaji` (`VerbSchema`), and `toVerbQueryResult` is what restores camelCase (`VerbDefinition`). Keep the two interfaces and that mapper in sync with the schema.
- **Adding a tense:** add the name to `tenseNames` and the `Tenses` interface in `src/format.ts`, add a `getXForm` + entry in `getTenses` (`src/tenses.ts`), and add a `describe` block calling `verbTestSuite("<name>")` in `test/app.test.ts` — which requires an expected value for that form in every `TestVerb` fixture (one per godan ending, ichidan eru/iru, `する`, `来る`).
- **Circular imports:** `src/format.ts` ↔ `src/tenses.ts`, and `lib/tenseHelpers.ts` imports types from `src/format.ts` (type-only in that direction).
- Verb conjugation data is Japanese strings (kanji, hiragana, romaji triple in `TenseInfo`); conjugation logic keys off `VerbDefinition.type` (`godan` | `ichidan` | `irregular`).
- Imports use explicit `.ts` extensions (`rewriteRelativeImportExtensions`, `erasableSyntaxOnly` — so no enums/namespaces/parameter properties).

## Known gaps

The past/negative/past-negative/te/polite/tai/volitional/causative/passive/command/potential/conditional forms are all wired up in `getTenses` and covered by `test/app.test.ts`. Remaining rough edges:
- Godan verbs that are irregular beyond `行く`/`ある` (e.g. ござる, いらっしゃる — see the todo in `getVerbStem`) are not handled; `行く` is only special-cased for past (and therefore te) — `getTeForm` goes through `getPastTense`.
- Test cases for exception verbs (行く, ある, くれる) are still todo/commented out in `test/app.test.ts`.
- `src/data.ts` is a stub (just imports). `docs/TODO.md` (gitignored along with `docs/`) holds the backlog: verb guesser for verbs not in the DB, splitting test fixtures into their own file, rate limiting, more seed verbs.
