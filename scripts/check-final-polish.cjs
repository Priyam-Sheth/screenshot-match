const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = process.env.QA_ORIGIN || "http://127.0.0.1:4173";
const output = process.env.QA_CAPTURES || ".gstack/final-polish-regressions";
mkdirSync(output, { recursive: true });

async function check(browser, language, story) {
  const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.addInitScript(
      ({ language, story }) => {
        if (sessionStorage.getItem("trade-republic-app-v2")) return;
        sessionStorage.setItem(
          "trade-republic-app-v2",
          JSON.stringify({
            state: { language, story, locked: false, resumeRequired: false },
            version: 3,
          }),
        );
      },
      { language, story },
    );
    const title = (en, ar) => (language === "en" ? en : ar);
    const route = async (path) => {
      await page.goto(`${origin}/app/${path}`, { waitUntil: "domcontentloaded" });
      await page.locator(`.fs-stage[lang=${language}]`).waitFor();
      await page.locator("#app-content:not([inert]) main h1").waitFor({ state: "attached" });
      await page.evaluate(() => document.fonts.ready);
    };
    const starter = story === "arjun" ? "arjun/starter" : "farah/proposal";
    for (const path of [
      "home",
      "invest",
      "payday",
      "payments",
      "profile",
      "payday/preview",
      starter,
      "payments/send-abroad",
    ]) {
      await route(path);
      const main = page.locator("#app-content main");
      const copy = await main.innerText();
      assert.doesNotMatch(copy, /\bDemo\b/u, `${path} internal presenter language`);
      assert.doesNotMatch(copy, /\bExample\b|(?:^|\s)مثال(?:\s|$)/u, `${path} per-number labels`);
      assert.deepEqual(
        await main.evaluate((screen) =>
          [...screen.querySelectorAll(".fs-amount > [aria-hidden=true]")]
            .filter((node) => node.getClientRects().length > 1)
            .map((node) => node.textContent),
        ),
        [],
        `${path} wrapped an amount`,
      );
      await page.screenshot({
        path: `${output}/${language}-${story}-${path.replaceAll("/", "-")}.png`,
        animations: "disabled",
      });
    }

    await route("payday");
    const nav = page.locator(".fs-payday-tab .fs-nav");
    const headerHeight = await nav.evaluate((node) => node.offsetHeight);
    await page.locator(".fs-payday-tab").evaluate((screen) => {
      const nav = screen.querySelector(".fs-nav");
      const ring = screen.querySelector(".fs-payday-ring");
      screen.closest(".fs-scroll").scrollTop =
        Math.round(ring.getBoundingClientRect().top - nav.getBoundingClientRect().bottom) - 2;
    });
    await page.locator('.fs-payday-tab .fs-nav[data-scrolled="true"]').waitFor();
    assert.equal(await nav.evaluate((node) => node.offsetHeight), headerHeight);
    const [bar, ring] = await Promise.all([
      nav.boundingBox(),
      page.locator(".fs-payday-ring").boundingBox(),
    ]);
    assert.ok(bar && ring && bar.y + bar.height <= ring.y, "Payday title overlaps the ring");

    await route("payday/preview");
    const hold = page.locator('main button[data-kind="hold"]');
    await hold.press("Enter");
    await page.locator('.fs-auth-dialog[role="dialog"]').waitFor();
    await page
      .getByRole("heading", { name: title("Approved", "تمت الموافقة"), exact: true })
      .waitFor();
    await page
      .getByRole("button", { name: title("Cancel plan", "ألغِ الخطة"), exact: true })
      .click();
    await page.waitForURL("**/app/payday/preview");
    console.log(`Passed ${language}, ${story}, at 360 px.`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const language of ["en", "ar"])
      for (const story of ["arjun", "farah"]) await check(browser, language, story);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
