// End-to-end check of Gifter in a real browser (Edge or Chrome, via playwright-core).
//
//   npm run build && npm run test:e2e
//
// Walks five friend profiles through the quiz at 360px (phone) and 1440px (desktop) and
// checks the results, links, privacy of the share URL, layout, touch targets, keyboard use,
// accessibility (axe-core), answer chips, filters, "different ideas", saving and sharing.
// Then the 3D gift box (loading, Back, shake, reveal and skip, draw budget) and the result
// features (Love it / Not for them, compare, save into the corner box, gift set, card
// message, birthday reminder), the two other looks on every page, the paper picker in the
// header, the animations (they end, clean up after themselves and stay off with reduced
// motion), and the flat fallback without WebGL and with data saver on.
// Uses E2E_BASE_URL when set; otherwise starts `next start` on a spare port by itself.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "test-results", "e2e");
mkdirSync(outDir, { recursive: true });

const axePath = require.resolve("axe-core/axe.min.js");

const browserPaths = [
  process.env.E2E_BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/microsoft-edge",
].filter(Boolean);

const PROFILES = [
  {
    id: "1-sister-maya",
    name: "Maya",
    relationship: "Sibling",
    gender: "Female",
    age: "26–40",
    interests: ["Animals", "Home"],
    subs: ["Cat", "Plants"],
    occasion: "New home",
    budget: "$25–50",
    expect: { heading: "Gift ideas for Maya", reason: "Because Maya loves cats and just moved home", band: "$25–50" },
  },
  {
    id: "2-dad",
    relationship: "Parent",
    gender: "Male",
    age: "60+",
    interests: ["Cooking", "Outdoors"],
    subs: ["Grilling & BBQ", "Fishing"],
    occasion: "Birthday",
    budget: "$50–100",
    expect: { heading: "Gift ideas for your parent", reason: "Because he loves to grill and has a birthday coming up", band: "$50–100" },
  },
  {
    id: "3-colleague",
    relationship: "Colleague",
    gender: "No preference",
    age: "26–40",
    interests: [],
    subs: [],
    occasion: "Thank you",
    budget: "Under $25",
    expect: { heading: "Gift ideas for your colleague", reason: "Because they deserve a big thank-you", band: "Under $25" },
  },
  {
    id: "4-kid",
    relationship: "Friend",
    gender: "No preference",
    age: "4–7",
    interests: ["Gaming", "Cars"],
    subs: ["Nintendo", "Model cars & LEGO"],
    occasion: "Birthday",
    budget: "$25–50",
    expect: { heading: "Gift ideas for your friend", widened: true },
  },
  {
    id: "5-partner",
    relationship: "Partner",
    gender: "No preference",
    age: "18–25",
    interests: ["Music", "Travel"],
    subs: ["Vinyl records", "Flies a lot"],
    occasion: "Graduation",
    budget: "$200+",
    expect: { heading: "Gift ideas for your partner", reason: "Because they fly a lot and just graduated", widened: true },
  },
];

const VIEWPORTS = [
  { id: "mobile-360", viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { id: "desktop-1440", viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
];

/* ------------------------------------------------------------------ helpers */

const results = [];
let currentGroup = "";

function check(name, ok, detail = "") {
  results.push({ group: currentGroup, name, ok: Boolean(ok), detail });
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  ${mark}  ${name}${detail ? `  (${detail})` : ""}`);
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Option cards are named "<label> <description>"; match the label at the start. */
const optionName = (label) => new RegExp(`^${escapeRegExp(label)}(\\s|$)`);

async function waitForServer(url, timeoutMs) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const response = await fetch(url, { redirect: "manual" });
      if (response.status < 500) return true;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return false;
}

async function startServerIfNeeded() {
  if (process.env.E2E_BASE_URL) return { base: process.env.E2E_BASE_URL.replace(/\/$/, ""), stop: () => {} };
  if (!existsSync(path.join(root, ".next", "BUILD_ID"))) {
    console.error("No production build found. Run `npm run build` first.");
    process.exit(1);
  }
  const port = 3107;
  const base = `http://localhost:${port}`;
  const nextBin = require.resolve("next/dist/bin/next");
  const child = spawn(process.execPath, [nextBin, "start", "--hostname", "localhost", "--port", String(port)], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  child.stderr.on("data", (chunk) => process.stderr.write(chunk));
  if (!(await waitForServer(base, 60_000))) {
    child.kill();
    console.error(`The server did not start on ${base}.`);
    process.exit(1);
  }
  return { base, stop: () => child.kill() };
}

function watchErrors(page, bucket) {
  page.on("console", (message) => {
    if (message.type() === "error") bucket.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => bucket.push(`pageerror: ${error.message}`));
}

/** Waits until entrance animations are done, so checks see final colors. */
async function waitForSettled(page) {
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll("main *:not(svg *)")].every((el) => {
          const opacity = Number(getComputedStyle(el).opacity);
          return opacity === 0 || opacity >= 0.999;
        }),
      null,
      { timeout: 5000, polling: 100 },
    )
    .catch(() => {});
}

async function runAxe(page, label) {
  await waitForSettled(page);
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    });
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.slice(0, 3).map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n")[1]?.trim() ?? ""}`),
    }));
  });
  check(
    `axe WCAG A/AA: ${label}`,
    violations.length === 0,
    violations.map((v) => `${v.id} [${v.impact}] ${v.nodes.join(" | ")}`).join(" ; "),
  );
}

async function checkNoOverflow(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(`no sideways scroll: ${label}`, overflow <= 0, overflow > 0 ? `${overflow}px too wide` : "");
}

async function checkTouchTargets(page, label) {
  const small = await page.evaluate(() => {
    const items = [...document.querySelectorAll("a[href], button, input, select, textarea, [role='button']")];
    return items
      .filter((el) => {
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.display === "none") return false;
        if (el.closest(".sr-only") || el.classList.contains("skip-link")) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        return rect.height < 44 || rect.width < 44;
      })
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`;
      });
  });
  check(`touch targets >= 44px: ${label}`, small.length === 0, small.slice(0, 6).join(" | "));
}

async function clickOption(page, label) {
  await page.locator("main").getByRole("button", { name: optionName(label) }).first().click();
}

async function waitForStep(page, step) {
  await page.waitForURL(new RegExp(`/quiz\\?step=${step}$`), { timeout: 8000 });
  await page.getByRole("heading", { level: 1 }).waitFor();
}

/** Answers the quiz like a person would and lands on the results page. */
async function takeQuiz(page, base, profile) {
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  if (profile.name) await page.getByLabel("Their name").fill(profile.name);
  await clickOption(page, profile.relationship);
  await waitForStep(page, "gender");
  await clickOption(page, profile.gender);
  await waitForStep(page, "age");
  await clickOption(page, profile.age);
  await waitForStep(page, "interests");
  if (profile.interests.length === 0) {
    await page.getByRole("button", { name: "Skip", exact: true }).click();
  } else {
    for (const interest of profile.interests) await clickOption(page, interest);
    await page.getByRole("button", { name: "Continue" }).click();
    await waitForStep(page, "followUp");
    for (const sub of profile.subs) await clickOption(page, sub);
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await waitForStep(page, "occasion");
  await clickOption(page, profile.occasion);
  await waitForStep(page, "budget");
  await clickOption(page, profile.budget);
  await page.waitForURL(/\/results\?/, { timeout: 15000 });
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.waitForTimeout(1400); // let the box finish opening
}

async function cardSummaries(page) {
  return page.locator("main article").evaluateAll((articles) =>
    articles.map((article) => ({
      title: article.querySelector("h3")?.textContent?.trim() ?? "",
      text: article.textContent ?? "",
    })),
  );
}

/* --------------------------------------------------------------- scenarios */

async function profileRun(browser, base, vp, profile) {
  currentGroup = `${vp.id} / ${profile.id}`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);

  await takeQuiz(page, base, profile);
  const url = page.url();
  const heading = (await page.getByRole("heading", { level: 1 }).textContent())?.trim();
  check("heading", heading === profile.expect.heading, heading);
  check("friend's name is not in the URL", !profile.name || !url.toLowerCase().includes(profile.name.toLowerCase()), url.replace(base, ""));

  const cards = await cardSummaries(page);
  check("12 ideas on the first page (1 best + 11)", cards.length === 12, `${cards.length} cards`);
  const best = page.locator("main article").first();
  const bestText = (await best.textContent()) ?? "";
  check("best match is labelled", bestText.includes("Best match"));
  if (profile.expect.reason) check("best match reason", bestText.includes(profile.expect.reason), cards[0]?.title);
  if (profile.expect.band) {
    const wrongBand = cards.filter((card) => !card.text.includes(`Budget: ${profile.expect.band}`));
    check("every idea is in the chosen budget", wrongBand.length === 0, wrongBand.map((c) => c.title).join(", "));
  }
  const notice = await page.getByRole("status").filter({ hasText: "so we added" }).count();
  check(profile.expect.widened ? "widened-budget notice shown" : "no widened notice", profile.expect.widened ? notice > 0 : notice === 0);

  const links = await page.locator("main a", { hasText: "View on Amazon" }).evaluateAll((anchors) =>
    anchors.map((a) => ({ href: a.getAttribute("href"), rel: a.getAttribute("rel"), target: a.getAttribute("target") })),
  );
  const badLinks = links.filter(
    (l) =>
      l.rel !== "sponsored noopener" ||
      l.target !== "_blank" ||
      !/^https:\/\/www\.amazon\.com\/(s\?k=[^&]+&tag=yourtag-20|dp\/[A-Z0-9]{10}\?tag=yourtag-20)$/.test(l.href ?? ""),
  );
  // 12 ideas in the list, plus the gift set below it; every link must follow the same rules.
  const listLinks = await page.locator("section[aria-labelledby='ideas-heading'] a", { hasText: "View on Amazon" }).count();
  check(
    "Amazon links: tag, new tab, rel=sponsored noopener",
    listLinks === 12 && links.length >= 12 && badLinks.length === 0,
    badLinks[0]?.href ?? `${listLinks} in the list, ${links.length} in all`,
  );

  await checkNoOverflow(page, "results");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-${profile.id}.png`), fullPage: false });

  // A fresh visitor opening the share link gets the same ideas, without the name.
  const fresh = await browser.newContext({ ...vp, viewport: vp.viewport });
  const freshPage = await fresh.newPage();
  watchErrors(freshPage, errors);
  await freshPage.goto(url, { waitUntil: "networkidle" });
  const freshCards = await cardSummaries(freshPage);
  check("share link restores the same ideas", freshCards[0]?.title === cards[0]?.title && freshCards.length === cards.length);
  const freshHeading = (await freshPage.getByRole("heading", { level: 1 }).textContent())?.trim() ?? "";
  check("share link never shows the name", !profile.name || !freshHeading.includes(profile.name), freshHeading);
  await fresh.close();

  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
  return url;
}

async function interactionRun(browser, base, vp) {
  currentGroup = `${vp.id} / interactions`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);

  // Home: headline, button and question 1 are all on screen.
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("home: one h1", (await page.locator("h1").count()) === 1);
  check("home: 'Find a gift' button", (await page.getByRole("link", { name: "Find a gift" }).count()) > 0);
  check("home: question 1 visible", await page.getByRole("heading", { name: "Who is it for?" }).isVisible());
  await checkNoOverflow(page, "home");
  await checkTouchTargets(page, "home");
  await runAxe(page, "home");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-home.png`), fullPage: true });

  // Keyboard only: Tab to a card, Enter, and focus lands on the next question.
  let reached = false;
  for (let i = 0; i < 40 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await page.evaluate(() => document.activeElement?.textContent?.trim().startsWith("Friend") ?? false);
  }
  check("keyboard: Tab reaches the first answer card", reached);
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check("keyboard: focus is visible", outline !== "none", outline);
  await page.keyboard.press("Enter");
  await waitForStep(page, "gender");
  await page.waitForTimeout(350);
  const focusedHeading = await page.evaluate(() => document.activeElement?.tagName);
  check("keyboard: focus moves to the new question", focusedHeading === "H1", focusedHeading);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter"); // first card: Male
  await waitForStep(page, "age");
  await checkNoOverflow(page, "quiz");
  await checkTouchTargets(page, "quiz");
  await runAxe(page, "quiz (age)");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-quiz-age.png`), fullPage: false });

  // Back keeps answers.
  await page.getByRole("button", { name: "Back" }).click();
  await waitForStep(page, "gender");
  const pressed = await page.locator("main").getByRole("button", { name: optionName("Male") }).getAttribute("aria-pressed");
  check("Back keeps the previous answer", pressed === "true");
  await clickOption(page, "Female");
  await waitForStep(page, "age");
  await clickOption(page, "26–40");
  await waitForStep(page, "interests");

  // Interests: max 3, the box changes paper.
  for (const interest of ["Animals", "Home", "Reading"]) await clickOption(page, interest);
  // A 4th card is marked unavailable (aria-disabled) but stays focusable; force the click to prove it is ignored.
  await page.locator("main").getByRole("button", { name: optionName("Music") }).click({ force: true });
  const picked = await page.locator("main").locator("button[aria-pressed='true']").count();
  check("interests: at most 3 can be picked", picked === 3, `${picked} picked`);
  const boxLabel = await page.locator("svg[role='img']").first().getAttribute("aria-label");
  check("box: paper follows the interests", /paper/i.test(boxLabel ?? "") && !/plain/i.test(boxLabel ?? ""), boxLabel);
  await runAxe(page, "quiz (interests)");
  await page.getByRole("button", { name: "Continue" }).click();
  await waitForStep(page, "followUp");
  await clickOption(page, "Cat");
  await page.getByRole("button", { name: "Continue" }).click();
  await waitForStep(page, "occasion");
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await waitForStep(page, "budget");
  await clickOption(page, "$25–50");
  await page.waitForURL(/\/results\?/);
  await page.waitForTimeout(1400);
  await runAxe(page, "results");
  await checkTouchTargets(page, "results");

  // Edit an answer with its chip; the URL and the list update without restarting.
  const before = await cardSummaries(page);
  await page.getByRole("button", { name: /^Budget:/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  await runAxe(page, "edit-answer dialog");
  await dialog.getByRole("button", { name: optionName("$50–100") }).click();
  await dialog.waitFor({ state: "hidden" });
  await page.waitForTimeout(400);
  const after = await cardSummaries(page);
  check("chip edit updates the URL", page.url().includes("b=50-100"), page.url().replace(base, ""));
  check("chip edit updates the ideas", after.every((c) => c.text.includes("Budget: $50–100")) && after[0]?.title !== before[0]?.title);

  // Filters update instantly.
  await page.getByRole("group", { name: "Filter ideas" }).getByRole("button", { name: "Animals" }).click();
  await page.waitForTimeout(300);
  const filtered = await cardSummaries(page);
  check("interest filter updates the list", filtered.length > 0 && filtered[0]?.title !== after[0]?.title || filtered.length !== after.length);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await page.getByRole("group", { name: "Filter ideas" }).getByRole("button", { name: "$100–200" }).click();
  await page.waitForTimeout(300);
  const twoBands = await cardSummaries(page);
  check(
    "budget filter adds a band instantly",
    twoBands.some((c) => c.text.includes("Budget: $100–200")) && twoBands.every((c) => /Budget: \$(50–100|100–200)/.test(c.text)),
  );
  await page.getByRole("button", { name: "Reset filters" }).click();

  // Show me different ideas.
  const firstBest = (await cardSummaries(page))[0]?.title;
  await page.getByRole("button", { name: "Show me different ideas" }).click();
  await page.waitForTimeout(500);
  const secondBest = (await cardSummaries(page))[0]?.title;
  check("'Show me different ideas' shows new ideas", Boolean(secondBest) && secondBest !== firstBest, `${firstBest} -> ${secondBest}`);
  check("later pages say 'Top pick in this set'", ((await page.locator("main article").first().textContent()) ?? "").includes("Top pick in this set"));

  // Save, see it on the Saved page, keep it after reload, share, remove.
  const saveButton = page.locator("main article").first().getByRole("button", { name: /^Save:/ });
  await saveButton.click();
  check("save toggles to Saved", (await page.locator("main article").first().getByRole("button", { name: /^Saved:/ }).getAttribute("aria-pressed")) === "true");
  check("header shows the saved count", (await page.getByRole("link", { name: /Saved.*1 saved/ }).count()) === 1);
  await page.locator("header").getByRole("link", { name: /Saved/ }).click();
  await page.waitForURL(/\/saved$/);
  await page.getByRole("heading", { level: 1, name: "Saved gifts" }).waitFor();
  check("saved page lists the gift", (await cardSummaries(page))[0]?.title === secondBest);
  await page.reload({ waitUntil: "networkidle" });
  check("saved gift survives a reload (localStorage)", (await cardSummaries(page))[0]?.title === secondBest);
  await runAxe(page, "saved");
  await checkNoOverflow(page, "saved");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-saved.png`), fullPage: false });

  await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  if (!vp.hasTouch) {
    await page.getByRole("button", { name: "Share list" }).click();
    await page.getByRole("status").filter({ hasText: "Link copied" }).waitFor({ timeout: 3000 }).catch(() => {});
    const copied = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
    check("share list copies a /saved?gifts= link", /\/saved\?gifts=/.test(copied), copied.replace(base, ""));
    if (copied) {
      const other = await browser.newContext({ ...vp, viewport: vp.viewport });
      const otherPage = await other.newPage();
      await otherPage.goto(copied, { waitUntil: "networkidle" });
      check("shared list opens for someone else", (await cardSummaries(otherPage))[0]?.title === secondBest);
      await otherPage.getByRole("button", { name: "Save all to my list" }).click();
      check("'Save all' works", (await otherPage.getByRole("button", { name: "Saved to your list" }).count()) === 1);
      await other.close();
    }
  }

  await page.locator("main article").first().getByRole("button", { name: /^Remove:/ }).click();
  await page.getByRole("heading", { name: "No saved gifts yet" }).waitFor({ timeout: 3000 });
  check("remove empties the list (designed empty state)", true);

  // Broken and incomplete links get designed states, not crashes.
  await page.goto(`${base}/results?for=friend&age=999&b=nope`, { waitUntil: "networkidle" });
  check("invalid link shows a friendly message", (await page.getByRole("heading", { level: 1 }).textContent())?.includes("couldn’t read") ?? false);
  await page.goto(`${base}/results?for=friend&g=any&age=26-40`, { waitUntil: "networkidle" });
  check("incomplete link offers to finish the quiz", (await page.getByRole("button", { name: "Finish the quiz" }).count()) === 1);
  await page.getByRole("button", { name: "Finish the quiz" }).click();
  await waitForStep(page, "budget");
  check("finishing an incomplete link jumps to the missing question", true);
  const notFound = await page.goto(`${base}/no-such-page`, { waitUntil: "networkidle" });
  check("404 page", notFound?.status() === 404 && (await page.getByRole("heading", { level: 1 }).textContent())?.includes("wandered off"));

  check("no console or page errors", errors.filter((e) => !e.includes("404")).length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
}

async function pagesRun(browser, base, vp) {
  currentGroup = `${vp.id} / info pages`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);

  // Home: browse-by-interest tiles, FAQ and footer links.
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const tiles = page.locator("section[aria-labelledby='interests'] a");
  check("home: one tile per interest (14)", (await tiles.count()) === 14, `${await tiles.count()} tiles`);
  const counts = await tiles.evaluateAll((els) => els.map((el) => Number(/(\d+) ideas/.exec(el.textContent ?? "")?.[1] ?? 0)));
  check("home: every interest tile shows 10+ ideas", counts.every((n) => n >= 10), counts.join(","));
  const faq = page.locator("section[aria-labelledby='faq'] details").first();
  await faq.locator("summary").click();
  check("home: FAQ answers open", await faq.evaluate((el) => el.open));
  const ld = await page.locator("script[type='application/ld+json']").allTextContents();
  check("home: FAQ structured data", ld.some((text) => JSON.parse(text)["@type"] === "FAQPage"));
  const footerLinks = await page.locator("footer nav a").allTextContents();
  check("footer links to every page", ["Find a gift", "Saved gifts", "How it works", "Privacy"].every((l) => footerLinks.includes(l)), footerLinks.join(", "));
  check("footer keeps the Amazon disclosure", ((await page.locator("footer").textContent()) ?? "").includes("As an Amazon Associate I earn from qualifying purchases."));

  // Choosing a tile starts the quiz with that interest picked.
  await page.locator("section[aria-labelledby='interests'] a", { hasText: "Gaming" }).click();
  await page.waitForURL(/\/quiz/);
  const stored = await page.evaluate(() => JSON.parse(sessionStorage.getItem("gifter:answers:v1") ?? "{}"));
  check("interest tile pre-selects the interest", new URLSearchParams(stored.q ?? "").get("i") === "gaming", JSON.stringify(stored));

  // Gift edits: the index, one edit, and the shortcut into the quiz.
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("home: three gift edits", (await page.locator("section[aria-labelledby='edits'] li a").count()) === 3);
  await page.goto(`${base}/collections`, { waitUntil: "networkidle" });
  check("edits index: one h1", (await page.locator("h1").count()) === 1);
  check("edits index: six edits", (await page.locator("main li[id^='edit-'] a").count()) === 6);
  await checkNoOverflow(page, "edits index");
  await checkTouchTargets(page, "edits index");
  await runAxe(page, "edits index");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-edits.png`), fullPage: true });

  await page.locator("main li[id='edit-gamer'] a").click();
  await page.waitForURL(/\/collections\/gamer$/);
  check("edit: one h1 with the edit's name", (await page.locator("h1").count()) === 1 && /gamer edit/i.test((await page.locator("h1").textContent()) ?? ""));
  const picks = page.locator("#picks article");
  check("edit: three picks", (await picks.count()) === 3);
  const pickLinks = await page.locator("#picks a[href*='amazon.']").evaluateAll((els) =>
    els.map((el) => ({ href: el.getAttribute("href") ?? "", rel: el.getAttribute("rel") ?? "", target: el.getAttribute("target") ?? "" })),
  );
  const badPickLinks = pickLinks.filter((l) => !l.href.includes("tag=") || l.target !== "_blank" || !l.rel.includes("sponsored") || !l.rel.includes("noopener"));
  check("edit: Amazon links have the tag, new tab and rel", pickLinks.length === 3 && badPickLinks.length === 0, badPickLinks[0]?.href ?? `${pickLinks.length} links`);
  await waitForSettled(page);
  await checkNoOverflow(page, "edit");
  await checkTouchTargets(page, "edit");
  await runAxe(page, "edit");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-edit-gamer.png`), fullPage: true });
  await page.getByRole("link", { name: "Start the quiz" }).click();
  await page.waitForURL(/\/quiz/);
  const editStored = await page.evaluate(() => JSON.parse(sessionStorage.getItem("gifter:answers:v1") ?? "{}"));
  check("edit: 'Start the quiz' pre-selects the interest", new URLSearchParams(editStored.q ?? "").get("i") === "gaming", JSON.stringify(editStored));
  const missingEdit = await page.goto(`${base}/collections/no-such-edit`, { waitUntil: "networkidle" });
  check("unknown edit is a 404", missingEdit?.status() === 404);

  // How it works.
  await page.goto(`${base}/about`, { waitUntil: "networkidle" });
  check("about: one h1", (await page.locator("h1").count()) === 1);
  const points = await page.locator("#ranking tbody td:last-child").allTextContents();
  check("about: scoring table adds up to 100", points.map(Number).reduce((a, b) => a + b, 0) === 100, points.join("+"));
  await checkNoOverflow(page, "about");
  await checkTouchTargets(page, "about");
  await runAxe(page, "about");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-about.png`), fullPage: true });

  // Privacy, including "Clear my data".
  await page.goto(`${base}/privacy`, { waitUntil: "networkidle" });
  await page.evaluate(() => localStorage.setItem("gifter:saved:v1", JSON.stringify([{ id: "tech-smart-plugs", savedAt: 1 }])));
  await page.reload({ waitUntil: "networkidle" });
  check("privacy: one h1", (await page.locator("h1").count()) === 1);
  check("privacy: header shows the seeded saved gift", (await page.getByRole("link", { name: /1 saved/ }).count()) === 1);
  await checkNoOverflow(page, "privacy");
  await checkTouchTargets(page, "privacy");
  await runAxe(page, "privacy");
  await page.getByRole("button", { name: "Clear my data" }).click();
  await page.getByText("Gifter has nothing stored").waitFor();
  const left = await page.evaluate(() => JSON.parse(localStorage.getItem("gifter:saved:v1") ?? "[]").length);
  check("privacy: 'Clear my data' empties saved gifts", left === 0, `${left} left`);
  const notes = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].filter((key) => key.startsWith("gifter:")));
  check("privacy: 'Clear my data' leaves no notes behind", notes.length === 0, notes.join(", "));
  await page.screenshot({ path: path.join(outDir, `${vp.id}-privacy.png`), fullPage: true });

  check("no console or page errors", errors.filter((x) => !x.includes("404")).length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
}

const LOOK_NAMES = { green: "Mint and evergreen", blue: "Blue and white", gold: "Black and gold" };

/** The look the site wears (`LOOK` in config/site.ts). */
const OWN_LOOK = /^const LOOK\b[^=]*=\s*"(\w+)"/m.exec(readFileSync(path.join(root, "config", "site.ts"), "utf8"))?.[1];

/** Each look the site is not wearing. */
async function looksRun(browser, base, vp) {
  for (const other of Object.keys(LOOK_NAMES).filter((name) => name !== OWN_LOOK)) await otherLookRun(browser, base, vp, other);
}

/**
 * A look previewed in the address (?look=gold): it stays while browsing in that tab, does not leak
 * into another visit, and every page keeps its contrast in it.
 */
async function otherLookRun(browser, base, vp, other) {
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);
  const shown = () => page.evaluate(() => ({ look: document.documentElement.dataset.look, paper: getComputedStyle(document.documentElement).getPropertyValue("--gifter-paper").trim() }));

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const own = await shown();
  currentGroup = `${vp.id} / ${other} look`;
  console.log(`\n${currentGroup}`);

  await page.goto(`${base}/?look=${other}`, { waitUntil: "networkidle" });
  const preview = await shown();
  check("?look= shows the other look", preview.look === other && preview.paper !== own.paper, `${own.paper} -> ${preview.paper}`);
  await runAxe(page, "home");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-look-${other}-home.png`) });

  await takeQuiz(page, base, PROFILES[3]);
  check("the look stays through the quiz", (await shown()).look === other);
  await gridItems(page).first().getByRole("button", { name: /^Save:/ }).click();
  await gridItems(page).nth(1).getByRole("button", { name: /^Love it:/ }).click();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.getByRole("region", { name: "Write the card" }).waitFor({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(3600); // the toast fades out
  await runAxe(page, "results");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-look-${other}-results.png`), fullPage: true });

  for (const [name, address] of [
    ["quiz", "/quiz?step=interests"],
    ["edits index", "/collections"],
    ["edit", "/collections/gamer"],
    ["about", "/about"],
    ["privacy", "/privacy"],
    ["saved", "/saved"],
    ["not found", "/no-such-page"],
  ]) {
    await page.goto(`${base}${address}`, { waitUntil: "networkidle" });
    await runAxe(page, name);
  }
  check("the look stays from page to page", (await shown()).look === other);
  check("no console or page errors", errors.filter((x) => !x.includes("404")).length === 0, errors.slice(0, 3).join(" | "));
  await context.close();

  const visitor = await browser.newContext({ ...vp, viewport: vp.viewport });
  const fresh = await visitor.newPage();
  await fresh.goto(`${base}/`, { waitUntil: "networkidle" });
  check("another visitor sees the site's own look", (await fresh.evaluate(() => document.documentElement.dataset.look)) === own.look);
  await visitor.close();
}

/** The paper button in the header: opens, closes, changes the whole site and is remembered. */
async function pickerRun(browser, base, vp) {
  currentGroup = `${vp.id} / paper picker`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);
  const state = () =>
    page.evaluate(() => ({
      look: document.documentElement.dataset.look ?? null,
      page: getComputedStyle(document.body).backgroundColor,
      paper: getComputedStyle(document.documentElement).getPropertyValue("--gifter-paper").trim(),
      bar: document.querySelector('meta[name="theme-color"]')?.getAttribute("content"),
      kept: localStorage.getItem("gifter:paper"),
      open: Boolean(document.querySelector("#paper-picker:popover-open")),
      rolls: document.querySelectorAll(".paper-roll").length + (document.documentElement.hasAttribute("data-unroll") ? 1 : 0),
    }));

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const before = await state();
  const button = page.getByRole("button", { name: "Change the paper" });
  const panel = page.locator("#paper-picker");
  await button.click();
  await page.waitForTimeout(400);
  const options = panel.getByRole("button");
  check("opens with the three looks", (await options.count()) === 3 && (await options.evaluateAll((els) => els.filter((el) => el.getAttribute("aria-pressed") === "true").length)) === 1);
  const names = (await options.allTextContents()).map((text) => text.trim());
  check("every look has its name", Object.values(LOOK_NAMES).every((name) => names.includes(name)), names.join(", "));
  await checkTouchTargets(page, "open paper picker");
  await checkNoOverflow(page, "open paper picker");
  await runAxe(page, "open paper picker");
  await page.screenshot({ path: path.join(outDir, `${vp.id}-paper-picker.png`) });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  check("Escape closes it and focus stays on the button", !(await state()).open && (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Change the paper");

  await page.keyboard.press("Enter");
  await panel.getByRole("button", { pressed: false }).last().click();
  await page.waitForTimeout(300);
  check("a pick closes the panel at once", !(await state()).open);
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-unroll"), null, { timeout: 5000 }).catch(() => {});
  const after = await state();
  check("the page, its paper and the status bar change", after.paper !== before.paper && after.bar === after.paper, JSON.stringify(after));
  check("the roll of paper is cleared away", after.rolls === 0);
  await page.goto(`${base}/collections`, { waitUntil: "networkidle" });
  const later = await state();
  check("the pick stays on the next page and after a reload", later.look === after.look && later.kept?.endsWith(`:${after.look}`), `${later.look}, ${later.kept}`);

  await page.getByRole("button", { name: "Change the paper" }).click();
  await panel.getByRole("button", { name: LOOK_NAMES[OWN_LOOK] }).click();
  await page.waitForTimeout(1500);
  const back = await state();
  check("picking the site's own look forgets the pick", back.kept === null && back.paper === before.paper, JSON.stringify(back));
  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
}

/** Time-based animations that are still running, and copies of cards or pictures left on the page. */
const moving = (page) =>
  page.evaluate(() => ({
    running: document
      .getAnimations()
      .filter((animation) => animation.playState === "running" && !(typeof ScrollTimeline !== "undefined" && animation.timeline instanceof ScrollTimeline))
      .map((animation) => {
        const changed = new Set(animation.effect.getKeyframes().flatMap((frame) => Object.keys(frame)));
        for (const key of ["offset", "computedOffset", "easing", "composite"]) changed.delete(key);
        return [...changed].join() === "opacity" ? "fade" : (animation.animationName ?? animation.transitionProperty ?? "script");
      }),
    copies: document.querySelectorAll("body > [inert]").length,
  }));

/** The animations: they end by themselves, clean up, and never hold a drawing back. */
async function motionRun(browser, base, vp) {
  currentGroup = `${vp.id} / motion`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);

  // A phone zooms out to fit anything wider than itself, even for one frame.
  const tooWide = new Set();
  await page.exposeFunction("reportWide", (where) => tooWide.add(where));
  await page.addInitScript(() => {
    const reported = new Set();
    const look = () => {
      const root = document.documentElement;
      const extra = root ? root.scrollWidth - root.clientWidth : 0;
      const where = `${location.pathname} by ${extra}px`;
      if (extra > 0 && !reported.has(where)) {
        reported.add(where);
        window.reportWide(where);
      }
      requestAnimationFrame(look);
    };
    look();
  });

  await page.goto(`${base}/?box=flat`, { waitUntil: "networkidle" });
  await page.waitForTimeout(3200);
  const home = await moving(page);
  check("home: everything has come to rest", home.running.length === 0, home.running.join(", "));
  await page.locator('[data-box-anchor="hero"]').first().click();
  check("home: a click makes the flat box rattle", (await page.evaluate(() => document.querySelector('[data-box-anchor="hero"] .box-fallback').getAnimations().length)) === 1);

  // Scrolled through slowly: each part has to be complete by the time it is in the middle.
  const parts = [
    ["ribbon through the steps", ".steps", () => [...document.querySelectorAll(".ribbon-across, .ribbon-down")].filter((el) => el.getClientRects().length).every((el) => !/[1-9]/.test(getComputedStyle(el).clipPath))],
    ["its bow is tied and not cut off", ".steps", () => {
      const bow = [...document.querySelectorAll(".ribbon-bow")].find((el) => el.getClientRects().length);
      const box = bow.getBoundingClientRect();
      // Sections far down clip at their own edge (content-visibility).
      const room = bow.closest("section").getBoundingClientRect();
      return box.width > 50 && box.left >= room.left && box.right <= room.right && box.top >= room.top && box.bottom <= room.bottom;
    }],
    ["boxes on the shelf", "section[aria-labelledby='wrapping'] ul", () => document.querySelectorAll("section[aria-labelledby='wrapping'] .set-down svg").length === 3],
    ["small icons", "section[aria-labelledby='why'] ul", () => [...document.querySelectorAll(".draws")].slice(0, 2).every((row) => [...row.querySelectorAll("svg *")].every((el) => Math.abs(parseFloat(getComputedStyle(el).strokeDashoffset) || 0) < 1))],
    ["box at the end of the page", "section[aria-labelledby='ready']", () => Boolean(document.querySelector("section[aria-labelledby='ready'] [data-box-anchor='hero'] svg"))],
  ];
  for (const [name, selector, complete] of parts) {
    const target = page.locator(selector).first();
    await target.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.25, behavior: "instant" }));
    await page.waitForTimeout(1500);
    // Sections far down get their real height only now, so aim once more.
    await target.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2, behavior: "instant" }));
    await page.waitForTimeout(1500);
    check(`home: ${name}`, await page.evaluate(complete));
  }

  await page.goto(`${base}/quiz?step=interests`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await clickOption(page, "Music");
  const flying = (await moving(page)).copies;
  await page.waitForTimeout(900);
  const landed = await moving(page);
  check("quiz: the picked paper hops into the box and is gone", flying === 1 && landed.copies === 0 && landed.running.length === 0, `${flying}, then ${landed.copies}; ${landed.running.join(", ")}`);

  await takeQuiz(page, base, PROFILES[0]);
  await page.waitForTimeout(1200);
  const card = gridItems(page).nth(1);
  await card.scrollIntoViewIfNeeded();
  await card.getByRole("button", { name: /^Not for them:/ }).click();
  const torn = (await moving(page)).copies;
  await page.waitForTimeout(1100);
  await gridItems(page).nth(2).getByRole("button", { name: /^Love it:/ }).click();
  await page.waitForTimeout(1700);
  const calm = await moving(page);
  check("results: the torn-off card and the hearts are gone again", torn === 1 && calm.copies === 0 && (await page.locator("body > div[aria-hidden='true']:not([id]):empty").count()) === 0 && calm.running.length === 0, `${torn}, then ${calm.copies}; ${calm.running.join(", ")}`);
  const unfinished = await page.evaluate(() =>
    [...document.querySelectorAll("main article")]
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return box.top >= 0 && box.bottom <= window.innerHeight + 40;
      })
      .filter((el) => [...el.querySelectorAll(".item-lines *")].some((line) => Math.abs(parseFloat(getComputedStyle(line).strokeDashoffset) || 0) > 1)).length,
  );
  check("results: drawings on screen are complete", unfinished === 0, `${unfinished} unfinished`);
  check("never wider than the window while things move", tooWide.size === 0, [...tooWide].slice(0, 5).join(", "));
  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
}

/** With `direction: "rtl"` (Arabic, Hebrew) the drawings and ribbons have to run the other way too. */
async function directionsRun(browser, base, vp) {
  for (const dir of ["ltr", "rtl"]) {
    currentGroup = `${vp.id} / ${dir}`;
    console.log(`\n${currentGroup}`);
    const context = await browser.newContext({ ...vp, viewport: vp.viewport });
    const page = await context.newPage();
    // The same as the setting in config/site.ts: the attribute is there before anything is drawn.
    await page.addInitScript((value) => {
      new MutationObserver(() => {
        if (document.documentElement && document.documentElement.dir !== value) document.documentElement.dir = value;
      }).observe(document, { childList: true, subtree: true });
    }, dir);
    await page.goto(`${base}/?box=flat`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2400);

    const start = await page.evaluate(() => {
      const path = [...document.querySelectorAll(".string-drawn path")].find((el) => el.getClientRects().length);
      const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM());
      // One of its two ends is tied to the hole.
      const other = path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
      const hole = path.closest("span").firstElementChild.getBoundingClientRect();
      const x = hole.left + hole.width / 2;
      const y = hole.top + hole.height / 2;
      return {
        dir: getComputedStyle(document.body).direction,
        gap: Math.round(Math.min(Math.hypot(end.x - x, end.y - y), Math.hypot(other.x - x, other.y - y))),
        extra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        arrow: getComputedStyle(document.querySelector("main [data-icon='arrowRight']")).scale,
      };
    });
    check("the string is tied to the tag", start.dir === dir && start.gap <= 8, JSON.stringify(start));
    check("no sideways scroll", start.extra === 0, `${start.extra}px`);
    check("arrows point the reading way", start.arrow === (dir === "rtl" ? "-1 1" : "none"), start.arrow);

    await page.getByRole("button", { name: "Change the paper" }).click();
    await page.waitForTimeout(500);
    const [button, panel] = [await page.getByRole("button", { name: "Change the paper" }).boundingBox(), await page.locator("#paper-picker").boundingBox()];
    check("the paper panel opens under its button", panel.x <= button.x && panel.x + panel.width >= button.x + button.width && panel.x >= 0 && panel.x + panel.width <= vp.viewport.width);
    await page.keyboard.press("Escape");

    const steps = page.locator(".steps");
    for (let i = 0; i < 2; i++) {
      await steps.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.5, behavior: "instant" }));
      await page.waitForTimeout(700);
    }
    const order = await page.evaluate(() => {
      const bow = [...document.querySelectorAll(".ribbon-bow")].find((el) => el.getClientRects().length).getBoundingClientRect();
      const numbers = [...document.querySelectorAll(".steps li > span[aria-hidden]")].map((el) => el.getBoundingClientRect());
      const across = numbers[0].top === numbers[2].top;
      const at = (box) => (across ? box.left + box.width / 2 : box.top + box.height / 2);
      return [...numbers, bow].map((box) => Math.round(at(box)));
    });
    const forward = order.every((value, i) => i === 0 || value > order[i - 1]);
    const backward = order.every((value, i) => i === 0 || value < order[i - 1]);
    check("the ribbon runs 1, 2, 3 and ends in the bow", dir === "rtl" && !vp.isMobile ? backward : forward, order.join(" → "));
    await context.close();
  }
}

async function reducedMotionRun(browser, base) {
  currentGroup = "reduced motion";
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: "reduce", isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);

  // Nothing plays on the home page, not even while scrolling, and nothing is hidden or half drawn.
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const seen = new Set();
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(90);
    for (const name of await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty ?? "script"))) seen.add(name);
  }
  check("home: nothing moves", seen.size === 0, [...seen].join(", "));
  check("home: no cover over the paper, ribbon and drawings complete", await page.evaluate(() => {
    const plain = [...document.querySelectorAll(".paper-cover")].every((el) => getComputedStyle(el).display === "none");
    const whole = [...document.querySelectorAll(".ribbon-down, .ribbon-across, .ribbon-bow")].every((el) => getComputedStyle(el).clipPath === "none" && getComputedStyle(el).transform === "none");
    const drawn = [...document.querySelectorAll(".draws svg *, .string-drawn *")].every((el) => getComputedStyle(el).strokeDasharray === "none");
    return plain && whole && drawn;
  }));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Change the paper" }).click();
  await page.locator("#paper-picker").getByRole("button", { pressed: false }).first().click();
  check("a picked paper is simply there", await page.evaluate(() => Boolean(document.documentElement.dataset.look) && !document.querySelector(".paper-roll")));

  await takeQuiz(page, base, PROFILES[0]);
  const transform = await page.locator("main article").first().evaluate((el) => getComputedStyle(el.parentElement).transform);
  check("results show fully with reduced motion", (await cardSummaries(page)).length === 12, transform);
  await gridItems(page).nth(1).getByRole("button", { name: /^Not for them:/ }).click();
  await gridItems(page).nth(2).getByRole("button", { name: /^Love it:/ }).click();
  const { copies } = await moving(page);
  await page.waitForTimeout(150); // animations are cut to 0.01 ms, so give them one frame to be over
  const moved = (await moving(page)).running.filter((name) => name !== "fade"); // a new card may fade in
  check("results: cards change without moving", copies === 0 && moved.length === 0, moved.join(", "));
  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
}

/* ------------------------------------------------------------ 3D gift box */

const BOX_QUIZ = { name: "Sara", relationship: "Friend", gender: "Female", age: "26–40", interests: ["Animals", "Music"], subs: ["Cat"], occasion: "Birthday", budget: "$50–100" };
const ideasList = (page) => page.locator("section[aria-labelledby='ideas-heading']");
const gridItems = (page) => ideasList(page).locator("> ul > li");

async function wakeUp(page, vp) {
  // The 3D box loads after the first interaction (or a short idle time).
  if (vp.hasTouch) await page.touchscreen.tap(4, 300).catch(() => {});
  else await page.mouse.move(300, 300);
}

/** Quiz with the 3D box: tag, paper, follow-up object, ribbon, Back, shake, reveal, skip. */
async function box3dRun(browser, base, vp) {
  currentGroup = `${vp.id} / 3D box`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);

  // A page without a box must not download the 3D code (about 1 MB unpacked), even after some use.
  await page.goto(`${base}/collections`, { waitUntil: "networkidle" });
  await wakeUp(page, vp);
  await page.evaluate(() => window.scrollTo(0, 500));
  await page.waitForTimeout(3200);
  const heavy = await page.evaluate(() => performance.getEntriesByType("resource").filter((entry) => entry.decodedBodySize > 500_000).map((entry) => entry.name.split("/").pop()));
  check("a page without a box loads no 3D code", heavy.length === 0 && (await page.locator("canvas").count()) === 0, heavy.join(", "));
  await page.locator('main a[href^="/quiz"]').filter({ visible: true }).first().click();
  await page.waitForURL(/\/quiz/, { timeout: 8000 });
  const followed = await page
    .waitForFunction(() => document.documentElement.dataset.box3d === "ready", null, { timeout: 30000 })
    .then(() => true)
    .catch(() => false);
  check("the 3D box loads on the next page that shows one", followed);

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  check("home: flat SVG box shows before 3D loads", await page.locator('[data-box-anchor="hero"] svg').first().isVisible());
  await wakeUp(page, vp);
  const ready = await page
    .waitForFunction(() => document.documentElement.dataset.box3d === "ready", null, { timeout: 30000 })
    .then(() => true)
    .catch(() => false);
  check("3D box loads after the first interaction", ready, await page.evaluate(() => document.documentElement.dataset.box3d ?? "unset"));
  const layer = await page.evaluate(() => {
    const canvas = document.querySelector("canvas");
    const wrapper = canvas?.closest("[aria-hidden='true']");
    return { canvases: document.querySelectorAll("canvas").length, hidden: Boolean(wrapper), events: wrapper ? getComputedStyle(wrapper).pointerEvents : "" };
  });
  check("one canvas, aria-hidden, never takes taps", layer.canvases === 1 && layer.hidden && layer.events === "none", JSON.stringify(layer));
  const cta = page.getByRole("link", { name: "Find a gift" }).first();
  const ctaBox = await cta.boundingBox();
  const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("a")?.textContent?.trim() ?? "", { x: ctaBox.x + ctaBox.width / 2, y: ctaBox.y + ctaBox.height / 2 });
  check("buttons under the canvas still get the click", hit.startsWith("Find a gift"), hit);

  await cta.click();
  await page.waitForURL(/\/quiz/, { timeout: 8000 });
  check("'Find a gift' moves into the quiz without a reload", await page.evaluate(() => document.querySelectorAll("canvas").length === 1 && document.documentElement.dataset.box3d === "ready"));
  const label = () => page.locator('[data-box-anchor="quiz"] svg[role="img"]').filter({ visible: true }).first().getAttribute("aria-label");
  // The address changes a moment before React redraws the box, so wait (up to 5 s) for the
  // expected label and report the last one seen.
  const labelSoon = async (ok) => {
    const until = Date.now() + 5000;
    let last = (await label()) ?? "";
    while (!ok(last) && Date.now() < until) {
      await page.waitForTimeout(100);
      last = (await label()) ?? "";
    }
    return last;
  };
  await page.getByLabel("Their name").fill(BOX_QUIZ.name);
  await clickOption(page, BOX_QUIZ.relationship);
  await waitForStep(page, "gender");
  const tagged = await labelSoon((text) => text.includes(BOX_QUIZ.name));
  check("tag carries the name", tagged.includes(BOX_QUIZ.name), tagged);
  await clickOption(page, BOX_QUIZ.gender);
  await waitForStep(page, "age");
  await clickOption(page, BOX_QUIZ.age);
  await waitForStep(page, "interests");
  for (const interest of BOX_QUIZ.interests) await clickOption(page, interest);
  await page.getByRole("button", { name: "Continue" }).click();
  await waitForStep(page, "followUp");
  for (const sub of BOX_QUIZ.subs) await clickOption(page, sub);
  await page.getByRole("button", { name: "Continue" }).click();
  await waitForStep(page, "occasion");
  await clickOption(page, BOX_QUIZ.occasion);
  await waitForStep(page, "budget");
  const wrapped = await labelSoon((text) => text.includes("bow"));
  check("occasion adds the ribbon", wrapped.includes("bow"), wrapped);
  await page.getByRole("button", { name: "Back" }).click();
  await waitForStep(page, "occasion");
  await page.getByRole("button", { name: "Back" }).click();
  await waitForStep(page, "followUp");
  const unwrapped = await labelSoon((text) => !text.includes("bow"));
  check("Back takes the ribbon off again", !unwrapped.includes("bow"), unwrapped);
  await page.getByRole("button", { name: "Continue" }).click();
  await waitForStep(page, "occasion");
  await page.getByRole("button", { name: "Continue" }).click();
  await waitForStep(page, "budget");
  await clickOption(page, BOX_QUIZ.budget);
  await page.waitForURL(/\/results\?/, { timeout: 15000 });
  await page.waitForTimeout(900);
  check("results: name is not in the URL", !page.url().includes(BOX_QUIZ.name));
  check("reveal: the list waits while the box opens", await ideasList(page).evaluate((el) => el.hasAttribute("inert")));
  const inView = await page
    .waitForFunction(() => {
      const box = document.querySelector('[data-box-anchor="stage"]')?.getBoundingClientRect();
      return box && box.top >= 0 && box.bottom <= window.innerHeight;
    }, null, { timeout: 1500 })
    .then(() => true)
    .catch(() => false);
  check("reveal: the opening box is in full view", inView);
  check("reveal: heading readable at once", ((await page.getByRole("heading", { level: 1 }).textContent()) ?? "").includes(BOX_QUIZ.name));
  await page.screenshot({ path: path.join(outDir, `${vp.id}-3d-reveal.png`) });
  await page.keyboard.press("Shift");
  await page.waitForTimeout(800);
  check("reveal: a key press skips to the end", !(await ideasList(page).evaluate((el) => el.hasAttribute("inert"))));
  const opacities = await ideasList(page).locator("article").evaluateAll((list) => list.map((el) => Number(getComputedStyle(el.parentElement).opacity)));
  check("reveal: every card shown after skipping", opacities.length === 12 && opacities.every((o) => o > 0.95), opacities.map((o) => o.toFixed(2)).join(","));
  check("corner box links to saved gifts", (await page.getByRole("link", { name: /^Saved gifts:/ }).count()) === 1);
  await page.screenshot({ path: path.join(outDir, `${vp.id}-3d-results.png`) });
  await checkNoOverflow(page, "results with 3D");
  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));

  // The lab page: the box stays inside its budget.
  await page.goto(`${base}/dev/box`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.dataset.box3d === "ready", null, { timeout: 30000 }).catch(() => {});
  await page.getByRole("button", { name: "Open (2.5 s)" }).click();
  await page.waitForTimeout(1600);
  const budget = await page.locator("[data-budget]").getAttribute("data-budget");
  const stats = await page.locator("[data-stat]").evaluateAll((list) => list.map((el) => `${el.getAttribute("data-stat")}=${el.textContent}`).join(", "));
  check("under 60,000 triangles and 80 draw calls (lab, mid-reveal)", budget === "ok", stats);
  await context.close();
}

/** "Love it", "Not for them", compare, save into the corner, gift set, card message, reminder. */
async function featuresRun(browser, base, vp) {
  currentGroup = `${vp.id} / features`;
  console.log(`\n${currentGroup}`);
  const context = await browser.newContext({ ...vp, viewport: vp.viewport, acceptDownloads: true });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);
  await takeQuiz(page, base, PROFILES[0]);
  await page.waitForFunction(() => !document.querySelector("section[aria-labelledby='ideas-heading']")?.hasAttribute("inert"), null, { timeout: 8000 }).catch(() => {});
  const names = () => gridItems(page).locator("article h3").allTextContents();
  const toast = async () => (await page.getByRole("status").filter({ hasText: /\S/ }).last().textContent()) ?? "";

  const before = await names();
  await gridItems(page).nth(2).getByRole("button", { name: /^Love it:/ }).click();
  await page.waitForTimeout(600);
  const afterLove = await names();
  check("Love it: pressed, card keeps its place", afterLove[2] === before[2] && (await gridItems(page).nth(2).getByRole("button", { name: /^Love it:/ }).getAttribute("aria-pressed")) === "true");
  check("Love it: same ideas, re-ranked", [...afterLove].sort().join() === [...before].sort().join());

  const rejected = afterLove[1];
  await gridItems(page).nth(1).getByRole("button", { name: /^Not for them:/ }).click();
  await page.waitForTimeout(700);
  const afterReject = await names();
  check("Not for them: replaced in the same place", afterReject[1] !== rejected && !afterReject.includes(rejected) && afterReject.length === afterLove.length, `${rejected} → ${afterReject[1]}`);
  check("Not for them: nothing else moves", afterReject.every((name, index) => index === 1 || name === afterLove[index]));
  check("Not for them: focus goes to the new card", await page.evaluate((name) => document.activeElement?.querySelector("h3")?.textContent === name, afterReject[1]));
  check("Not for them: toast says what happened", (await toast()).includes(rejected), await toast());
  await page.getByRole("button", { name: "Show 1 hidden idea again" }).click();
  await page.waitForTimeout(500);
  check("hidden ideas can come back", (await page.locator(`h3:text-is("${rejected}")`).count()) > 0);

  if (!vp.hasTouch) {
    const card = gridItems(page).first().locator("article");
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width * 0.98, box.y + box.height * 0.02, { steps: 3 });
    const tilt = await card.evaluate((el) => [el.style.getPropertyValue("--tilt-x"), el.style.getPropertyValue("--tilt-y")].map(parseFloat));
    check("card tilts toward the mouse, 6° at most", Math.abs(tilt[1]) > 3 && tilt.every((value) => Math.abs(value) <= 6), tilt.join(", "));
    await page.mouse.move(2, 2);
  }

  for (let i = 0; i < 3; i++) await gridItems(page).nth(i).getByRole("button", { name: /^Compare / }).click();
  check("compare: up to 3, then blocked", (await page.getByText("3 of 3 to compare").count()) === 1 && (await gridItems(page).nth(3).getByRole("button", { name: /^Compare / }).isDisabled()));
  await page.getByRole("region", { name: "Compare ideas" }).getByRole("button", { name: "Compare" }).click();
  const dialog = page.getByRole("dialog", { name: "Compare ideas" });
  await dialog.waitFor();
  check("compare: side by side table", (await dialog.locator("thead th[scope=col]").count()) === 4);
  await runAxe(page, "compare dialog");
  await page.keyboard.press("Escape");
  await page.getByRole("region", { name: "Compare ideas" }).getByRole("button", { name: "Clear" }).click();

  const first = gridItems(page).first();
  await first.scrollIntoViewIfNeeded();
  await first.getByRole("button", { name: /^Save:/ }).click();
  const flying = await page.locator("body > article[aria-hidden='true']").count();
  await page.waitForTimeout(900);
  check("Save: the card flies into the corner box", flying === 1 && (await page.locator("body > article[aria-hidden='true']").count()) === 0);
  check("Save: corner box shows the count", (await page.getByRole("link", { name: "Saved gifts: 1" }).count()) === 1);

  const set = page.getByRole("region", { name: "Or make it a gift set" });
  await set.scrollIntoViewIfNeeded();
  const items = await set.locator("ol > li h3").count();
  check("gift set: 2–3 gifts inside the budget", items >= 2 && items <= 3 && /Together: (up to|about) \$\d+/.test((await set.textContent()) ?? ""));

  const message = page.getByRole("region", { name: "Write the card" });
  await message.scrollIntoViewIfNeeded();
  const field = message.getByLabel("Card message");
  const warm = await field.inputValue();
  check("card message: name and occasion", warm.includes(PROFILES[0].name) && /home/i.test(warm), warm);
  await message.getByText("Funny", { exact: true }).click();
  check("card message: tone changes it", (await field.inputValue()) !== warm);
  await message.getByRole("button", { name: "Copy message" }).click();
  await page.waitForTimeout(300);
  check("card message: Copy", (await page.evaluate(() => navigator.clipboard.readText().catch(() => ""))) === (await field.inputValue()));

  const reminder = page.getByRole("region", { name: "Never miss their birthday" });
  await reminder.scrollIntoViewIfNeeded();
  await reminder.getByLabel("Month").selectOption("2");
  await reminder.getByLabel("Day").selectOption("30");
  await reminder.getByRole("button", { name: /Download reminder/ }).click();
  check("reminder: refuses a date that does not exist", ((await reminder.getByRole("alert").textContent()) ?? "").includes("doesn’t exist"));
  await reminder.getByLabel("Day").selectOption("29");
  const [download] = await Promise.all([page.waitForEvent("download"), reminder.getByRole("button", { name: /Download reminder/ }).click()]);
  const ics = readFileSync(await download.path(), "utf8");
  check("reminder: yearly .ics with an alarm", ics.includes("BYMONTHDAY=-1") && ics.includes("BEGIN:VALARM") && ics.includes(`SUMMARY:${PROFILES[0].name}'s birthday`));
  await runAxe(page, "results with features");
  await checkTouchTargets(page, "results with features");
  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await context.close();
}

/** Without WebGL or with data saver on: the flat box everywhere, and every feature still works. */
async function fallbackRun(base, label, { args = [], saveData = false }) {
  currentGroup = `mobile-360 / ${label}`;
  console.log(`\n${currentGroup}`);
  const browser = await chromium.launch({ executablePath, headless: true, args });
  const vp = VIEWPORTS[0];
  const context = await browser.newContext({ ...vp, viewport: vp.viewport });
  if (saveData) await context.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true }));
  const page = await context.newPage();
  const errors = [];
  watchErrors(page, errors);
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await wakeUp(page, vp);
  await page.waitForTimeout(3000);
  check("no 3D canvas; the flat box shows", (await page.locator("canvas").count()) === 0 && (await page.locator('[data-box-anchor="hero"] svg').first().isVisible()));
  await takeQuiz(page, base, PROFILES[1]);
  check("results usable at once (no reveal)", !(await ideasList(page).evaluate((el) => el.hasAttribute("inert"))));
  await gridItems(page).nth(1).getByRole("button", { name: /^Not for them:/ }).click();
  check("Not for them works", (await page.getByRole("button", { name: "Show 1 hidden idea again" }).count()) === 1);
  await gridItems(page).first().getByRole("button", { name: /^Save:/ }).click();
  await page.waitForTimeout(800);
  check("Save works; corner count updates", (await page.getByRole("link", { name: "Saved gifts: 1" }).count()) === 1);
  // These load when the visitor scrolls near them, like a person reading down the page.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const tools = page.getByRole("region", { name: /gift set|Write the card|Never miss/ });
  await tools.nth(2).waitFor({ timeout: 8000 }).catch(() => {});
  check("gift set, message and reminder load near the screen", (await tools.count()) === 3);
  check("no console or page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await browser.close();
}

/* --------------------------------------------------------------------- main */

const executablePath = browserPaths.find((candidate) => existsSync(candidate));
if (!executablePath) {
  console.error("No Edge or Chrome found. Set E2E_BROWSER to a Chromium-based browser.");
  process.exit(1);
}

const server = await startServerIfNeeded();
const browser = await chromium.launch({ executablePath, headless: true });
// The 3D runs need WebGL; SwiftShader stands in where there is no usable GPU.
const browser3d = await chromium.launch({ executablePath, headless: true, args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
console.log(`Testing ${server.base} with ${path.basename(executablePath)}; screenshots in ${path.relative(root, outDir)}`);

try {
  for (const vp of VIEWPORTS) {
    for (const profile of PROFILES) await profileRun(browser, server.base, vp, profile);
    await interactionRun(browser, server.base, vp);
    await pagesRun(browser, server.base, vp);
    await looksRun(browser, server.base, vp);
    await pickerRun(browser, server.base, vp);
    await motionRun(browser, server.base, vp);
    await directionsRun(browser, server.base, vp);
    await box3dRun(browser3d, server.base, vp);
    await featuresRun(browser3d, server.base, vp);
  }
  await reducedMotionRun(browser, server.base);
  await fallbackRun(server.base, "WebGL off", { args: ["--disable-webgl", "--disable-3d-apis"] });
  await fallbackRun(server.base, "data saver", { saveData: true });
} catch (error) {
  check("run finished without crashing", false, error instanceof Error ? error.message.split("\n")[0] : String(error));
} finally {
  await browser.close();
  await browser3d.close();
  server.stop();
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.log("\nFailures:");
  for (const f of failed) console.log(`- [${f.group}] ${f.name}${f.detail ? `: ${f.detail}` : ""}`);
  process.exitCode = 1;
}
