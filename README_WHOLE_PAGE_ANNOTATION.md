# Whole-page Smart Annotation — Floating Glass Edition

The existing Paper 2 (960 MCQs) and Paper 4 (24 sets), their textbook chapter filters, original QP/MS links, and question autosave are preserved.

## Drawing and interaction

- A small **movable pencil icon** opens and closes the floating glass toolbar. Drag the icon to any comfortable position; its location is saved in this browser.
- **Pen**, **Highlighter** (translucent), and **Eraser** work over the *entire page*, including text, diagrams, tables and background. The previous screenshot-only annotation tools remain available.
- **Move/Select** allows scrolling, selecting text, navigating, tapping buttons and interacting with answer fields without drawing. Returning to Pen/Highlighter requires just one toolbar tap.
- Page buttons, including **Next**, **Previous**, and **Check Answer**, remain clickable without closing the toolbar. A movement gesture that starts over a button will be treated as a stroke and its resulting click is suppressed. A new intentional tap is never suppressed.
- Other toolbar tools: ink colour, adjustable width, **Undo**, **Redo**, **Clear (undoable)**, **Show/Hide marks**, **Expand toolbar**, and **Export transparent PNG**.
- The floating pencil is icon-only, but has an accessible label, keyboard focus, and a tooltip.

## Local autosave

- Whole-page annotations are saved automatically in **localStorage per Paper 2 question and per Paper 4 subquestion**. They return after re-opening the same question in the same browser and site origin.
- Earlier per-image annotations and Paper 4 answers continue to use their original storage keys. No network or account is required to store the drawings.
- The toolbar displays **Autosave on**, **Saving…**, **Saved locally**, or an error if storage is blocked or full. On private browsing or restricted `file://` contexts, browser storage may be unavailable.
- Floating button position is also retained locally when browser storage is available.
- PNG export saves the **transparent annotation layer only**, not the underlying copyrighted webpage/PDF imagery. It covers the document rather than just the current screenshot viewport (subject to browser canvas-size limits).
- Whole-page ink uses document coordinates. Changes to browser zoom, text size, or insertion of earlier page content may shift ink relative to the original layout; keeping the same layout is best for reviewing saved annotations.

## Keyboard

While the toolbar is open and focus is not inside an editable field: `P` Pen, `H` Highlight, `E` Eraser, `M` Move, `Ctrl/Cmd+Z` Undo, `Ctrl/Cmd+Shift+Z` Redo, `Esc` Close.
