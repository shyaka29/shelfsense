# ShelfSense

ShelfSense is a private, offline-first household inventory app. It helps track quantities and best-before dates, surfaces items to use soon, and supports JSON backup and restore. Inventory data stays in browser storage; the app makes no account or network requests except loading its static files.

## Run locally

Serve this directory with any static web server and open its address in a modern browser. Service-worker offline caching requires `localhost` or HTTPS. Opening `index.html` directly still works for basic inventory use, but browser security can disable the service worker.

## Current scope

- Add, search, filter, consume, and remove inventory items
- Expiry status summaries and date sorting
- Local browser storage with JSON import/export
- Responsive layout and offline application shell
- Strict calendar-date validation for imported records
- Cross-tab inventory updates

Run checks with `node --check app.js`, `node --check core.js`, `node --check sw.js`, and `node --test tests/*.test.js`.

## Data and deployment limits

Inventory data is stored unencrypted in the browser profile and is not synced. Export a backup before clearing browser data. This app is a personal local tracker, not a food-safety system; best-before dates are not a guarantee that food is safe or unsafe to eat.

## Project status and roadmap

- Replace the browser confirm dialog with an accessible undo flow
- Add unit-aware quantity updates and optional storage locations
- Improve import conflict review and validate backup versions
- Add keyboard navigation review and automated accessibility checks

This is an AI-assisted project under active development. Review and understand the code before presenting it as your work.

## License

No license has been selected yet. Ask the maintainer before redistributing or reusing this code.
