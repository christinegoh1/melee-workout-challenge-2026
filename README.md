# Melee Fitness Challenge 2026–27

Complete website, with flexible 14-point weekly and 28-point overall scoring. Challenge dates: December 14, 2026–January 10, 2027 (inclusive, America/Chicago).

## Updating an existing deployment

Copy the project files into the existing repository, preserving its `.git` directory and any local environment files. For this update (from the five-photo version or later), replace `public/index.html`, `lib/store.js`, `test.js`, and `README.md`. This update groups all photos from one workout into a single gallery post, with a swipeable carousel, desktop arrows, and a photo counter. It also makes the 7-point weekly goal visible in personal progress and the leaderboard, while keeping the 14-point weekly and 28-point overall maximums unchanged. It also includes the prior multiple-workout update (different activities have separate entries and photos; two different eligible activities may earn points per day). If earlier updates were skipped, copy all the included project files. Do not change the existing Redis database or environment variables. From the repository root, run `npm test`, review `git status`, then stage the changed files, commit, and push to the production branch (master in the original Melee repository). Check Vercel Deployments for the new commit. If automatic deployments fail, create a new deployment from the current production branch rather than redeploying an old commit.

## Initial deployment (only if starting from scratch)

- Import the GitHub repository into Vercel. The included vercel.json configures a static public directory with serverless API functions. Node.js 22 is specified in package.json.
- Create an Upstash Redis database and set the production environment variables `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (write-capable), and `ADMIN_PIN` in Vercel. Never commit secrets to GitHub. Use a separate database for any testing deployment.
- Deploy, unlock Manage with the admin PIN, and configure the six teams and rosters before December 14. Rosters lock when the challenge starts. Team identities can still be edited. Confirm saved rosters appear on a second device before sharing the production URL.

## Scoring

- Each active workout must last at least 15 minutes. Rest has no duration minimum.
- Throwing for just 15 minutes earns 1 point! You can earn up to 7 points per week by throwing for at least 15 minutes every day. A second different activity on the same day can earn another point, whether or not you throw. Earn up to two points per day and 14 points per week. The overall challenge is capped at 28 points per player, so you have the flexibility to make up for missed days during busy weeks or holiday travel.
- Log any number of different activities on a date, including more than two. Each activity type can have one entry per person per day; combine same-activity sessions by updating its duration and photos. An eligible activity earns one point up to the two-point daily maximum. Throwing is prioritized when eligible, followed by other activities in log order; additional or category-capped entries stay in the history at zero points. Count genuinely separate activities, not pieces of the same workout. Rest cannot be combined with active activities on the same date.
- Weekly category caps: High Intensity 2, Cardio Focused 2, Movement Focused 2, Strength Focused 3 (including PT), Frisbee Skills 7, Recovery 1, Non-Active Recovery 1. Caps reset Monday. Activities over a cap can be recorded for zero additional points.
- Weekly goal 7 points (a progress benchmark); weekly maximum 14; entire challenge maximum 28 points per player. The weekly personal and team progress bars fill at 7; bonus points remain visible, and the race continues to 14 with a goal marker at 7. The overall race is unchanged. Points are credited in date order across all four weeks, and the weekly leaderboard and personal history show those credited points. Logging after the overall cap is allowed for zero additional points. Editing earlier dates may redistribute credit between weeks. Teams are ranked by total points divided by all registered players, including players with zero points.
- Missing completed challenge dates are treated as automatic rest, subject to the weekly rest cap. A manually logged activity replaces derived rest for that date. No scheduled job or database migration is required.

## Photos and administration

Each activity can have up to five optional photos and one shared caption (up to 300 characters). Photos inherit the workout category, do not affect scoring, and appear in the shared gallery. Upload multiple images at once or paste them individually. Edit a workout to add or remove individual photos. Existing single-photo workouts remain compatible. The gallery filters by team, week and workout category. Each workout with photos appears once; swipe horizontally on the image or use the arrows to browse multiple photos. Tap or click any photo to enlarge it. Single-photo and previously saved workouts still work. The database key and separate photo storage format are unchanged; new logs store a list of photo IDs while retaining the first ID for compatibility.

Manage is gated by the server-verified admin PIN. The rest of the website is an honor system, not a private social network: anyone with access to the URL can view photos and roster information and select a player's name to edit or delete workouts. Share the URL privately and upload only photos everyone pictured consents to share. Stronger privacy requires individual authentication or deployment access protection. Monitor database storage quotas as photos accumulate.

## Testing

`npm test` runs local backend validation and frontend scoring regression tests. Open `public/index.html` directly for a local-only preview (real challenge dates); local entries do not sync. Production requires the existing Vercel/Upstash configuration. The packaged code was assembled from the previous complete project; the live database and deployment were not tested during packaging.
