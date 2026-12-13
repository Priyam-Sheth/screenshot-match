const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = process.env.QA_ORIGIN || "http://127.0.0.1:5452";
const profilePath = "/app/profile/money-profile";
const canonical = {
  arjun: [580000, 150000, 120000, 20000, 330000],
  farah: [1900000, 450000, 150000, 100000, 200000],
};

async function checkInvestingPreview(page, story, language, app, session) {
  const say = (en, ar) => (language === "ar" ? ar : en);
  const demo = say(/\b(?:demo|fictional)\b/i, /تجريبي|خيالي/);
  const route = async (path, target) => {
    await page.goto(origin + path);
    await page.locator(`.fs-stage[lang=${language}][dir=${say("ltr", "rtl")}]`).waitFor();
    await app().locator(target).first().waitFor();
  };
  const hasDemo = async (locator) => {
    await locator.first().waitFor();
    const items = await locator.all();
    assert.ok(items.length, "Expected simulation content");
    for (const item of items) {
      await item.waitFor();
      assert.match(await item.innerText(), demo);
    }
  };
  const button = (en, ar) => app().getByRole("button", { name: say(en, ar), exact: true });
  const visibleCurrency = async (locator) => {
    const sign = locator.locator("svg.uae-dirham").first();
    await sign.waitFor();
    assert.ok(
      await sign.evaluate(
        (glyph) => getComputedStyle(glyph).color === getComputedStyle(glyph.parentElement).color,
      ),
      "Dirham sign does not match the amount or label color",
    );
    assert.doesNotMatch(await locator.innerText(), /\bAED\b/);
  };
  const wallet = (state) => {
    const { cash, pots, holdings, history, transfers, draft } = state.wallets[story];
    return { cash, pots, holdings, history, transfers, draft };
  };
  const before = wallet(await session());

  await route(profilePath + "/starter-portfolio", ".portfolio-allocation-ring");
  if (story === "arjun") {
    const portfolio = await app().innerText();
    for (const amount of [
      "4,700.00",
      "4,000.00",
      "700.00",
      "1,500.00",
      "1,075.00",
      "900.00",
      "525.00",
    ])
      assert.ok(portfolio.includes(amount), `Missing starter portfolio amount ${amount}`);
  }
  await route(profilePath + "/property", ".property-listing");
  await hasDemo(app().locator(".property-listing"));
  await route(profilePath + "/property-apartment", ".property-metrics");
  await hasDemo(app().getByText(say(/Demo listing/, /عقار تجريبي/)));

  await route(profilePath + "/workspace", ".pro-quotes button");
  await hasDemo(app().locator(".pro-quotes button"));
  const stock = app().locator(".pro-quotes button").filter({ hasText: "Emaar Properties" });
  await visibleCurrency(stock);
  assert.match(await stock.locator('[data-up] bdi[dir="ltr"]').innerText(), /[+−]\d+(?:\.\d+)?%/u);
  await stock.click();
  await hasDemo(app().locator(".pro-instrument-price + p"));
  await button("Set price alert", "اضبط تنبيه السعر").click();
  const target = app().getByRole("spinbutton", {
    name: say(/Target price.*UAE dirhams/, /السعر المستهدف.*درهم إماراتي/),
  });
  await visibleCurrency(target.locator(".."));
  await target.fill("10");
  await button("Save alert", "احفظ التنبيه").click();
  await hasDemo(app().getByRole("status"));
  await button("Markets", "الأسواق").click();
  const venue = app().getByRole("combobox", { name: say("Quote currency", "عملة التسعير") });
  assert.equal(await venue.locator('option[value="AED"]').textContent(), "AED");
  await venue.selectOption("AED");
  await visibleCurrency(app().locator(".pro-data table"));
  await hasDemo(app().locator(".pro-data"));
  await button("Historical data", "البيانات التاريخية").click();
  await hasDemo(app().locator(".pro-data"));
  await button("Analysis", "التحليل").click();
  await hasDemo(app().locator(".pro-editorial summary"));
  await button("News", "الأخبار").click();
  await hasDemo(app().locator(".pro-editorial summary"));
  await route(profilePath + "/workspace", ".pro-quotes button");
  await page
    .locator(".pro-desk-nav")
    .getByRole("button", { name: say("News", "الأخبار") })
    .click();
  await hasDemo(app().locator(".pro-editorial summary"));
  const thumbnail = app().locator(".pro-editorial img").first();
  await thumbnail.scrollIntoViewIfNeeded();
  await thumbnail.evaluate((image) => image.decode());
  await app().locator(".pro-editorial summary").first().click();
  await app().locator(".pro-editorial details[open] p").waitFor();

  await route(profilePath + "/ai-brief", ".invest-chat-note");
  await hasDemo(app().locator(".invest-chat-note"));
  await button("Build a sample portfolio", "أعدّ محفظة تجريبية").click();
  await hasDemo(app().locator(".invest-chat-reply strong"));
  await button("Add example to draft", "أضف المثال إلى المسودة").click();
  await route(profilePath + "/analyst-desk", ".analyst-summary");
  await hasDemo(app().locator(".invest-analyst-jump"));
  await hasDemo(app().locator(".analyst-summary > p").first());
  await app().locator(".invest-analyst-jump").press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "analyst-heading");
  assert.equal((await session()).moneyProfiles[story].chatPortfolio.length, 3);

  await route(profilePath + "/managers", ".manager-carousel article");
  await hasDemo(app().locator(".manager-carousel article"));
  const plans = app().locator(".manager-carousel article").first().locator("details");
  await plans.locator("summary").click();
  await visibleCurrency(plans.locator("p").last());
  await app().locator(".manager-carousel article").first().getByRole("button").click();
  await page.waitForURL(`**${profilePath}/manager-contact`);
  await hasDemo(app().locator(".investment-profile-intro"));
  assert.deepEqual(wallet(await session()), before, "Simulation changed the wallet");
  await route(profilePath, ".investment-profile-details summary");
  await app()
    .locator(".investment-profile-details summary")
    .filter({ hasText: say("View budget outlook", "عرض توقعات الميزانية") })
    .click();
  await app().locator(".capacity-outlook").waitFor();
}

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
    await next();
    await step("situation");
    const monthlyIncome = app().getByRole("spinbutton", {
      name: say(/Extra monthly income.*UAE dirhams/, /دخل شهري إضافي.*درهم إماراتي/),
    });
    await monthlyIncome.waitFor();
    await monthlyIncome.locator("..").locator("svg.uae-dirham").waitFor();
    assert.doesNotMatch(await app().innerText(), /\bAED\b/);
    await app().locator(".capacity-form button[type=submit]").click();
    await step("capacity-result");
    const outlook = app().locator(".capacity-outlook");
    await outlook.locator("p svg.uae-dirham").waitFor();
    const chart = outlook.getByRole("img", { name: say(/UAE dirhams/, /درهم إماراتي/) });
    const firstMonth = await chart.getAttribute("aria-label");
    const month = outlook.getByRole("combobox", { name: say("Month", "الشهر") });
    assert.equal(await month.locator("option").count(), 12);
    await month.selectOption({ index: 1 });
    assert.notEqual(await chart.getAttribute("aria-label"), firstMonth);
    assert.doesNotMatch(await outlook.ariaSnapshot(), /\bAED\b/);
    await button("Continue", "متابعة").click();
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
    await next();
    await page.waitForURL(`**${profilePath}`);
    if (width === 390) await checkInvestingPreview(page, story, language, app, session);
    await app()
      .locator(".investment-profile-details summary")
      .filter({ hasText: say("View profile details", "اعرض تفاصيل الملف") })
      .click();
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
