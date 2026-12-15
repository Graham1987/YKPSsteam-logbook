# YKPS STEAM Logbook development storage

## Release boundary

The original Pages app and database probe at f62ef6e had no cloud portfolio store.
Student drafts use IndexedDB ykps_logbook_v2 / portfolios with a class, lower-case student name and project key. Older drafts can also come from ykps_student_vault. The teacher's ykps_subs, assessment database, PIN settings, HTML backups and OneDrive workflow stay separate. A different domain has different browser storage. Move older work between domains via the original HTML backup and Recover saved work.

Cloud writes default to disabled. Keep real student work offline until school approval for overseas processing, school network testing, abuse controls and restore verification. Do not enable on main or use real data for development.

For an approved development rollout, apply cloudflare/migrations/0002_portfolios.sql once to ykps-steam-logbook-dev in D1. Keep the Pages binding DB and set PORTFOLIO_SYNC to enabled in the intended deployment environment. Redeploy the development branch. Removing this variable and redeploying suspends the API without deleting data. The migration adds two tables and a retention trigger. It does not modify integration_probe. GitHub Pages alone cannot run the API.

## Student use

- Enter the existing PIN and open a project. Previously saved PIN drafts are encrypted in place on first successful unlock. A strong, unique PIN is important. Short PINs remain vulnerable to guessing by someone with device access.
- Wait for Cloud saved. Keep the private recovery code from My project separately from the PIN. There is one code per project. No email, account setup, roster lookup or analytics is involved.
- On another browser, choose Recover saved work, then Recover from cloud. Enter the code, leave version blank for latest or enter one of the last three cloud revision numbers, then enter the PIN. Review the project and date before accepting. Opening an empty same-name project on another device creates an independent draft.
- On conflict the app keeps local edits and stops writes to that cloud history. Download a local HTML copy, then recover the desired cloud version. A replacement also initiates an HTML download. Verify the downloaded file before discarding any device copy. There is no automatic merge.
- Keep conventional HTML backups private. Their PIN prompt does not encrypt the file. Lost credentials cannot be reset by a teacher for encrypted drafts. Original teacher submission records, legacy localStorage data, class, name and project keys are not encrypted by this feature.
- Offline reopening needs a previous successful service worker installation on the root HTTPS site. Local saves continue offline. Pending writes resume on reconnect or after PIN unlock on the same browser. Clearing browser data destroys unsynced drafts. A different device needs the last successful cloud save or an exported backup.

## Storage and limits

AES-GCM encrypts the draft and recovery code locally under a PIN-derived key (PBKDF2-SHA256, 600,000 iterations). The browser compresses the whole portfolio including embedded photographs and encrypts it under a separate key derived from the random 128-bit project code and PIN hash. The server selects a single namespace using a SHA-256 digest of the bearer credential. Keep Authorization headers out of logs. The server never needs a student name, PIN or decryption key. The bearer grants read/write within that namespace. New random namespaces can be created by anyone with access to the enabled endpoint. Restrict creation traffic at the school perimeter or with Cloudflare rate limits before enabling broadly.

A conditional D1 batch inserts the next version in 1 MiB blocks. The composite primary key prevents concurrent writes to the same version. The last three versions are rolling backups in the same database. Use separate HTML backups for long-term retention. Cloud saves are debounced five seconds and capped at 8 MiB after compression and encryption. Large drafts remain local. At the cap three versions need about 24 MiB per project plus database overhead. Check D1 database size, request, CPU and row quotas before rollout. Keep the account on Free and monitor actual usage. Free quotas can stop sync. No R2 or paid service is required.

Individual downloads use Shanghai time and a browser-local counter per project. Downloads within a second advance the filename clock one second. Clearing localStorage resets the counter. Cloud revisions are independent. The actual student downloads remain HTML. Teacher group exports keep their original JSON and CSV formats.

## Verification

Use a disposable local Pages/Workers emulator with a local DB binding, the migration above and PORTFOLIO_SYNC enabled at localhost port 8788. Run from the repository root with Node 24, Python Playwright and Chromium installed.

    node tests/filenames.mjs
    node tests/api.mjs
    python tests/browser.py

The tests use fictional work only. The browser test suppresses external OneDrive navigation. Keep the encrypted-draft reader when rolling back the UI. The original build cannot read encrypted rows and could overwrite them.
