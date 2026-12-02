> **Latest counts (Archive 7, 20 November 2026):** 960 Paper 2 MCQs across 24 papers, and 24 Paper 4 sets with 148 main questions. See `README_ARCHIVE7.md` for the updated release scope. The older counts elsewhere in this document describe the earlier revision.

# IGCSE Chemistry (0620) — Paper 4 per-subquestion layout

Open `Chemistry_Paper2_Paper4/index.html` after extracting the ZIP.

## Main-question navigation, then individual subquestions

- The left navigator contains **main question numbers only** (1, 2, 3, ...); it no longer lists subquestion numbers.
- Selecting a main question opens its separate tabs (a, b(i), b(ii), ...). **One answer field is visible per tab.**
- Above the subquestion there is a *shared main-question context*: the original opening stem, table, data, or equations. This repeats as you switch tabs so the context is never lost. In particular, 0620/41/M/J/26 Q1 includes the **complete original A–J reaction list**.
- In mixed-paper/chapter practice, main questions are grouped by paper code to distinguish identical main question numbers.
- Individual chapter filtering and previous/next subquestion buttons are retained.

## Revised Paper 4 flow

Select **Paper 4 → By Paper** or **By Chapter**. Navigate with Previous/Next subquestion.
Each subquestion is now on its own screen, in this fixed order:

1. **Shared main-question screenshot**, followed by the **separate original QP subquestion screenshot** where available, each with a `#page=` link to the actual page of the bundled PDF. Question introductions are shown as practice text where a source PDF is missing.
2. **Your answer** field, plus an optional drawing canvas for drawing questions. The student can check the single subquestion without showing answers for the rest.
3. **Answer feedback**, revealed only after checking. Includes the individual official MS row screenshot and a `#page=` PDF link where the matching original mark scheme is bundled. The existing written marking guidance and self-awarded marks remain available.

Subquestions have **individual Fifth Edition chapter tags**; filtering uses the tags of the subquestions, not the parent six-question topic group. Their original paper and question IDs remain preserved in `paper4-subquestion-audit.csv`.

## Source availability and provenance

- Paper 2 remains unchanged: **600 MCQs in 15 papers**.
- Paper 4 remains unchanged in scope: **18 papers / 110 main questions / 998 answerable subquestion fields**. Each original paper is still 80 marks; splitting fields does not add marks.
- Cropped QP subquestion images: **774 verified individual crops** (plus 42 references that require opening the original page).
- Cropped MS marking-row images: **459 verified individual crops**.
- Some question papers/mark schemes are not bundled, and cannot be truthfully shown as original screenshots. For those entries the site clearly states **source unavailable**, presents the pre-existing practice wording or marking guidance, and may link to a verified external QP page where available. It does **not** invent official images or claim a model answer is the official mark scheme.
- **Missing bundled QP PDFs:** paper42, paper42fm25, paper42mj25.
- **Missing bundled MS PDFs:** paper41, paper41mj25, paper41on25, paper42, paper42fm, paper42on25, paper43, paper43mj25, paper43on25.

These gaps can be completed by adding the corresponding Cambridge PDF files. See `paper4-subquestion-audit.csv` for exact status at each item.

## Testing

- All 18 papers and all 22 chapter filters exercised in isolated Chromium DOM tests; no JavaScript errors.
- QP-first → answer field → conditional official-MS-image logic confirmed.
- Exact PDF page fragments validated against bundled PDF page counts.
- JavaScript syntax, asset references and ZIP CRC checks passed.

**Note:** PDF page fragments `#page=N` are supported by mainstream browser PDF viewers, but external PDF viewers and iOS apps may have different behavior. For best results, open the extracted `index.html` in Chrome, Edge or Safari. Original Cambridge copyright and source credits are retained.

## Main context coverage in this revision

- Original main-question opening passages cropped from bundled PDF question papers: **92**.
- Original opening passage unavailable in the bundled PDF collection: **18** (the 6 main questions each from `paper42` May/June 2026, `paper42fm25` February/March 2025, and `paper42mj25` May/June 2025). These show practice text and available practice-only figures, never fabricated original scans.
- Open `main_question_context_audit.csv` for per-question source and crop availability.
- Added a clearly labelled *reconstructed bonding table* for Q2 of 0620/42/M/J/26, which was otherwise inaccessible while practicing individual table cells.
- All 18 main question navigators (110 numbered questions) and chapter filters have passed isolated Chromium UI logic tests. This check does not guarantee every individual QP/MS crop is ideal; content should still be verified against the original exam documents for assessment use.
