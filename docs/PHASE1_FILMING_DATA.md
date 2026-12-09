# Phase 1.1 — itinerary and filming data layer

Branch `filming-data-v1` only. Not merged. Not on the live site. No interface changes.

## What actually runs

`index.html` is the Travel Companion page. It does not load `app.js`.

Inside `index.html`, before the other scripts, an inline script defines `const DATA` (countries, destinations, experiences, trip constraints) and the live progress object. Progress is `localStorage['sea2027-v02']`. `save()` writes that key and swallows storage errors.

`app.js` still fetches `data/itinerary.json` into its own `DATA` and uses `localStorage['sea2027-pwa-v2']`. Nothing on the live page loads `app.js`. `journey.html`, `experience-swipe.html` and `saigon-v021.html` do not load it either. `sea2027-pwa-v2` is legacy. The backup still copies it if it is present, so an old browser is not ignored, but it is not the key the current page writes.

`data/itinerary.json` matches the inline trip constraints (arrival 28 Jan 2027, Bangkok, TESOL, Central Asia, return to Cambodia) and lists country ids under `stops`. The live page does not fetch it. It is not a day plan and not the experience catalogue.

`journey-data.json` is a home-screen stub. The live page does not read it.

Script order on `index.html` after the inline `DATA` block:

1. Leaflet, then the Vietnam bank and photo scripts, including `data/vietnam-live-v021.js` and `data/hcm-v21-experiences.js`
2. `data/vietnam-experience-content-v3.js`
3. `data/travel-companion-v1-shell.js`
4. Country carousel and the Cao Bằng notes

The shell reads the global `DATA`, `state` and `save`. For Vietnam, `getItems()` prefers `window.vnBaseItems` from the locked bank. The older 29-title list in `data/hcm-v21-experiences.js` is not what the shell shows while that function exists.

Experience identity in the shell is `stableExperienceKey`: `exp:{country}:{destination-slug}:{experience-slug}`. The same save also writes `canonicalKey`, `{country}-{destIndex}-{itemIndex}`, and `hcm-{itemIndex}` when the destination is the first Vietnam stop. A renamed title changes the slug. That gap is unchanged.

The relative-day planner is still the only planner on the page. `planState` stores `{status, day}` on `state.schedule`. `scheduleModel` fills 1, 2, 3 or custom days, three items a day, and drops anything rated pass, done or skipped. It has no calendar date and no filming record. On load the shell still clears `state.ratings` once if `rankResetAt` is not `2026-12-08`. This branch does not edit the shell, so it does not fire that reset and does not write `sea2027-v02`.

The service worker precache (`sea2027-v57-nozone`) does not include the shell or this module. Offline caching of the new store was not added.

## How the dated layer will sit beside the relative planner

It does not replace the planner in this phase. There is one future rule, not a second itinerary:

- The experience bank stays the catalogue.
- A session stores experience ids. It does not copy the experience.
- When a destination has sessions, the Plan tab should show those sessions and not also show `scheduleModel` for the same destination.
- Experiences with no session stay unscheduled in the bank.
- Moving a session changes its date. Ratings, shots and notes stay on the session and on `sea2027-v02`. They are not copied onto the day.

That Plan-tab switch is not built.

## Schema

`data/filming/itinerary-model-v1.js` stores version 2 at `tc1-itinerary-v1`.

Identifiers come from `crypto.randomUUID()` when the runtime has it, otherwise a v4-shaped fallback. Caller-supplied session, project and shot ids are accepted only when they are unique across the store.

A session has country, destination, experience ids, date or null, a time zone or null, a window, a kind (`experience`, `transport`, `rest`, `editing`, `independent`), `fixed`, `protected`, a travel status and a production status. Omitted time zones stay null. Nothing is defaulted to `Asia/Ho_Chi_Minh`. A version 1 record that already contains that zone is kept and marked `timeZoneAssumed`, because the old code wrote it for every session.

Experience ids are stored as references: `resolved`, `unresolved` or `unchecked`. `setCatalogue(ids)` is how the runtime bank is supplied. With no catalogue, references stay `unchecked` rather than looking valid. Unknown ids are kept and marked `unresolved`. They are not dropped and they are not treated as matches.

`fixed` means the session has a date and a start time and owns that clock. `protected` means fixed, plus an end time, and it cannot be rescheduled. Protected does not mean flexible. Flexible sessions may overlap each other, including when they have no clock time. A flexible or untimed session does not take a fixed or protected clock. Overlap checks are symmetric, so a protected session cannot be inserted on top of a fixed one either.

Filming points at one or more existing projects. A shot has its own id, a priority (`essential` or `optional`), a type (`a-roll`, `b-roll` or `audio`) and an orientation (`vertical`, `horizontal`, `both` or `audio-only`). Audio shots are audio-only. Capture follows essential shots only. Unchecking an essential shot moves `captured` and any later production status back to `planned` or `partially-captured`. Optional shots do not complete a session and do not unblock a contradictory status.

`source` keeps the shooting-sheet fields even though no sheet has been imported: `mediaFolder`, `lightingConditions`, `mapZone`, `logisticsNotes`. Rescheduling does not touch them.

`load` and `save` validate the store. Malformed JSON, an incompatible version, a bad date, a bad time zone, a bad window, a duplicate id, a missing project, or a production status that disagrees with the essential shots is rejected. The raw value is left in place.

## Backup, export, restore

`migrate` and `backup` copy `sea2027-v02`, `sea2027-pwa-v2` when present, and `tc1-itinerary-v1` into `tc1-user-backup-v1`. A new snapshot is written only when those bytes differ from the last snapshot. Migration does not replace an existing valid store. A second and third call do not add further snapshots.

`exportDocument` returns a versioned document. `restore` validates it, snapshots the current travel progress and store, then replaces only `tc1-itinerary-v1`. It does not write either travel-progress key. If the write throws, the previous values are left as they were.

## HCMC

Still blocked. The approved 26 sessions are not in the repository. No shot list was generated. See `data/filming/hcmc-import-status.json`.

## Files

- `data/filming/itinerary-model-v1.js`
- `data/filming/itinerary-model-v1.test.js`
- `data/filming/hcmc-import-status.json`
- `docs/PHASE1_FILMING_DATA.md`

`index.html`, the shell, `sw.js` and `main` were not changed.

## Tests

`node data/filming/itinerary-model-v1.test.js`

## Still not done

- No Plan-tab interface.
- No HCMC sessions until the shooting document is supplied.
- No service-worker update and no sync between phone and laptop.
- Experience ids still change if a title is renamed.
- The one-time rating clear in the shell is unchanged, because changing it would mean editing the live page.
