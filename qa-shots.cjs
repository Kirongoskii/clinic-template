
const playwright = require("/workspace/farm-template-tools/node_modules/playwright-core");
const BASE = process.argv[2] || "http://localhost:3032";
const TAG = process.argv[3] || "local";
const OUT = "/workspace/clinic-template/qa-screenshots";
const fs = require("fs");
fs.mkdirSync(OUT + "/audit", { recursive: true });
(async () => {
  const consoleErrors = [], pageErrors = [], failed = [];
  const browser = await playwright.chromium.launch({ headless: true, executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-setuid-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const attach = (page, label) => {
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push("[" + label + "] " + m.text()); });
    page.on("pageerror", (e) => pageErrors.push("[" + label + "] " + e.message));
    page.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("favicon")) failed.push("[" + label + "] " + r.status() + " " + r.url()); });
  };
  const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const scrollTo = async (page, sel) => { await page.evaluate((s) => { const el = document.querySelector(s); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60); }, sel); await page.waitForTimeout(1400); };

  for (const vp of [{ n: "desktop", width: 1024, height: 540 }, { n: "mobile", width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    attach(page, vp.n);
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: OUT + "/" + TAG + "-" + vp.n + "-hero.png" });
    console.log(vp.n, "overflow hero", await overflow(page));
    for (const s of ["#treatments", "#explorer", "#specialists", "#estimator", "#book", "#visit"]) {
      await scrollTo(page, s);
      await page.screenshot({ path: OUT + "/audit/" + TAG + "-" + vp.n + "-" + s.slice(1) + ".png" });
      console.log(vp.n, s, "overflow", await overflow(page), "webgl canvas", s === "#explorer" ? await page.locator("#explorer canvas").count() : "");
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1200);
    await page.screenshot({ path: OUT + "/audit/" + TAG + "-" + vp.n + "-footer.png" });
    // concierge
    await page.evaluate(() => window.scrollTo(0, 0));
    const btn = vp.n === "mobile" ? page.getByLabel("Open AI Concierge") : page.getByRole("button", { name: "AI Concierge" }).first();
    await btn.click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "How much are clear aligners?" }).click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: OUT + "/audit/" + TAG + "-" + vp.n + "-concierge.png" });
    await page.keyboard.press("Escape");
    await ctx.close();

    const ctx2 = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const admin = await ctx2.newPage();
    attach(admin, vp.n + "-admin");
    await admin.goto(BASE + "/admin", { waitUntil: "networkidle" });
    await admin.waitForTimeout(1500);
    await admin.screenshot({ path: OUT + "/" + TAG + "-" + vp.n + "-admin.png", fullPage: vp.n === "mobile" ? false : false });
    console.log(vp.n, "admin overflow", await overflow(admin));
    await ctx2.close();
  }
  console.log(JSON.stringify({ consoleErrors, pageErrors, failed }, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
