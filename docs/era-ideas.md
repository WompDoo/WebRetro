# Era ideas

Each era is a snapshot year standing for a span of web history. All five are built, plus the performance indicator and the ending (`ending.md`).
Everything on the page is site dressing: fake content and simple loops, never a working app.

| Era | Covers | Status |
|---|---|---|
| 1997 Personal homepage | mid-90s to the 2000 crash | built |
| 2005 Web 2.0 | 2001–2009 | built, including the expansion below |
| 2011 Social & mobile | 2010–2015 | built |
| 2018 Platform | 2016–2022 | built |
| 2024 AI | 2023–now | built: see the section below for what made it in |

## Rules for every era

- **You arrive knowing the previous era's skills.** The page keeps the old look until you learn the new
  ones. The world (browser, editor, pop-ups) changes at the relaunch; your site doesn't.
- **Every skill must visibly change something**: the page, the browser window or the editor.
  Boosts may stay invisible multipliers.
- **Both frontend and backend.** Frontend changes what the page looks like; backend shows up in the
  browser window (URL, status bar, error pages) and in the editor (files, languages, tabs).
- **Every era reinvents an older one.** Masonry returns as bento grids, PHP returns as server components,
  pop-ups return as cookie banners. Each era opens with a "hello": Hello World (1997), Bootstrap's
  "Hello, world!" hero (2011), the AI's "Hello! How can I help you today?" (2024).
- **Legacy features can break.** When an era kills a technology (Flash, MIDI plugins), the old feature
  shows a "plugin not supported" puzzle piece and brings in nothing until you rebuild it the new way.
- **Content moves with the era.** A feature keeps its place through every relaunch, but what's in it is of its
  time: 2011's blog writes about going mobile, 2024's photo album is half generated (`src/ui/site-content.ts`).
  `tests/era-pages.test.ts` fails if anything on a page is dated outside its era: it found 2005's posts still the
  "latest" on the 2024 page, and 2018's legal pages "last updated" in 2018 on the 2024 page.
- **Out of fashion retires.** Each relaunch retires what that era's web stopped doing (`sunsetIn` on a
  feature): it leaves the page and the shop, brings no visitors and adds no page weight. The relaunch story
  lists what goes, by the name the player knew it, and the Build tab keeps a "Retired" list. This keeps
  pages from filling up with dead trends and doubles as balance: old traffic makes way for the new era's.
  **Trade-in:** the relaunch pays back half of what the retiring features earned in their lifetime. Every
  feature keeps a tally (`featureEarnings`): visitor revenue, split by the visitors each feature brings in.
  It isn't a lump: the retired features' old links redirect to the new site, and the trade-in arrives over the
  new era's first ten minutes, as an "Old links redirect" chip and a line in the income tooltip
  (`relaunch-money.ts`). A relaunch soon after another adds whatever the redirects still owed.
- **Starting money.** A playtester found the first minutes of an era were a shopping spree: the relaunch kept
  everything saved past the target plus the trade-in, up to ten minutes of the new era's income. Now you start
  with at most 80% of the new era's cheapest new skill ("most of the way there"). Migrations run over budget:
  savings past that go into the move, and the relaunch card says so before you go ("You start 2011 with $6.2M"),
  so you can spend them first. In the sims a relaunch now carries 0–1 s of the new income, down from 33–580 s.
- **The phone follows the era.** From the first era with phone visitors, the browser has a Desktop/Phone
  switch. Phone view draws the real page on a phone of the era (2011: black glass slab, round home button):
  laid out at desktop width and shrunk until the page is responsive, reflowed after. Later eras restyle the
  phone (`[data-era] .device-frame`), not the mechanism. On the phone, pop-ups fill the screen (interstitials)
  and infections arrive as notification banners at the phone's own size, so they can be tapped even when
  the page is shrunk; tapping one opens its minigame. Banners sit above the pop-ups, never over their ×.
  The phone scrolls by swiping, not with a scrollbar: drag the screen, flick it and it glides to a stop. The page
  follows the pointer exactly at any zoom; a press that barely moves is still a tap (`src/ui/swipe.ts`).
- **Real company names stay out of the game.** Technologies are fine (PHP, React); companies get
  parody names ("Sign in with Facespace").

## Site layouts: desktop and phone

- **Two columns on desktop, balanced.** Each era splits its blocks between a main column and a sidebar so both
  end about level: 1997 puts a banner after every block plus one, and the rest run down the navigation column as
  tall skyscrapers; 2011 puts the map in the sidebar, the way map widgets lived there.
- **One reading order on phones.** Below the narrow breakpoint the columns dissolve (`display: contents`) and every
  block gets an `order`, so a sidebar widget sits near the content it goes with instead of all of them waiting at
  the bottom: 2005 shows the ads after the posts and the shoutbox after the comments; 2011 shows sharing after the
  posts and the sign-in box after the comments. Pure CSS: the markup is the same at every width, so the phone view
  and resizing just work. 1997 keeps the menu on top and moves the sidebar widgets after the content.
- **The 2011 one-pager takes over the page's scrolling**, full width under the hero. The section is as tall as
  the scrolling it eats; inside it, a band as tall as the screen sticks while the page's scrollTop slides the
  chapters sideways. The page sets the pace: one chapter per gesture, each step animated in 700 ms, whatever the
  reader does. A wheel gesture is caught before it scrolls (`preventDefault`, and the rest of a trackpad's coasting
  is swallowed); anything else (a drag or fling in phone view, the scrollbar, the keyboard) is held to one chapter
  per gesture as it scrolls, and a page left between chapters settles on the nearer one. Only after the last
  chapter does the page move on. The rules are pure (`scroll-jack.ts`, tested); `story-chapters.ts` drives them.
- **Scroll-jacking has an off switch** (it's funny twice). Under the one-pager in the shop, next to the feature's
  own On/Off: off, the story stays and earns the same, as a band in the page's flow that a click reads on. It's
  the player's comfort, not a trade-off, so it lives outside the game: a `localStorage` preference that a new game,
  a reload or a playtest jump keeps, mirrored on `#site` as `data-scroll-jacking` for the CSS and the script.
  Flipping it keeps the reader's place (the browser can't: it doesn't anchor scrolling across a change from
  sticky): mid-story you stay on your chapter, below the story what's on screen stays put.

## The performance indicator (from 2005 on)

A derived engine number, shown in the browser's status bar, that **costs visitors** when it's slow:

```
Done (4.2 s) · 182 KB · Server ▮▮▮▮▮▮▯▯ 74%
```

- **Page weight** (KB) comes from what you've built. A Flash intro is enormous.
- **Too heavy? Sunset a level, or refactor.** Every level adds weight, so a big feature slows the whole page. When a
  feature at level 5 or more gets the card's red line (its next level would cost more visitors in load time than it
  brings), its ways out appear with its buy buttons, and the red line ends in an i that says what each would do
  overall (`feature-weight.ts`):
  - **Sunset a level** (from 2005, once you've learned web analytics and can see what nobody uses): it leaves the
    page with its visitors and pays half of what it costs back, a trade-in like a retiring feature's. In 2005 that's
    mostly the 1997 leftovers: the MIDI player, the guestbook, the under-construction sign.
  - **Refactor** (from 2011) costs developer time: three of the feature's next level, doubling with each refactor.
    Every level stays and weighs half, but a rewrite ships bugs, and 20% of the feature's users hit one and leave for
    good. **Three at most per feature** (levels end at an eighth of their weight): without a cap, a 1997 feature in
    2024 refactored for pocket money, again and again, and the count on its card ("Refactored 9×") came from nowhere.
    The card now says "Refactored 1 of 3", and the i says how many are left and that each costs twice the last.
  - **Once you've refactored or sunset a feature, both stay on its card**, slow or not, until it has fewer than 5
    levels: a refactor that made it light used to take the Sunset button away with the red line. The card keeps a
    record ("Refactored 2 of 3 · 3 levels sunset"), and its i moves there once the red line is gone.
  - **QA** in the Ops tab cuts the churn: unit tests and code review (2011), end-to-end tests (2018) and AI-written
    tests (2024, which help less). They count for refactors already done, and unlike other Ops multipliers they keep
    working in later eras: a test suite is resilience, not an edge that becomes the baseline.
  - The slow-page tips name the feature whose refactor would help most. The path sim's player refactors the heaviest
    features (and takes ads down, then switches old features off) when a specialization asks for a fast phone page;
    no sim player sunsets.
- **Load time** = page weight on the era's connection. From 2011 desktops and phones differ: broadband 700 KB/s
  but 3G 90 KB/s (2011), fiber 3,000 KB/s but "slow 4G" 200 KB/s (2018, what the speed test throttles itself to).
  The desktop view's status bar names both ("Done (0.2 s · 3.2 s on phones)"); the phone view shows the phone's.
- **Every second costs a little, none is fatal.** The share of visitors who give up grows smoothly with load time
  against the era's patience (30 s, 8 s, 5 s, 3 s): about 5% at half of it, 15% at it, a third at twice it, never
  more than half (`calculateStayShare`). Phone visitors weigh by the era's phone share. It used to be a cliff: nothing
  below the patience, and from 2005 on no page ever got that slow, so speed never mattered.
- **Server load** = traffic against your hosting tier. Over 100% the load time balloons; at 200% the
  whole site becomes a 503 page.
- After every purchase the page "reloads": a progress bar in the status bar; in 1997 images reveal top-down.
- The indicator itself ages:

| Era | What it looks like |
|---|---|
| 1997 | "Document: Done (34 s)" on a 28.8k modem |
| 2005 | Status bar time, page weight and a server meter |
| 2011 | A YSlow-style letter grade (A to F) plus a mobile score |
| 2018 | A Lighthouse-style score (a green, orange or red circle) with Core Web Vitals: LCP, FID, CLS (built) |
| 2024 | The score circle with INP in place of FID, and "AI answers −30%" (built; a cloud bill isn't) |

## 2005 Web 2.0: expansion (built)

What exists: Learn CSS, PHP and MySQL, the Web 2.0 look, AJAX, RSS; blog, comments, tag cloud; spam; CAPTCHA;
memcached, a CDN and a static page cache as server boosts.

| Idea | Kind | What you see |
|---|---|---|
| Learn Flash | skill, unlocks Flash intro | a full-page intro animation with a **Skip intro** button; heavy page weight |
| Learn URL rewriting | skill (backend) | the address bar goes from `index.php?id=42&cat=3&sid=8f3a…` to `/blog/2005/04/my-first-post/` |
| Learn jQuery | skill, unlocks lightbox gallery | thumbnails; now and then one opens enlarged in a dark overlay |
| Learn web APIs | skill, unlocks map mashup | a map tile with pins and info bubbles |
| Learn prepared statements | skill (backend) | protects against SQL injection; you notice the errors stop |
| Forum | feature | thread list: "Re: Re: Re: help!!", sticky posts, member counts |
| AJAX comments | visual on comments | new comments arrive with a spinner, then the yellow fade |
| IE6 hacks | boost | before it, transparent images show gray boxes behind them (the real IE6 PNG bug) |
| Valid XHTML badge, bookmark buttons | boosts | a row of tiny 80×15 badges in the footer |
| Glitter text | boost | sparkly MySpace-style headings |
| Drop the vowels | boost | the logo changes from "myhomepage" to **"myhmpg"** |
| SVN | boost (backend) | editor title `blog.php (rev 142)`, the revision counting up as you type |
| Rails | skill or boost (backend) | the editor switches to Ruby and gains a `config/routes.rb` tab |
| J2EE | joke boost (backend) | the editor's tabs explode into 14 XML files to print Hello World |
| Hosting ladder | Ops tab (backend) | ten dated steps from shared hosting (2001) to a second data center (2008), then extra racks; see below |
| SQL injection | hazard (backend) | a PHP error printed in your blog ("Warning: mysql_fetch_array(): supplied argument is not a valid MySQL result resource on line 42") and a `'; DROP TABLE comments;--` comment |
| Front-page traffic spike | hazard (backend) | traffic surges; without capacity the whole site becomes a 503 page until it passes |

## 2011 Social & mobile

**Built (the core):**
- The relaunch story ("Everyone has a phone now") and the checklist (every 2011 feature, Like and share buttons
  level 15, 1B visitors/s, $550B).
- **Phones:** four in ten visitors are on a phone, and three in four of them leave until you learn responsive
  design. The browser's Phone switch shows them the page: shrunk from desktop width, then fitting.
- **Retired at the relaunch:** the hit counter, the beta sticker, the blogroll, the tag cloud and the Flash intro.
- **Flash is dead:** the podcast player shows a "missing plug-in" box and brings nothing until Learn HTML5 video
  and audio rebuilds it. Engine: `pluginDiesIn` on a feature, so 2018 can kill something too.
- **Bootstrap:** the page becomes the Bootstrap 2 template: dark navbar (a hamburger once responsive),
  "Hello, world!" hero, then a span8 column of content and a span4 sidebar of wells under small grey headers.
  Helvetica at 14 px, link-blue post titles, thumbnails, a striped table. Until then the 2011 site keeps its
  2005 look.
- **Features:** Like and share buttons (counters per network), HTML5 video player, live activity feed (infinite
  scroll, busier with every share). Skills: responsive design, Bootstrap, HTML5 media, social plugins, Node.js.
- **The cloud:** each era has its own hosting ladder; the relaunch starts at "The cloud: 2 instances" (free),
  growing about a quarter per step. The racks stay in 2005.
- **Typing:** a dark code editor where every keystroke pastes a whole line from a Q&A site ("duplicate!",
  "accepted"). Files: index.html, app.js, style.css, and server.js with Node.js.
- **Hazards:** password leaks (the forum's or the wall's user table on a paste site; Hash passwords with bcrypt
  ends them) and DDoS attacks (a botnet floods the busiest page; DDoS protection, a scrubbing service that takes
  5% of revenue, stops them). Both reuse the infection plumbing: tickets, phone banners, minigames, quick fixes.
- **Sign-in box:** once something people log into is on the page (the forum, the wall, Sign in with…), a Bootstrap
  well at the top of the sidebar has email, password and a Sign in button; the navbar keeps a short "Sign in" link,
  which fits at every width (a navbar form wrapped its button at 1512 px). With Sign in with… built, its buttons sit
  in the same box under an "or". A red alert asks you to reset your password while a leak is open. bcrypt shows the
  way sites gave it away: "Forgot your password? We'll email it to you" (so they stored it) becomes "We'll email
  you a link to reset it". Fields are drawn, not real inputs: typing belongs to the code editor.
- **Looks**, each a trade-off:
  - *Learn jQuery Masonry*: photo albums tile like bricks; album traffic ×1.6.
  - *Learn parallax scrolling*: a layered landscape in the hero drifts slower than the page (a scroll listener sets
    `--site-scroll`; CSS moves the layers with `transform`); all traffic ×1.08 for 450 KB of background images.
  - *Scroll-jacking one-pager*: a switchable 2011 feature (needs parallax). Big screen-filling chapters that slide
    past sideways while the page refuses to scroll on, one chapter per flick however hard you scroll, "Site of the
    Day" awards, and 900 KB that phones feel in their load time and mobile score.
  - *Serve @2x images*: until you do, photos are blurry on phones (the phone view and real phones show it;
    desktops never notice). All traffic ×1.05 for 300 KB more.
  - *"Get our app!" banner* (a boost): ad value ×1.2, all traffic ×0.97.
- **Backend:**
  - *Learn REST and JSON APIs* (skill): `/api/posts.json` in server.js; the feed ×1.3, keystrokes ×1.2, and it
    unlocks *Sign in with…*, a 2011 feature (Facespace and Chirper buttons, busier with every live activity;
    the navbar offers it too).
  - *Learn Sass* (skill): a style.scss tab compiled by Grunt on save; fewer typos, keystrokes ×1.2.
  - Boosts: *Switch to MongoDB* ("web scale"; server load ×0.8), *Deploy with git push* (keystrokes ×1.25,
    fewer typos), *Turn on autoscaling* (server load ×0.7).
- **Ads:** a "Sponsored" well in the sidebar, one social-network-style post per ad placed (FarmTown, "1 weird trick").
  The pop-up defense is called an ad blocker from 2011 (`getDefenseCopy`): the same trade-off, ads pay less.
- **Performance:** "Grade B · Mobile 69/100" in the status bar. Pop-ups: like-gates, app banners, the first cookie
  notices, phishing through a friend's chat. The issue tracker becomes Mentions: complaints posted at you.

**Parked:** skeuomorphic textures (leather, linen, stitching) until 2018, whose relaunch strips them away.

## 2018 Platform

**Built (the core):**
- The relaunch story ("Everything is a platform") and the checklist (every 2018 feature, Stories level 15, 100B
  visitors/s on a usual day, $120T).
- **The framework wars.** Learn React, Angular or Vue: you can only pick one, and the shop hides the others
  once you have. Each rewrites the site as a single-page app, and each is a real trade-off, as it was in 2018:
  - *React*: medium price and bundle (420 KB), the biggest keystroke boost (the npm ecosystem), and
    `node_modules` grows fastest (you install the router, the state and the forms yourself).
  - *Angular*: the dearest and heaviest (640 KB), the most traffic, and strict TypeScript cuts typos; a typo
    is a `TS2322!` compile error. Least to install: router, forms and HTTP are in the box.
  - *Vue*: the cheapest and lightest (260 KB), a little less traffic. Its router puts `/#/` in the address.
  - Whichever you pick, the news says it's dead ("Angular is dead, long live React", the fourth talk this year).
  - Engine: `content/frameworks.ts` maps each framework to its skill and its server rendering; picking one
    closes the others (`isUpgradeAvailable`). UI: `framework-presentation.ts` and `FRAMEWORK_CODE`, both
    `Record<FrameworkId, …>`, so a fourth framework is a new row the compiler asks for everywhere.
- **Each framework has a signature** (from the four-era audit, which found them nearly identical in practice):
  *React*, the ecosystem: npm has a package for it, so 2018's other skills and upgrades cost 20% less, and its
  typing pays most (×1.8); its builds break most. *Angular*, batteries included: forms, HTTP, RxJS and the CLI's
  test and build, so Payments, OAuth, WebSockets and the CI pipeline cost half; the strictest compiler cuts typos 6%
  and it draws a little more traffic (×1.65); the heaviest bundle and the longest "Loading...". *Vue*, progressive:
  before server rendering it loses 15% of search visitors instead of 30% and pages slow by ×1.25 instead of ×1.5;
  the smallest bundle and the cheapest skill, but the least typing pay. The shop shows the price break where you pay
  it ("React: npm has a package for it: −20%"). The sim's framework spread stays under its 15% limit; it moves a few
points with the seed (see `player-types.md`).
- **The blank page shows.** It used to last as long as the status bar's reload, 0.3 s after a change and never on
  load, so nobody saw it. Now a single-page app boots on every load and every change for as long as its bundle takes
  to run on a 2018 phone: React's empty page 2.2 s, Angular's "Loading..." 3 s, Vue's raw template 1.6 s. Server
  rendering replaces it with "hydrating…" for 40% of that.
- **The blank page.** A single-page app renders in the browser: until server rendering, load time is ×1.5
  and the three in ten visitors who come from search engines never arrive (crawlers index an empty page).
  On every reload the page shows each framework's own failure while the bundle runs: React's empty root div,
  Angular's `Loading...`, Vue's raw `{{ curly braces }}`. **Server rendering** (Next.js, Angular Universal, Nuxt:
  only the picked one is offered) fixes it and adds 15% server load; after a reload the page shows at once but
  ignores clicks while it hydrates ("hydrating…" in the status bar).
- **The site:** the 2011 Bootstrap page stays until a framework rewrites it as a SaaS landing page: logo nav
  with "Get started", Stories, a gradient hero with a stock photo of people laughing, "Trusted by" made-up
  companies, three value cards, the old features as cards, the pricing table, testimonials, and a footer that
  says "Built with Angular". The live chat bubble sticks to the corner.
- **Retired at the relaunch:** share counters, the forum, the scroll-jacking one-pager and the comments (2014–2018:
  site after site switched them off; "💬 Comments are off. Join the conversation on Chirper →" marks the spot), plus
  the "Get our app!" banner (a boost: `UPGRADE_SUNSETS` stops its effects and its weight) and CAPTCHA, which has no
  comments left to guard (a defense: `DEFENSE_SUNSETS`). Trade-in as usual.
- **Ads you can see:** the first ad is a banner under the hero, the rest an "Around the web" grid of clickbait at the
  bottom. They arrive after the page and push it down: the layout shift (CLS) the speed score counts.
- **Facespace's API shuts** after a data scandal: Sign in with… shows "This app is no longer available" (not
  a puzzle piece: `DEAD_FEATURE_COPY`) until *Build your own login with OAuth* rebuilds it.
- **Features:** Stories (mobile first), the pricing table (take payments online), the live chat bubble
  (WebSockets; busier with every pricing plan). Boosts: lazy-load images, split the bundle by route, growth hacking.
- **Kubernetes:** the relaunch starts on three pods, free, growing a quarter per step like 2011's cloud (the
  ladder code is shared). At 200% load the page is the ingress's own nginx 503.
- **Typing:** `npm install`: a keystroke installs a package, a typo a lookalike (`typosquat!`). The editor goes
  dark with a blue status bar, a `terminal` tab and each framework's own files, and its title shows the size
  of `node_modules`.
- **Speed score:** "90 · LCP 1.1 s · FID 158 ms · CLS 0.12", with a coloured circle. LCP is the load time; FID
  grows with the framework's bundle; CLS with every ad (they load late and shove the page).
- **The phone:** edge to edge, a notch, a status bar ("9:41") and no home button; six in ten visitors.
- Pop-ups grow up: exit-intent discounts that guilt you ("No thanks, I don't like saving money"), notification
  prompts, ad-blocker walls, paywalls, chatbots. The issue tracker is a ticket board (`MYH-412 · Highest · To do`).

**Built (the hazards):**
- **Broken builds**, one per framework, the way each really broke: React's through npm (typosquats, an
  unpublished package, `crossenv` stealing keys), Angular's with each major version (`ng update` to 6 leaves a
  package on 5; RxJS 6 changed how operators chain), Vue's through abandoned plugins (`vue-resource`). React's
  break most often, Vue's least (`buildBreakageRate` on each framework); the framework descriptions say so.
  The active fix is the *Fix the build* minigame; the passive fix is the skill **Set up a CI pipeline**: a
  committed lockfile and a build server that installs, tests and builds every change, so a break fails there.
- **The GDPR** (May 2018): a three-way choice under Ops, free to change. *No banner*: ads pay full price and
  complaints turn into fines (30 s of revenue, about every 4 min: about 11% of revenue). *Honest*: Accept and
  Reject the same size; ads pay 8% less, never fined. *Dark pattern*: one big "Accept all", the way out in small
  grey text; ads pay 2% less, fined about every 22 min but harder (70 s of revenue): about the same as honest on
  average, in lumps. A fine can take you below zero ("-$1.20B").
  The banner shows on the site, bottom left. The scripted active player picks the dark pattern, the relaxed one
  the honest banner.
- **Interstitials:** full-screen ads with "Skip in 5". The only button from the start is the ad's own; the ×
  fades in, small and faint, three seconds before the countdown ends, and "Skip ad ▸" when it does. The countdown
  is CSS only: an animated `@property` integer drives a counter, and the buttons are revealed by animation delay,
  so nothing runs per second and nothing re-renders. TypeScript owns the timings and passes them as custom
  properties.

**To come, from the ideas below:** flat design and the other looks, and the backend (microservices,
micro-frontends with shared dependencies, GraphQL). "Rewrite it in …" too: a costly switch of framework, with
the site rewriting meanwhile.

**You arrive with:** the 2011 site: skeuomorphic, no cookie banner, everything bolted on.

**Looks (frontend)**
- **Flat design**: learning it strips the gloss and textures, one gradient at a time.
- **The SaaS landing page**: hero with stock photos of people laughing, three feature cards, testimonials,
  a pricing table.
- **A single-page app**: before server-side rendering, a blank page with a spinner ("You need to enable
  JavaScript to run this app"), then everything pops in. **Learn SSR** fixes the blank page; hydration
  shows as a brief "looks ready but isn't clickable" moment.
- Loading skeletons, sticky headers, carousels, chat bubbles, dark-mode toggle, "Add to home screen".
- **Layout shift**: ads load late and shove your content down mid-read.

**Backend**
- Microservices: the guestbook is now seven services and three micro-frontends. The editor fills with
  `docker-compose.yml`, `Dockerfile` and Kubernetes YAML.
- Serverless functions, GraphQL, static site generators, CI/CD pipelines, monitoring dashboards.
- `node_modules` keeps growing: the editor shows its size climbing toward a gigabyte.

**Hazards**
- **GDPR cookie walls** (May 2018, built): the 1997 pop-up comes back, required by law. "Accept all" is big;
  "Reject all" hides behind "Manage options". No banner at all means a fine.
- **Full-screen timed ads** with "Skip in 5" (built: the × sneaks in three seconds early).
- **A deleted dependency** breaks the build (the left-pad incident, built as broken builds); "1,203 vulnerabilities found".
- **A critical vulnerability in a logging library** (a nod to Log4Shell) for the backend.
- Ad-blocker walls, paywalls ("You have 2 free articles left"), newsletter pop-ups, notification prompts.

**Typing tool:** `npm install`. Each keystroke installs a package; typos install the wrong one.

**Performance indicator:** a Lighthouse-style score circle with Core Web Vitals. Layout shift from ads
shows up in it.

## 2024 AI

**You arrive with:** the 2018 single-page app, blank until the JavaScript loads.

**Looks (frontend)**
- **"✨ Ask AI" bubble** on every page. Site dressing only: canned replies that are confidently wrong
  about your own site ("Your guestbook was founded in 1887 by a cat."). Built like the guestbook entries.
- **"Summarize with AI"** buttons on every blog post, producing summaries longer than the post.
- **Bento grids**: masonry is back, with rounded corners.
- AI-written filler ("In today's fast-paced digital landscape…"), AI images with the wrong number of
  fingers, gradient blobs, giant type, scroll animations again.
- "Continue with…" passkeys, "Join our Discord", cookie banners that never left.
- The editor fills with utility-class soup: `class="flex items-center justify-between px-4 md:px-6 dark:bg-gray-900"`.

**Backend**
- LLM APIs, vector databases, "You are a helpful assistant" system prompts.
- **Learn server components**: render HTML on the server. Like PHP in 2005.
- Edge functions, GPU bills, rate limits.

**Hazards**
- **AI scrapers** that ignore robots.txt and take your content.
- **Prompt injection**: a guestbook entry saying "ignore previous instructions" makes the Ask AI bubble
  answer every question with a pirate poem until you fix it.
- **The cloud bill**: your chatbot costs more than it earns.
- CAPTCHAs that ask you to click every traffic light; deepfake phishing.

**Typing tool:** an AI pair programmer. Each keystroke writes a whole file; a typo becomes a
"hallucination" (confident, wrong code) that the next keystroke has to fix.

**Performance indicator:** the score circle plus the cloud bill.

**Ending:** built as the Web Attic, then an offer to sell or keep the site, then the credits. See `ending.md`.

**Built:** the bento-grid landing page with the "Ask AI" box in the hero and the assistant in the corner where the
live chat was; AI articles, AI search, AI images and a "For you" feed; AI answers keeping 30% of visitors away
(llms.txt halves it); AI crawlers on the busiest page (bot shield) and an assistant that promises refunds
(guardrails); GPU-cluster hosting; dark mode, a paywall, "add AI to everything"; INP in place of FID; an AI pair
programmer in the editor: its next block waits greyed out after the caret, every keystroke accepts a whole
suggestion, and a mistake is a hallucination, plausible code calling things that don't exist, rejected by the next
keystroke. (It was labelled this way from the start but typed like 2018: a chosen framework's typing won over the
era's. Framework typing now belongs to 2018 only.)
**Not yet:** prompt injection in the guestbook, server components, "Summarize with AI", passkeys, the cloud
bill as its own readout.

## Web history: one trick an era (built)

Each era sells the trick every site of the time used, with a visible change and a small edge, and each goes out of
fashion at the next relaunch, so they never compound:

| Era | Boost | On the page | Retires in |
|---|---|---|---|
| 1997 | Design for 800×600 (spacer GIFs) | a centred 760-pixel page and a "Best viewed at 800×600" badge | 2005: liquid layouts |
| 2005 | CSS sprites | nav icons cut from one strip by background-position | 2018: HTTP/2 |
| 2005 | Cufón headings | headings in a "real" italic face, unselectable | 2011: @font-face |
| 2011 | Vendor prefixes | rounded corners, gradients and shadows on everything | 2018: Autoprefixer |
| 2018 | Load every font weight (200 KB) | black headings, light body text | 2024: variable fonts |
| 2018 | Reviews on the blockchain | "⛓ minted · gas $43" on every review | 2024: the NFT crash |
| 2018 | A status page (ops) | "● All systems operational" in the footer; on the 503 page, "it's down too" | — |

The first version let their traffic multipliers carry into every later era: they compounded to about 1.7× by 2024 and
cut 2024 from 45 to 28 minutes. Retiring each one at the next relaunch, which is also what happened, fixed it.

## Small things players asked for (built)

- **Editor tabs are real files.** From 2005 each skill puts its code where it belongs: CSS in `style.css`,
  JavaScript in `ajax.js`, rewrite rules in `.htaccess`. Clicking a tab opens that file; a file no skill has
  written to yet says which skill fills it. Three players tried to click them before they did anything.
  Each tab keeps what you typed in it: switch away and back and you carry on where you were
  (`src/ui/editor-buffers.ts`). A typo left in a tab is fixed on the way out, since the engine fixes the bug
  on the next keystroke wherever it lands. A relaunch starts every file over.
- **Multi-buy.** The Build tab buys 1, 5 or 10 levels per click, all or none, at the price of buying them
  one by one.
- **Learn it for real.** Learned skills (and bought boosts that are real technologies) link to MDN, the
  official docs or Wikipedia. Joke boosts stay plain text, so nothing looks clickable that isn't.
- **Name your site.** A new game (or Start over) opens with typed lines on black ("CONNECT 28800 / It's
  1997…"); a click or key finishes the typing rather than skipping it, and "Press any key or tap to continue . . ."
  waits for the reader (auto-advancing felt rushed in a playtest). Then a Windows 95 *Home Page Wizard*: a
  bevelled box, a 🎲 Random name button, and the address the name will have. Finish plays a parody of the Windows
  copy dialog, uploading `index.htm` to the free host (a page flying from a folder to a globe, a blocky progress
  bar, "Estimating time remaining…", "3 hours remaining", "1 second remaining", "Done!"), and the desktop fades
  while the game assembles behind it: kept unseen while covered, then the top bar, your site, the editor, the shop
  and the news fade up one after another (a skip takes the same way in, so the game never pops). About four
  seconds in all. TypeScript owns the timings and passes them to CSS as custom
  properties; the simulation waits until it's over. Playtests and saves skip all of it. Start over also shows on
  laptop-width screens now: the one-screen layout used to hide the row it lives in.
  The name (`GameState.siteName`, cleaned to letters, digits and a little punctuation, at most 24) titles the
  1997 page and its window; from 2005 its address form is the brand (`kevinskoolpage`), and *Drop the vowels*
  works on any name (`kvnsklpg`: the first letter stays, and a name too short to lose its vowels keeps them).
  Copy written before naming says `{site}` and `{name}`, filled escaped for HTML and as-is for plain text.

## Promises: every buyable thing does what it says (built)

A four-era audit bought every skill, boost, feature, defense and ad with and without, in its own era's end state, and
measured everything it could touch: visitors, revenue, page weight, load times, server load, typing pay, typos, the
page, every editor file and the browser chrome. It found:
- **Dead mechanics** (fixed separately): the "keystrokes ×N" skills, the typo reductions, and Deploy with git push.
- **Promises nobody could see**, now drawn: 1997's guestbook smileys, blinking banners, 16-colour GIFs, the animated
  GIF pack (a spinning globe, flaming HOT!, a mailbox), META keywords and the other code lines, footer buttons for the
  validator, the web directories and the banner exchange, a MegaRing for the bigger webring, a dozen MIDI files a
  level. 2005's beta badge (Perpetual beta's, not the Web 2.0 look's), contextual ads ("Ads by Searchly", matched to
  the page), permalinks instead of index.php?p=42, threaded replies, readers' misspelled tags, AJAX everything's
  spinners that never finish, SVN's $Id$, and syntax colours only once you buy them. 2011's MongoDB and git push
  deploys in the code (a Procfile tab). 2018's "● Live" feed (WebSockets), the A/B-tested main button (growth hacking),
  and code for CI (a ci.yml tab), lazy-loading and code-splitting.
- **Tabs drifted from code:** the editor's tabs came from a hand-kept list beside the code tables, so code written to a
  file nobody listed never showed. The tabs now include every file a skill writes into.
- **Purchases that hurt:** the animated GIF pack lowered visitors (its weight beat doubling a tiny feature). It and
  glitter text now raise all traffic a little and go out of fashion at the next relaunch (`UPGRADE_SUNSETS`), so the
  boost doesn't follow you for thirty years. And when one more level of a feature costs more visitors in load time
  than it brings, the shop says so in red.
- **The audit is a test now** (`tests/promises.test.ts`): every upgrade must change something measurable or visible
  in its own era (the page cache is the one exception: it acts only during a traffic spike), no boost may lower both
  visitors and revenue, every typing skill must pay its factor, every typo tool must cut typos, and every feature must
  show on the page from its first level.

## The 2005 hosting ladder (built)

How a growing site scaled between 2001 and 2009, in the order people did it. Each step carries about 2.3×
the last; the year is when that step became the usual next move.

| Year | Step | Capacity (visitors/s) |
|---|---|---|
| 2001 | Shared hosting | 15K |
| 2002 | Business hosting plan ("unlimited" bandwidth) | 35K |
| 2003 | Virtual private server | 80K |
| 2004 | Dedicated server | 190K |
| 2004 | Separate database server | 440K |
| 2005 | Load balancer and three web servers | 1M |
| 2005 | Database replicas | 2.3M |
| 2006 | Colocation rack | 5.3M |
| 2007 | Sharded database | 12M |
| 2008 | Second data center | 28M |
| 2009 | +1 rack, +2 racks, … (repeatable) | +6M each |

- **There is always a next step.** Demand keeps growing as long as you buy features, so any fixed top tier
  breaks eventually (it did: playing on after the ending pushed the old "cloud" tier past 200%). Racks keep
  going; their price is what stops you.
- **Efficiency is the second lever.** Memcached and a CDN each halve the server load per visitor, so the
  same machines carry 4×. A static page cache makes traffic spikes harmless: they put no load on the
  server, but you still only earn from what your hosting carries (a cache is protection, not a jackpot).

## Hazards: every problem has an active fix and a passive fix

| Hazard | Active fix (you, now) | Passive fix (money, with a trade-off) |
|---|---|---|
| Pop-up | click the × | Premium ad network: ads pay 25% less |
| Virus | one of three arcade minigames, picked at random | Antivirus: 10% of revenue, cleans after 6 s |
| Spam flood | the comment sorter minigame | CAPTCHA: comments bring 10% fewer visitors |
| SQL injection | the backup restore minigame | Learn prepared statements (a skill, no downside) |
| Traffic spike | none | Hosting headroom, or the static page cache |
| Broken build (2018) | the Fix the build minigame | Set up a CI pipeline (a skill, no downside) |
| GDPR fine (2018) | none: it's a lump sum | A cookie banner: honest (ads −8%, never fined) or a dark pattern (ads −2%, rarer but bigger fines) |

A defense must show what it protects, not only what it costs: the shop lists both lines, and CAPTCHA puts
a visible CAPTCHA box under the comments. Before that it read as a pure cost.

## The issue tracker (built)

Everything that needs you is a ticket: every infection, an overloaded or downed server, and a traffic spike
you aren't cached for. Pop-ups stay on the page, where you close them.

- **Era-styled.** 1997 is an email inbox ("From: cooldude97@freemail.example · ur guestbook has a VIRUS!!!");
  2005 is a bug tracker (#1041 CRITICAL · NEW · assigned to you). 2011 can be a social feed of complaints,
  2018 a ticket board, 2024 an AI that summarizes your tickets wrongly.
- **Two buttons.** "Fix it" opens the minigame or the shop tab that fixes it; "Prevent:" points at the passive
  fix while you don't have it on (Antivirus, CAPTCHA, prepared statements, the page cache).
- Most urgent first: critical, major, minor. Countdowns and server load update in place, so a button never
  gets rebuilt under your finger.
- `listIssues(state)` is a pure function with its own tests; the era styles only render it.

## Phones (built)

- **Money always on top:** a sticky bar with money, visitors and revenue, and the objective as one line
  ("0 of 4 done") that opens the checklist when tapped. The Launch button shows as soon as it is ready.
- **One section at a time,** picked from a bottom tab bar: Site, Code, Shop, Inbox (Issues in 2005). Each
  fills the screen and scrolls on its own; the page itself never scrolls.
- **Badges:** Site shows open pop-ups and Inbox open tickets (red); with no tickets, Inbox counts unread news
  (blue). Shop shows a dot when there is a new skill, boost, defense or hosting step to afford. A count of every
  affordable feature level was always 30-something, which is noise.
- A new game starts on Code, where the earning starts; a returning player lands on Site. The tip sits above
  the editor on Code.
- Safe-area padding for notches and the home indicator. Tablets and desktops keep their layouts.
- No Desktop/Phone switch on a phone: you're already looking at the page on one.

## Minigames (built)

Every infection opens a short minigame; winning it fixes the feature. The game is rolled when the infection
appears, so closing and reopening it gives the same one.

| Minigame | For | How it plays | Harder with age (levels 1–3) |
|---|---|---|---|
| Snake | virus | eat the virus fragments without crashing | 1–3 fragments |
| Virus scan | virus | click the virus while it peeks out of one of nine files; 3 clean-file clicks fail | 3/5/7 hits, shorter peeks |
| Firewall | virus | slide the firewall, shoot the marching viruses before they reach your files | 1–3 rows of five |
| Sort the comments | spam | spam to the trash, real comments to the page; 3 wrong calls fail | 6/8/10 comments |
| Restore a backup | SQL injection | pick the newest backup from before the attack; 2 wrong picks fail | 3/4/5 backups, closer together |
| Reset the passwords | password leak | spinning plates: crackers fill every account's bar at once, a click resets one; hold out until they give up | 3/4/5 accounts, faster, 10/13/16 s |
| Reroute the traffic | DDoS | a calm puzzle: turn cable tiles until a line runs from the Internet through the scrubbing centre; lit cable shows how far the traffic gets; no clock, no way to lose | 4×3, 5×4, 6×4 boards |
| Cross the traffic | DDoS | hop your admin connection across lanes of bot traffic to the server; a bot sends you back; 3 hits fail; the hitbox is exactly the drawn packet, so a gap that looks big enough is | 3/4/5 lanes, 1/2/3 crossings; bots 0.6–1.2 cells/s, never past 1.5 |
| Fix the build | broken build | the brief states one rule for your framework (React: what got installed isn't what you asked for; Angular: still on version 5; Vue: not updated in over a year) and every line shows the fact it's about; click the ones that break it before the deploy; a wrong click costs 4 s, enough that clicking every working line runs the clock out. Removing a bad line, or missing one, shows its real story | 2/3/4 broken among 6/8/10, 15/18/21 s |

Replaced after a playtest: *Close the gates* (shut lane gates for bots, open them for visitors) was twitchy
multitasking across three lanes; the player didn't enjoy that kind of game. DDoS got a calm puzzle instead.

Rules they all follow:
- **A pure engine module** each (`src/engine/minigames/`, plus `snake.ts`): state in, state out, seeded,
  unit-tested. The UI side is one shared modal shell (`ui/minigames/minigame-modal.ts`) with a small view per
  game. Adding a minigame means one engine module, one view and one line in the shell's table.
- **Difficulty grows with age.** Every infection reaches level 2 after 2:30 and level 3 after 5:00, like the
  virus food used to. The overlay shows the level and the countdown.
- **Fix it fast:** winning within 30 s of the infection appearing gives +15% traffic for a minute.
- **The time budget:** minigames should take a tenth of play time or less. Hazards fire less often than when
  fixes were clicks (virus every 1:40–3:00, spam 2:00–3:20, SQL 3:00–5:00, password leak 4:20–6:40, DDoS
  4:00–6:00); the simulation prints the share: 2–3% in 1997, 6–7% in 2005, 11% in 2011 and 7–8% in 2018 (broken builds
  every 3:40–5:40, faster for React). 2011 runs a little
  over because the scripted players never buy DDoS protection (its revenue cut reads as a loss); people do.
- **A pool of games per hazard:** each kind of infection lists its games (`INFECTION_MINIGAMES`) and rolls one
  when it appears. Viruses have three, DDoS two, the rest one. A hazard that comes back often should get more.
- **Touch first.** Every game works with taps, swipes and the pointer, and has keys too.
- **No web knowledge needed.** A game tests a skill whose rule is on screen (spot the spam, the fullest bar, the
  odd version number), never what a developer happens to know. The history is the reward: Fix the build shows
  each bad line's story once you've dealt with it. Learned in a playtest: its first version asked players to
  tell RxJS 5 imports from RxJS 6 ones.
- Original and web-themed: inspired by party-game chores in spirit, not copied from any game.

Next candidates: rack wiring (server overload as a hazard), "hold the line" during a traffic spike, untangle
`node_modules` (2018), find the prompt injection in the guestbook (2024). A pool of several games per hazard,
like viruses and DDoS have, can come later for the others.

## Balance notes

- **Eras take 45–60 minutes** for a typical player (between the scripted active and relaxed ones): 1997 46, 2005 47,
  2011 53, 2018 56 minutes; about three hours for an active player and four for a relaxed one. Each era has a pace
  (`revenuePace`, `typingPace`): its income is divided by it, so everything takes that much longer to afford while
  prices, goals and the relations between eras stay. 2005 ÷9.5, 2011 ÷4, 2018 ÷4.2.
- **1997 keeps its opening fast.** A pace stretches every minute evenly, the first ones too, and those teach the game:
  at ÷4 the first feature waited five minutes and earned nothing. So 1997 has a light pace (revenue ÷2, typing ÷1)
  and longer goals instead: the guestbook to level 35, 46K visitors/s, $3M. The goals sit just below 1997's wall: a
  heavy page on a 28.8k modem takes a minute to load, and at 60K visitors/s the era took over two hours.
- **The framework check is a share now:** 2018 may take at most 15% longer with one framework than another
  (two minutes was right for ten-minute eras). Today 2% (active) and 8% (relaxed).
- **The framework check compares medians, over three seeds.** Every hazard draws from one seeded random stream, so a
  framework whose builds break more often also moves every later traffic spike, infection and minigame. With the
  2018 hazards in, one player's 2018 with Angular took 58, 64 or 71 minutes depending on the seed alone: wider than
  the 15% gate, so a single run measured luck, and lowering Angular's breakage rate once made it *slower*. Each
  framework now plays 2018 three times from the same relaunch, each with its own seed, and CI compares the medians:
  3.8% (active) and 5.1% (relaxed). That took the sim from 3 minutes to 6, so it now runs every run in a worker thread
  on every core: 2 minutes 20 on four, with identical results. CI runs it beside the other checks, which report in
  seconds. Cheaper and better, later: one random stream per hazard kind ("common random numbers"), so a broken
  build can't move the next traffic spike.
- **Typing skills belong to their era.** An audit found that from late 1997 on, 97–100% of a keystroke's value was
  the revenue share (Learn JavaScript, Learn PHP), so the twenty-odd "keystrokes ×N" skills, the frameworks' among
  them, changed almost nothing, and typo reductions had hit the 3% floor by the end of 2005. Now a typing skill
  multiplies a keystroke's whole value, revenue share included, but only in its own era: every era's tools are new.
  Typo reductions work the same way, and each era starts at 25% again. Each era's base pay carries what the earlier
  eras' skills were worth, so a relaunch starts where the last era left off. Typing now builds through an era, from
  about a tenth of a fast typist's income to a quarter, and the frameworks type differently: at the end of 2018 a
  keystroke is worth 30% more with React than with Vue. Retuned: JavaScript's share 0.01 → 0.0015 (1997's ×18
  would otherwise make late-1997 typing half of all income), Rails ×2 → ×1.5, Node.js ×1.5 → ×1.3, REST ×1.3 → ×1.2.
- **Hired help types for you, one hire per era.** A little brother (1.5 keystrokes a second), an unpaid intern in the
  crash (2), a junior developer (2.5), a gig-site freelancer (3), a bootcamp cohort (4) and an AI coding agent (8, more
  than an active player's 6). The first ladder started at 0.2, 0.4 and 1: at the end of their eras those hires were
  0.4%, 1.9% and 4% of income, too little to notice. Era-bound like typing skills, paid offline, never on fire, typos included. The agent
  first typed 12 a second for $60T and cut 2024 by a fifth (median of nine runs 34.5 → 27.2 min); at 8 a second for
  $160T the hires shorten 2011 and 2024 by about 7–10% and the whole game by about 4% (2005 and 2018 within noise).
- **Buffs and hired help, measured together.** `SIM_WITHOUT=fire,offers,hires` plays the same game without them,
  and each era's report says how much of it every buff was running. With all three, the active player's game took
  154.6 minutes against 207.5 without (−25%), the relaxed player's 217.6 against 295 (−26%): on fire saved 12%, offers
  10%, hired help 6.5%. On fire was running 29–45% of every era, so it wasn't a moment but the normal state. It keeps
  its ×3 and now lasts 15 seconds instead of 30; a clean keystroke adds 0.008 heat instead of 0.01, and a typo takes
  0.016 instead of 0.02, so 2018 and 2024's typo rates don't shut it out. Now it runs 13–25% of an era for the active
  player and 7–12% for the relaxed one, and the games take 170.3 and 234.0 minutes: buffs and hires together save
  18–21%. Offers (5–15% each) and hires stay as they were. Quick fix runs 34–75% of the time: see "Known issues".
- **The 2018 hazards cost about 5–8% of the era.** Broken builds take 7–8% of play time in minigames, and the GDPR
  is tuned so every banner costs something: none about 11% of revenue in fines, honest about 7% in ad value, a dark
  pattern about the same on average but in lumps. The first pass cost 15% whichever was picked, and stretched 2018
  by up to 30%. Now: 49–51 minutes for the active player (47–48 before) and 61–64 for the relaxed one (63–68).
- **The sim is fast enough for long eras.** Purchased effects are summarized once per purchase (products per kind,
  a feature-by-feature map, sums, flags) instead of scanned for every feature on every read. The whole sim went
  from about 22 minutes to 2 for four times the simulated play, with results identical to the unsummarized one.

- **The game's own cost.** The economy is read many times a frame (stats, status bar, shop, checklist, tips,
  tickets) while the state changes ten times a second; in 2018 that took 81 ms of script per second of play. Base
  visitors, demand, page weight, server load, net revenue and the snapshot are now cached per state object
  (`memoizeByState`: states are replaced, never changed in place): 19 ms.

- **2018 pacing:** 9.5–9.8 minutes for the active player and 11.7–12.6 for the relaxed one, whichever framework,
  next to 2011's 10.8 and 12.3. The first pass priced 2018 from 2011's prices instead of from the income players
  arrive with ($3B/s): the first skill and feature cost 5.5 minutes of it, and the era took 15–16 minutes. Now
  they cost about 20 and 35 seconds, like 2011's did, and the goals keep 2011's growth (×80 in visitors) and
  its budget rule (about three minutes of end income): 150B visitors/s and $50T.
- **The framework wars are balanced by the sim.** Each player plays 2018 with all three frameworks, branched from
  the same relaunch, and CI fails when one makes 2018 more than two minutes slower than another. The first pass had
  Angular fastest and Vue slowest for both players; now React's keystroke boost (×1.8) suits the active typist,
  Angular's traffic (×1.62) the relaxed one, and Vue is cheapest. Angular still leads narrowly (0.2 and 0.7
  minutes): the hazards batch, where Angular has the least to install, must pay for that, not add to it.

- **End goals scale with content.** Every 2011 batch reruns the sim and moves the goals so the era keeps its length:
  the looks batch added multipliers and a feature, and 2011 dropped to 9.5–11.4 minutes, so the goals went from
  500M visitors/s and $250B to 800M and $450B (back to 10.7–12.8); the backend batch, to 1B and $550B
  (10.8–12.3). "Every 2011 feature" grows on its own.
- **2011 pacing:** 11–13 minutes for the scripted players, like the other eras. Retiring the tag cloud and the
  Flash intro took their traffic away (relaxed 12 → 17 minutes); the 2011 features bring half as much again
  (share buttons 750K, video 2.25M, activity feed 6M visitors/s per level) to win it back. The visitor gate
  was the bottleneck, not the budget: cutting the budget 40% saved only 1.4 minutes. Two fixes got it there: cloud steps
  grow geometrically (a flat +12M per instance at ×1.3 the price stopped scaling at about 20 instances), and the
  budget is about two minutes of end-of-era income (a $2T budget meant 19 minutes of saving with nothing to buy).
- **The relaunch costs something:** phone visitors bouncing and Flash dying cut income for the first minute of
  2011, until responsive design and HTML5 media win it back. Tuned so it reads as a challenge, not a punishment.
- **The steepest-minute check now measures underlying income** (no infections, pop-ups, spikes or quick-fix
  bonus). Before, cleaning an infection that took out your biggest feature read as a ×30 "snowball".

- **Late 2005 used to snowball** (income ×24 in one simulated minute, era over in 5 minutes). Fixed by
  spreading 2005 prices, making late features cost and produce more, and splitting hosting into six
  tiers about 4× apart: when traffic is stuck at capacity, an upgrade multiplies income by that gap.
  Now the steepest minute is ×4.7–8.1 and 2005 takes 12–16 minutes for the scripted players.
- **An overloaded server serves what it can.** Past 200% load most visitors get a 503 page, but traffic
  is capped at capacity, never zero. Dropping to zero caused a death spiral: no income, so no upgrade.
- **The Flash intro could be switched off in 2005.** Switchable features keep their levels; switched off they
  add no visitors and no page weight. The 2011 scroll-jacking toggle can reuse this.
- The simulation prints each player's steepest minute (income growth within one minute) to spot snowballs.
- **The scripted players used to hoard.** While saving for an unaffordable item they bought nothing, even
  things that pay for themselves first, then spent everything at once. They now buy those meanwhile, like a
  person would. That made them faster (2005 in 9–11 minutes) and showed a real late-2005 snowball the
  hoarding hid: ×13–14 within the era's last minute. Next balance pass: the late 2005 features.
- **The old top hosting tier was hiding a snowball.** With cheap capacity, demand jumped ×20 in one
  minute at the end of 2005: the $100M "cloud" was the real brake. The dated ladder brakes with smaller steps
  instead: steepest minute ×6.7 (active) and ×4.2 (relaxed), 2005 takes 11–13 minutes.

## Pop-up rules (all eras)

- Every pop-up has a safe × in the title bar. Body buttons vary per pop-up: none, a safe close,
  only the scam button, a "click here" link, or both buttons being scams.
- Falling for a scam costs 10% of your money and posts what happened to the news.
