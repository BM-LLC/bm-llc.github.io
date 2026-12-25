# Barrington Music apps

One home for the apps: a front page, and one folder per app.

- `apps.js`: the list on the front page. Add an app's folder, then one line here.
- `rhodes/`: opens We Don't Need Rhodes at its first address, so saved games keep working.
- `cliper/`: the clipER video editor.
- `traveler/`: TravelER, the trip planner: a booking side and a day-by-day side.
- `the-er/`: The ER, the front page for the ER apps. Its own `apps.js` holds the list.
- `bricks/`, `art/`: shared pieces and posters.

Offline caches are shared by every app at this address, so each app's `sw.js` must only delete caches that start with its own name. Never add a `sw.js` at the top level.
