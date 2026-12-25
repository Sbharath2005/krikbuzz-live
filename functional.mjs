import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";

const BASE = "http://localhost:3100";
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const bodyText = (page) => page.evaluate(() => document.body.innerText);
const waitFor = (page, text, timeout = 8000) => page.waitForFunction((t) => document.body.innerText.includes(t), { timeout }, text).then(() => true).catch(() => false);
const clickByText = async (page, selector, text) => {
  const ok = await page.evaluate((sel, t) => {
    const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.trim().includes(t));
    if (!el) return false; el.click(); return true;
  }, selector, text);
  return ok;
};
const h1 = (page) => page.evaluate(() => document.querySelector("h1")?.textContent?.trim() ?? "");

const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const newPage = async (w = 1280) => { const p = await browser.newPage(); await p.setViewport({ width: w, height: 900 }); return p; };

// ---------- A. Navigation (desktop) ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.click('nav[aria-label="Primary"] a[href="/predictions"]'); await sleep(600);
  check("nav: Predictions link routes", p.url().endsWith("/predictions") && (await h1(p)) === "Predictions", p.url());
  await p.click('nav[aria-label="Primary"] a[href="/leaderboard"]'); await sleep(600);
  check("nav: Leaderboard link routes", p.url().endsWith("/leaderboard") && (await h1(p)) === "Leaderboard");
  await p.click('nav[aria-label="Primary"] a[href="/matches"]'); await sleep(900);
  check("nav: Live Matches redirects to featured match", p.url().includes("/matches/ind-aus-t20i-3"), p.url());
  const current = await p.evaluate(() => document.querySelector('nav[aria-label="Primary"] a[aria-current="page"]')?.textContent?.trim());
  check("nav: active link marked aria-current", current === "Live Matches", String(current));
  await p.click('header a[href="/"]'); await sleep(600);
  check("nav: brand returns home", p.url() === BASE + "/");
  await p.close();
}

// ---------- B. Mobile menu ----------
{
  const p = await newPage(375);
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const visibleBefore = await p.evaluate(() => !!document.getElementById("mobile-nav"));
  check("mobile: menu closed by default", !visibleBefore);
  await p.click('button[aria-controls="mobile-nav"]'); await sleep(200);
  const expanded = await p.evaluate(() => document.querySelector('button[aria-controls="mobile-nav"]').getAttribute("aria-expanded"));
  check("mobile: menu button opens menu (aria-expanded)", expanded === "true" && !!(await p.$("#mobile-nav")));
  await p.keyboard.press("Escape"); await sleep(200);
  check("mobile: Escape closes menu", !(await p.$("#mobile-nav")));
  await p.click('button[aria-controls="mobile-nav"]'); await sleep(200);
  await p.click('#mobile-nav a[href="/leaderboard"]'); await sleep(700);
  check("mobile: menu link navigates and closes menu", p.url().endsWith("/leaderboard") && !(await p.$("#mobile-nav")));
  await p.close();
}

// ---------- C. Match Centre tabs + keyboard ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/matches/ind-aus-t20i-3", { waitUntil: "networkidle0" });
  await clickByText(p, '[role="tab"]', "Scorecard"); await sleep(200);
  check("match tabs: Scorecard panel shows batting table", await waitFor(p, "Batting · India"));
  await p.focus('[role="tab"][aria-selected="true"]');
  await p.keyboard.press("ArrowRight"); await sleep(150);
  const sel = await p.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim());
  check("match tabs: ArrowRight moves to next tab", sel === "Partnerships", String(sel));
  await p.keyboard.press("End"); await sleep(150);
  const last = await p.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim());
  check("match tabs: End key moves to last tab", last === "Stats", String(last));
  const tabStops = await p.evaluate(() => [...document.querySelectorAll('[role="tab"]')].filter((t) => t.tabIndex === 0).length);
  check("match tabs: roving tabindex (one tab stop)", tabStops === 1);
  await p.close();
}

// ---------- D. View-state switchers ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/matches/ind-aus-t20i-3", { waitUntil: "networkidle0" });
  await clickByText(p, 'button[aria-pressed]', "Empty"); await sleep(150);
  check("match view switcher: Empty state shows message", await waitFor(p, "No match detail yet"));
  await clickByText(p, 'button[aria-pressed]', "Loading"); await sleep(150);
  check("match view switcher: Loading state shows status", (await p.$('[role="status"]')) !== null);
  await clickByText(p, 'button[aria-pressed]', "Live"); await sleep(150);
  check("match view switcher: Live restores tabs", await waitFor(p, "Match summary"));
  await p.goto(BASE + "/matches/ind-aus-t20i-3/commentary", { waitUntil: "networkidle0" });
  check("commentary: newest-first feed renders", (await p.$('ol[aria-label*="Delivery feed"]')) !== null && (await waitFor(p, "Newest")));
  check("commentary: over summary row present", await waitFor(p, "End of over 18"));
  await clickByText(p, 'button[aria-pressed]', "Empty"); await sleep(150);
  check("commentary: Empty state", await waitFor(p, "No deliveries yet"));
  await p.goto(BASE + "/matches/eng-nz-2nd-odi/commentary", { waitUntil: "networkidle0" });
  check("commentary: match without feed shows empty state", await waitFor(p, "No commentary for this match"));
  await p.close();
}

// ---------- E. Predictions lock across pages ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/predictions", { waitUntil: "networkidle0" });
  check("predictions: completed over shown", await waitFor(p, "Over 18"));
  check("predictions: upcoming over shown", await waitFor(p, "Starc to bowl"));
  check("predictions: open for Over 19", await waitFor(p, "Predict runs in Over 19"));
  await clickByText(p, "label", "8–10 runs"); await sleep(150);
  check("predictions: can change call while open", await p.evaluate(() => !document.querySelector('button[type="submit"]').disabled));
  await clickByText(p, 'button[type="submit"]', "Update call"); await sleep(600);
  check("predictions: saving a call confirms", await waitFor(p, "Your call is saved"));
  // Admin starts Starc's run-up (client-side navigation keeps the demo state).
  await clickByText(p, 'footer a, a', "Admin"); await sleep(700);
  await clickByText(p, "button", "Start run-up (lock)"); await sleep(400);
  check("admin: start run-up locks predictions", await waitFor(p, "Predictions for Over 19 are locked."));
  // Client-side navigation only: a full page load would reset the in-browser demo state.
  await p.click('header a[href="/predictions"]'); await sleep(900);
  check("predictions: locked after lock (cross-route)", await waitFor(p, "Locked with your call"), "shows saved call and locked state");
  const disabledNow = await p.evaluate(() => { const b = document.querySelector('button[type="submit"]'); return b ? b.disabled : null; });
  check("predictions: submit disabled when locked", disabledNow === true, String(disabledNow));
  const radiosDisabled = await p.evaluate(() => [...document.querySelectorAll('input[type="radio"]')].every((r) => r.matches(':disabled')));
  check("predictions: radio group disabled when locked", radiosDisabled);
  await p.close();
}

// ---------- F. Leaderboard search ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/leaderboard", { waitUntil: "networkidle0" });
  await p.type("#leaderboard-search", "zzzz"); await sleep(150);
  check("leaderboard: search with no match shows empty state", await waitFor(p, "No fans match that search"));
  await p.click("#leaderboard-search", { clickCount: 3 }); await p.keyboard.press("Backspace"); await sleep(150);
  check("leaderboard: clearing search restores rows", await waitFor(p, "Meera Nair"));
  await p.close();
}

// ---------- G. Fan Zone ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/fan-zone/ind-aus-t20i-3", { waitUntil: "networkidle0" });
  await p.click('button[aria-label="Send message"]'); await sleep(200);
  check("fan zone: empty send shows validation", await waitFor(p, "Write a message before sending."));
  await p.type("#chat-input", "What a finish this would be"); await p.keyboard.press("Enter");
  check("fan zone: message posts to list", await waitFor(p, "What a finish this would be"));
  await clickByText(p, "button", "Simulate"); await sleep(1300);
  check("fan zone: connection drop shows error state", await waitFor(p, "Live chat disconnected"));
  await clickByText(p, "button", "Reconnect"); await sleep(1300);
  check("fan zone: reconnect restores chat", await waitFor(p, "fans active"));
  await p.close();
}

// ---------- H. Ask Match AI ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/ask/ind-aus-t20i-3", { waitUntil: "networkidle0" });
  await clickByText(p, "button", "How is Kohli batting?"); await sleep(1300);
  check("ask: suggestion returns cited answer", await waitFor(p, "78* off 44"));
  check("ask: citations listed", await waitFor(p, "Hazlewood to Kohli"));
  await p.type("#ask-input", "Will it rain before the finish?");
  await p.keyboard.press("Enter"); await sleep(1300);
  check("ask: unavailable information is stated", await waitFor(p, "I don't have weather"));
  check("ask: unavailable answers are labelled", await waitFor(p, "Information unavailable"));
  await p.close();
}

// ---------- I. Auth ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/login", { waitUntil: "networkidle0" });
  await p.click('button[type="submit"]'); await sleep(200);
  check("login: empty submit shows email and password errors", (await waitFor(p, "Enter an email address")) && (await waitFor(p, "at least 8 characters")));
  const invalidFocus = await p.evaluate(() => document.activeElement?.id ?? "");
  check("login: focus moves to first invalid field", invalidFocus.includes("email"), invalidFocus);
  const labelled = await p.evaluate(() => ["email", "password"].every((n) => { const el = document.querySelector(`input[name="${n}"]`); return !!el && !!document.querySelector(`label[for="${el.id}"]`); }));
  check("login: inputs have associated labels", labelled);
  await p.type('input[name="email"]', "aarav@example.com");
  await p.type('input[name="password"]', "longenough");
  await p.click('button[type="submit"]'); await sleep(1200);
  check("login: valid submit navigates home (demo)", p.url() === BASE + "/", p.url());
  await p.goto(BASE + "/signup", { waitUntil: "networkidle0" });
  await p.type('input[name="name"]', "A");
  await p.click('button[type="submit"]'); await sleep(200);
  check("signup: short name shows validation", await waitFor(p, "at least 2 characters"));
  const toggle = await p.evaluate(() => { const b = document.querySelector('button[aria-label="Show password"]'); return !!b && b.getAttribute("aria-pressed") === "false"; });
  check("signup: password visibility toggle exposes state", toggle);
  await p.close();
}

// ---------- J. Admin ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/admin", { waitUntil: "networkidle0" });
  await clickByText(p, "button", "Pause"); await sleep(150);
  check("admin: pause updates feed status", await waitFor(p, "Feed: paused"));
  await clickByText(p, "button", "Reopen predictions"); await sleep(300);
  await p.close();
}

// ---------- K. Keyboard: skip link and focus visibility ----------
{
  const p = await newPage(1280);
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.keyboard.press("Tab"); await sleep(100);
  const first = await p.evaluate(() => document.activeElement?.textContent?.trim());
  check("keyboard: first Tab focuses skip link", first === "Skip to content", String(first));
  await p.keyboard.press("Enter"); await sleep(100);
  const hash = await p.evaluate(() => location.hash);
  check("keyboard: skip link moves to main content", hash === "#main", hash);
  const outline = await p.evaluate(() => { const el = document.querySelector("a[href='/matches/ind-aus-t20i-3']"); el.focus(); return getComputedStyle(el).outlineStyle; });
  check("keyboard: focus ring visible on links", outline !== "none", outline);
  await p.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) console.log("FAILED:\n" + failed.map((f) => " - " + f.name + (f.detail ? " (" + f.detail + ")" : "")).join("\n"));
