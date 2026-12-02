# Cambridge IGCSE Chemistry (0620) — Audit Fixes, 22 November 2026

This version applies targeted corrections to the 115-paper learning platform, based on the audit of `IGCSE_Chemistry_1520_P2_38_P4_39_P6_2021_ON.zip`.

## Applied and validated

- **Paper 4 charge-aware checking:** `Cl⁻` and `Cl` are different. Superscript/subscript charges and common Unicode minus signs normalize to a canonical symbol without dropping charge signs. Note: automated checking remains exact-variant matching; long explanations still require teacher/self assessment.
- **Paper 6 drawing autosave:** stable key `p6:<canonical paper code>:page<original PDF page>` instead of the filter-dependent display position. Existing legacy save entries are sought and copied to the stable key, without deleting the originals, when accessed under the same browser origin.
- **Paper 2 answer autosave:** choice, checked state, and scores now persist in local browser storage. A sidebar status and a confirmed "Reset saved progress" button are available; reset applies to the current Paper 2 selection.
- **Paper 2 first 40 records:** explicit paper code and question number added to both `questions.json` and embedded JS bank; the two question banks remain identical.
- **Paper 2 chapter correction:** 24 clearly incorrect chapter tags fixed after checking the question subjects. Full changes in `chapter_corrections_audit.csv`, complete index in `paper2_full_chapter_index.csv`. Uncertain chapter-tag candidates were not changed automatically.
- **Paper 6 chapter filters:** removed Chapter 21 as an automatic secondary tag from 319 mixed-topic pages. It now returns 68 pages tagged mainly as general practical skills instead of all 387. The `practicalSkillsChapter: 21` field retains the broad classification for those pages.
- **Paper 2 navigation performance:** render a maximum of 120 numbered question buttons at once, with Previous/Next batch controls when necessary; the underlying 1,520 questions remain selectable.
- **Sidebar keyboard navigation:** focus stays in the foreground drawer, inactive page content becomes inert, and Escape closes the sidebar and returns focus to its launcher.
- **Whole-page annotation anchoring:** new strokes store relative coordinates against a nearby stable question section to reduce drift after resizes and inserted feedback. Existing absolute-coordinate ink remains readable.
- **Missing screenshot messaging:** shows exact filenames for the two unavailable Paper 4 original QPs instead of claiming unavailable screenshots are official scans.

## Source-dependent items that remain open

- `0620_s26_qp_42.pdf` — **0620/42/M/J/26** original QP (66 practice fields lack individually verified original QP screenshots).
- `0620_s25_qp_42.pdf` — **0620/42/M/J/25** original QP (55 practice fields).
- **74 P4 screenshot mappings** still require individual crop review: 43 QP approximate + 31 MS approximate; see `unverified_paper4_screenshot_crops.csv`. They are not relabelled exact without verification.
- **Other bundled source PDFs:** 6 Paper 2 QP and 24 Paper 2 MS PDFs remain missing, even though original question imagery or answer keys may exist. See `missing_source_pdf_checklist.csv`.
- **Chapter tagging:** the 24 corrected examples are not a complete independent semantic audit of every Paper 2/Paper 4/Paper 6 item.

## Testing and limits

- Tested with 29 JS syntax checks and a Chromium isolated-browser DOM/JS interaction harness (native navigation to local files is restricted in this environment).
- Tested: Paper 2 persistence/restoration/reset; P4 charge normalization and feedback reveal; P6 stable keys/filter changes and old-key migration; 22-chapter chooser; P2 batch navigation; sidebar keyboard focus and new annotation anchor.
- All current QP/MS image and bundled source references resolve. ZIP integrity and JavaScript syntax were checked after packaging.
- **Not tested:** actual macOS Safari across page reloads, exhaustive visual checking of every screenshot, and all 1,981 P4 model answers against their source MS.

## Important MacBook autosave guidance

Local browser data belongs to the site’s browser origin. If you extract this version to a different folder and open `index.html` with a `file://` URL, Safari/Chrome may treat it as a different storage origin. Replacing files at the same site location, while keeping your browser data, is safer; keep a copy of the previous ZIP until your work is verified. Don't use Private Browsing for important saved notes.

## Start

Unzip the archive; open `Chemistry_Paper2_Paper4/index.html` in your browser.
