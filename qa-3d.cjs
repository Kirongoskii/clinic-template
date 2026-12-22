const playwright = require("/workspace/farm-template-tools/node_modules/playwright-core");
const BASE = process.argv[2] || "http://localhost:3032";
const TAG = process.argv[3] || "local";
(async () => {
  const browser = await playwright.chromium.launch({ headless: true, executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  for (const vp of [{ n: "desktop", width: 1024, height: 540 }, { n: "mobile", width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.evaluate(() => { const el = document.querySelector("#explorer .lg\\:col-span-7") || document.querySelector("#explorer canvas").parentElement.parentElement; window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: "qa-screenshots/" + TAG + "-" + vp.n + "-3d.png" });
    if (vp.n === "desktop") {
      await page.getByRole("button", { name: /Dermatology/ }).nth(1).click().catch(()=>{});
      await page.waitForTimeout(2500);
      await page.screenshot({ path: "qa-screenshots/audit/" + TAG + "-desktop-3d-derma.png" });
    }
    await ctx.close();
  }
  await browser.close();
})();
