const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = process.env.QA_ORIGIN || "http://127.0.0.1:5452";
const profilePath = "/app/profile/money-profile";
const canonical = {
  arjun: [580000, 150000, 120000, 20000, 330000],
  farah: [1900000, 450000, 150000, 100000, 200000],
};

async function check(browser, story, language, width) {
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 900 },
    reducedMotion: "reduce",
  });
  const say = (en, ar) => (language === "ar" ? ar : en);
  const app = () => page.locator("#app-content:not([inert]) main");
  const button = (en, ar) => app().getByRole("button", { name: say(en, ar), exact: true });
  const next = () => app().locator(".money-profile-actions button").first().click();
  const answer = (value) => app().locator(`input[value="${value}"]`);
  const step = (id) => page.waitForURL(`**${profilePath}/${id}`);
  const session = () =>
    page.evaluate(() => JSON.parse(sessionStorage.getItem("trade-republic-app-v2")).state);
  await page.addInitScript(
    ({ story, language }) => {
      if (!sessionStorage.getItem("trade-republic-app-v2"))
        sessionStorage.setItem(
          "trade-republic-app-v2",
          JSON.stringify({ state: { story, language, reduceMotion: true }, version: 3 }),
        );
      window.entrySteps = [];
      new MutationObserver(() => {
        const current = document.querySelector("main[data-uae-onboarding]")?.dataset.step;
        if (current && !window.entrySteps.includes(current)) window.entrySteps.push(current);
      }).observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-step"],
      });
    },
    { story, language },
  );
  try {
    await page.goto(`${origin}${language === "ar" ? "/ar" : "/"}`);
    const familyAmount = page
      .locator(".landing-amount-control")
      .filter({ has: page.locator("#landing-family-range") })
      .locator('input[type="text"]');
    await familyAmount.click();
    await familyAmount.press("Control+a");
    await familyAmount.press("0");
    await familyAmount.press("Tab");
    await page
      .locator(".landing-spend-fees")
      .filter({ hasText: say(/^No fee$/, /^بلا رسوم$/) })
      .waitFor();
    await page.locator("#landing-hero a[data-app-launch]").first().click();
    await page.waitForURL("**/app/onboarding*");
    await page.locator(`.fs-stage[lang=${language}] .uae-pass-button`).click();
    await page.locator('main[data-step="request"]').waitFor();
    await page.locator('main[data-step="request"] .uae-pass-actions button').first().click();
    await page.locator('main[data-step="details"]').waitFor();
    await app().locator('button[type="submit"]').click();
    await page.locator('main[data-step="ready"]').waitFor();
    await button("Set up Face ID", "أعدّ بصمة الوجه").click();
    await step("found");
    assert.deepEqual(await page.evaluate(() => window.entrySteps), [
      "welcome",
      "request",
      "details",
      "ready",
    ]);
    await button("Connect", "اربط الحساب").click();
    await next();
    await step("situation");
    await answer(story === "arjun" ? "fine" : "steady").check();
    if (story === "farah") await answer("uae").check();
    await next();
    await step("goal");
    await answer(story === "arjun" ? "home" : "education").check();
    await answer(story === "arjun" ? "long" : "extended").check();
    await app()
      .locator("fieldset")
      .nth(2)
      .locator(`input[value="${story === "arjun" ? "no" : "unsure"}"]`)
      .check();
    await answer(story === "arjun" ? "INR" : "PKR").check();
    await next();
    await step("outcomes");
    await answer(story === "arjun" ? "Balanced" : "Steady").check();
    await answer(story === "arjun" ? "wait" : "sell-some").check();
    assert.match(await app().locator("[data-outcome-picker]").innerText(), /−12\.0%/);
    await next();
    await step("understanding");
    for (const value of story === "arjun" ? ["bank", "gold"] : ["bank", "gold", "funds"])
      await answer(value).check();
    await app().locator("fieldset").nth(1).locator('input[value="0"]').check();
    await app()
      .locator("fieldset")
      .nth(2)
      .locator(`input[value="${story === "arjun" ? "0" : "1"}"]`)
      .check();
    await next();
    await step("preferences");
    await answer(story === "arjun" ? "later" : "no").check();
    await answer(story === "arjun" ? "explain" : "adviser").check();
    await next();
    await page.waitForURL(`**${profilePath}`);
    await app()
      .getByRole("link", { name: say("What this means for your plan", "ماذا يعني ذلك لخطّتك؟") })
      .click();
    await page.waitForURL("**/app/payday/review");
    const shares = app().locator("[data-salary-share]");
    await shares.first().waitFor();
    assert.equal(
      await shares.evaluateAll((nodes) =>
        nodes.reduce((sum, node) => sum + Math.round(Number(node.dataset.salaryShare) * 10), 0),
      ),
      1000,
    );
    const { draft, expectedSalary } = (await session()).wallets[story];
    assert.deepEqual(
      [
        draft.bills,
        draft.family,
        draft.safety,
        draft.grow,
        expectedSalary - Object.values(draft).reduce((a, b) => a + b),
      ],
      canonical[story],
    );
    await app().locator('button[data-kind="hold"]').press("Enter");
    await page.waitForURL("**/app/payday/done");
    for (const day of [
      "2026-12-28",
      "2027-01-11",
      story === "arjun" ? "2027-01-15" : "2027-01-04",
      "2027-01-27",
    ]) {
      if (width === 390) await page.locator(".fs-presenter-handle").click();
      await page
        .locator(
          `${width === 390 ? ".fs-presenter-sheet" : ".fs-controls"} [data-demo-date="${day}"]`,
        )
        .click();
      await app().locator("h1").first().waitFor();
    }
    const settled = await session();
    assert.equal(settled.wallets[story].approved, true);
    assert.equal(settled.demoNow, "2027-01-27");
    await page.waitForURL("**/app/payday/recap");
    await page.locator(".fs-recap-header").waitFor();
    console.log(
      `Single signup → canonical plan → payday → month passed for ${story}, ${language}, ${width}px`,
    );
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const language of ["en", "ar"])
      for (const story of ["arjun", "farah"]) {
        for (const width of process.env.QA_PHONE_ONLY ? [390] : [390, 1440])
          await check(browser, story, language, width);
      }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
