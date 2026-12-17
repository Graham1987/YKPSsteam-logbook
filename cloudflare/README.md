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

## Guided Edition 2.3

Use the development site root for students and /#teacher for staff. The fragment only opens sign-in. Teacher access requires a private browser passcode and a server-verified device. First use or expiry requires the existing TEACHER_RECOVERY_CODE. With no local passcode, use the reset form to set one. Device tokens are encrypted locally and expire after 30 days. Rotating the Cloudflare secret invalidates device access at the next check. Lock before leaving. Use a dedicated teacher browser profile. Legacy imports and manual feedback retain their local storage format. Private AI reviews use the same verified teacher sign-in. Older encrypted reviews require the original passphrase for a one-time import.

Submit creates a separate teacher-readable snapshot in D1. This copy uses Cloudflare storage encryption and is accessible to database administrators. Draft recovery remains separate. The inbox creates its tables on demand. It caps submissions at 8 MiB compressed, 16 MiB expanded, 50 distinct versions per portfolio credential and 192 MiB of compressed payloads overall. Monitor D1 and Workers limits. Keep the HTML backup and use the OneDrive upload if there is no receipt. Existing OneDrive uploads still require import. Counts use the local roster. Student names are self-reported.

AI evidence matching runs locally on English text and verified transcripts. It samples up to 72 excerpts and suggests quotations for review. Similarity is never converted into a grade. Generative drafts and automatic handwriting transcription require browser LanguageModel support. Confirm the source and reason for every score. No grades go to students through this feature.

The assets in teacher/model include the quantized Xenova/all-MiniLM-L6-v2 model and vocabulary at revision 751bff37182d3f1213fa05d7196b954e230abad9 (Apache 2.0, see LICENSE), and ONNX Runtime Web 1.20.1 (MIT, see ort-license). The SHA-256 digest of mini.onnx is afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1.

For teacher tests use a disposable local Pages instance on localhost port 8797 with the fictional binding from tests/inbox.py. Run python tests/inbox.py, python tests/teacher-recovery.py and MOCK_AI=1 python tests/private-review.py. Never use test credentials on a deployed site.

## Separate student address

Claim ykps-steam.netlify.app in the school-controlled Netlify account before enabling this origin on Cloudflare. Run `python cloudflare/student-site.py ../student-site` from the repository root with a fresh destination. Publish only that output directory. Repeat the build and publish when releasing student changes. Keep teacher sign-in and encrypted reviews on the original Cloudflare origin. Remove the student origin allowance before relinquishing the Netlify name.

Students moving browsers or addresses should first save a backup and record their existing cloud recovery code and PIN. Use Recover saved work on the new site. Local-only drafts must be imported from the saved backup. Do not clear the original browser storage. Test the two-origin setup with fictional work before distributing the address.

## Guided Edition 2.4

The student introduction uses four screenshots of a fictional project. The workshop splash opens for 2.4 seconds on each fresh load. Scroll or use Back and Next to move through the four steps. Choose Skip at any time or Let’s begin on the last step. Teacher sign-in on the original site bypasses the guide.

In Preliminary grades, enter a student reference, choose New scan review, then Add photos / PDF. Scans are converted to review copies at up to 2000 pixels on the long edge. Keep the original files. The limits are 75 MB per file and 30 pages per review, subject to device memory and browser storage. These limits apply only to teacher scans. Use Read all blank pages on device, then check each transcript against the original. Confirm only verified text. Unchecked text cannot be used to justify a grade. Private reviews still require Save privately.

Where available the browser's on-device image model can transcribe pages. The bundled fallback uses PaddlePaddle PP-OCRv5 mobile ONNX weights and the recognition dictionary under Apache 2.0 (teacher/model/LICENSE). Detection comes from PaddlePaddle/PP-OCRv5_mobile_det_onnx at e6f4fa85f00e168c862bc462aebca69eef9b3d3d. Recognition comes from PaddlePaddle/PP-OCRv5_mobile_rec_onnx at ed152b8b495f84de93cda5709d768548a9127622. characters.json contains the dictionary from inference.yml with blank and space entries for CTC decoding. Model files are served from the same origin. Layout, handwriting, mathematical expressions and rotated images can all cause mistakes. The detector uses horizontal regions. Evidence matching works best with English.

Run python tests/scan-reader.py /path/to/Caveat.ttf http://localhost:8793/ with a local static server. It exercises a synthetic handwritten-style PDF and JPEG with padded file sizes above 25 MB. Run python tests/student-guide.py http://localhost:8793/ to check both desktop and mobile widths.

### Teacher marking

After teacher sign-in, Marking guide shows the five-step tutorial. Try marking Test opens a fictional, temporary review without reading the private vault. Trial class entry suggests Test when the name is blank. Existing portfolio keys and PINs are unchanged.

Open AI marking on an inbox item or AI mark this section in the feedback editor. After unlocking private reviews, choose a section to check its work or a standard to check across all available text. View original highlights the quote and includes the scan for confirmed page transcripts. Match scores only rank possible standards. Numeric AI suggestions require on-device LanguageModel support and a verifiable quote. Verify & approve saves one checked score per standard to the encrypted review. Replacing an existing review for a standard requires confirmation. Only approved results belong in manual JumpRope entry. Original work, scans & manual marking retains the detailed controls.

### STEAM Buddy (2.5)

The student build includes a local bilingual question matcher, three prompts per project and section, and a pomelo robot. No model or external AI service is required. Chat text stays in memory until closed. Keyword checks can miss concerning language. When reporting is enabled, matching profanity and insults in an unlocked cloud-saved portfolio automatically send the portfolio name and class to the teacher inbox with a server timestamp. No message is attached. This is a review cue, not proof of who typed something. Refresh the inbox to see new flags. There is no live alert or offline queue.

Open Buddy safety & flags in the teacher workspace using the verified teacher connection. School-wide modes are full, Logbook help only and paused. Public settings refresh on opening and once a minute while open. Without a connection the client offers Logbook help only or remains paused if already paused. This UI control cannot prevent access to public static guidance outside the interface.

Students with cloud-saved work can explicitly send a category and optional short note when enabled. An existing portfolio credential authenticates the request. Manual reports have no automatic name attachment. Automatic flags store the self-entered portfolio label and class in the note field. Neither includes a transcript. Notes may contain identifying information, so restrict access and delete handled cases. Teachers can also record a concern, refresh, mark reviewed and delete. Flags expire on the next submission or admin visit after 30 days. Limits are 60 student reports per hour across the site and 300 stored flags. Use school safeguarding procedures for urgent concerns. Settings and reports use existing Pages and D1 quotas.

Run node tests/buddy.mjs for guidance coverage and python tests/buddy.py only against the disposable local D1 test fixture used by tests/inbox.py.

### Live help and photo marking release

The optional **Live help** classroom chat uses the same authenticated portfolio and
verified teacher sessions as the existing help queue. Give students the same
Netlify address; no migration or new PIN is needed. Their teacher sees the name
and class they enter in the portfolio, the help question, and messages typed
in that help chat. Neither student private work nor their Buddy chat is copied.
Names and message bodies are stored in the existing Cloudflare D1 binding (not
end-to-end encrypted). No third-party model receives messages: the teacher tab
sends just the help question to local Ollama when available. Colour is a
suggestion and does not move anyone ahead. Tell students to seek adult help
immediately for safety concerns. Chats are inaccessible after one hour and
expired rows are removed on subsequent queue activity. No historic help or
assessments are migrated. Names and class labels are self-reported, not roster
verified. Keep teacher devices restricted. Confirm the school's clearance for
this additional message storage before enabling:

1. Deploy the reviewed paired teacher build to the Cloudflare Pages project
   with its existing D1 binding and Portfolio configuration intact. Live chat
   defaults off; set `LIVE_HELP_CHAT=enabled` only for the approved deployment.
   The new tables are created on demand. Set this variable off and redeploy
   to return to the old queue without touching student portfolios.
2. Build with `python cloudflare/student-site.py /path/to/fresh-output` and
   publish that output on the **existing** Netlify student project. Keep the
   previous Netlify deploy available for rollback. Do not give students a
   different URL or ask them to clear browser storage.
3. Verify with fictional profiles from separate student and teacher devices
   on school Wi-Fi. A student needs a first successful Cloud saved before
   joining. Verify two students' order, chat isolation, red override,
   resolution / cancellation, and no ETA until there is enough recent data.
4. Photo evidence is separate. Install `gemma3:4b` locally in Ollama on the
   teacher Mac and verify a synthetic photo through **Review with AI →
   Review photos → Inspect photo locally**. The teacher verifies an
   observation before it becomes rubric evidence. Do not include identifying
   details or send actual student photos to a hosted service.

Local API tests: `node tests/live-help.mjs`, `node tests/buddy.mjs`,
`node tests/photo-vision.mjs`.
