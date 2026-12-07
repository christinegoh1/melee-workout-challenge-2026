# Texas Melee Winter Challenge 2026–27

Six customizable squads (3–5 players), four weeks, and a shared fitness leaderboard. Runs December 14, 2026 through January 10, 2027, inclusive, using America/Chicago dates.

## Local preview
Open `public/index.html` directly from your computer. It works without dependencies and uses local browser storage. This mode is only for individual preview; entries do not sync. The official challenge begins December 14, so logging is disabled before then. Names are placeholders. The included Longhorn disc logo is the supplied team artwork; no external logo service is used.

## Deploy to GitHub and Vercel
1. Create a GitHub repository (private recommended). Upload the contents of this folder, not the outer ZIP. The repository root should contain `api`, `lib`, `public`, `package.json`, `vercel.json` and this README.
2. At https://vercel.com/new import the repository. Use the **Other** framework preset if prompted. Root directory is the repository root, output directory is `public`, and no build step is necessary. `vercel.json` supplies these settings.
3. Create an Upstash Redis database at https://console.upstash.com/ or via the Vercel Marketplace. Use a dedicated database for this challenge. Copy its REST URL and REST token.
4. Under Vercel project Settings → Environment Variables, add the following to Production:
   - `UPSTASH_REDIS_REST_URL` — Redis REST endpoint
   - `UPSTASH_REDIS_REST_TOKEN` — write-capable REST token (secret)
   - `ADMIN_PIN` — a strong, randomly generated admin passphrase (secret)
   Never commit these secrets to GitHub. If enabling preview environments, use a separate Redis database for previews so tests cannot modify the live challenge.
5. Deploy or redeploy after adding the variables. Open the generated Vercel URL. Verify the notice says **Shared server**. If it says the database is unavailable, correct the variables and redeploy; the site will not accept unsynced submissions.
6. Open Manage, replace the six placeholder rosters with real player names before December 14, choose a squad name and emoji or upload a PNG/JPEG/WebP logo, enter the admin PIN and save. Rosters lock on December 14. Squad identity can still be edited with the admin PIN.
7. Verify another browser shows the same rosters. Share the Vercel URL privately with teammates. No further deployment is needed for ordinary workouts or squad edits.

## Scoring
- One qualifying activity per player per calendar day; one point if the weekly category cap has not been reached. A qualifying workout must last at least 30 minutes, except rest.
- High intensity, cardio, movement and strength each cap at 2 per week. Frisbee caps at 7. Active recovery and rest each cap at 1. Caps reset every Monday. A capped activity may be recorded for zero points.
- The official squad score is total earned points divided by all registered players, including zero-point players. Rank by unrounded average, display two decimals, and give tied scores equal rank. Progress is measured against 7 points per player each week or 28 overall. Total points are shown but do not determine rankings.
- Logging past challenge dates remains permitted after Jan 10; no activity dates outside the challenge or in the future are accepted. Admins can agree on a separate submission deadline if desired.

## Shared storage and permissions
The Vercel API validates submissions and writes the roster/log state to Redis with an atomic compare-and-set retry, to prevent concurrent workout submissions from overwriting one another. The browser recalculates points and refreshes the shared state periodically. Admin settings and clearing logs are protected by the server-side admin PIN; clearing is disabled after the challenge starts. Player logging is an honor system: anybody who has the site URL can select any roster name and edit/delete a workout. There is no individual login, private workout visibility, or access-control gate. Share the URL only with consenting teammates; use Vercel access protection or add authentication if stronger privacy is needed. Do not enter sensitive health information. Export CSV from Manage to retain a backup. Use a new database for a new challenge.

## Workout photos and Melee Workout Photos
Players may attach one optional image per workout. The browser resizes photos to at most 1000 pixels on the longest side and re-encodes to JPEG (removing original EXIF metadata, including GPS information). It accepts decodable JPG, PNG, WebP and browser-supported HEIC/HEIF files up to 20 MB, then compresses them to at most 250,000 characters of base64 data. Photos never earn points. Editing an existing workout retains its image unless replaced or removed. Deleting a workout also deletes its associated photo. The Photo feed tab shows everyone’s photos, with squad and week filters and click-to-enlarge viewing.

Hosted images use separate Redis keys and the `/api/photo` endpoint; workout state contains only photo IDs, not image bytes. Photo writes and removal are included in the same compare-and-set Lua operation as workout changes. The existing Redis URL and token work without new environment variables. Budget for storage: up to 840 photos at the size cap would consume approximately 210 MB of encoded image data, plus roster/log data. Check the database plan’s storage and request quotas; actual consumption depends on how many photos are posted and their compressed sizes. Local preview uses browser local storage, which can fill after a number of images; the hosted version does not use that quota.

**Privacy:** This is an honor-system site, not a private social network. Anyone with access to the URL may see all submitted photos and select any player to edit/delete their entries. Use an access-controlled deployment or add individual authentication if this is not acceptable. Share only images that you and the people pictured consent to share. Deleted image keys are removed from live storage; copies in backups or on someone’s device may remain. CSV exports do not include photo files.

## Tests
`npm test` exercises backend date checks, duplicate entries, settings authorization, and roster locking. The HTML contains no dependencies. Browser preview was exercised with injected HTML, simulated local storage and a simulated challenge date (the runtime blocked file navigation), including photo upload, filters, enlargement, edit retention and removal. Backend unit tests include photo validation and metadata changes. The Redis photo transaction and endpoint have not been tested against a live database. The real Vercel/Upstash deployment has not been tested with live credentials.

## References
- https://vercel.com/docs/git/vercel-for-github
- https://vercel.com/docs/environment-variables
- https://upstash.com/docs/redis/features/restapi


## Leaderboard race
The homepage race shows six logo markers, ranked by average points per rostered player. The finish line is 28 points overall or 7 in weekly view. The period selector controls the race, totals, and team breakdown together.

## December update

The home race opens on the current challenge week. Rules are available in a modal. Workout date selection uses a native calendar; submissions remain restricted to elapsed challenge dates including today. Before the challenge starts, players can browse all 28 dates but cannot submit. Images can be pasted with Ctrl+V or Command+V or selected as files. Clipboard reading may require browser permission; regular paste and file upload are fallbacks.

Automatic rest is a derived entry: every missing completed challenge day is displayed as Rest using Central time, with the existing one-point weekly rest cap. No cron job, Redis writes, or data migration is required. A manual workout overrides the derived entry and scores recalculate. Deleting a manual entry on a past day exposes automatic rest again. Manual-entry counters exclude automatic rest; CSV exports include it with a Source column.

Manage is gated by server verification of ADMIN_PIN, and the PIN is retained only in memory until leaving Manage, locking it, or refreshing. Writes still require PIN validation. This does not add individual accounts or restrict public roster/workout/photo visibility. No environment variables or Redis keys change. Update public/index.html, api/action.js, lib/store.js together; test.js is optional for local tests.

## Layout and activity labels update
The race week selector and period toggle share a row, and the compact rules dialog has a fixed close header. New activity labels are accepted by the backend; historical labels remain valid and retain their original category. Database keys and scoring limits are unchanged.

### Photo categories and captions
Photo metadata appears after attaching a photo. The category defaults to the workout category, with an independent override (including Other); captions are optional and limited to 300 characters. The gallery filters by team, week, and photo category. Existing photos use the workout category if no photo category is saved. Editing a workout preserves its photo and allows its metadata to change. Removing a photo clears its metadata. The existing Redis key and photo storage format are unchanged; metadata is stored alongside the log. This does not affect scoring. Deploy `public/index.html` and `lib/store.js` together; `test.js` includes metadata regression tests.
