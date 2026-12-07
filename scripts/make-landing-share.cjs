const { readFileSync, mkdirSync } = require("node:fs");
const { createRequire } = require("node:module");
const { resolve } = require("node:path");

const requireFromProject = createRequire(resolve("package.json"));
const { chromium } = requireFromProject(process.env.LANDING_PLAYWRIGHT_MODULE || "playwright");
const image = (path) => "data:image/webp;base64," + readFileSync(path).toString("base64");
const font = (path) => "data:font/woff2;base64," + readFileSync(path).toString("base64");
const dusk = image("src/assets/landing/dubai-dusk.webp");
const card = image("src/assets/generated/card-desert-gold.webp");
const inter = font("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2");
const arabic = font(
  "node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2",
);
const headlines = {
  en: ["One payday.", "One approval.", "Your month, sorted."],
  ar: ["يوم راتب واحد.", "موافقة واحدة.", "شهرك مرتّب."],
};
mkdirSync("public/share", { recursive: true });

async function create() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const locale of ["en", "ar"]) {
      const direction = locale === "ar" ? "rtl" : "ltr";
      const phone = image(`src/assets/landing/screens/arjun-${locale}-plan.webp`);
      await page.setContent(`<!doctype html><html lang="${locale}" dir="${direction}"><head><style>
        @font-face { font-family: Inter; src: url(${inter}); font-weight: 100 900 }
        @font-face { font-family: Plex; src: url(${arabic}); font-weight: 700 }
        * { box-sizing: border-box }
        html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden }
        body { position: relative; background: #000; color: #fff; font-family: ${locale === "ar" ? "Plex, " : ""}Inter, sans-serif }
        .dusk { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .63; ${locale === "ar" ? "scale: -1 1" : ""} }
        .copy { position: absolute; top: 90px; ${locale === "ar" ? "right" : "left"}: 76px; width: 610px; text-align: ${locale === "ar" ? "right" : "left"} }
        .brand { display: block; font: 800 24px Inter; margin-block-end: 36px }
        h1 { font-size: 67px; letter-spacing: -.025em; font-weight: 740; line-height: 1.07; margin: 0 }
        h1 span { display: block }
        .screen { position: absolute; inset: 66px auto auto; inset-inline-end: 160px; inline-size: 236px; block-size: 510px; object-fit: cover; border: 7px solid #252525; border-radius: 35px; box-shadow: 0 25px 48px #000b; rotate: ${locale === "ar" ? "-6deg" : "6deg"} }
        .card { position: absolute; inset: auto auto -100px; inset-inline-end: -47px; width: 330px; height: 210px; border-radius: 20px; object-fit: cover; rotate: ${locale === "ar" ? "16deg" : "-16deg"}; box-shadow: 0 15px 48px #000c }
      </style></head><body>
        <img class="dusk" alt="" src="${dusk}"><div class="copy">
          <span class="brand" dir="ltr">TRADE REPUBLIC</span>
          <h1>${headlines[locale].map((line) => `<span>${line}</span>`).join("")}</h1>
        </div><img class="screen" alt="" src="${phone}"><img class="card" alt="" src="${card}">
      </body></html>`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `public/share/payday-${locale}.png` });
    }
  } finally {
    await browser.close();
  }
}

void create().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
