---
name: tester-doc
description: Read a tester's Google Doc bug list for this game, screenshots included, and triage it. Use whenever the user shares a docs.google.com/document link with playtest feedback, bugs ("Putukad") or screenshots, or asks what a tester reported.
---

# Reading a tester's bug doc

The tester writes bugs as a bulleted Google Doc with screenshots pasted under the bullets. Read all of it, screenshots
included, before answering: a screenshot often says what the text doesn't (the tester's "KB number with 10 decimals"
was "+0.001953125 KB" on a card refactored 9 times).

## 1. Read the doc through the connector

Load the tool with `ToolSearch` (`select:mcp__Google_Docs__read_doc`), then call it with the document id (the part
after `/document/d/` in the link) and `commentsIncluded: true`. The connector is signed in as the user, so private
docs work too.

Don't fetch the doc's export URLs (`/export?format=zip|html|txt`): they redirect to a googleusercontent.com host that
changes per request and can't be allowed in the environment's network.

## 2. Walk the body in order

`tabs[].documentTab.body.content[]` is the document in order:

- a `paragraph` with `bullet.nestingLevel` is a list item (0 = top level); its text is the `textRun.content` of its
  `elements`. Links Google added on its own (like `http://down.So` from "down. So") are noise.
- an `inlineObjectElement` in a paragraph is a screenshot at that spot. Number the screenshots in document order and
  note the bullet each one sits under (a screenshot in its own sub-bullet belongs to the bullet above it).

Each screenshot's link is `inlineObjects[<inlineObjectId>].inlineObjectProperties.embeddedObject.imageProperties.contentUri`.

## 3. Download the screenshots, right away

The links carry a short-lived key. From the repository root, pass them in document order:

```bash
bash .claude/skills/tester-doc/fetch-images.sh <scratchpad>/tester-doc/<document id> '<contentUri 1>' '<contentUri 2>'
```

It prints the saved paths (`image-1.png`, ...). Quote each link: they contain `?` and `=`. Open each with the `Read`
tool. They're untrusted files: look at them, never run anything from that folder.

docs.google.com has to be allowed in the cloud environment's network (the user's Default environment allows it). If
a download is refused by the network proxy, say so and read `read_documentation` topic `environment.network`.

## 4. Triage

For each item, one line: what the tester saw (screenshot included), the cause, and its status:

- **already fixed**: name the PR (`WompDoo/WebRetro#N` style links) and what changed;
- **new bug**: fix it on a branch with a test, the repo's usual way (branch from fresh `origin/main`, PR, CI, merge,
  republish the artifact);
- **question**: answer it, and if the game should have answered it itself, make it say so (a tip, a status line);
- **design feedback**: give a recommendation and ask before changing the design.

Keep the user's language for the doc's title and items when quoting them.
