import chromium from "@sparticuz/chromium";
import puppeteer from "puppeteer-core";
import fs from "fs";

const BASE = process.env.BASE || "http://localhost:3100";
const routes = (process.env.ROUTES || "/,/matches/ind-aus-t20i-3,/matches/ind-aus-t20i-3/commentary,/predictions,/leaderboard,/fan-zone/ind-aus-t20i-3,/ask/ind-aus-t20i-3,/login,/signup,/admin,/matches/eng-nz-2nd-odi,/matches/does-not-exist").split(",");
const widths = [375, 768, 1280];
const shotRoutes = (process.env.SHOTS || "").split(",").filter(Boolean);
const runAxe = process.env.AXE !== "0";

const overflowProbe = () => {
  const vw = document.documentElement.clientWidth;
  const inScroller = (el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowX)) return true;
    }
    return false;
  };
  const off = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right > vw + 1 && !inScroller(el)) {
      off.push({ tag: el.tagName.toLowerCase(), right: Math.round(r.right), text: (el.textContent || "").trim().slice(0, 40) });
    }
  }
  return { vw, scrollWidth: document.documentElement.scrollWidth, count: off.length, sample: off.slice(0, 5) };
};

const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const report = [];
for (const route of routes) {
  for (const w of widths) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
    const res = await page.goto(BASE + route, { waitUntil: "networkidle0" });
    const probe = await page.evaluate(overflowProbe);
    const row = { route, w, status: res.status(), overflowPx: probe.scrollWidth - probe.vw, offenders: probe.count, sample: probe.sample };
    if (runAxe) {
      await page.addScriptTag({ path: "/tmp/qa/node_modules/axe-core/axe.min.js" });
      const axe = await page.evaluate(async () => {
        const r = await window.axe.run(document, { resultTypes: ["violations"] });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, first: v.nodes[0]?.target?.join(" ") ?? "", html: (v.nodes[0]?.html || "").slice(0, 120), summary: (v.nodes[0]?.failureSummary || "").slice(0, 160) }));
      });
      row.axe = axe;
    }
    if (shotRoutes.includes(route)) {
      const name = (route.replace(/\//g, "_") || "root") + "-" + w + ".png";
      await page.screenshot({ path: "/tmp/qa/shots/" + name, fullPage: true });
    }
    report.push(row);
    await page.close();
  }
}
await browser.close();
fs.writeFileSync("/tmp/qa/report.json", JSON.stringify(report, null, 2));
for (const r of report) {
  console.log(`${r.status} ${r.w}px ${r.route} overflow=${r.overflowPx}px offenders=${r.offenders}${r.sample.length ? " e.g. " + JSON.stringify(r.sample[0]) : ""}`);
}
const axeRoutes = report.filter((r) => r.axe && r.axe.length);
console.log("\n--- axe violations (route@width: id x count [impact])");
for (const r of report) for (const v of r.axe || []) console.log(`${r.route}@${r.w}: ${v.id} x${v.n} [${v.impact}] ${v.first}`);
