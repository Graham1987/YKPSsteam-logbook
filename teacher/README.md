# Private preliminary grades

Open Teacher access → Assessment Centre → Preliminary grades on a teacher-only device. Your verified teacher sign-in opens encrypted reviews automatically on this browser. Under Preliminary grades, use Bring in older encrypted reviews once with the original passphrase to copy legacy work. Original encrypted records remain in this browser. You can mark new work without the old phrase. Change a known password in Administration to keep review access. Recovery cannot decrypt reviews without the previous password. Save privately before closing. The review space locks after 15 minutes of inactivity.

Choose a current imported portfolio (the assessment filters apply), or create a paper review and select the year. Import photographs or a scanned PDF. Camera capture depends on device support. Verify each transcription against the original, including units, numbers and equations. Omit illegible passages. Pages are downscaled to 2,000 pixels on their longest side. Keep original scans separately. Use only a school-approved device and browser profile without third-party writing assistants.

Choose the applicable standards and add any teacher guidance before grading. On supported desktop Chrome installations the browser's built-in Prompt API can download an on-device model. Text generation and image recognition have separate availability checks. The browser may require a model download, suitable hardware and school browser policy approval. There is no hosted inference fallback, external AI key or per-use charge. English is the target language. If unavailable, enter transcriptions and assess the evidence manually.

Each preliminary grade requires an exact quotation from the selected source (use the whole response for quotations under four characters) and a reason (at least twelve characters). These checks verify text matching. They cannot verify that an explanation is accurate or that work is authentic. Verify the source and descriptor before checking a grade for manual JumpRope entry. Treat insufficient evidence as ungraded. No grade is inferred from an image without a verified transcription. Classroom behaviour and practical performance may need separate evidence.

The private review space uses a separate IndexedDB database. Review titles, draft judgments, reasons, scans and evidence are AES-GCM encrypted using a random key wrapped under the password-derived teacher key. No private review content goes into student records, OneDrive submissions, D1 sync, feedback HTML or assessment exports. It is confined to this browser and origin. Clearing site data erases reviews. The existing teacher submissions archive and standard Assessment Centre are separate and do not inherit this encryption. Existing grades remain intact. New and changed bands in the standard editor require an evidence citation and reason. Its standard teacher backup retains those fields.

PDF.js 5.4.624 (Apache 2.0) is bundled from pdfjs-dist/build so no CDN receives page requests. See pdfjs/LICENSE.

## Test with fictional work

Serve the repository root at http://127.0.0.1:8793/ and run with Chromium, Python Playwright, ReportLab and Node 24.

    node tests/local-grading.mjs
    python tests/private-review.py
    MOCK_AI=1 python tests/private-review.py

The simulated model tests check the interface and rejection of unsupported answers. They do not measure real model accuracy. Validate on-device recognition and grading with fictional work on the intended teacher device before use.

## Guided Edition 2.2

Both supplied STEAM learning scales are used for the 22 academic standards. The working conversion is A* = 5, A = 4, B = 3, C = 2 and D = 1. A missing citation leaves the score blank. Enter each assessment separately. JumpRope handles averaging. Year 7 shows the supplied JumpRope codes, and Year 8 uses the document codes. Earlier private letter judgments remain separate. Evidence examples from the guides are never treated as student work.

For recovery, an administrator sets TEACHER_RECOVERY_CODE as a Pages secret in the environment serving this site, then redeploys. Choose eight random digits. Existing 32–512 character secrets still work. For eight-digit recovery the DB binding enforces five recovery attempts per 15 minutes across the site, including successful attempts. Normal login is unaffected. Select Forgot teacher passcode in Teacher Access, enter that code and a different new passcode twice. The reset changes only the browser-local teacher passcode. It does not unlock private reviews or provide server-side authentication for the existing local teacher archive. Use a dedicated teacher device.

### Reviewing a standard for JumpRope

Use Sections to focus on one response or Standards to search across the portfolio. Check the original evidence before choosing the highest fully demonstrated descriptor. Brief responses, calculations, code and confirmed Chinese or English transcripts can support mastery. Completion alone earns no score. A suggested quotation is a lead for review, not proof of authorship or a correct judgement.

On browsers with a supported local language model, the suggestion includes a score, a quotation, reasoning and the missing evidence for the next level below 5. On other browsers, review matched evidence and enter the judgement yourself. Adjust the score before writing the reason. Changing levels clears the level-specific justification and gap. Optional private notes remain. Verify & approve saves the decision and any supporting AI draft to the encrypted review on this browser. Practice is temporary. Expand Checked for JumpRope to compare the two and enter only the teacher decision manually. Dismissing an unapproved quick suggestion does not write a score. Keep existing reviews on their original device and browser profile.
