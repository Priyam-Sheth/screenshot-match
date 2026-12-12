const assert = require("node:assert/strict");
const { mkdirSync } = require("node:fs");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = process.env.QA_ORIGIN || "http://127.0.0.1:5430";
const output = process.env.QA_CAPTURES || "docs/screens/prompt-9";
const root = "/app/profile/money-profile";
const steps = ["found", "situation", "goal", "outcomes", "understanding", "preferences"];
const headings = {
  en: [
    "What we found",
    "Your situation",
    "Your goal",
    "Ups and downs",
    "What you know",
    "How you like it",
  ],
  ar: ["ما وجدناه", "وضعك المالي", "هدفك", "صعود وهبوط", "معرفتك بالاستثمار", "تفضيلاتك"],
};
const amounts = {
  arjun: [580000, 150000, 120000, 20000, 330000],
  farah: [1900000, 450000, 150000, 100000, 200000],
};
mkdirSync(output, { recursive: true });

async function newPage(browser, language, story, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await page.addInitScript(
    ({ language, story }) => {
      if (!sessionStorage.getItem("trade-republic-app-v2"))
        sessionStorage.setItem(
          "trade-republic-app-v2",
          JSON.stringify({
            state: { story, language, reduceMotion: true, locked: false, resumeRequired: false },
            version: 3,
          }),
        );
    },
    { language, story },
  );
  return page;
}

const app = (page) => page.locator("#app-content:not([inert]) main");
const session = (page) =>
  page.evaluate(() => JSON.parse(sessionStorage.getItem("trade-republic-app-v2")).state);
async function direct(page, path, language) {
  await page.goto(`${origin}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.locator(`.fs-stage[lang="${language}"]`).waitFor();
  await app(page).locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function presenter(page, language, width, button) {
  if (width < 800) await page.locator(".fs-presenter-handle").click();
  const panel = page.locator(width < 800 ? ".fs-presenter-sheet" : ".fs-controls");
  const menu = panel
    .locator("details")
    .filter({ hasText: language === "ar" ? "ملفك المالي" : "Your money profile" });
  await menu.waitFor();
  if (!(await menu.evaluate((el) => el.open))) await menu.locator("summary").click();
  await panel.getByRole("button", { name: button, exact: true }).click();
}

async function capture(page, name) {
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
    ),
    `${name} page overflow`,
  );
  const scroll = page.locator("#app-content:not([inert])");
  if (await scroll.count())
    assert.ok(
      await scroll.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      `${name} app overflow`,
    );
  await page.screenshot({ path: `${output}/${name}.png`, animations: "disabled" });
  if (process.env.QA_AXE && !name.includes("-farah-")) {
    await page.addScriptTag({ path: process.env.QA_AXE });
    const violations = await page.evaluate(async () => {
      const dialog = document.querySelector('[role="dialog"]');
      const region = dialog ?? document.querySelector("#app-content main, .landing-money-profile");
      const report = await window.axe.run(region, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      });
      return report.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      }));
    });
    assert.deepEqual(violations, [], `${name} accessibility violations`);
  }
}

async function profileFlow(browser, language, story, width, height) {
  const page = await newPage(browser, language, story, width, height);
  const text = (en, ar) => (language === "ar" ? ar : en);
  const prefix = `${language}-${story}-${width}`;
  try {
    await direct(page, "/app/profile", language);
    await presenter(
      page,
      language,
      width,
      story === "arjun"
        ? text("Money profile: Arjun", "الملف المالي: أرجون")
        : text("Money profile: Farah", "الملف المالي: فرح"),
    );
    for (const step of steps) {
      await page.waitForURL(`**${root}/${step}`);
      await app(page)
        .getByRole("heading", { name: headings[language][steps.indexOf(step)], exact: true })
        .waitFor();
      assert.doesNotMatch(
        await app(page).innerText(),
        /\bArjun\b|\bFarah\b|أرجون|الملف المالي: فرح/u,
      );
      await capture(page, `${prefix}-${step}`);
      if (step === "outcomes") {
        const picker = app(page).locator("[data-outcome-picker]");
        assert.equal(
          await picker
            .getByRole("radio", {
              name:
                language === "en"
                  ? /Bad year value.+Typical value/u
                  : /القيمة في سنة سيئة.+القيمة في سنة اعتيادية/u,
            })
            .count(),
          3,
        );
        await picker.locator("input:checked").press("ArrowRight");
        assert.ok(await picker.locator("input:checked").count());
        await picker.locator(`input[value=${story === "arjun" ? "Balanced" : "Steady"}]`).check();
        if (width === 390 && story === "arjun")
          await page.screenshot({
            path: `${output}/outcome-crop-${language}.png`,
            animations: "disabled",
            style: ".fs-presenter-handle { visibility: hidden !important; }",
          });
      }
      await app(page).locator(".money-profile-actions button").first().click();
    }
    await page.waitForURL(`**${root}`);
    await app(page)
      .getByRole("heading", { name: text("Your money profile", "ملفك المالي") })
      .waitFor();
    await capture(page, `${prefix}-result`);
    await page.reload();
    await app(page)
      .getByRole("link", { name: text("What this means for your plan", "ماذا يعني ذلك لخطّتك؟") })
      .click();
    await page.waitForURL("**/app/payday/review");
    const state = await session(page);
    const values = state.wallets[story].draft;
    assert.deepEqual(
      [
        values.bills,
        values.family,
        values.safety,
        values.grow,
        state.wallets[story].expectedSalary - Object.values(values).reduce((a, b) => a + b),
      ],
      amounts[story],
    );
    await app(page)
      .getByRole("button", { name: /^Why |^لماذا / })
      .first()
      .click();
    await page.getByRole("dialog").waitFor();
    await capture(page, `${prefix}-why`);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await app(page).locator('button[data-kind="hold"]').press("Enter");
    await page.locator('.fs-auth-dialog[role="dialog"]').waitFor();
    await page.waitForURL("**/app/payday/done");
    for (const day of [
      "2026-12-28",
      "2027-01-11",
      story === "arjun" ? "2027-01-15" : "2027-01-04",
      "2027-01-27",
    ]) {
      if (width < 800) await page.locator(".fs-presenter-handle").click();
      await page
        .locator(
          `${width < 800 ? ".fs-presenter-sheet" : ".fs-controls"} [data-demo-date="${day}"]`,
        )
        .click();
      await app(page).locator("h1").waitFor();
    }
    const settled = await session(page);
    assert.equal(settled.wallets[story].approved, true);
    assert.equal(settled.demoNow, "2027-01-27");
    console.log(
      `Profile, canonical plan, approval, and month passed for ${language} ${story} at ${width}px`,
    );
  } finally {
    await page.close();
  }
}

async function landing(browser, language, width, height) {
  const page = await newPage(browser, language, "arjun", width, height);
  try {
    await page.goto(`${origin}${language === "ar" ? "/ar" : "/"}#made-for-the-uae`);
    const section = page.locator(".landing-money-profile");
    await section.scrollIntoViewIfNeeded();
    await section.locator("img").evaluate((image) => image.decode());
    assert.equal(await section.locator("li").count(), 3);
    assert.ok(
      await section.evaluate((element) =>
        Boolean(
          document.querySelector("#try-your-month").compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    );
    await capture(page, `${language}-${width}-landing`);
  } finally {
    await page.close();
  }
}

async function variants(browser, language, width, height) {
  const page = await newPage(browser, language, "arjun", width, height);
  const text = (en, ar) => (language === "ar" ? ar : en);
  try {
    await direct(page, `${root}/found`, language);
    await app(page)
      .getByRole("button", { name: text("Enter it myself", "أدخلها بنفسي") })
      .waitFor();
    assert.equal(await app(page).locator(".money-profile-facts").count(), 0);
    await capture(page, `${language}-${width}-consent`);
    await direct(page, "/app/home", language);
    await presenter(page, language, width, text("Show contradiction", "اعرض تعارض الإجابات"));
    await app(page)
      .getByText(
        text(
          "You chose Growth, but you’d sell after a drop.",
          "اخترت النمو، لكنك ستبيع بعد الهبوط.",
        ),
        { exact: false },
      )
      .waitFor();
    await capture(page, `${language}-${width}-contradiction`);
    await presenter(page, language, width, text("Show Not yet", "اعرض اختيار «ليس الآن»"));
    await app(page)
      .getByText(
        text(
          "Grow is at zero. Switch it on whenever you’re ready.",
          "مخصّص الاستثمار صفر. يمكنك تشغيله عندما تكون مستعداً.",
        ),
      )
      .waitFor();
    for (const step of ["outcomes", "understanding", "preferences"]) {
      await page.waitForURL(`**${root}/${step}`);
      await app(page).locator(".money-profile-actions button").first().click();
    }
    await page.waitForURL(`**${root}`);
    let active = await session(page);
    assert.equal(active.wallets.arjun.draft.grow, 0);
    assert.equal(active.wallets.arjun.draft.safety, 140000);
    await capture(page, `${language}-${width}-not-yet`);
    await presenter(
      page,
      language,
      width,
      text("Show income change check", "اعرض مراجعة تغيّر الدخل"),
    );
    await app(page).locator('[data-profile-check="income"]').waitFor();
    assert.equal((await session(page)).moneyProfiles.arjun.saved.stability, "fine");
    await capture(page, `${language}-${width}-income-check`);
    await app(page)
      .getByRole("button", { name: text("No, one-off", "لا، هذه مرة واحدة") })
      .click();
    assert.equal((await session(page)).moneyProfiles.arjun.saved.stability, "fine");
    await presenter(
      page,
      language,
      width,
      text("Show income change check", "اعرض مراجعة تغيّر الدخل"),
    );
    await app(page)
      .getByRole("button", { name: text("Yes, update my profile", "نعم، حدّث ملفي") })
      .click();
    await page.waitForURL("**/app/payday/preview");
    active = await session(page);
    assert.equal(active.moneyProfiles.arjun.saved.stability, "changing");
    assert.equal(active.wallets.arjun.receivedSalary, 1140000);
    assert.equal(active.wallets.arjun.approved, false);
    console.log(
      `Contradiction, Not yet, and income confirmation passed for ${language} at ${width}px`,
    );
  } finally {
    await page.close();
  }
}

async function firstOrder(browser, language, width, height) {
  const page = await newPage(browser, language, "arjun", width, height);
  const text = (en, ar) => (language === "ar" ? ar : en);
  const path = "/app/invest/order/ISAC/buy";
  try {
    await direct(page, path, language);
    await app(page)
      .getByRole("button", { name: text("Check what you know", "تحقّق من معرفتك") })
      .click();
    await page.waitForURL(`**${root}/understanding?order=ISAC`);
    const questions = app(page).locator(".money-profile-choices");
    await questions.nth(0).locator('input[value="none"]').check();
    await questions.nth(1).locator('input[value="1"]').check();
    await questions.nth(2).locator('input[value="2"]').check();
    await capture(page, `${language}-${width}-fund-education`);
    await app(page).locator(".money-profile-actions button").first().click();
    await page.waitForURL(`**${path}`);
    const review = async () => {
      const drawer = page.getByRole("dialog");
      await drawer.getByLabel(text("Amount in dirhams", "المبلغ بالدرهم")).fill("100");
      await drawer.getByRole("button", { name: text("Review", "مراجعة"), exact: true }).click();
    };
    await review();
    const confirm = app(page).locator('button[data-kind="swipe"]');
    await confirm.waitFor();
    assert.equal(await confirm.isDisabled(), true);
    await capture(page, `${language}-${width}-first-fund-warning`);
    await app(page)
      .getByRole("checkbox", {
        name: text("I understand the fund can lose value", "أفهم أن قيمة الصندوق قد تنخفض"),
      })
      .check();
    await confirm.press("Enter");
    await page.locator('.fs-auth-dialog[role="dialog"]').waitFor();
    await app(page)
      .getByRole("heading", { name: text("Order placed", "تم تقديم الطلب") })
      .waitFor();
    await page.waitForFunction(
      () =>
        JSON.parse(sessionStorage.getItem("trade-republic-app-v2")).state.moneyProfiles.arjun
          ?.fundOrderCompleted,
    );
    await direct(page, path, language);
    await review();
    await confirm.waitFor();
    assert.equal(await app(page).locator("#fund-explanation").count(), 0);
    console.log(
      `First fund buy warning cleared only after execution for ${language} at ${width}px`,
    );
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const language of ["en", "ar"]) {
      for (const story of ["arjun", "farah"]) {
        await profileFlow(browser, language, story, 390, 844);
        if (!process.env.QA_PHONE_ONLY) await profileFlow(browser, language, story, 1440, 900);
      }
      await variants(browser, language, 390, 844);
      await firstOrder(browser, language, 390, 844);
      await landing(browser, language, 390, 844);
      if (!process.env.QA_PHONE_ONLY) {
        await variants(browser, language, 1440, 900);
        await firstOrder(browser, language, 1440, 900);
        await landing(browser, language, 1440, 900);
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
