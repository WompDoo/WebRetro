# Tester doc: triage log

Every item from the tester's bug doc ("Putukad"), as the tester wrote it, and what became of it. The tester-doc skill
(`.claude/skills/tester-doc/`) reads the doc and reports only what isn't here yet; it adds each new item once it's
triaged, and marks fixed items in the doc itself once they're live. The doc's link stays out of the repository: its
id is in the "webretro" cloud environment.

2026-12-02: the five items below were marked "✅ Fixed" in the doc (live in v87).

| Read | Item (the tester's words) | Screenshot | Status |
|---|---|---|---|
| 2026-12-02 | Sunsetting + refactoring: What is the logic for the amount of refactors I can do? | The guestbook ("Wall") card: "+0.001953125 KB", "Refactored 9×" | Fixed in WompDoo/WebRetro#101: three refactors at most, the card says "Refactored 1 of 3", and the i says how many are left and that each costs twice the last |
| 2026-12-02 | Why can't I sunset when the refactor has been done? | (same) | Fixed in WompDoo/WebRetro#101: once refactored or sunset, a feature keeps both buttons until it has fewer than 5 levels |
| 2026-12-02 | What is the KB number like 10 numbers after the comma? | (same) | Fixed in WompDoo/WebRetro#104: the card's weight is formatted like every other number (and #101's cap keeps it from shrinking that far) |
| 2026-12-02 | If I scroll down in one tab, all tabs scroll down. So when I want to look at the earliest buildings and then go to Ops tab, I'm instantly looking at security stuff although I wanted to be at the top. | none | Fixed in WompDoo/WebRetro#104: each shop tab keeps its own scroll position, a new one opens at the top |
| 2026-12-02 | Glitter cursor: it gets retired after an era but the cursor never changes back.. | none | Fixed in WompDoo/WebRetro#104: the cursor shows only while its feature is on the page, retired or switched off it's the plain pointer |
