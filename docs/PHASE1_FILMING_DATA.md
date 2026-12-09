# Phase 1 — itinerary and filming data layer

Branch only. Not merged. Not on the live site. No interface changes.

## Architecture

The page that runs is `index.html`. It loads `app.js`, then `data/travel-companion-v1-shell.js`, then the Vietnam bank.

`app.js` owns user progress in `localStorage` under `sea2027-pwa-v2`. The shell reads that same `state` object. It does not have its own store.

`data/itinerary.json` is not the route the app shows. Its `stops` array is only the six country ids. Dates in that file are trip constraints (arrival 28 Jan 2027, Bangkok, TESOL, Central Asia, return to Cambodia). `journey-data.json` is a short home-screen summary. Neither is the experience catalogue.

Experiences come from the embedded `DATA` object, then `vietnam-live-v021.js` replaces the Vietnam cards from the locked bank. `data/hcm-v21-experiences.js` is the older approved Saigon list of 29 titles. The shell prefers the live bank when `vnBaseItems` exists.

Identity is `stableExperienceKey(country, destination, experience)`, shaped `exp:{country}:{destination-slug}:{experience-slug}`. The same save writes that key plus older keys (`canonicalKey`, `id-index`, and `hcm-{n}` for the first Vietnam stop). Title slugs change if a title is renamed. That is the hardening gap.

The planner is `scheduleModel`. It uses relative day numbers inside a 1, 2, 3 or custom stay. It drops anything rated pass, marked done, or marked skipped. There is no calendar date, no time window, and no filming record. `state.schedule` only stores `{status, day}` on the experience key.

Rankings live in `state.ratings`. On load, the shell wipes them once if `state.rankResetAt` is not already `2026-12-08`. This phase does not change that line and does not write `sea2027-pwa-v2`.

## Conflicts

- HCMC in the running app is a 5–7 day stay. The shooting schedule described outside the repo is 13 days, 5–17 February 2027. Those cannot be reconciled without the source document.
- `data/itinerary.json` has no HCMC day plan at all.
- Marking an experience done removes it from the proposed plan. A filming record must not live inside that filter.
- The service worker precache misses most scripts the page actually loads, including the shell. Offline use of a new module would need a later cache update. Not done here.
- Progress is one browser only. There is no sync between iPhone and MacBook.

## Schema

`data/filming/itinerary-model-v1.js` stores a separate document at `tc1-itinerary-v1`.

A session has a permanent id, country id, destination id, experience ids, a date, a time zone, a time window, a kind (`experience`, `transport`, `rest`, `editing`, or independent), fixed and protected flags, a travel status and a production status.

Filming hangs off the session id: project, purpose, angle, hook, shots, audio, interactions, lighting, equipment, permissions, notes, media. Each shot has its own id and its own done flag.

Sessions point at experience ids. They do not copy the experience.

## Migration

`migrate()` copies `sea2027-pwa-v2` into `tc1-user-backup-v1` first. It checks the original value is unchanged, then creates an empty itinerary store if one does not exist. It never reads ratings in order to rewrite them. A second call does not replace an existing store. The backup list is append-only, so a bad run can be restored by putting the snapshot back.

## HCMC import

Stopped. The approved 26 sessions were not in the repository and were not attached. See `data/filming/hcmc-import-status.json`. The 29 catalogue titles are listed there so matching can be done when the real schedule arrives. No shot list was generated.

## Files

- `data/filming/itinerary-model-v1.js`
- `data/filming/itinerary-model-v1.test.js`
- `data/filming/hcmc-import-status.json`
- `docs/PHASE1_FILMING_DATA.md`

`index.html`, the shell, `sw.js` and `main` were not changed.

## Tests

`node data/filming/itinerary-model-v1.test.js` checks unique ids, experience references, reschedule keeping shots, visited versus captured staying independent, protected slots, two sessions on one project, and a migration that leaves ratings intact.

## Limits

- Not loaded by the app, so nothing new appears in the PLAN tab. That is deliberate.
- No HCMC sessions until the shooting document is supplied.
- No offline-cache update and no cross-device sync.
- Experience ids still depend on the title slug.

## Phase 2

Put the real 26 sessions through this model and match them to the catalogue by hand. Only then add a Travel / Filming switch inside the existing PLAN tab. Do not add a tab, do not bump `rankResetAt`, and do not replace the shell.
