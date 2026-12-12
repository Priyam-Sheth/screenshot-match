# Craft and motion QA

The [Craft and Motion brief](prompts/prompt-4-craft-motion.md) supersedes the earlier app shell. [Design review scores and fixes](design-review.md) and [logo sources](logo-sources.md) are recorded separately.

## Prompt 9b · One signup and signed percentages

From either landing page, open the app, complete simulated UAE PASS and Face ID, and continue through Money Profile. Review the suggested plan and hold to approve. Use the presenter’s Payday and Recap dates to see what clears, then open the private share view. Switch personas from the presenter separately from this signup flow.

| Profile | Bills | Family | Safety | Grow | Spend | Total share |
|---|---:|---:|---:|---:|---:|---:|
| Arjun | 5,800 | 1,500 | 1,200 | 200 | 3,300 | 100% |
| Farah | 19,000 | 4,500 | 1,500 | 1,000 | 2,000 | 100% |

The [removal inventory](prompts/prompt-9b-plan.md#part-b-removal-inventory) maps retired onboarding to the shared flow. The [visual evidence](screens/prompt-9b/README.md) pairs production captures from `8d2706f` with the revised screens. Settlement, fixture values and export privacy use the existing ledger code.

- Vitest passed 213 tests across 25 files. Coverage includes signed formatting and speech, Arabic bidi isolation, the tiny-base rule and the two 100% salary splits. TypeScript with unused local and parameter checks, ESLint with zero warnings and the production build passed.
- The Playwright signup replay passed eight combinations across both personas, both languages and phone and desktop. It checks the calculator’s zero-fee display, the four identity screens, the six Money Profile steps, the canonical allocation amounts and the dated replay through recap. The capture checks exercise all four portfolio periods and compare filled-in transfer, Aani and gold reviews. On 320px, both languages passed the horizontal-overflow probe on the changed routes.
- Lighthouse 13.7.0 in mobile emulation scored 100 for accessibility on all 16 samples. The English and Arabic samples covered landing, UAE PASS welcome, Money Profile outcomes, Home, Invest, Payday, Payments and Profile with seeded demo data.
- The following search returned zero matches. The removal inventory is excluded because it records the retired identifiers for review.

```powershell
rg -in 'app[./](arjun|farah)[./]|app[./]invest[./]risk|Arjun(?:Questions|Starter)|Farah(?:Connect|Protect)|ManagedRisk[Q]uiz|Question[P]rogress|with[S]tarterGrow|Starter[ ]questions|Risk[ ]check progress|Choose[ ]portfolio risk|See[ ]my starter plan' src scripts docs README.md -g '!prompt-9b-plan.md'
```

## Money profile · 60-second demo

| Time | Show | Say |
|---|---|---|
| 0:00–0:13 | In the presenter controls, open Your money profile and choose Money profile: Arjun. Show the read facts and continue to Your situation. | “With your consent, the profile reads salary, rent and recurring family transfers. You can edit what it found.” |
| 0:13–0:23 | Continue past the income and dependant answers, then the goal in rupees. | “When the money is needed and what you’ll spend it in can change the plan.” |
| 0:23–0:38 | Show the three outcome cards. Read the Balanced bad year aloud, then the typical value. Continue past the two fund checks and preferences. | “Compare the same contributions in a bad year and a typical one. The fund questions tell us which explanations to show.” |
| 0:38–0:50 | Show the four profile cards. Open What this means for your plan, then Why? for Grow. | “The plan explains the 200-dirham Grow amount with the cushion and rent date. You can change it.” |
| 0:50–1:00 | Use Show contradiction in the presenter controls. Scroll to the explanation under the behavioural question. | “If the two answers disagree, the app explains its steadier suggestion. You can keep your own choice.” |

## Money profile · Updated three-minute app demo

| Time | Show |
|---|---|
| 0:00–1:00 | Run the 60-second Money profile script. Return to the saved Profile by opening Profile → Your money profile and tap What this means for your plan. |
| 1:00–1:30 | Review Grow, Bills and the fee. Hold to approve with simulated Face ID. Show the date on the receipt and Cancel plan. Use the presenter’s Payday and Mid-month dates. |
| 1:30–1:55 | Select Rent cheque and show the Home payment status. Select Recap, advance through the recap and open Share recap with amounts hidden. Point out the Eid pot preset. |
| 1:55–2:20 | In Payments, review and send a 25-dirham Aani transfer to Ahmed R. Show the transfer and spending breakdown. |
| 2:20–2:40 | In Invest → Gold, show the spread on a 10-dirham purchase, confirm and choose 25% for a future Grow plan. |
| 2:40–3:00 | Switch to Farah and Arabic from the presenter. Use her School fees date. Open her card in Payments to show Desert Gold. |

## Money profile · Assumptions

- The connected account, facts, adviser request, orders and profile checks are local simulation states. UAE PASS still opens its existing destination. New signup opens Money Profile immediately after UAE PASS and Face ID. The Profile tab and presenter can reopen it.
- The prototype uses 0.8 and 4 cushion months without changing the existing wallet balances. The read facts are distinct from recurring plan commitments. Changing a read fact applies its change to the existing commitment base. The starting splits reproduce both personas’ agreed allocations exactly.
- The horizon options use 1, 2, 5 and 7 illustrative years. The bad year is the final year in the example. The local illustrated rates exclude fees and taxes, and foreign amounts use fixed example exchange rates. Short-horizon suggestions use Safety.
- A first fund order means the first completed buy in this prototype session. Preseeded holdings do not infer product understanding. Cancelling an order or confirming an explanation without buying does not clear the warning.
- The lower-salary card uses the existing payday replay. Behaviour, the cushion milestone and the yearly check use presenter events within the short simulated calendar. No answer changes until the user confirms an action.
- Landing keeps the existing section anchor and moves the former trust band’s licence, custody and limits wording to the footer. The retained sections describe separate product actions. The Arabic proofread sheet is ready for independent review.

## Money profile · Verification

- All 195 Vitest tests passed across 25 files, including the 178 existing tests. TypeScript, repository ESLint and the Cloudflare production build passed. Both landing routes pre-rendered.
- The Playwright matrix followed both accounts through the six steps, result, review, approval, payday and month replay in both languages and at phone and desktop widths. The plan was reloaded before approval. Its five amounts matched the canonical split for each account.
- Separate runs exercised consent, the contradictory answers, Not yet, both income-check decisions and the first fund buy. An incorrect fund answer could continue, and the additional warning cleared only after execution. The phone and desktop runs checked RTL, keyboard selection, accessible outcome names and layout overflow. Axe checked the new screens and sheets against the automated WCAG 2.2 tags.
- Use `node scripts/check-money-profile.cjs` with `QA_ORIGIN` set to the preview. Set `PLAYWRIGHT_MODULE` to an installed Playwright module if needed. Set `QA_AXE` to an installed `axe.min.js` to repeat the accessibility checks. [Screenshots](screens/prompt-9/README.md) · [Rationale](money-profile-rationale.md) · [Arabic copy](arabic-proofread.md#money-profile)

### Mobile Lighthouse comparison

Lighthouse 13.7 ran with Chromium 149, simulated mobile throttling, a fresh context and the same restored language and unlocked account state on both builds. The control was `6284166`. All six audits scored 100 for accessibility on both builds. Best practices stayed at 100 on Home and Profile and 96 on the landing.

| Route | EN performance, control → candidate | AR performance, control → candidate | EN LCP, control → candidate | AR LCP, control → candidate |
|---|---:|---:|---:|---:|
| Home | 53 → 99 | 98 → 100 | 2.70 → 1.36 s | 1.41 → 1.35 s |
| Profile | 72 → 75 | 100 → 100 | 0.96 → 0.91 s | 0.90 → 0.96 s |
| Landing | 69 → 72 | 94 → 72 | 1.23 → 1.24 s | 1.35 → 1.35 s |

In the first Arabic landing comparison, a 1.87 s task that Lighthouse could not attribute accounted for most of the additional blocking time. Simulated LCP stayed the same. The initial requests on the landing transferred 0.8 KB more JavaScript, and Home and Profile transferred 3.3–3.9 KB more. The profile screens, feature dictionary and outcome image were absent from the audited startup requests.

A repeat scored 98 on English Profile, 96 on the English landing and 97 on the Arabic landing. The Arabic landing control repeat scored 75. Its blocking time rose to 1,429 ms while the candidate repeat measured 188 ms. The two comparisons did not reproduce a performance regression. The raw reports are in `.gstack/polish-perf/profile9-*/`.

## Final polish screen inventory

| Area | Screens |
|---|---|
| Public landing | `/` and `/ar` with six product sections, calculator, FAQ, and the final app link and QR |
| Entry and identity | `/app` and `/app/onboarding` with welcome, UAE PASS consent, decline, identity verification and Face ID setup, followed by Money Profile |
| Home | `/app/home` with balance, privacy, IBAN, quick actions, dated status, pots, spend check and activity, plus `/app/home/pot/$pot` |
| Invest | `/app/invest`, search, asset details, buy and sell, savings plans, Money Profile, Gold detail, buy and allocation |
| Payday | `/app/payday`, preview, proposal, review, trial, approved state, history, January draft, limits, big payments, and recap. Both profiles use the shared review. Farah’s school-fee contribution appears inside Bills. |
| Payments | `/app/payments`, card, appearance, recent transfer tracking, transactions, transaction detail, spending breakdown, Add money, Send, Aani and family transfers abroad |
| Profile and settings | `/app/profile`, account details, IBAN, statements, tax, devices, security, language, appearance, notifications, plan settings, Help, About, Halal investing and Zakat |
| Shared controls | Notification inbox, simulated Face ID and passcode, focused sheets, desktop presenter panel and phone edge handle |

## Final polish · Three-minute app demo

| Time | Show | Say |
|---|---|---|
| 0:00–0:28 | Open as Arjun. Continue with UAE PASS, approve the simulated request, and show the masked identity and verified employer. Set up simulated Face ID and open Money Profile. | “Arjun can check which details he’s sharing and how the first plan is chosen.” |
| 0:28–0:58 | Show the four balance labels on Home. Use the presenter panel or phone edge handle to choose Preview on 25 Dec. Open Bills, show the 4,500-dirham Rent pot contribution and the yearly fund cost, then hold to approve. | “You can see what’s available to spend and what’s set aside. The yearly fund cost is separate from today’s fee.” |
| 0:58–1:28 | Show the approval receipt and Cancel plan. Choose Payday, Mid-month, then Rent cheque. Show the Home status at each date and the paid rent item under activity. | “The signed plan waits for payday. The rent cheque comes out of the rent pot when it’s due.” |
| 1:28–1:51 | Choose Recap, advance through the month and open Share recap. Leave amounts hidden. Show the Eid pot preset, then close the recap. | “You can share the recap with amounts hidden, and start setting aside money for Eid.” |
| 1:51–2:17 | In Payments → Send → To someone in the UAE, choose Ahmed R. Send 25 dirhams with Aani after the zero-fee review. Return to Payments to show the transfer and spending breakdown. | “You can check the recipient and fee before sending and see the transfer in Payments.” |
| 2:17–2:42 | In Invest → Gold, buy 10 dirhams. Show the spread before approval. Open Add gold to Grow and choose 25%. | “You can see the gold spread before you buy, and choose a share for a future Grow plan.” |
| 2:42–3:00 | Choose Farah and العربية in the presenter controls. Show her School fees date and the Desert Gold card in Payments. | “Farah has a school-fee date and can run through the same controls in Arabic.” |

## Final polish · 45-second landing demo

| Time | Show | Say |
|---|---|---|
| 0:00–0:08 | Show the payday headline and the phone in the hero. Point to Open the app and the desktop QR. | “One payday. One approval. See where your salary can go.” |
| 0:08–0:17 | Scroll past the rent and school calendar to the five-part plan. | “Set aside money for bigger bills and review the plan before anything moves.” |
| 0:17–0:27 | Edit the salary inline. Compare Spend with Left to spend and show the 8.27-dirham fee. | “When the fee changes what’s left to spend, you can see exactly why.” |
| 0:27–0:36 | Pass the card finishes, Grow and Made for the UAE. Switch to Arabic and show the mirrored layout and independent prototype disclosure. | “The same prototype is available in Arabic.” |
| 0:36–0:45 | Use the final button or QR to open the app. Let the iOS Home animation play into Welcome. | “Open the app to try the plan with demo data.” |

## Final polish · Browser coverage

- The four phone flows cover Arjun and Farah in English and Arabic. They start at simulated UAE PASS, sign without moving money, run the signed plan on payday, and reach the scheduled payment, mid-month spending, private recap and Eid pot. The Farah flows also show the Desert Gold card.
- The lower-salary variant passed for all four combinations. Home identified the 600-dirham shortfall and linked to the revised preview. Scheduled payment pots stayed unchanged until the user approved again.
- Landing → app passes from the main button, the desktop QR and the calculator. Both calculators carry their inputs into an unsigned draft. Chromium measured 1.944 seconds from the QR click to the app document. The Arabic entry also passed with Reduce Motion.
- The final browser regression script checks the money and internal-copy rules at 360 px, the Payday header and ring, and keyboard approval followed by Face ID and cancellation. Run `node scripts/check-final-polish.cjs` with `QA_ORIGIN` set to a local production preview and `PLAYWRIGHT_MODULE` pointing to an installed Playwright module if needed.
- The language review precedes the final QA pass. It covers 128 direct views at 360 px, 90 bilingual desktop and phone captures, and 144 phone page checks in Chromium and WebKit. [Arabic proofread](arabic-proofread.md) · [Design review](design-review.md)
- The integrated build added 48 visual checks and repeated the 144 phone page checks. The repeated pass verifies the corrected tap targets and the masked WebKit card front. Both phone engines passed touch-open and touch-close. Chromium also passed the inward edge swipe.
- The release visual pass captured the held Home card at the three requested sizes in both languages. It also rechecked the keyboard-operated Invest sort menu, the Payments spending breakdown total, and the 47 local logos at 2×. Thirteen app routes per language passed Chromium reflow at 320 px and at native 200% browser zoom, including Profile Help.
- Aani send, decline, request, transaction splitting and local QR decode passed for both personas in both languages. The 10-dirham Gold buy, 25% Grow allocation, Halal switch, Zakat estimate and pot, card finish persistence, and privacy reset on recap export also passed for all four combinations.
- Vitest passed 178 tests across 24 files. TypeScript, repository ESLint and the Cloudflare production build passed. Both public pages pre-rendered.

## Final polish · Mobile Lighthouse

Lighthouse 13.7 ran against the production candidate in headless Chromium 149 with simulated mobile throttling. Each tab opened by direct URL in Arjun’s default session state with the selected language restored. The app performance target is 90 and the landing target is 95. Both languages fall short on every route in the final run.

| Route | Performance EN | Performance AR | Accessibility EN / AR | Best practices EN / AR | LCP EN / AR | Blocking time EN / AR |
|---|---:|---:|---:|---:|---:|---:|
| Home | 60 | 70 | 100 / 100 | 100 / 100 | 1.43 / 1.35 s | 12,005 / 2,389 ms |
| Invest | 71 | 77 | 100 / 100 | 100 / 100 | 1.06 / 1.05 s | 1,933 / 1,074 ms |
| Payday | 78 | 80 | 100 / 100 | 100 / 100 | 0.96 / 0.90 s | 1,009 / 834 ms |
| Payments | 66 | 74 | 100 / 100 | 100 / 100 | 1.28 / 1.33 s | 4,720 / 1,258 ms |
| Profile | 71 | 84 | 100 / 100 | 100 / 100 | 0.91 / 0.90 s | 2,073 / 626 ms |
| Landing | 75 | 77 | 100 / 100 | 96 / 96 | 1.23 / 1.41 s | 1,276 / 1,086 ms |

Layout shift stayed at or below 0.001. The landing best-practices deduction was for two phone screen images sized before the CSS projection. The final scores, first Part 13 run and same-host Part 1 control are in the [performance diagnosis](perf-diagnosis.md#part-13-release-measurements).

## Final polish · Known limitations and assumptions

- All balances, identities, quotes, transfer events and approval gestures are local simulation fixtures. A signed plan can only apply in the local ledger. Home uses the masked Arjun IBAN ending in 4417 to match Profile.
- The fixed phone stage uses a 393 × 852 logical screen. The presenter tab stays on the physical right in both languages and offers only dates that matter to the active persona. An Eid pot appears on Home after creation.
- Home derives its wording from the dated ledger. When an expected salary is absent from an older saved session, the default persona salary is the comparison. The held card takes the user to the revised preview. Payments totals use settled card debits in the current calendar month. The recent list uses the latest three recorded transfers.
- The yearly fund cost estimates the annual fund rate on the proposed portfolio contribution. It sits outside the payday debit. The fees charged in this simulation are the transfer fee and any applicable gold spread.
- The two landing close-ups use licensed photographs of hands and phones. The trust frame has no verified UAE location. CMA licensing is described as required for launch, and 2027 is a target. Those claims do not imply an application status or a public availability commitment.
- The Arabic smoke tests use Windows-hosted Chromium and WebKit with phone settings. Native Arabic proofread, physical iPhone browser chrome and VoiceOver, biometric haptics, and the native share UI remain to be checked.
- Photo and card colours were reviewed beside the supplied Trade Republic stills. The live regional site was unavailable in the earlier reference pass.

## Final polish · Payday

- The receipt sums only the plan fee, transfer fee and gold spread. Any portfolio fund cost appears separately on a yearly basis. The numbers reconcile with the actual simulation debits for Payday, Gold and transfers and with the order quote for buys and sells.
- The preview and proposal show rent, school fees when applicable, and Everyday bills inside Bills. The 25 Dec state shows a three-day preview. Approval shows the 28 Dec run date and keeps a working Cancel plan action before payday.
- The date matrix asserts a Home state and matching notification for each of the ten persona and date combinations. Additional cases cover unfunded rent and school fees, an unsigned mid-month view, lower pay, cancellation, and idempotent ledgers.
- Local review captures are in `.gstack/polish-review/8/` and `.gstack/polish-review/8-payday/`. They include the narrow bilingual preview, a collapsed Payday title, expanded allocations and the pending approval receipt.
- Chromium passed the stable header geometry, receipt and Bills disclosure in both languages at 1440 × 900, 1920 × 1080 and 390 × 844. Enter, Space and a pointer hold each opened Face ID. The signed status persisted after reloading and Cancel plan returned to an unsigned preview.

## Final polish · Labels and disclosures

- Home gives market movement its own label and preserves the indicative cash profit row when Halal investing is enabled. Transactions use Money in and Money out. Payments and Profile use Statements.
- Investment details use Annual fund cost and Fund registered in. Gold, stock details and orders, Payday fees and the recap use a single illustrative note in their relevant section. The fund-cost disclosure and date behaviour are checked separately in the Payday review.
- The two remaining per-number Example markers in the app source belong to the quoted gold price per gram and the FX rate. The About screen and landing footer carry the independent-prototype disclosures.
- The label pass checks text and accessible names on direct screen URLs plus 360 px reflow. The bilingual visual pass covers Home, quotes, transfer history, Payday, About and settings. The full translation pass and final phone matrix are separate checks in the brief.

## Landing v3 · 8 Dec 2026

The [Prompt 7 brief](prompts/prompt-7-landing-v3.md) covers the public English and Arabic pages. Both show the payday hero, monthly salary figures and calendar, payday plan, Send and spend, Grow, and Made for the UAE. The calculator sits below the payday plan. The six-question FAQ, final app entry, and footer follow. The fixed frame includes the risk link, language switch, desktop QR and mobile app action.

### Browser and release checks

- Captures cover both languages at 1440 × 900, 1920 × 1080, 1280 × 800, 390 × 844 and 360 × 740. The normal-motion recordings and full captures are in `.gstack/tr-v3-review/9/`. The section pairs use the supplied Trade Republic desktop crops and the live mobile frame. Trade Republic served a regional error in the browser, and the stills have no original viewport sizes. [Anatomy](tr-landing-anatomy.md) · [Section pairs](tr-vs-ours/README.md) · [Scores](design-review.md#landing-v3--part-9)
- English and Arabic passed reflow at 320, 360, 390, 430, 768 and 1024 px. Checks cover horizontal overflow, 44 px controls, wordmark contrast, menu focus return and bottom-bar clearance. The reduced-motion pass shows the final state. Normal motion plays the ring once, crossfades on screen and pauses the screen sequence off screen.
- The desktop QR decodes to the locale-specific app URL. Clicking it plays the launch sequence and opens Welcome. Both calculator handoffs preserve an 18,000-dirham salary, 30,000-dirham rent cheque and 1,600-dirham family allocation as an unsigned draft. The Arabic entry opens Arabic Welcome in a right-to-left app shell. The public page requests the app client after navigation.
- Both pre-rendered documents include the localized H1, canonical links, hreflang, Open Graph and `noindex, nofollow`. The shipped robots file disallows crawling. The sitemap serves both public routes. Set `VITE_PUBLIC_ORIGIN` to the deployment origin for absolute metadata.
- Build, TypeScript, ESLint and all 149 tests passed. Landing tests cover per-section contrast, desktop QR and the mobile action, calculator maths and keyboard entry, the two statements of prototype status, the absence of “Example” labels, and reduced motion. Playwright covers overflow and the final visual states.

### Mobile Lighthouse

Measured on the production candidate in headless Chromium with Lighthouse’s simulated mobile throttling. The loopback audit build uses absolute metadata and temporarily allows indexing for the SEO check.

| Route | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 99 | 100 | 100 | 100 | 1.4 s | 0 |
| `/ar` | 100 | 100 | 100 | 100 | 1.4 s | 0 |

Stock photography ships as responsive AVIF. The largest file is 157,424 bytes. The browser preloads the hero and loads the other media near their sections. App screen layers use a separate delivery path from the interactive app.

### Photography and capture credits

| Section | Photographer and source |
|---|---|
| Hero | [The Lazy Artist Gallery, Dubai café portrait](https://www.pexels.com/photo/man-sitting-while-holding-mobile-phone-1432487/) |
| Monthly salary | [Eslam Mohammed Abdelmaksoud, Old Dubai at dusk](https://www.pexels.com/photo/traditional-architecture-in-old-dubai-at-dusk-28528458/) |
| Payday | [Artem Podrez, phone in hand](https://www.pexels.com/photo/person-holding-mobile-phone-with-blank-screen-6278749/) |
| Send and spend | [Towfiqu barbhuiya, card in hand](https://www.pexels.com/photo/person-holding-credit-card-and-payment-terminal-9810169/) |
| Grow | [Tima Miroshnichenko, hands and phone](https://www.pexels.com/photo/a-person-holding-a-smartphone-with-a-blank-screen-6611933/) |
| Made for the UAE | [Chinar Minar, Dubai café portrait](https://www.pexels.com/photo/contemplative-moment-in-dubai-cafe-36223961/) |

The five replacement slots are `hero-person`, `plan-hands`, `send-hands`, `grow-hands` and `trust-person`. The code recognises team files by basename at build time. Replacement photos use a separate app preview until their screen or card geometry is measured. [Photo licence](https://www.pexels.com/license/) · [Replacement instructions](../src/assets/landing/people/README.md) · [App screen capture manifest](../src/assets/landing/screens/v3/README.md)

The available hero is a Dubai café portrait. The hero and trust photos use app screen insets because the screen glass is absent. The send scene uses a light wood surface. No hero film was supplied. The English and Arabic copy pass used the internal glossary and editorial checks. Independent native Arabic sign-off remains open.

### 45-second landing demo

| Time | Show | Say |
|---|---|---|
| 0–7 s | English hero and salary preview | “One payday. One approval. See where your salary goes before you decide.” |
| 7–14 s | Salary figures, then the Payday ring and rent pot | “Set a little aside each month for the bills that arrive in bigger amounts.” |
| 14–25 s | Calculator. Set salary to 18,000 dirhams and rent to 60,000 in two cheques. | “The calculator shows what goes to rent and what’s left to spend.” |
| 25–33 s | Scroll past the card, investing and Built here panels. | “See what family receives, check investing fees and risk, and switch to Arabic.” |
| 33–40 s | Switch language from the UAE section. Use its Arabic app link. | “You can open the same prototype in Arabic.” |
| 40–45 s | Arabic Welcome screen | “This is an independent prototype with demo data. You decide if anything moves.” |

## Landing rebuild · Part 0

The old English landing returned HTTP 200 at 1440 × 900, 1920 × 1080, 1280 × 800, 768 × 1024 and 390 × 844. Local captures are in `.gstack/landing-baseline-*.png`. The old landing had no Arabic route. The initial local mobile audit reported 65 performance, 100 accessibility, 100 best practices, 100 SEO and 0.008 CLS. It overlapped the new build and is provisional.

The rebuilt foundation removes the old page and adds server-rendered English and Arabic entry points. Playwright captured both languages at all five sizes and checked 320px with no horizontal overflow. The production build and TypeScript check passed. The English mobile audit reported 69 performance, 100 accessibility, 100 best practices, 60 SEO and 0.003 CLS. The SEO run included the indexing hold.

Part 0 Arabic mobile scored 67 performance, 100 accessibility, 100 best practices, 60 SEO and 0 CLS.

## Landing rebuild · Part 1

Playwright captured the rebuilt product page in both languages at all five sizes. Both routes also passed the 320px width and single-H1 checks. Production build passed. The landing sends its own type and layout stylesheet separately from the app styles.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 66 | 100 | 100 | 60 | 0.0007 |
| /ar | 70 | 100 | 100 | 60 | 0 |

The performance gate remains open. Lighthouse reports long browser tasks even on the foundation. The measured landing LCP was 1.3 seconds in English and 0.8 seconds in Arabic.

## Landing rebuild · Part 2

The hero and header passed the initial bilingual responsive capture at all five sizes and the 320px reflow check. The chart geometry is shared with the app. A follow-up adjusts the desktop grid and the reduced-motion fee pop-out.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 67 | 100 | 100 | 66 | 0 |
| /ar | 100 | 100 | 100 | 66 | 0.027 |

English performance and Arabic layout shift need a release recheck.

## Landing rebuild · Part 3

Both localized pages passed the five-size Playwright capture and the 320px reflow check. The browser set a salary of 18,000 dirhams, annual rent of 60,000 dirhams in two cheques, and 1,600 dirhams for family. The app retained those values through the onboarding entry in English and Arabic. The plan was unsigned.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 67 | 100 | 100 | 54 | 0 |
| /ar | 68 | 100 | 100 | 54 | 0 |

Research wording follows the source populations. The Central Bank figure covers outward transfers through exchange businesses. BlackRock’s 49% applies to regular savers surveyed who hold cash. The 24% refers to workers surveyed who contribute to a pension or long-term plan.

## Landing rebuild · Part 4

Playwright captured the live prototype at 3× device scale. The full flow confirmed the pre-approved plan on payday, then opened the live spending check, rent cheque and recap states. The [screen manifest](../src/assets/landing/screens/manifest.md) records each route and state. Every story crop was under 20 KB.

Viewport captures cover both routes at the five requested sizes. The first sticky frame swap was captured before the newly selected image could decode. The story now prefetches its five images as the wide layout approaches the viewport.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 61 | 100 | 100 | 54 | 0 |
| /ar | 69 | 100 | 100 | 54 | 0.0002 |

## Landing rebuild · Part 5

The first Part 5 snapshot returned a React hydration error. The subsequent consistent build passed both languages at every requested size and at 320px. The rendered UAE PASS button uses the same localized SVG as onboarding. The directory includes the two personas’ Home views and the rent and school-fee crop.

The immediately following audit measured 64 performance in English and 68 in Arabic. The English contrast warning identified gray text on the pale-gold tile. The fix uses black for that source line. The final audit repeats the check.

## Landing rebuild · Part 6

The five responsive captures and 320px reflow check passed in English and Arabic. The three card finishes use the shared app front. The interactive chart loads near the section and uses the same geometry as the app. The bad year is shown before the other investment context.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 64 | 97 | 100 | 54 | 0 |
| /ar | 68 | 100 | 100 | 54 | 0 |

The English accessibility finding was the gold source text documented in Part 5. The fix is on the gold tile.

## Landing rebuild · Part 7

The receipt shows an order fee of 0.00, conversion of 2.50 and one month of fund cost of 0.17. Those lines total 2.67 dirhams. The receipt also identifies the annual fund cost of 2.00 separately. The regulator link points to the CMA public register.

Both localized pages passed the five-size capture and 320px reflow check. Mobile Lighthouse reported English 64 and Arabic 69 performance, 100 accessibility and best practices in both, 54 SEO with the indexing hold, and 0 CLS.

## Landing rebuild · Part 8

Both localized pages render the final seven-section inventory. The five responsive captures and 320px reflow check passed. The six native FAQ controls are in the initial document. The final QR reserves its dimensions and encodes the current host and the selected app language.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 65 | 100 | 100 | 54 | 0 |
| /ar | 64 | 100 | 100 | 54 | 0 |

## Landing rebuild · Part 9

TanStack wrote the English and Arabic documents to `.output/public/index.html` and `.output/public/ar/index.html`. The titles and all seven sections are in both HTML files before scripts. Both routes passed the five-size and 320px reflow checks. The share images measure 1200 × 630.

Set `VITE_PUBLIC_ORIGIN` to the public deployment origin for absolute canonical, language and share links in the pre-rendered documents. Without that setting, the metadata links are relative to the host. The public sitemap endpoint uses its incoming origin. Both documents have `noindex, nofollow`, and the shipping robots file disallows crawling.

Mobile Lighthouse reported 69 performance in English and 72 in Arabic. Both received 100 accessibility and best practices, 54 SEO with the indexing hold and relative tags, and 0 CLS.

## Landing rebuild · Part 10

Both localized pages passed the five-size and 320px captures. The 22 app crops are all below 21 KB. The hero plate is 8,108 bytes, the largest landing photo is 96,366 bytes, and the final travertine plate is 58,238 bytes. The [image log](../src/assets/generated/prompts.md) includes the four-candidate plates, rejection reasons and licensed photograph credit.

Mobile Lighthouse reported 69 performance in English and 68 in Arabic, 100 accessibility and best practices for both, 54 SEO with the indexing hold and relative tags, and 0 CLS.

## Landing rebuild · Part 11

The app opener loads its wallpaper and animation only after a click. It sets a 1.94-second navigation timer, stores its played state per session, and bypasses the choreography for reduced motion. A verified demo account returns through the existing lock screen.

The landing uses a cached mask backed by the official dirham vector, shares observers for repeated amounts, and leaves app providers in the app route. The generated English HTML fell from 155,956 to 63,959 bytes. Both routes passed the five-size and 320px captures.

| Mobile route | Performance | Accessibility | Best practices | SEO with indexing hold | CLS |
|---|---:|---:|---:|---:|---:|
| / | 75 | 100 | 100 | 54 | 0 |
| /ar | 72 | 100 | 100 | 54 | 0 |

Both LCP results were 1.3 seconds. Total blocking time was 1,070 ms in English and 2,130 ms in Arabic. The 95 performance gate remained open.

## Landing rebuild · Part 12

TypeScript and ESLint with zero allowed warnings passed. Vitest passed 144 tests in 22 files. New coverage checks the calculator’s budget, impossible inputs, fee arithmetic, number formatting, fragment switching, FAQ semantics and reduced-motion heading.

The static calculator now enables its input group after hydration. The first handoff check reproduced a missing early edit, and the revised build carried the entered values into both localized app entry points. The language link preserves a selected fragment even when the sticky header moves during the switch.

Playwright checked all header anchors, the English-to-Arabic Fees link, keyboard FAQ activation and exclusive expansion, and the decoded QR destination `/app?lang=ar`. It also verified Escape and focus return in the Arabic menu, persistent risk dismissal, and reduced-motion entry to UAE PASS from both calculators. A cold landing loaded shared chart geometry and demo data without requesting the app route, store, presenter or chart library bundles. The first click reached the new app document in 1.945 seconds. The animation ran once in the session, and a returning Arabic demo account saw Face ID.

The production build contains an H1 and all seven landing sections in each pre-rendered document. Playwright found no horizontal overflow at 320 CSS pixels and at 200% zoom in either language. The rendered copy scan found no banned terms and no sentences over 14 words. The brief’s exact English final heading has nine words. The currency audit limits `AED` to fee and legal context. The calculator, receipt, market values, calendar and research figures use labeled examples or linked sources.

| Route and device | Baseline performance | Final performance | Accessibility | Best practices | SEO in indexing test | Final CLS |
|---|---:|---:|---:|---:|---:|---:|
| `/` mobile | 66 | 66 | 100 | 100 | 100 | 0 |
| `/` desktop | 97 | 79 | 100 | 100 | 100 | 0.0071 |
| `/ar` mobile | — | 71 | 100 | 100 | 100 | 0 |
| `/ar` desktop | — | 97 | 100 | 100 | 100 | 0.00005 |

The English baseline was rebuilt from `c36abda`. Accessibility, best practices and SEO were 100 on mobile and desktop. Baseline CLS was 0 on mobile and 0.058 on desktop. The Arabic route is new. Final production-style builds scored 54 for SEO with `noindex, nofollow` and a relative canonical origin. The separate loopback-only SEO test supplied an absolute origin and temporarily lifted the indexing hold. Both shipping routes retain the hold. The mobile performance gate of 95 remains open in both languages.

## Landing rebuild · Part 13 report

The [archived brief](prompts/prompt-6-landing.md) describes the seven sections below. The [design review](design-review.md#landing-rebuild--final-section-scores) records the section scores and reference comparisons. The [image log](../src/assets/generated/prompts.md#landing-rebuild-materials) records the art direction, chosen and rejected variants, and the photograph credit. The [product capture manifest](../src/assets/landing/screens/manifest.md) records the app states used in the page.

| Section | Anchor | Reviewed content |
|---|---|---|
| Hero | `#landing-hero` | Risk banner, responsive header, animated headline, app preview, and opening sequence. |
| Your month | `#your-month` | Dubai photograph, sourced figures, public research quotes, and the calculator. Its handoff is at `#try-your-month`. |
| How it works | `#how-it-works` | Five dated chapters from Arjun’s December draft to his January recap. |
| Made for the UAE | `#made-for-the-uae` | Language, rent and school, dirham, Aani, gold, and UAE PASS tiles. |
| Invest and spend | `#invest-and-spend` | Interactive demo chart with the bad year first and three app card finishes. |
| Fees and trust | `#fees` | Example receipt, fee notes, four trust lines, and the CMA register link. |
| FAQ and final call | `#faq` | Six keyboard-operable answers, app link, language-aware QR, and footer. |

### Screenshot and recording manifest

Local Playwright screenshots are in `.gstack/landing-review/{0..12}/{en,ar}-{1440,1920,1280,768,390}.png`. The filenames map to 1440 × 900, 1920 × 1080, 1280 × 800, 768 × 1024, and 390 × 844. The old English baseline is in `.gstack/landing-baseline-{1440,1920,1280,768,390}.png`. Part 13 is a documentation change and uses the final Part 12 build for visual evidence.

A final native Chromium check set browser zoom to 200% in both languages. The effective width was 309 CSS pixels with zero horizontal overflow. The two captures are `.gstack/landing-review/12/{en,ar}-zoom-200.png`.

The 12 local recordings are in `.gstack/landing-review/videos/{hero,calculator,story,bento,cards,launch}-{en,ar}.webm`. The full set was recorded during the integrated review. The Part 12 scores come from `.gstack/landing-review/12`, `production-desktop`, `baseline`, and `index-audit`. The final copy scan is `release-copy.json` in the same folder.

### 60-second landing demo

| Time | Show and say |
|---|---|
| 0–10s | Open on the hero. “Your salary lands. The app shows what it can cover, and you decide.” |
| 10–22s | In the calculator, set 18,000 dirhams, annual rent of 60,000, and two cheques. “Here’s what I set aside each month.” |
| 22–35s | Scroll from the December preview through payday to the January rent cheque. “Arjun approved his plan before payday. The app later shows how much he can spend.” |
| 35–45s | Switch to Arabic at the UAE section. Open the Aani preview. “Same section, in Arabic. Here’s a sample local transfer.” |
| 45–55s | Show Desert Gold and the fee receipt. “The example receipt totals 2.67 dirhams for the order, conversion and one month of fund cost.” |
| 55–60s | Select the app CTA. Let the launch lead to the UAE PASS welcome. “This is the prototype you can try.” |

### Assumptions and open items

- The calculator starts at 12,000 dirhams salary, 54,000 annual rent across four cheques, and 1,000 monthly family support. It treats school fees as three terms per year, and uses Arjun’s existing Safety and Grow defaults. The five parts include the transfer fee in Spend. The app receives the calculator values only as an unsigned pre-payday draft.
- The 2.67-dirham example includes the first month of the 0.20% annual fund cost. The annual 2.00-dirham cost is shown separately. The research labels use the populations and scope stated in the sources. The public comments remain unattributed, and the response copy describes demo features or states their consent requirements.
- The month story follows Arjun. The product captures include both Arjun and Farah. The cover images use the existing demo app states. The shipping origin was unspecified, so absolute metadata requires `VITE_PUBLIC_ORIGIN` at deployment.
- Mobile performance missed 95 on both routes. English desktop performance also fell against the rebuilt baseline. The final mobile runs measured 3,330 ms of total blocking time in English and 1,280 ms in Arabic. The scores are from local Chromium with Lighthouse 13.7.0.
- Native Arabic editorial review, real-device assistive technology review, and a frame-rate measurement remain open. Certain product scenes use app captures and shared renderers. The optional hero film slot accepts a video, and no video was supplied or created. Generated materials retain their native grain without an independently measured 2–3% grain pass. The exact nine-word English closing headline is the one exception to the short-heading check.

### Implementation commits

| Part | Commit | Work |
|---|---|---|
| Brief | `c36abda` | Archive the source brief. |
| 0 | `1b823a8` | Replace the legacy landing. |
| 1 | `07433f4` | Add motion primitives and isolate styles. |
| 2 | `7fc9c91` | Build the bilingual hero and header. |
| 3 | `fc7b51e` | Add sourced figures, calculator and unsigned handoff. |
| 4 | `7f38680` | Show the five-chapter month story. |
| 5 | `7c1e667` | Add the six UAE feature previews. |
| 6 | `535883d` | Share the app chart and card renderer. |
| 7 | `c8e825c` | Add the fee receipt and trust terms. |
| 8 | `fc12c46` | Add the FAQ, final invitation, QR and footer. |
| 9 | `9c56911` | Pre-render both languages and supply search and share metadata. |
| 10 | `124ffde` | Finish photography, material plates and product crops. |
| 11 | `0839d3e` | Add app opening and slim the landing entry. |
| 12 | `67fc85e` | Verify and harden the bilingual landing. |

## Before and after

Each cell links to the baseline and final screen at the same viewport.

| Tab | Laptop · 1280 × 800 | Projector · 1920 × 1080 | Phone · 390 × 844 |
|---|---|---|---|
| Home | [Before](qa/craft/before/home-laptop.webp) · [After](qa/craft/after/home-laptop.webp) | [Before](qa/craft/before/home-projector.webp) · [After](qa/craft/after/home-projector.webp) | [Before](qa/craft/before/home-phone.webp) · [After](qa/craft/after/home-phone.webp) |
| Invest | [Before](qa/craft/before/invest-laptop.webp) · [After](qa/craft/after/invest-laptop.webp) | [Before](qa/craft/before/invest-projector.webp) · [After](qa/craft/after/invest-projector.webp) | [Before](qa/craft/before/invest-phone.webp) · [After](qa/craft/after/invest-phone.webp) |
| Payday | [Before](qa/craft/before/payday-laptop.webp) · [After](qa/craft/after/payday-laptop.webp) | [Before](qa/craft/before/payday-projector.webp) · [After](qa/craft/after/payday-projector.webp) | [Before](qa/craft/before/payday-phone.webp) · [After](qa/craft/after/payday-phone.webp) |
| Payments | [Before](qa/craft/before/payments-laptop.webp) · [After](qa/craft/after/payments-laptop.webp) | [Before](qa/craft/before/payments-projector.webp) · [After](qa/craft/after/payments-projector.webp) | [Before](qa/craft/before/payments-phone.webp) · [After](qa/craft/after/payments-phone.webp) |
| Profile | [Before](qa/craft/before/profile-laptop.webp) · [After](qa/craft/after/profile-laptop.webp) | [Before](qa/craft/before/profile-projector.webp) · [After](qa/craft/after/profile-projector.webp) | [Before](qa/craft/before/profile-phone.webp) · [After](qa/craft/after/profile-phone.webp) |

The [complete capture index](qa/craft/screens.md) contains 126 production screenshots across 42 routes. The checks found no horizontal overflow inside the app scroller or the browser document. The framed display kept its 393 × 852 CSS-pixel interior and measured 352.5 × 752 for the outer frame on the laptop and 483.75 × 1,032 on the projector. The 390 × 844 phone used its full viewport.

### Interaction evidence

| Interaction | Screenshot | Recording |
|---|---|---|
| Card and controls | [Card](qa/craft/after/payments-phone.webp) | |
| Medium and large drawer | [Spending limit](qa/craft/interactions/sheet.webp) | [Sheet drag](qa/craft/interactions/sheet.webm) |
| Price chart with scrubbed date and amount | [Chart](qa/craft/interactions/chart-scrub.webp) | [Chart scrub](qa/craft/interactions/chart-scrub.webm) |
| Confirmed transfer | | [Swipe to confirm](qa/craft/interactions/swipe.webm) |
| One-time launch and Face ID | | [Launch](qa/craft/interactions/launch.webm) |

## Functional checks

- **Vitest.** 94 tests across 10 files, including AED formatting, chart timestamps and scrub values, slider detents, haptics, and the payday ledger and migration. TypeScript, ESLint and the Vite production build also passed.
- **Playwright.** Verified card spending-limit detents, slider keyboard access, Escape and focus return, chart scrubbing, and swipe-to-confirm through the transfer receipt. Arjun and Farah approved their plans, and the Family transfer and Grow contribution appeared in the correct views. A separate browser check verified the heading outline rule and interactive keyboard outlines.
- **Viewport and launch.** Desktop drawers remained inside the phone. All five tabs reflowed at 320 CSS pixels and at native Chromium 200% zoom. The production preview measured 2.43 seconds from the first landing click to Home.
- **Reduced motion.** Verified the launch bypass and once-per-session behavior. Simulated chart ticking stops when reduced motion is enabled or the tab is hidden. Native VoiceOver and device-level vibration remain unverified.

## Anti-slop check

The copy scan checks JSX text and UI string literals. It excludes syntax such as CSS utility modifiers and the copyright symbol in the footer.

```text
Scanned 163 TypeScript source files. UI-pattern matches: 0.
$ rg -n -i 'lucide|tr-faceid-ring|tr-progress-fill|tr-toast|0,000\.00' src AGENTS.md package.json components.json
rg exit: 1
```

## Mobile Lighthouse

Lighthouse 13.7.0 used its default simulated mobile settings on the local production build with gzip asset delivery. Script transfer is the sum of JavaScript resources observed during each run.

| Tab | Performance | Accessibility | Best practices | Script transfer |
|---|---:|---:|---:|---:|
| Home | 82 | 100 | 100 | 219 KB |
| Invest | 73 | 100 | 100 | 219 KB |
| Payday | 62 | 100 | 100 | 215 KB |
| Payments | 70 | 100 | 100 | 218 KB |
| Profile | 79 | 100 | 100 | 208 KB |

All five tabs met the accessibility target. The 90 performance gate remains unmet. Deferring the drawer and animation code reduced script transfer in the local audits. Main-thread work, including initial app startup, still contributed substantial total blocking time.

## Earlier full app shell QA

The Prompt 3 v2 prototype uses simulated banking, market prices, approvals and transfer settlement. References and their application are documented in [App Store reference patterns](reference-patterns.md).

## Screen inventory

| Screen or step | Route | How to reach it |
|---|---|---|
| Entry, Face ID and passcode | `/app` → `/app/home` | Open the app. Face ID accepts after a short delay. Choose **Use passcode** for the keypad. Profile **Log out** returns here. |
| Home and pot detail | `/app/home`, `/app/home/pot/:pot` | Home tab. Tap Bills, Home, Safety or Grow for history, moves and target editing. Tap the value to switch comparisons. |
| Portfolio and savings plan | `/app/invest`, `/app/invest/savings/:ticker` | Invest tab, then Holdings, Savings plans or Watchlist. Tap a savings plan to pause, edit or delete it. |
| Search, asset and order | `/app/invest/search`, `/app/invest/asset/:ticker`, `/app/invest/order/:ticker/:side` | Search from Home or Invest, open an instrument, and choose Buy or Sell. The order route contains the amount sheet, review, Face ID and receipt. `ISAC` is a sample ticker. |

| Payday overview and plan history | `/app/payday`, `/app/payday/history/:index` | Payday tab. History contains November, October and September, with index `0` for November. |
| Proposal, trial, review and receipt | `/app/payday/proposal`, `/app/payday/trial`, `/app/payday/review`, `/app/payday/done` | Open the Home payday row or **Review plan** on the Payday tab. Tap a pot to edit it. Use **Try with AED 0** or **Review**, then approve to see the receipt. |

| Limits | `/app/payday/limits` | Payday → Set your limits, or Profile → Limits. |
| Payments, card and controls | `/app/payments`, `/app/payments/card` | Payments → Your card. Tap the card for Face ID and details. Card controls open inline or in sheets. |
| Transactions, breakdown and detail | `/app/payments/transactions`, `/app/payments/breakdown`, `/app/payments/transaction/:id` | Payments → Transactions. Select a row for details or choose **See breakdown**. `dec-order` is a seeded transaction ID. |
| Add money | `/app/payments/add` | Home or Payments → Add money. The route contains bank selection, consent, confirmation and the deposit result. |
| Recipients, quote, review and send receipt | `/app/payments/send` | Home or Payments → Send. Select a recipient, enter an amount, then review and confirm. |
| Transfers and tracking | `/app/payments/tracking`, `/app/payments/tracking/:id` | Payments → Transfers, the transfer receipt, or an arrival notification. `dec-transfer` is a seeded transfer ID. |
| Profile and account | `/app/profile`, `/app/profile/details`, `/app/profile/documents`, `/app/profile/tax` | Profile tab → Account. The masked IBAN, PDF previews and passcode change open in sheets. |
| Devices, appearance, language and plan settings | `/app/profile/devices`, `/app/profile/appearance`, `/app/profile/language`, `/app/profile/plan` | Profile → Security, Preferences or Payday. |
| Support and legal | `/app/profile/help`, `/app/profile/legal` | Profile → Support. Help includes an FAQ and a mock chat sheet. |
| Notifications | `/app/notifications` | Select the bell in Home or Invest. Open a row to mark it read and follow the link. |
| Prototype controls | All app routes | Desktop side panel or mobile **Demo** button. Includes persona switching, payday and arrival simulation, accessibility preferences and reset. |

Compatibility URLs still open the equivalent domain views. These include `/app/activity`, `/app/settings`, `/app/settings/limits` and the story-specific proposal, review, shadow and approval URLs. The landing page remains at `/`.

## Journey verification

| Journey | Chromium browser | Vitest |
|---|---|---|
| Arjun edits Grow, approves and sees the new pot amounts | Passed | Passed |
| Farah connects, protects school fees, sends home and sees the arrival | Passed | Passed |
| Risk answers recommend Balanced and link it to Grow | Passed | Passed |
| ETF buy updates cash, holdings and activity | Passed | Passed |
| Card freezes and unfreezes | Passed | Passed |
| Insufficient cash blocks an order, AlTareq deposit allows retry | Passed | Passed |
| Reset restores the initial accounts and settings | Passed | Passed |

Both statements and receipts were generated as one-page PDFs. I rendered and inspected a sample of each, and checked that the title and prototype disclosure were extractable.

## Part 5 quality gates

- **Automated checks.** All 83 Vitest tests passed, including the seven journeys, ledger invariants and AED formatting. TypeScript, ESLint and the Vite production build passed.
- **Keyboard.** Verified that tab navigation reaches the app controls, search moves focus into the sheet, and Escape returns focus to the Search button on both Home and Invest. The Home chart and balance privacy control work without a pointer. Arjun's approval and Farah's review and approval also worked by keyboard.
- **Reflow.** Checked 40 routes at 375px, on desktop, and at 200% CSS zoom. All 120 checks passed for heading and layout presence and horizontal overflow in the document, app scroll area and any open sheet. The keyboard and reflow sweeps ran against the production build in Chromium.
- **Accessibility coverage.** The charts expose text summaries and a keyboard equivalent where values can be explored. The app kit provides labelled icon controls, visible focus indicators and 44px action targets. Native iPhone VoiceOver, browser zoom on Safari and device haptics were unavailable in this environment. The browser and Lighthouse checks cover the tested states.

### Mobile Lighthouse

Measured on the local production build with Lighthouse mobile throttling. Each tab met the brief's targets of at least 85 for performance and 100 for accessibility.

| Route | Performance | Accessibility | Best practices |
|---|---:|---:|---:|
| `/app/home` | 91 | 100 | 100 |
| `/app/invest` | 87 | 100 | 100 |
| `/app/payday` | 98 | 100 | 100 |
| `/app/payments` | 90 | 100 | 100 |
| `/app/profile` | 97 | 100 | 100 |

## Anti-slop audit

I scanned the TypeScript string literals and JSX text for greetings, exclamation marks, marketing terms, emoji and round demo balances. A separate raw source search included the old icon library, scan rings, fake progress fills and toast styles. Archival prompt documents and test fixtures were outside the UI copy scan.

```text
Scanned 151 TypeScript source files. UI-pattern matches: 0.
$ rg -n -i 'lucide|tr-faceid-ring|tr-progress-fill|tr-toast|0,000\.00' src AGENTS.md package.json components.json
rg exit: 1
```

## Earlier Payday prototype QA

Tested 6 Dec 2026 on the local Trade Republic UAE prototype with Chromium, gstack and Lighthouse 13.7.0. All amounts and approvals were simulated.

- **Keyboard walkthrough.** The current keyboard path starts with UAE PASS and the Money Profile, then follows plan review, amount editing, approval and the recap.
- [ ] **Screen reader.** VoiceOver was unavailable on the Windows host. Chromium’s accessibility tree exposed the following:
  - **S06 · Proposal:** “Your plan for December”, salary in UAE dirhams, the final allocation and share for each pot, and the amount left to spend. The chart hides the moving values. The disclosure and edit controls have separate names.
  - **S09 · Approval:** “What changes” as a dialog, followed by the pot and fee lists, the limits status, and the Face ID, passcode and cancel actions. Farah’s December plan exposes “Within your limits”. The confirmation puts “Plan approved” in a polite live region inside the dialog.
  - **S10 · Home:** “Home”, “December plan approved”, the next payday, the approved pot amounts, and the amount left to spend. The skip message is a status with an Undo action.
- [x] **Contrast.** Black on white or panel measured 21.00:1 and 19.26:1. Secondary text on white or panel measured 4.98:1 and 4.57:1. White and secondary text on the dark panel measured 18.42:1 and 6.99:1. Gain and loss text on white measured 4.81:1 and 5.80:1. Input and switch outlines use the visible ink and secondary pairs. The dark ring outline measured 3.70:1. Light-glass header text measured 10.54:1 over black and 21.00:1 over white. Sheet secondary text at 96% white measured 4.56:1 over black and 4.98:1 over white. Tab secondary text measured 4.98:1 on its white backing. Dark-glass notification text measured 19.25:1 for white and 7.30:1 for secondary on its black backing. The light track and divider carry no information by themselves.
- [x] **Reflow.** Checked all 20 reachable screens at 320 CSS pixels and again with 200% CSS zoom in a 640-pixel viewport, 40 checks in total. The rerun found no horizontal overflow or visible clipping. At 320 pixels the Help icon retains the accessible name “Help”. At 200% zoom the visible label stays on one line. The zoom check used CSS emulation.
- [x] **Reduced motion and transparency.** With Reduce motion enabled in Chromium, the salary split showed final values immediately, the AlTareq progress bar stayed static, and Face ID confirmed without a scan animation. Reduce transparency removed blur from the tab bar and Help sheet. A test with the system reduced-motion media query mocked confirmed the final salary split, with Replay disabled. The native OS setting was not exercised end to end.
- [x] **Writing.** The string-literal and JSX text scan found zero banned words or punctuation across 38 source files after replacing the proposal error’s exclamation mark with an alert icon. The specified copyright symbol is retained.
- [x] **Money and totals.** Calculated amounts use `Money`, and interactive amount fields expose their currency in context. Default totals equal AED 12,000 for Arjun and AED 28,000 for Farah. Money Profile edits can move the suggested Grow amount to Safety. Unbalanced plans block approval.

## Mobile Lighthouse

| Route | Performance | Accessibility | Best practices |
|---|---:|---:|---:|
| `/` | 70 | 100 | 100 |

| `/app/home` | 81 | 100 | 100 |

All four routes met the accessibility and best-practices targets. All four scored below the 90 performance target in the final run. The audits ran against a local production build with Lighthouse’s default mobile throttling. The Home audit starts with a fresh session. The approved Home state was checked separately in the keyboard flows.

## Fixes from the QA pass

- Approval cancellation returns focus to the approval link on Review. Sheets start focus on their heading and return it to their trigger on close. Question transitions move focus to the new heading.
- The landing header and large salary amounts wrap when enlarged. Help keeps the full word or shows its labelled icon at narrow widths.
- The limits stepper edits its field without opening confirmation. Submitting the passcode closes the sheet and retains the edited limit after a reload.
- Reduced motion immediately shows the final split. Animated amounts, plan error amounts and inline copy use the shared money formatter through `Money`.

## Made for the UAE · Language coverage

The Arabic switch is available in Profile → Preferences → Language and Prototype controls. The app persists the choice for the demo session. English startup skips the Arabic bundle. A Playwright recording verifies the switch, Arabic font load, reload persistence, Western digits, left-to-right charts and card information, right-to-left swipe to approve a transfer, and the passcode alternative. [Language-switch recording](qa/uae/language-switch.webm)

Arabic copy covers Unlock, Home and its pot details, Payday and its proposal, review, trial and confirmation, Payments, card controls, Send, Profile and the notification inbox. The onboarding and recap screens are covered in their own implementation parts.

These existing routes retain English body copy or English portions in the mirrored app. Shared navigation, common labels and money follow the selected language.

- `/app/invest`, `/app/invest/search`, `/app/invest/asset/$ticker`, `/app/invest/order/$ticker/$side`, `/app/invest/savings/$ticker`
- `/app/onboarding`, `/app/profile/money-profile` and its six steps
- `/app/payday/trial`, `/app/payday/history/$index`
- `/app/payments/add`, `/app/payments/breakdown`, `/app/payments/transactions`, `/app/payments/transaction/$id`, `/app/payments/tracking`, `/app/payments/tracking/$id`, `/app/activity`
- `/app/profile/plan` and `/app/settings` retain the seeded copilot activity sentences. `/app/profile/documents` keeps the exported statement in English.

An editorial pass aligned Arabic wording across account balances, family transfers and approvals. A native Emirati Arabic speaker should proofread the demo copy before presentation. [Arabic glossary](../src/i18n/glossary.md)

## Made for the UAE · UAE PASS

The first app visit for either persona opens `/app/onboarding`. The `step` query tracks welcome, request, decline, verified details and account readiness. Prototype controls offers **Replay onboarding**. The app’s lock screen launches the sign-in variant at `/app/onboarding?mode=signin`.

Current signup verification follows UAE PASS consent, masked identity, Face ID setup and Money Profile. Verification persists for the active account and appears in Profile with the demo date.

## Made for the UAE · Local conventions

Playwright checked the Friday scheduled transfer estimate in English and Arabic, both new payment picker marks, the Halal option and Search filter default, Umm al-Qura dates on statements and Payday history, and local notification time. The unit tests cover Intl-generated Hijri dates, Western digits, same-day transfers before the Friday cut-off and Monday arrival after the cut-off or over the weekend.

## Localisation checks through Tier 1

- [x] Official monochrome dirham sign across the landing and app. See the Home balance or the Payday ring.
- [x] Arabic with Western digits and mirrored navigation. Change the language in Profile → Preferences → Language or Prototype controls.
- [x] Simulated UAE PASS identity check, masked Emirates ID, UAE mobile number and fictional account. Open the app or select Replay onboarding.
- [x] UAE PASS verification date in Profile. Complete onboarding, then open Account.
- [x] Gregorian and Umm al-Qura dates. Open Profile → Documents and statements or Payday → History.
- [x] Gulf working-week arrival estimates. Schedule an international transfer on Friday to see Monday.
- [x] Local employer and WPS salary label. Jump to payday and open the transaction history.
- [x] Dubai neighbourhood addresses and six local bank selections. Open Personal details or Payments → Add money.
- [x] Recipient country marks and currencies. Open Send or the Family transfer section on the payday proposal.
- [x] Halal as an explicit preference. Open Profile → Halal investing and then Home, Investment Search or the Money Profile.
- [x] Local time and dirham amounts in salary notifications. Open Home → Notifications after a demo payday.
- [x] UAE scope and licence pending information. Open Profile → About.
- [x] A replayable month with an explicit demo clock. Open Prototype controls or tap Demo on a phone.
- [x] Rent cheques, term school fees and other scheduled commitments. Open Payday → Big payments, or open a pot from Home.
- [x] Eid budgeting with a moon-sighting caveat and a neutral purpose. Open Big payments → Add a big payment → Eid and family celebrations.
- [x] One approval before WPS salary arrives. Open Preview, approve, and choose Payday. Use Prototype controls → Advanced → Salary arrives lower to see the hold.
- [x] January recap with a Gregorian and Hijri date, family transfers, cleared obligations and an Eid link. Choose Recap or open Payday → History.

## Demo dates

| Moment | Date |
|---|---|
| Preview | Fri 25 Dec 2026 |
| Payday | Mon 28 Dec 2026 |
| School fees, Farah | Mon 4 Jan 2027 |
| Mid-month | Mon 11 Jan 2027 |
| Rent cheque | Fri 15 Jan 2027 |
| Recap | Wed 27 Jan 2027 |

Part 5 verified forward and backward jumps for both personas in both languages on three viewport sizes. Salary posted once, balances returned to their prior snapshots, and pots remained unfunded without approval. The Vitest matrix checked expected balances after external effects and the account-total equation on every date with and without approval. The six Playwright flows produced 39 screenshots, including the desktop controls and handset Demo sheet. [Arabic Demo controls](qa/uae/demo-date-ar-phone.webp)

## Big payments

`/app/payday/big-payments` lists the pots. `/app/payday/big-payments/$payment` opens the timeline, payment history and actions. `/app/payday/big-payments/add` opens the four-step setup and supports `kind=eid` and an edit query. The payday proposal expands its Bills allocation into the actual pot shares.

Arjun starts with 9,000.00 dirhams in Rent, funds the remaining 4,500.00 on approval and clears the 13,500.00 cheque on 15 Jan. Farah starts with 21,000.00 in School fees, funds the remaining 7,000.00 and clears 28,000.00 on 4 Jan. The recordings show an approved split, each clearance, and the transaction's source pot. Unfunded pots retain their balance and show the shortfall. [Arjun cheque](qa/uae/cheque-en.webm) · [Farah school fees](qa/uae/cheque-ar.webm)

## Payday preview and pre-approval

The Preview date opens `/app/payday/preview`. Hold to approve and confirm with Face ID. The Home row shows the scheduled date and the cancel action while the balance stays the same. The Payday date posts the salary, applies the signed split once and opens `/app/payday/done`.

The lower-salary option is available before payday. It reduces the simulated credit by 600.00 dirhams, leaves the original approval on hold, protects rent and school fees, and requires fresh approval of the revised split. Both personas and both languages passed the UI flows at all three viewport sizes. Vitest also checked cancellation, idempotent execution, and the order in which the revised split reduces Spend and Grow. [English payday recording](qa/uae/payday-en.webm) · [Arabic payday recording](qa/uae/payday-ar.webm)

## January recap

The Recap date opens `/app/payday/recap`. The same viewer is available through Payday → History and the 27 Jan notification. It shows the date approval was given and the date the plan ran. Manual navigation is the default. Play is optional, and holding the slide pauses playback. The share summary opens with amounts hidden every time.

Playwright checked the five-slide viewer, mirrored swipe, both calendars, the private share state and the Eid preset in both languages and all three viewport sizes. [English recap](qa/uae/recap-en.webm) · [Arabic recap](qa/uae/recap-ar.webm)

## Mid-month spending check

- On 11 Jan, Home and Notifications show the ledger's card spend against the approved Spend allocation. Arjun is on track at 1,642.18 of 3,300.00 dirhams. Farah is ahead at 1,191.82 of 2,000.00 dirhams and has 50.51 dirhams per day for the remaining 16 days.
- The card is available on inclusive cycle days 10–20. The demo treats a variance of up to 5% of the full Spend budget as on track. The daily amount always rounds down to the nearest fils. The previous period starts on 28 Nov and compares the same number of elapsed days.
- Vitest passed 122 tests, including the two seeded personas, the inclusive visibility window, over-budget calculations, the no-approval state and persistence of dismissal. TypeScript and scoped ESLint passed.
- All six Playwright flows passed, with 24 captures of the notification, Home card, category comparison, and dismissed state across English and Arabic at 390 × 844, 1280 × 800, and 1920 × 1080. The checks verified tick direction, amounts, merchant marks, Escape and focus return, and dismissal after reload.

## One-month plan skips

- On the unsigned December proposal, open the options for Grow or Safety. Skipping adds the original amount to Spend and marks the part as skipped. Bills, Family and each big payment explain why they cannot be skipped.
- In January, Payday → January plan preview opens `/app/payday/january`. The new draft restores the skipped parts, and What changed lists their original amounts. The December approval remains intact. January is a preview and posts no transactions.
- The Grow example compares 60 contributions with 59 using the existing five-year bad-year projection. It uses the linked portfolio's risk profile, or Cautious when a portfolio has yet to be linked. Safety is a cash contribution.
- All six production-preview Playwright flows passed, with 66 captures across the three viewport sizes and both languages. Vitest passed 126 tests. TypeScript, scoped ESLint and the production build passed.

## Aani domestic payments

- Payments → Send presents the Aani and international choices at `/app/payments/send`. Aani opens `/app/payments/aani` and international transfers open `/app/payments/send-abroad`. Transfers shows Aani history and requests. An outgoing card transaction offers Split · Aani.
- The prototype accepts the listed demo contacts and their mobile numbers. Scan QR decodes a local image containing one of those numbers, optionally starting with `tel:`. No QR image or phone number leaves the device. The example fee is zero and the bank limits are described without a number.
- Six Playwright runs passed at all three viewport sizes in both languages and recorded 96 states, including decoding a supplied QR image, declining a request, and sending two equal or customised split requests. The recordings cover the send interaction with the simulated Face ID gesture. Vitest passed 129 tests, including acceptance, decline, duplicate split protection and cash effects. TypeScript, scoped ESLint and the production build passed. [English Aani recording](qa/uae/aani-en.webm) · [Arabic Aani recording](qa/uae/aani-ar.webm)

## Gold in dirhams and grams

- Invest → Gold opens `/app/invest/asset/XAU`, with 24, 22, 21 and 18 karat examples. Buy gold opens `/app/invest/gold/buy`. At the 448.00 dirham order quote, a 10.00 dirham purchase buys approximately 0.0223 g. The demo charges a separate 0.05 dirham spread on that purchase and zero storage.
- The standalone quote stays fixed at the example 448.00 per gram while the chart simulates ticks. The ledger records weight to six decimals and displays four. Adding 25% of Arjun's Grow puts 150.00 into the portfolio and 50.00 into gold after approval. The spread debits cash separately. Holdings and the January recap show the purchased grams.
- All six Playwright flows passed, with 60 captures across both languages and the three viewport sizes. They checked the minimum, both entry modes, review and authentication, the holding, the signed mix, and purchased weight in the recap. Vitest passed 132 tests, including the minimum, spread, grams, nisab, and reconciled Grow application. [English gold recording](qa/uae/gold-en.webm) · [Arabic gold recording](qa/uae/gold-ar.webm)

## Metal card styles

- Payments → Card settings → Card style opens `/app/payments/card-style`. Swipe or use the arrows and style chips. Arjun starts on Black and Farah starts on Desert Gold. The three previews use the brief's sample 4417. The actual demo cards keep their persona-specific last four digits.
- All six Playwright flows passed with 42 captures at the three viewport sizes and both languages. They verified texture loading, pointer tilt, keyboard and mirrored swipe, confirmation, and the saved style after reload. Vitest covered session persistence and state across date changes. [English card style recording](qa/uae/card-en.webm) · [Arabic card style recording](qa/uae/card-ar.webm)

## Halal Zakat estimate

- Settings → Halal investing shows Zakat estimate only when Halal investing is on. The direct route is `/app/settings/zakat`. It includes cash, Safety, other pots, investments, gold, and any added assets and debts. Exclusions apply before the 2.5% estimate. The calculator treats reaching the nisab as eligible and values its 85 g threshold from the current demo 24-karat price.
- Confirming a Zakat pot reserves cash and records the picked due date. It does not pay it out. A saved pot still belongs to the account, so it remains one selectable balance in the estimate. The disclaimer stays in view on the calculator and is repeated in the confirmation sheet.
- All six bilingual flows checked access, the live threshold, above and below nisab, exclusions, a dated pot, and the resulting Home balance. Vitest passed 136 tests. The production build, TypeScript, and scoped ESLint passed.

## Recap PNG export

- Share recap on the last slide generates a 1080 × 1920 image on-device. Downloads are available by default. Supported touch devices can use the native file share API. The general Hide amounts preference also applies to the export.
- Six Playwright runs at the three requested sizes verified PNG dimensions, the text sent to the canvas, explicit amount reveal, and the private default when reopening. The desktop runs downloaded the PNG. The phone runs intercepted the Web Share API and verified the supplied file. The physical iOS share sheet was not tested. [English private PNG](qa/uae/recap-private-en.png) · [Arabic private PNG](qa/uae/recap-private-ar.png)

## Three-minute leadership demo

| Time | Run of show |
|---|---|
| 0:00–0:35 | Open `/app` as Arjun. Choose Continue with UAE PASS → Approve → confirm the masked details. Choose Set up Face ID and continue into Money Profile. |
| 0:35–0:50 | Open Demo on the phone or Prototype controls next to the desktop frame. Select العربية to show the mirrored tabs and dirham amounts, then choose English for Arjun’s month. |
| 0:50–1:35 | In Prototype controls choose Preview, hold the approval, and let Face ID complete. Choose Payday to see the plan run. Choose Mid-month, then See where it went. Choose Rent cheque, then Recap. Advance through the five slides, open Share recap, and leave Hide amounts on. |
| 1:35–2:00 | Close the recap. In Payments → Send choose To someone in the UAE → Ahmed R. Enter 25 dirhams, review the fee, and swipe with simulated Face ID. The receipt appears in Transfers. |
| 2:00–2:30 | Open Invest → Gold → Buy gold. Tap 10, review the example spread and storage, and confirm. Return to Gold, open Add gold to Grow, select 25%, and save. |
| 2:30–3:00 | Switch to Farah and العربية in Prototype controls. Open Payments to see Desert Gold. Open Card settings → Card style, preview Pearl, and use the selector to return to the gold finish. |

## Made for the UAE checklist

| Check | Where to show it |
|---|---|
| Official dirham sign, two decimals, spoken UAE dirhams, and intact number direction | Home, Payday, gold confirmation, and the in-app amounts across both languages |
| Arabic copy, right-to-left navigation, mirrored gestures, and readable IBAN, card number, and mobile fields | Profile → Language, Prototype controls, Payments → Card and Aani |
| Simulated UAE PASS, masked Emirates ID, UAE mobile numbers, and WPS employer | `/app` onboarding and the Profile verification badge |
| Dubai neighbourhood addresses, AlTareq with consent, UAE bank options including ENBD X and DIB, and UAE business-day cut-offs | Profile → Personal details, Payday connection, Payments → Add money and the family transfer quote |
| Gregorian and secondary Hijri dates, Gulf time, and Friday/weekend handling | Account statements, Payday history, transfer tracking and the recap |
| CMA and prototype wording, custody and scam information, and dirham fees before approval | Landing trust card, About, onboarding and review screens |
| Halal choice, Sharia-screened investing, Islamic cash example, and Zakat estimate | Settings → Halal investing, Invest search, the Home balance and the Zakat pot |
| Rent cheques, term school fees, local merchants, and recipient flags and rates | Big payments, December plan, mid-month breakdown and Farah’s or Arjun’s recap |
| Ramadan timing labelled as expected and the Eid savings preset | January recap → Set up an Eid pot |
| Aani domestic payments, +971 contacts, local QR decoding, pending requests and splits | Payments → Send, Transfers, and eligible card transactions |
| Dubai 24K, 22K, 21K and 18K gold rates, buy by gram or dirham, and gold in Grow | Invest → Gold, Holdings, Payday and the recap |
| Desert Gold and Pearl metal finishes and Farah’s default card | Payments → Card settings → Card style |

## Integrated release checks

| Browser flow | Result |
|---|---|
| Arjun, English | UAE PASS → Preview → pre-approve → Payday auto-run → mid-month → rent paid → private recap passed end to end. The recap link created an Eid pot with a 600.00 dirham target and a 1 Mar due date. |
| Farah, Arabic | UAE PASS → Preview → pre-approve → Payday auto-run → school fees paid → mid-month → private recap passed end to end. The Eid pot was created from the recap. Desert Gold appeared during onboarding and in Payments. |
| Lower salary | The held plan requires fresh approval. Rent and school allocations remain protected while Spend absorbs the sample shortfall. |
| Aani | Send and transaction split passed. Requests stay pending, acceptance debits the ledger once, and QR decoding stays local. |
| Gold | A 10-dirham purchase followed by a 25% Grow share passed through execution and recap. |
| Halal and Zakat | Turning on Halal investing, reviewing an above-nisab estimate, and creating a dated pot passed in both languages. |
| 320 CSS pixels and native 200% zoom | Twelve routes, including all five tabs, reflowed at both sizes in English and Arabic in Chromium. |
| Language restoration | Both deliberate switches animated. Restoring Arabic on reload skipped the startup fade while retaining the official dirham glyph. |
| First landing launch | Open the app led to the UAE PASS welcome screen at 390 × 844 and 1280 × 800. |

TypeScript, repo-wide ESLint with the local QA captures excluded, and the production build passed. Vitest passed **136 tests across 21 files** on a two-worker rerun. An earlier concurrent run hit a five-second timeout in the legacy bottom-sheet test.

The anti-slop scan returned **0 matches** in app and landing TSX copy. The `AED` audit found no rendered use outside the financial disclosures, fees, statements, PDFs, and accessible text. Landing strings used by `CopyWithMoney` pass through the dirham component. Other matches are currency identifiers in code. The legacy Grow and plan editor labels now read “in dirhams.”

### Final mobile Lighthouse

Lighthouse 13.7.0 ran on the local production build with simulated mobile throttling and the matching language selected. Accessibility and Best Practices scored **100** on all ten audits.

| App tab | Earlier English performance | Final English performance | Final Arabic performance |
|---|---:|---:|---:|
| Home | 82 | 63 | 47 |
| Invest | 73 | 68 | 47 |
| Payday | 62 | 66 | 53 |
| Payments | 70 | 65 | 51 |
| Profile | 79 | 70 | 53 |

The mobile performance target and the no-regression gate remain open. The final run measured 0.9–1.3 seconds for largest contentful paint and 2.55–4.93 seconds for total blocking time. The reported host benchmark index varied from 414.5 to 877 during that pass. The final patch keeps the Aani form and QR decoder off the Payments startup path and reserves the language fade for deliberate switches.

## Demo assumptions and native review

- UAE PASS, AlTareq, WPS, and Aani use fictional identities, masked account details, and preset reference dates. The phone contacts and QR data are synthetic. UAE PASS and Aani interactions run in the browser. The prototype does not connect to a bank, vault, regulator or identity service.
- The identity fixtures use 11 Sep 1997 for Arjun and 21 Aug 1988 for Farah, masked IDs, and the sample WPS employers and addresses. Verification dates follow the demo clock. GEMS uses the education icon because the repo had no verified GEMS mark.
- The replay spans 25 Dec to 27 Jan. Rewinding restores a snapshot. Later recurring cheque dates are illustrative. Extra payee and merchant records use the typed demo data. The transfer replay uses sample receipt times and the brief’s Gulf Friday cut-off. The recap shows the actual signature and execution dates, the example four-hour family receipt, and the example portfolio move. The brief’s February and Ramadan dates remain examples or expectations.
- The mid-month comparison covers equal elapsed days in consecutive pay cycles, uses a 5% budget tolerance, and floors the daily allowance to the nearest fils. The skip projection uses the linked portfolio’s risk or Cautious as the fallback. The January draft restores the skipped amount while retaining the historical December approval.
- Family fees and the gold spread debit cash separately from the five plan parts. The lower-salary example subtracts 600.00 dirhams. The Aani fee and gold storage examples are zero. The gold spread is 0.5%, the sample order uses the 448.00 dirham quote, and the 1D gold chart and Zakat estimate use simulated ticks.
- Gold is counted once in Zakat. The estimate applies when eligible net assets meet or exceed the nisab. A Zakat pot remains a balance in the account until paid outside this demo. The card carousel uses sample digits 4417 while actual demo cards keep their assigned numbers. Amounts stay hidden in exported recaps until the user explicitly reveals them.
- A native Arabic reviewer should proofread the UAE PASS consent and Money Profile, local banking terms, transfer and cheque status, Zakat guidance, and Arabic typography and announcements on an actual iPhone. The Web Share file hand-off passed with a browser stub. Native iOS share UI, VoiceOver and device haptics still need a device check.
