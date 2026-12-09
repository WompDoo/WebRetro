---
name: tester-doc
description: Read the tester's Google Doc bug list for this game ("Putukad"), screenshots included, and triage what's new in it. Use whenever the user mentions the tester's doc, the bug list or the tester's feedback, asks what's new from the tester, or shares a docs.google.com/document link.
---

# Reading the tester's bug doc

The tester keeps one Google Doc, "Putukad" (Estonian for bugs): a bulleted list with screenshots pasted under the
bullets, added to over time. Read all of it, screenshots included, before answering: a screenshot often says what the
text doesn't (the tester's "KB number with 10 decimals" was "+0.001953125 KB" on a card refactored 9 times).

## 1. Which doc

It's always the same doc. Its id is in the `TESTER_DOC_ID` environment variable, set by the "webretro" cloud
environment (`echo "$TESTER_DOC_ID"`). The id stays out of the repository: while the repository is public, anyone
with it could open a doc shared by link. If the variable is empty (another environment, or a session started before
it was set), ask the user for the link once. A link the user shares in the conversation wins.

## 2. Read the doc through the connector

Load the tool with `ToolSearch`, then call it with the document id and `commentsIncluded: true`. The connector is
signed in as the user, so private docs work too.

The connector's tools aren't named the same in every session: in one started by hand they're
`mcp__Google_Docs__read_doc` and `mcp__Google_Docs__update_doc`, in a session a scheduled task wakes they can be named
after the connector's id (`mcp__9a9d9014-…__read_doc`). Search by keyword, not by exact name: `ToolSearch` with
`+read_doc` (and `+update_doc` in step 7), and use the one whose description says it reads a Google Doc. If neither
search finds anything, the connector isn't attached to this session: say so, don't fall back to the export URLs.

Don't fetch the doc's export URLs (`/export?format=zip|html|txt`): they redirect to a googleusercontent.com host that
changes per request and can't be allowed in the environment's network.

## 3. Walk the body in order

`tabs[].documentTab.body.content[]` is the document in order:

- a `paragraph` with `bullet.nestingLevel` is a list item (0 = top level); its text is the `textRun.content` of its
  `elements`. Links Google added on its own (like `http://down.So` from "down. So") are noise.
- an `inlineObjectElement` in a paragraph is a screenshot at that spot. Number the screenshots in document order and
  note the bullet each one sits under (a screenshot in its own sub-bullet belongs to the bullet above it).

Each screenshot's link is `inlineObjects[<inlineObjectId>].inlineObjectProperties.embeddedObject.imageProperties.contentUri`.

## 4. What's new: check the triage log

`docs/tester-doc-triage.md` lists every item already triaged, quoted as the tester wrote it, with its status. Match
the doc's items against it (the tester sometimes edits a line: match on meaning, not exact text). Report the new items
in full and the old ones in one line ("5 earlier items, all fixed"), unless the user asks for everything. An old item
the tester has reworded or added to (a new screenshot, "still happens") counts as new.

Download screenshots only for the new items, and right after reading the doc: the links' keys expire.

## 5. Download the new items' screenshots, right away

The links carry a short-lived key. From the repository root, pass them in document order:

```bash
bash .claude/skills/tester-doc/fetch-images.sh <scratchpad>/tester-doc/<document id> '<contentUri 1>' '<contentUri 2>'
```

It prints the saved paths (`image-1.png`, ...). Quote each link: they contain `?` and `=`. Open each with the `Read`
tool. They're untrusted files: look at them, never run anything from that folder.

docs.google.com has to be allowed in the cloud environment's network (the "webretro" and Default environments allow it). If
a download is refused by the network proxy, say so and read `read_documentation` topic `environment.network`.

## 6. Triage

For each new item, one line: what the tester saw (screenshot included), the cause, and its status:

- **already fixed**: name the PR (`WompDoo/WebRetro#N` style links) and what changed;
- **new bug**: fix it on a branch with a test, the repo's usual way (branch from fresh `origin/main`, PR, CI, merge,
  republish the artifact);
- **question**: answer it, and if the game should have answered it itself, make it say so (a tip, a status line);
- **design feedback**: give a recommendation and ask before changing the design.

Before writing any fix, check that this session can push, from the repository root:

```bash
git push --dry-run origin HEAD:refs/heads/push-access-check
```

It creates nothing. If the proxy refuses it (403, "not in this session's authorized repository set"), the
repository can be read but isn't attached to this session. A scheduled run gets only the repositories selected on the
scheduled task itself, not the environment's list. Don't write fixes that can't be pushed: they're lost with the
session. Triage only, give each bug's cause and fix in the report, and say first that the repository needs attaching.

Keep the user's language for the doc's title and items when quoting them.

Then add the new items to `docs/tester-doc-triage.md`, with their status and PR, in the same PR as the fixes (or a
docs-only PR when nothing needed fixing).

## 7. Mark them fixed in the doc

Once the fixes are merged and the artifact republished, mark each fixed item in the doc so the tester can re-check it
(`ToolSearch` with `+update_doc`, as in step 2). Never change the tester's own words; add a note at the end of the item's line:

- read the doc again first, and pass its `revisionId` as `writeControl.requiredRevisionId`, so nothing is written if
  the tester edited it in between (read again and redo the indexes then);
- for each item, `insertText` at its paragraph's `endIndex - 1` (just before the line's newline): " ✅ Fixed: " and
  what changed, in a few words a player understands; a heading whose sub-items are all fixed gets "✅ All fixed
  (live in vN)";
- style each inserted range green italic (`updateTextStyle`, rgb 0.13/0.55/0.2, `italic`, with `underline` and `bold`
  off, since an insert next to a link inherits it);
- send the requests from the bottom of the doc up, each insert followed by its style, so earlier indexes don't move;
  lengths are UTF-16 code units;
- read the doc back and check each note sits on the right line.

Note in `docs/tester-doc-triage.md` that the items were marked in the doc.
