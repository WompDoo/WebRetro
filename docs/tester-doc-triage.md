# Tester doc: triage log

Every item from the tester's bug doc ("Putukad"), as the tester wrote it, and what became of it. The tester-doc skill
(`.claude/skills/tester-doc/`) reads the doc and reports only what isn't here yet; it adds each new item once it's
triaged, and marks fixed items in the doc itself once they're live. The doc's link stays out of the repository: its
id is in the "webretro" cloud environment.

2026-12-02: the first five items below were marked "✅ Fixed" in the doc (live in v87).

2026-12-09: the daily check read the next five and fixed two, but couldn't push: the scheduled task had no repository
attached. They were fixed in WompDoo/WebRetro#109 instead, and the skill now checks push access before writing fixes.
The daily check now wakes one standing session that has the repository attached, and finds the Docs connector by
keyword. The five items were marked in the doc once #109 was live (v88).

2026-12-11: one new item, a reply under the Buy all screenshot: Buy all skipped a hire to save an achievement already lost.

| Read | Item (the tester's words) | Screenshot | Status |
|---|---|---|---|
| 2026-12-02 | Sunsetting + refactoring: What is the logic for the amount of refactors I can do? | The guestbook ("Wall") card: "+0.001953125 KB", "Refactored 9×" | Fixed in WompDoo/WebRetro#101: three refactors at most, the card says "Refactored 1 of 3", and the i says how many are left and that each costs twice the last |
| 2026-12-02 | Why can't I sunset when the refactor has been done? | (same) | Fixed in WompDoo/WebRetro#101: once refactored or sunset, a feature keeps both buttons until it has fewer than 5 levels |
| 2026-12-02 | What is the KB number like 10 numbers after the comma? | (same) | Fixed in WompDoo/WebRetro#104: the card's weight is formatted like every other number (and #101's cap keeps it from shrinking that far) |
| 2026-12-02 | If I scroll down in one tab, all tabs scroll down. So when I want to look at the earliest buildings and then go to Ops tab, I'm instantly looking at security stuff although I wanted to be at the top. | none | Fixed in WompDoo/WebRetro#104: each shop tab keeps its own scroll position, a new one opens at the top |
| 2026-12-02 | Glitter cursor: it gets retired after an era but the cursor never changes back.. | none | Fixed in WompDoo/WebRetro#104: the cursor shows only while its feature is on the page, retired or switched off it's the plain pointer |
| 2026-12-09 | When more than one upgrade or skill is buyable, maybe show “Buy all” button so I wouldn’t have to go through them one by one? | none | Done in WompDoo/WebRetro#109: "Learn all you can afford" and "Buy all you can afford" at the top of the Learn and Upgrades tabs, cheapest first; framework skills and hires are left to the player, and the tab says why |
| 2026-12-09 | Find a way to make the webpage ‘active’ so my pc won’t go to sleep while i have the game open actively | none | Done in WompDoo/WebRetro#109: Options › Keep the screen awake (the browser's Screen Wake Lock), saved, renewed when the page comes back into view; a browser that says no turns it back off and says so |
| 2026-12-09 | All numbers should have at most two decimals after comma, including prices | The Photo albums card at Lv 619: "$9.330462839736682e+28Q", "+20 KB" | Fixed in WompDoo/WebRetro#109: past 999Q numbers read 9.33e28, percents show two decimals at most, per-visitor money is told per 1,000 visitors; a test checks every shop tab of every era |
| 2026-12-09 | Specialization reviews & local has criteria map mashups but in build it is called “check-in map”. Should be the same | none | Fixed in WompDoo/WebRetro#109: the specializations use the current era's feature names, like the Build tab |
| 2026-12-09 | Photoalbum somehow became level 1118? i have never bought it that many times | (the same card) | Fixed in WompDoo/WebRetro#109: Users upload adds a level every half minute, offline too, and those levels counted in the price (and paid out when sunset). They're free levels now: the price counts only built levels, a sunset takes free ones first for nothing, and the card says how many came by themselves |
| 2026-12-11 | It shouldnt leave the junior dev unbought if i actually already cant get the achievement since i hired my lil bro last era | The Upgrades tab in 2005: "Buy all you can afford", "Skips Hire a junior developer: a hire costs you the Do it yourself achievement." | PR open: Buy all spares a hire only while Do it yourself is still open; once a hire earlier in the run has ruled it out, the button buys hires too and the note goes |
