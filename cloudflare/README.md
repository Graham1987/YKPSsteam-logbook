# STEAM Logbook — Cloudflare integration (development only)

This directory defines the proposed cloud backend. The current `index.html` remains unchanged, and `main` remains the production GitHub Pages branch.

## Deployment gates

1. Test Cloudflare availability from the school network without VPN.
2. Obtain institutional approval for overseas processing of identifiable student information.
3. Build authentication, role-based access control, and per-student access restrictions before enabling student submissions.
4. Create a D1 database using migrations, plus private R2 storage for uploaded evidence; never expose R2 bucket contents publicly.
5. Preserve browser-local saving and exports for offline use. Queue and reconcile changes when reconnecting; never overwrite a newer submission silently.
6. Use synthetic student records for integration and load testing.
7. Test backups, restore, race conditions and interrupted sessions before enabling production sync.
8. Publish only after explicit verification, using a separate development deployment.

## Architecture

- Existing web interface: unchanged until backwards-compatible API adapter is validated.
- Cloudflare Worker: authenticated JSON endpoints for profiles, classes, units, submissions, feedback and exports.
- D1: relational metadata, revisions, audit trail, per-student ownership and teacher permissions.
- R2 (optional): private evidence objects with server-authorised access.
- No Firebase or paid AI API dependencies.

## Privacy defaults

No student names, school IDs, passwords, access tokens, personal data or submissions are committed to GitHub. Keep all production credentials in Cloudflare secrets. Use the smallest possible student data set; do not sync identifiable information until the school signs off.

## Existing baseline

`main` baseline commit: `96a3ef87bd7192f8cd498df7b850f8345795e9cd` (2026-12-03). The initial integration branch has the exact same `index.html`.
