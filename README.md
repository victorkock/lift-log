# Lift log
Offline workout tracker. Plain HTML/JS, no dependencies, no network calls.

## Install and run
Needs Python 3. In this folder: `python3 -m http.server 8000`, then open http://localhost:8000.
Always use the same address and browser: data belongs to that pair.
After the first visit it works offline on that computer.

## Phone
Offline install needs HTTPS. Put these files on any HTTPS static host, open it, then "Add to Home Screen".
The host serves only the code; your data stays on the phone. A plain http:// LAN address will not work offline.

## Backup
More > Export backup (JSON). Import replaces all data after confirmation. Do this regularly: clearing browser data deletes the log.

## Architecture
logic.js: plan template, volume, progression. app.js: screens and IndexedDB. sw.js: offline cache (change `lift-v1` after editing code).
Data is one IndexedDB record: profile, plan, sessions (each a snapshot of exercises and sets), body, protein.
Records are calculated from sessions, so plan edits never alter history.

## Test
`node test.js` covers progression logic and the template. Check by hand: saving, backup/restore, offline, phone layout.
