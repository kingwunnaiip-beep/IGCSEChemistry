# Cambridge IGCSE Chemistry 0620 — Audit and Corrections

**Release:** 23 November 2026  
**Collection preserved:** 115 papers — 38 Paper 2 sets (1,520 MCQs), 38 Paper 4 sets (1,981 answer fields), 39 Paper 6 sets (387 practice pages).  
**Textbook classification:** 22 chapters, Fifth Edition.

## Corrections included

1. **73 previously flagged Paper 4 QP/MS records resolved.** There were 42 flagged QP images and 31 flagged MS rows. Fifteen QP images were regenerated from original bundled PDFs because the previous crop pointed to a title, wrong subquestion, or shared figure; 27 existing QP images were reviewed in contact sheets and retained. Thirty-one official MS rows were mapped to their published source positions. No invented “official” answer text was substituted for a marking row.
2. **Shared question or marking rows are labelled clearly.** Where the practice platform divides one original Cambridge part into several answer fields, the same official marking row is shown with an explicit explanation, not presented as separate official subquestions.
3. **Multi-page marking guidance fixed.** May/June 2026 Paper 42 Q5(c)(iii) now displays both pages of the official marking row, each with its corresponding PDF-page link.
4. **Corrected source-page references.** For example, May/June 2026 Paper 42 Q4(c)(ii) now links to MS page 15 rather than page 14.
5. **One additional 2023 source mismatch resolved.** May/June 2023 Paper 43 Q6(c)(iii) now has its original QP screenshot and correct question-paper label. Its published mark scheme labels the matching answer 6(d)(iii); this difference is explicitly identified without changing the official mark scheme. The affected practice item retains its original internal ID to preserve saved responses. Its Fifth Edition chapter assignment was corrected to Chapter 12 (Preparation of Salts).
6. **Content-fit presentation maintained.** Distinct screenshot crops are shown at their natural aspect ratio, with supplementary shared diagrams displayed separately when necessary. Floating sidebar, glass annotation toolbar, locally saved progress, and all existing paper sets are preserved.

## Validation results

| Check | Result |
|---|---|
| Paper 2 sets, 40 questions each | 38 / 38 pass |
| Paper 2 question numbers, options, answer letters, chapter ID validity | 1,520 records pass structural checks |
| Paper 4 runtime sets | 38 |
| Paper 4 individually addressable fields | 1,981 |
| Paper 4 QP and MS source metadata | 1,981 QP and 1,981 MS entries marked exact; no broken bundled image or PDF references |
| Paper 6 source sets and pages | 39 sets / 387 pages |
| JavaScript syntax | All 29 scripts pass |
| Browser selector tests (isolated Chromium) | 38 Paper 2, 38 Paper 4, 39 Paper 6 selections pass; no page errors |
| Isolated Chromium responsive interaction tests | Desktop and 390 px mobile widths pass main selection / feedback controls |
| Archive integrity | Verify after ZIP creation |

## Outstanding qualifications

- **Thirty Paper 2 original PDFs are not bundled** (6 QPs and 24 MS PDFs). The existing MCQ practice data and available screenshots remain, but the offline collection is not source-complete. See `paper2_missing_offline_sources_2026-11-23.csv` for exact filenames.
- **Full original-content accuracy is not certified.** Structural checks and targeted source-row reviews do not replace a human, question-by-question comparison of all 1,520 MCQs and 1,981 Paper 4 practice fields against the official QPs and MS. Existing adapted practice wording remains labelled appropriately.
- **Browser limitations:** Direct local web-server navigation was blocked in this environment, so JavaScript interaction was tested by inlining the site's scripts into isolated Chromium pages. macOS Safari `file://` storage persistence and every screenshot's precise visual layout still need a full device test.
- **Local saved work:** This revision preserves existing question IDs and browser storage keys. Whether a browser restores saved data after moving the extracted website folder depends on the browser's storage rules. Do not delete the previous working copy until progress is confirmed.

## Included audit files

- `audit_validation_2026-11-23.json`: machine-readable inventory and validation counts
- `audit_runtime_2026-11-23.json`: full Paper 2 / Paper 4 / Paper 6 selector sweep and source inventory
- `qp_crop_remediation.csv`: original flagged QP records, source pages, and outcome
- `ms_crop_remediation.csv`: flagged MS source rows, corrected PDF-page links, and shared-row mapping
- `paper2_missing_offline_sources_2026-11-23.csv`: remaining optional offline PDF collection gaps
- `paper2_qa_2026-11-23.json`: structural Paper 2 data verification

### Open on macOS

Extract the ZIP, open `Chemistry_Paper2_Paper4/index.html`, and use the floating **Practice Library** menu to choose Paper 2, 4 or 6 and filter by paper or chapter. A live hosted deployment is preferable for predictable cross-session browser storage.
