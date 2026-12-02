# Unified floating practice sidebar — November 2026

This release moves the Paper 6 paper selector out of the main practice workspace into the shared Practice Library drawer.

- Paper 2: By Paper / By Chapter; 1,400 MCQs.
- Paper 4: By Paper / By Chapter; 35 structured-paper sets.
- Paper 6: By Paper / By Chapter; 39 practical-paper sets with a main-question navigator.
- Paper 6 chapter tags are derived conservatively from the bundled original question paper text: Chapter 21 (practical techniques) is assigned to all practical pages; additional chapters are assigned when explicit chemistry terms match the topic. A practical question may appear under more than one chapter. Check `paper6_chapter_tag_audit.csv` to review all assignments.
- The fixed floating Practice Library button stays accessible while scrolling and opens a foreground, glass-style left drawer on desktop and phones.
- Selecting a paper/chapter or main question closes the drawer and returns to the practice page.
- Existing question banks, Paper 4 marking feedback, Paper 6 answer notes, local autosave, and the whole-page annotation system are preserved.
- Drawer pointer controls are explicitly excluded from ink capture, so the annotation pen does not draw on the sidebar.

Browser tests used an inline equivalent of the extracted website because direct navigation to localhost/file URLs was blocked. Tests covered 1280px and 390px viewports, Paper 2/4/6 selection, Paper 6 topic filters and the main-question navigator, saved-page navigation, and z-index overlay ordering. This is not a full end-to-end audit of every image.
