# Gifter

Find a gift for a friend in about a minute. One 3D gift box stays on screen from the home page to
the results. Answer a short quiz and it wraps itself: the paper follows their interests, a small
object for each interest circles it, the ribbon and bow follow the occasion and budget, and their
name swings in on the tag. Then the box shakes, unties, bursts open, and the ideas come out: one
best match and eleven more, each with the reason it fits and a link to Amazon.

![The Gifter home page: a wrapped 3D gift box beside the headline "Find a gift they'll actually love"](docs/home.jpg)

| The quiz wraps the box | The ideas come out of it |
| --- | --- |
| ![Question 4 of the quiz: music and reading are picked, and the box wears music-note and open-book paper](docs/quiz.jpg) | ![The results page: the answers, the filters and the best match](docs/results.jpg) |

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Framer Motion and three.js
(@react-three/fiber 9 and drei 10). No accounts and no database. Phones without WebGL, with
data saver or with reduced motion get a flat drawn box instead, and every feature still works.

## What's on the site

| Page | What it does |
| --- | --- |
| **Home** `/` | The closed 3D box floats and turns a little toward the pointer; on hover its lid lifts and light comes out, and a click makes it jump and drop some confetti. Headline, question 1 right on the page, how it works (one ribbon runs through the three steps), three example boxes on a shelf, "Browse by interest" (14 tiles with the real number of ideas; a tile starts the quiz with that interest picked), what makes Gifter different, questions and answers (with FAQ structured data), and a closing call to action that the same 3D box flies down to. |
| **Quiz** `/quiz` | Seven questions, one per screen. Back keeps answers and unwraps the last change; optional questions have Skip. The box sits beside the question (above it on phones) and wraps itself as you answer. |
| **Results** `/results?…` | The page slides up to the box and it opens (2.5 s the first time, 0.6 s after that; a click or key skips it), the best match rises out of it and the box moves to the corner. Each card has the reason it fits, a "Why it fits" list, the budget band, the age range, and **Love it / Not for them / Compare**. Saving flies the card into the corner box, which counts saved gifts. Below the ideas: a **gift set** (2–3 smaller gifts inside the budget), a **card message** writer and a **birthday reminder** (.ics). Answer chips, budget and interest filters, "Show me different ideas", share. |
| **Gift edits** `/collections` | Six hand-picked collections, each three gifts that belong together ("The Gamer Edit: Setup → Play → Level up"). The home page shows the first three. |
| **An edit** `/collections/gamer` … | Editorial page: a wrapping-paper hero with the edit's name, its three words and the box opening with the picks; a quote and a short story; the three picks (numbered after the words, each with a note, budget band, age range, Amazon link and Save); "Start the quiz" with the edit's interest already picked; more edits. |
| **Saved** `/saved` | Saved gifts on this device, remove one, share the list, or open someone else's shared list and save it. |
| **How it works** `/about` | The questions, the scoring table (read from the code, so it can't drift), the age, budget and variety rules, where the ideas come from, how the site earns money, privacy. |
| **Privacy** `/privacy` | What is stored and where, and a "Clear my data" button that removes every note Gifter keeps in the browser. |
| **Box lab** `/dev/box` | For development: the 3D box alone with a control for every state (answers, hover, shake, each reveal stage, skip, corner) and a live draw-call and triangle counter. Not linked anywhere and marked `noindex`. |

The header links to Saved (and Gift edits and How it works from tablet width up) and has a **paper
button** (three small paper samples) that lets a visitor change the colors of the whole site. The
footer links to every page and carries the Amazon Associates disclosure.

## Look and feel

The site looks like **wrapping paper printed with one ink**. The header, the top of each page and
the footer are one sheet of paper with the 14 interest motifs printed tone on tone; cards, buttons
and dialogs are gift labels with scooped corners; "Best match" and the scores are pieces of
ribbon. It comes in three looks, and one word in `config/site.ts` picks the one everybody sees
first, on the pages, the 3D box, the tab icon and the social preview:

```ts
const LOOK: LookName = "green";   // "green" = mint and evergreen, "blue" = blue and white, "gold" = black and gold
```

- **Visitors can change it** with the paper button in the header. The new paper unrolls down the
  page, the 3D box turns and is wrapped again, and the choice is kept in that browser. Set
  `paperPicker: false` in `config/site.ts` to take the button away. When you change `LOOK`,
  earlier choices no longer count, so everybody sees the new look.
- **To preview a look** without changing anything, add `?look=gold` (or `green`, `blue`) to any
  address, for example <http://localhost:3000/?look=gold>. It stays on in that browser tab only.

The green look is built from four colors: **Mint Whisper `#D1F2EB`** (soft bands, headings on
paper), **Emerald Green `#50C878`** (main button on paper, ribbons), **Forest Teal `#0B6E4F`**
(headings, buttons, links) and **Dark Evergreen `#013220`** (the paper itself, text). It is also
the only look with a sprig of evergreen and white berries in the bow (`sprig: true`).

| Name | Mint and evergreen | Blue and white | Black and gold | Used for |
| --- | --- | --- | --- | --- |
| `background` / `surface` | `#FFFFFF` / `#FFFFFF` | `#FFFFFF` / `#FFFFFF` | `#0C0B09` / `#171310` | Page / cards, inputs and dialogs |
| `panel` / `glow` | `#D1F2EB` / `#A5E3CE` | `#EDF2FF` / `#D3E0FF` | `#201A14` / `#4E3D1C` | Soft bands and notices / the lit spot behind the gift box |
| `ink` / `inkSoft` | `#013220` / `#2B5B49` | `#0B1B5E` / `#46558F` | `#F6EFDF` / `#C6BB9C` | Text / secondary text |
| `heading` | `#0B6E4F` | `#1235C4` | `#DDB95F` | Big headings |
| `line` / `lineStrong` | `#B4E2D5` / `#4A8D75` | `#CFDAFB` / `#7385C6` | `#3F3526` / `#8C7A4B` | Hairlines / control borders |
| `primary` / `primaryStrong` | `#0B6E4F` / `#013220` | `#1235C4` / `#0C2799` | `#D9B45B` / `#EBCB7C` | Buttons, links, selected states / hover |
| `paper` / `paperMotif` | `#013220` / `#0A4A34` | `#1235C4` / `#3052DB` | `#0C0B09` / `#2B2318` | The wrapping-paper bands and what is printed on them |
| `foil` | `#D1F2EB` | `#FFFFFF` | `#DDB95F` | Headings and the string on those bands |
| `stamp` / `stampStrong` | `#50C878` / `#D1F2EB` | `#FFFFFF` / `#BFD1FF` | `#DDB95F` / `#F0DDAA` | The main button on those bands / hover |

Every text pair passes WCAG AA (4.5:1 or more) in all three. `tests/looks.test.ts` checks the
numbers, and the e2e run checks every page with axe-core in each. The gift-box papers, ribbons and
tags come from seven more colors per look (`wrap`), mixed by one recipe in `lib/theme.ts`, so the
3D box, the flat box, the gift drawings and the confetti always match. A ribbon that would blend
into its paper moves to a color that stands out. The friend's gender never changes a color.

**Fonts:** Yeseva One for headings and Jost for text, both self-hosted by `next/font` (the copies
in `assets/fonts/` draw the social preview). Both are free under the Open Font License.

The 3D box is matte paper with a satin ribbon, rounded edges, one key light and a soft contact
shadow. The scooped corners use CSS `corner-shape`; a browser that doesn't know it yet shows round
corners instead.

### What moves

Every animation is a step in **wrapping a gift**, and they all live in one file, `app/motion.css`
(the 3D ones are in `components/scene/`).

| Where | What happens |
| --- | --- |
| Top of every page | The pattern is printed onto the paper from left to right. |
| Home, opening | The gift box is set down, the string is drawn from it to the tag, the tag with question 1 swings until it hangs still, and light runs once over the main button. |
| Home, scrolling | A ribbon is pulled through steps 1 → 2 → 3 and tied in a bow; the example boxes are set down on their shelf; the small icons draw themselves; the 3D box flies down to the end of the page. |
| Home, mouse | Lids lift and scraps jump out, the corner of a paper sample folds over, the labels on an edit roll up, a ribbon is pulled under the header links, arrows lean the way they point. |
| 3D box | Now and then it pops its lid to peek out. It hops and lands with a little squash, the bow bounces after it, and small objects jump out of the box before they circle it. |
| Changing the paper | The new page unrolls from the top behind a roll of its own paper, and the box is wrapped again. |
| Quiz | Answers are dealt onto the table, the check is stamped on, the picked paper or bow hops into the box, the progress ribbon is pulled along. |
| Results | Curled streamers fly with the confetti, the best match draws its picture and ticks off "Why it fits", other pictures draw themselves as they come up. Love it throws small hearts and the cards glide to their new places; Not for them tears the card off. |
| Saved | A removed card is torn off and the others glide into the gap. |
| How it works | The points in the score table are ribbons, pulled out to their length one after another. |

Rules they follow: words and buttons are there from the first frame and never wait for an
animation; everything ends by itself (only the box on the loading screen repeats); movement uses
transforms, so nothing shifts the layout; and with **reduced motion** switched on in the system
nothing moves (a replaced card only fades in). Effects tied to scrolling need `animation-timeline` (Chrome, Edge, Safari 26);
other browsers show the finished state.

---

## Run it

**On Windows:** double-click `start-gifter.cmd`. It finds Node, installs packages the first time,
starts the site and opens your browser once the site answers. Close the window (or press
Ctrl+C) to stop it.

**Anywhere else (Node 20.9 or newer):**

```bash
npm install
npm run dev          # http://localhost:3000, reloads as you edit
npm run local        # the same, but picks a free port and opens the browser when ready
```

**Production build:**

```bash
npm run build
npm start            # http://localhost:3000
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to your real address before you
deploy. Share links, the canonical URLs and the social preview image use it.

## Check it

| Command | What it does |
| --- | --- |
| `npm test` | 164 unit tests: scoring, strict filters, widening, variety, `buildAmazonLink`, share links, reasons, "Why it fits" and age labels, gift edits, gift data rules, the Amazon provider (with a fake Amazon), five friend profiles; the 3D box spec (what each answer changes, Back, budget layers, gender never changes colors, the reveal timeline); and the features (Love it / Not for them re-ranking and in-place replacement, gift sets inside the budget, card messages, the .ics file and its Feb 29 rule); and all three looks (contrast of every text pair, ribbons, tags and sprigs that stand out, the preview switch, the remembered pick, the first frame). |
| `npm run typecheck` | TypeScript, strict mode. |
| `npm run lint` | ESLint with the Next.js and React rules. |
| `npm run check` | All three above. |
| `npm run test:e2e` | After `npm run build`: opens the real site in Edge or Chrome and takes the quiz for five profiles at 360 px and 1440 px. Checks results, Amazon links, that names never reach the URL, layout, 44 px touch targets, keyboard use, accessibility (axe-core, WCAG 2.2 AA), answer chips, filters, "Show me different ideas", saving and sharing, the home sections, interest tiles, FAQ, footer links, the How it works and Privacy pages, "Clear my data" and the Gift edits pages; then every page again in each of the other looks, the paper picker, the animations (they come to rest, leave nothing behind, never leave a drawing unfinished and never make the page wider than the window), and the home page in both text directions. Next, with the GPU on: pages without a box load no 3D code, the 3D box loads, the canvas is hidden from screen readers and never blocks a tap, the tag shows the name, Back removes the ribbon, the box shakes, the reveal plays, blocks the cards and skips on a click, and the box lab stays inside its draw budget; and every result feature (Love it, Not for them, Show hidden, tilt, compare, save into the corner box, gift set, card message with Copy, birthday reminder). Last, reduced motion (nothing may move), and the flat box without WebGL and with data saver. Screenshots go to `test-results/e2e/`. Set `E2E_BROWSER` to use another Chromium browser, or `E2E_BASE_URL` to test a server that is already running. |

### Latest results (23 December 2026, production build, mint and evergreen switched on)

- `npm run check`: types and lint clean, **164** unit tests pass (2 are skipped on purpose: they
  check the sprig on the bow, which only the green look has).
- `npm run test:e2e`: **484/484** checks pass: 5 profiles at 360 px and 1440 px, interactions,
  info pages, every page in the other two looks, the paper picker, the animations (they come to
  rest, clean up, and never make a page wider than the window), both text directions, the 3D box
  (loading, taps through the canvas, name tag, Back, shake, reveal and skip, draw budget), every
  result feature, and the flat box with reduced motion, WebGL off and data saver. No console
  errors (the one 404 logged is the test's own made-up gift edit).
- The box lab on a laptop GPU: 9,614 triangles, 15 draw calls, 6 textures, 60 fps.
- Lighthouse 12, mobile (simulated slow 4G), median of 3–5 runs with the lowest and highest:

  | Page | Performance | Accessibility | Best practices | SEO |
  | --- | --- | --- | --- | --- |
  | Home | 91 (85–91) | 100 | 100 | 100 |
  | Quiz | 95 (93–95) | 100 | 100 | 100 |
  | Results | 90 (86–92) | 100 | 100 | 100 |
  | Saved | 95 (95–96) | 100 | 100 | 100 |
  | Gift edits | 95 (91–96) | 100 | 100 | 100 |
  | An edit (gamer) | 92 (92–93) | 100 | 100 | 100 |
  | How it works | 96 (95–97) | 100 | 100 | 100 |
  | Privacy | 97 (97) | 100 | 100 | 100 |

  Layout shift (CLS) is 0 everywhere. Scores move a few points with how busy the computer is, so
  compare two versions side by side, in turns, not with old numbers. The 3D code is not part of
  these numbers: it loads after the first interaction or 2.5 s of idle time.

---

## Rename the site, change colors or the Amazon tag

Everything brand-related lives in **`config/site.ts`**:

```ts
const LOOK: LookName = "green";                // or "blue" or "gold"

export const LOOKS = {
  green: { scheme: "light", colors: { … }, wrap: { … }, sprig: true },
  blue: { scheme: "light", colors: { … }, wrap: { … }, sprig: false },
  gold: { scheme: "dark", colors: { … }, wrap: { … }, sprig: false },
};

export const siteConfig = {
  name: "Gifter",
  tagline: "…",
  description: "…",
  paperPicker: true,                           // the paper button in the header
  amazon: { store: "www.amazon.com", tag: "yourtag-20" },
  results: { count: 12, minimumMatches: 6 },
};
```

- **Name and tagline** are used in the header, page titles, the social preview and the manifest.
- **Look:** `LOOK` picks the colors everybody sees first. Restart `npm start` (after a new build)
  or just reload with `npm run dev`.
- **Colors** become CSS variables, and every Tailwind color class follows them (`bg-primary`,
  `text-ink`, `bg-panel`, …). Use six-digit hex values: the 3D box and the social preview read
  them too. `npm test` tells you if a text pair drops below 4.5:1 contrast.
- **Amazon:** `store` is the Amazon site to link to, and `tag` is your Associates tracking ID.
  Leave `tag` as `""` and links are built without it. **Replace `yourtag-20` with your own tag
  before going live.**

**Words:** every piece of text on the site is in **`content/strings.ts`** (the `en` dictionary).
To add Arabic later, add an `ar` dictionary with the same shape, register it in `dictionaries`, and
set `locale: "ar", direction: "rtl"` in `config/site.ts`. The layout uses logical spacing
(`ms-`/`me-`, `text-start`), so it mirrors correctly.

## Add or change gifts

Gifts live in **`data/gifts/`**, one file per interest (`gaming.ts`, `animals.ts`, …).
Add an object to the array:

```ts
{
  id: "animals-cat-window-perch",        // unique; prefix with the file name
  name: "Cat window perch",
  description: "A suction-cup hammock that gives a cat the best seat by the window.",
  interests: ["animals", "home"],        // the first one picks the card colors
  subInterests: ["animals:cat"],
  ageMin: 10, ageMax: 99,                // who it is safe and suitable for
  genders: ANYONE,                       // ["any"] unless it truly suits only one
  occasions: ["birthday", "new-home", "thank-you", "just-because"],
  relationships: EVERYONE,
  budget: "25-50",                       // under25 | 25-50 | 50-100 | 100-200 | 200plus
  amazonQuery: "cat window perch suction cups hammock",
  kind: "pet",                           // picks the illustration and keeps results varied
  // art: "turntable",                   // optional: a more specific drawing than the kind's
}
```

The drawings are in `components/art/kinds.tsx`: one per `kind`, plus a few more specific ones
(`monitor`, `tent`, `turntable`, `ukulele`, `microphone`, …) that a gift can pick with `art`.

Rules (the tests enforce most of them, so run `npm test` after editing):

- **Real products only.** `amazonQuery` should be specific enough that the Amazon search
  shows the right thing. Never invent prices, ratings or ASINs.
- **`asin` is optional.** Add one only after checking it on Amazon. The link then goes straight
  to that product instead of a search.
- **Age is a hard filter.** `ageMin` is the youngest age it is safe for: `0` means safe for babies
  (no small parts, cords or batteries); check the age guidance on the product. The tests reject
  knives, blades, lasers, lighters, fireworks and airsoft for under-13s, and alcohol, vapes and
  tobacco for under-18s.
- **Budget is a hard filter.** Pick the band the typical price falls in. Each file needs 10+ gifts
  and at least one per budget band.
- **Follow-up ids** (`subInterests`) must exist in `lib/quiz.ts`, and the interest before the colon
  must be in `interests`.
- Shared lists (`EVERYONE`, `CLOSE`, `FAMILY`, `KIDS`, `ANYONE`, `EVERYDAY`, `ALL_OCCASIONS`) are in
  `data/gifts/shared.ts`.

To add a **new follow-up option**, add it to `SUB_INTERESTS` in `lib/quiz.ts` and give it a label and
a reason in `content/strings.ts` (`subInterests`). Reasons use verbs in braces (`{loves}`, `{is}`),
which become "loves" for "Maya", "she" or "he" and "love" for "they".

## Add or change a gift edit

Edits are in two places:

1. **`data/collections.ts`**: the interest (colors, box paper and the quiz shortcut), the occasion
   (the box ribbon) and three gift ids, one per word.
2. **`content/strings.ts`** → `edits`: the title, the three words, tagline, quote, story, one note
   per pick and the text on the box tag (16 characters at most).

To add one, add its slug to `COLLECTION_SLUGS` in `lib/types.ts`, then fill in both places. The
page, the sitemap entry and the links appear on their own. `npm test` checks that the picks exist,
fit the theme, span more than one budget band and have three different drawings.

## How it fits together

```
 quiz answers ──► sessionStorage (answers + name, this tab only)
      │
      ▼
 /results?for=…&g=…&age=…&i=…&f=…&o=…&b=…      (answers only, never the name)
      │  server: parse + validate (lib/share.ts)
      ▼
 ResultsView (client) ──► lib/matching.ts  rankGifts(): filter by age + budget,
      │                                    score out of 100, mix for variety,
      │                                    widen the budget if < 6 match
      ├──► lib/reasons.ts   "Because she loves cats and just moved home"
      ├──► lib/fit.ts       "Why it fits" chips and "Ages 10+"
      └──► /api/products ──► GiftProvider: LocalProvider (default)
                                         or AmazonProvider (Creators API, server only, cached)
```

- **State** lives in two small stores (`lib/stores.ts`, built on `useSyncExternalStore`):
  answers in `sessionStorage`, saved gifts in `localStorage`. The server only sees what is in
  the page address (the answers, never the name) and, when Amazon data is on, the gift ids sent
  to `/api/products`.
- **The URL is the source of truth** for results, so links can be shared and bookmarked. The name
  is shown only when this tab's own answers match the link.
- **The flat box** (`components/box/`) is one SVG. `lib/box.ts` turns answers into a "look"
  (paper per interest, ribbon per occasion, tag per relationship or name). It is always in the
  page, so text, buttons and the box picture work before any 3D loads, and it stays when the 3D
  box can't (see below).

### The 3D gift box

```
 answers ──► lib/scene.ts (one store: mode, step, answers, hover, shake, reveal, saved pulse)
                 │                         ▲
                 ▼                         │ page anchors: <BoxAnchor role="hero|quiz|stage|dock|dev">
 lib/box3d.ts  specFromAnswers()  ──►  components/scene/  (one <Canvas> for the whole site)
   proportions per age band,             GiftBox3D   paper shell, lid, ribbon layers, bow, tag,
   paper per interest, props,                        orbiting props, glow
   ribbon and bow per occasion,          textures    2D canvas textures: paper patterns and the
   layers per budget                                 name tag (Arabic joins correctly)
                                         Confetti    one instanced mesh in the paper colors
 lib/reveal.ts  one timeline for the reveal (bow, ribbon, lid, confetti, best card, grid, corner),
                shared by the 3D scene and the cards so they stay in step
```

- **One canvas** (`SceneRoot` in the root layout) is fixed over the page, transparent,
  `aria-hidden` and `pointer-events: none`, so it never blocks a tap or scrolling. Pages put
  invisible `BoxAnchor` boxes where the box should be; the scene flies the box between them
  with springs (`lib/spring.ts`). Camera units match CSS pixels, so the box lands exactly on
  its anchor at any screen size.
- **When it loads:** after the first tap, key or scroll, or after 2.5 s of idle time, and only on
  pages that show a box, if WebGL works, data saver is off and reduced motion is not set
  (`?box=flat` turns it off for this browser, `?box=3d` back on). Until then, and in all those
  cases, the flat SVG box stays. When the 3D box is ready, `<html data-box3d="ready">` fades the SVG out.
- **What each answer changes:** who or the name swings a tag in; age changes proportions and
  pattern size; each interest wraps new paper and adds a small object circling the box; a
  follow-up swaps the object (dog → bone, cat → yarn ball); the occasion sets ribbon color and
  bow shape; the budget adds ribbon layers and a bigger bow. Back plays the change in reverse.
  Gender never changes colors.
- **Cost:** `frameloop="demand"` (it draws only while something moves) and it pauses when
  the tab is hidden. Pixel ratio 1–1.75, lowered by drei's `PerformanceMonitor` when frames
  drop. The full box with props and confetti is about 6,500 triangles and 14 draw calls (budget:
  60,000 and 80); `/dev/box` shows the live numbers. No post-processing. Old textures and
  geometry are disposed when the answers change.

### Results features

- **Love it / Not for them** (`lib/feedback.ts`): loved ideas pull similar ones up (same
  interest, follow-up or kind), rejected ones push similar ones down. A rejected card is replaced
  in the same place by the next best idea; "Show hidden" brings them back. Feedback is kept per
  answer set for this tab only.
- **Gift set** (`lib/sets.ts`): 2–3 gifts of different kinds from cheaper budget bands whose
  band totals fit inside the chosen budget. The total is band math ("up to $90"), never an
  invented price.
- **Compare**: pick up to 3 ideas; a dialog shows why, matched answers, budget, ages and
  occasions side by side.
- **Card message** (`lib/greetings.ts`): templates per occasion and tone (warm, funny,
  short) with the name filled in, editable, with Copy.
- **Birthday reminder** (`lib/ics.ts`): month and day, then a standard .ics file that
  repeats yearly (Feb 29 falls on the last day of February) with an alert a week before. It is
  made in the browser; nothing is sent anywhere.

## How matching works (`lib/matching.ts`)

1. **Strict filters:** age (safe for the youngest age in the band) and budget.
2. **Score out of 100:** interest 40, follow-up answer 25, occasion 15, relationship 10, gender 10.
   Gifts for "any" gender always get the gender points. With "No preference", only "any" gifts do.
3. **Variety:** the list is mixed so one kind of item (five mugs, say) can't fill the top.
4. **Too few matches:** if fewer than 6 gifts match their interests, the budget widens by one band
   on each side (only upward from "Under $25", only downward from "$200+"), and the page says so.
5. **"Show me different ideas"** moves to the next 12. After the last page it starts again at the top.

---

## Amazon product data (optional): Creators API

By default Gifter uses `LocalProvider`: custom illustrations, budget bands and Amazon search links.
No calls go to Amazon. `AmazonProvider` can add real product titles, images and prices through the
**Amazon Creators API**, which replaces the retired Product Advertising API 5.0.

1. Join Amazon Associates. Amazon opens Creators API access once your account meets its sales
   requirement (at the time of writing, 10 qualifying sales in the last 30 days).
2. In Associates Central, open **Tools → Creators API** and create credentials. Note the
   credential ID, secret and **version** (3.1 = North America, 3.2 = Europe, 3.3 = Far East).
3. Copy `.env.example` to `.env.local` and fill it in:

   ```bash
   AMAZON_CREATORS_API_ENABLED=true
   AMAZON_CREATORS_CREDENTIAL_ID=...
   AMAZON_CREATORS_CREDENTIAL_SECRET=...
   AMAZON_CREATORS_CREDENTIAL_VERSION=3.1
   AMAZON_CREATORS_MARKETPLACE=          # optional: defaults to the store in config/site.ts
   AMAZON_CREATORS_PARTNER_TAG=          # optional: defaults to the tag in config/site.ts
   AMAZON_CREATORS_TPS=1                 # calls per second your account allows
   ```

4. Restart the server.

How it behaves:

- **Server only.** Keys stay in `.env.local` (git-ignored). The browser only calls
  `/api/products?id=…`, and the server talks to Amazon.
- **Cached:** access tokens until shortly before they expire; product data for 1 hour (Amazon's
  rule for offers). Requests are rate-limited to `AMAZON_CREATORS_TPS`.
- **Falls back to `LocalProvider`** for any gift where Amazon fails, so links always work.
- Prices are shown with the time they were checked and a note that Amazon's price at purchase
  applies. Product links use Amazon's own `detailPageURL` unchanged.
- Gifts with an `asin` use `getItems`. The others use `searchItems` with their `amazonQuery`.

Code: `lib/providers/` (`types.ts` interface, `local.ts`, `amazon.ts`, `cache.ts`, `index.ts`
switch). Before relying on it in production, check the current
[Creators API docs](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/introduction).
The API is new, and Amazon may change details.

---

## Privacy

- The friend's **name never goes into a URL.** It stays in this browser tab (`sessionStorage`) and
  only appears on the gift tag and in the reasons.
- Share links carry only the answers (who, age band, interests, occasion, budget).
- Saved gifts and the paper a visitor picked are stored on the device (`localStorage`). The saved-list
  share link carries gift ids only.
- No cookies, no analytics and no account.
- The **Privacy** page (`/privacy`) says all of this in plain words and has a "Clear my data"
  button that removes saved gifts, answers and every other note from the browser.

## Project map

```
app/                  pages: home, quiz, results, saved, gift edits, about, privacy, API route,
                      404/error, SEO files (sitemap, robots, manifest), OG image; globals.css
                      (colors, labels, corners) and motion.css (every animation)
components/
  home/               question 1, the ribbon through the steps, example boxes, interest tiles, FAQ,
                      the box at the end of the page
  collections/        gift edit cards, the three picks, the arrow-word motif, quiz shortcut
  box/                the flat gift box (GiftBox, SVG), bows per occasion, caption
  scene/              the 3D gift box: one canvas (SceneRoot, SceneCanvas), the box, geometry,
                      materials, canvas textures, props, confetti, page anchors
  dev/                the box lab for /dev/box
  quiz/               question steps (also used by the edit-answer dialogs), progress, flow
  results/            results view, cards, illustrations, chips, filters, share, edit dialog,
                      reveal timing, corner box, Love it / compare / gift set / card message /
                      birthday reminder
  saved/              saved list and shared lists
  art/                SVG motifs per interest, sheets and swatches of wrapping paper, item drawings
                      per kind, UI icons
  privacy/            "Clear my data"
  layout/             header, paper picker, footer, logo and the wrapping-paper band at the top of a page
  ui/                 button styles, tilt, gliding lists, flying copies of cards, small one-off motions
  providers/          toast messages and the animation loader
assets/fonts/         the two fonts as files, for the social preview image
docs/                 the pictures in this README
config/site.ts        name, look (green, blue or gold), the palettes, paper picker, Amazon store and
                      tag, result counts
content/strings.ts    every piece of text (add languages here)
data/gifts/           226 gifts, one file per interest
data/collections.ts   the six gift edits
lib/                  matching, reasons, fit labels, quiz rules, share links, Amazon links,
                      stores, look (which palette is on), unroll (changing it), theme (box colors),
                      providers; box3d (answers → 3D box), scene (the shared store), reveal
                      (timeline), spring, feedback, sets, greetings, ics
tests/                unit tests (Vitest)
scripts/              e2e-profiles.mjs (browser test), start.mjs (local start)
start-gifter.cmd      double-click start on Windows
```

## Notes on choices made

- The `Gift` type has one extra required field, **`kind`** (mug, book, gadget, …). It drives the
  card illustration and keeps the top results varied.
- **Required questions:** who, gender (with a "No preference" option) and age. **Optional, with
  Skip:** interests, the follow-ups and the occasion. Budget is required, and the last question.
- An incomplete or broken share link shows a friendly page with a button that finishes the quiz
  from where the link stopped.
- Results pages can be indexed by search engines. Each answer set has one canonical URL
  (fixed parameter order), and no URL can ever contain a name.
- The stylesheet is one file (about 14 KB gzipped) that every page shares, and animation code loads
  after the page is usable. Both help slow phones. Next can also inline the stylesheet
  (`experimental.inlineCss`), but it then sits in every page three times: the home page was 75 KB
  that way and is 32 KB now, and the first paint comes about 0.2 s earlier.
- **The first frame is plain on purpose.** The printed paper and the cut-in label corners take a
  phone that opens the site for the first time about 0.2 s to draw, so the first frame shows the
  words on plain paper with round corners, and both arrive right after it (`firstFrameScript` in
  `lib/look.ts`, `html[data-frame]` in `app/globals.css`). The wide shadow under the first
  question hangs on a plain box behind the label (`label-shadow`) for the same reason.
- The quiz page renders per request, so the HTML already holds the real question for `?step=`
  (no loading skeleton). Moving between questions uses `history.pushState`, which Next.js keeps
  in sync with `useSearchParams`, so answering never waits for the server. Browser Back and
  Forward move between questions.
- On the home page, sections below the first question use `content-visibility: auto` (the
  `below-fold` utility in `app/globals.css`), and the three example boxes are drawn only when
  they come near the screen. The first paint stays fast even though the page is long.
- Gift edit pages are built ahead of time. If you switch on the Amazon Creators API, rebuild
  (`npm run build`) so they show live product details too; results pages pick it up on restart.
- **3D defaults chosen:** three.js is pinned to 0.182 because newer versions print a
  deprecation warning through fiber 9 on every page. The box is built from shapes in code (no
  model files). The 3D code (~250 KB gzipped) loads only after the first interaction or 2.5 s
  of idle time, so it never competes with the first paint; Lighthouse does not see it. Gift
  edits, saved, about and privacy have no box, so they never load it. WebGL support is checked
  at that moment too, because the check alone can hold up a slow phone for 0.1 s.
- On the results page the gift set, card message and birthday reminder load as separate
  chunks, and only when the visitor scrolls near them; the compare dialog loads when the first
  idea is added. The Love it / Compare buttons are drawn right after the page becomes
  interactive. This keeps phones' first load light.
- `/dev/box` ships with the site so the box can be checked on a real phone, but it is not
  linked and asks search engines not to index it.
- The home-page interest counts and the numbers on How it works (gift count, scoring weights,
  page size, minimum matches) are read from the data and code at build time, so they can't go
  out of date.
