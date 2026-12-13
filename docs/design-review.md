# Craft and motion design review

## Money profile · 12 Dec 2026

Reviewed the six steps, result, plan reasons, profile checks and first fund buy at 390 × 844 and 1440 × 900 in English and Arabic. The first pass exposed two untranslated mix labels, a Home avatar name that omitted its visible initials, and a desktop radio with a narrow native target. The mix labels now use the lazy profile dictionary, the avatar name includes its initials, and the inputs cover the full choice or outcome card.

| Area | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility |
|---|---:|---:|---:|---:|---:|---:|---:|
| Consent and questions | 5 | 4 | 4 | 5 | 5 | 4 | 4 |
| Outcome picker | 5 | 4 | 5 | 5 | 5 | 5 | 4 |
| Result, plan reasons and profile checks | 5 | 4 | 5 | 5 | 5 | 5 | 4 |
| First fund warning | 5 | 4 | 4 | 5 | 5 | 5 | 4 |
| Replacement landing section | 5 | 4 | 5 | 5 | 5 | 4 | 4 |

The landing uses a real in-app capture from each language. The phone frame sits below the three explanations, and the language direction changes the column order on desktop. [Screenshot index](screens/prompt-9/README.md) · [Money Profile QA](QA.md#money-profile--verification)

## Final polish · Part 13

The lower-salary replay exposed a dead end on Home. The held card now links to the revised preview. Its bilingual captures cover 1440 × 900, 1920 × 1080 and 390 × 844. The card keeps its Review action readable in both directions. The transient notification can be dismissed while the underlying card remains available.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Salary shortfall on Home | 5 | 4 | 5 | 5 | 5 | 5 | 4 | 3 |
| Release app tabs and landing | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 3 |
| Trust photography | 5 | 4 | 3 | 5 | 5 | 4 | 4 | 3 |

The 360 px regression pass checked the Payday ring and header, keyboard approval, Face ID, cancellation and money formatting for both personas in both languages. The release captures are under `.gstack/polish-review/13-held/`. Two release audits and a same-host Part 1 rerun left the performance gate open. Realism remains below 4 for the trust photo because its location could not be verified. [Mobile Lighthouse](QA.md#final-polish--mobile-lighthouse) · [Performance diagnosis](perf-diagnosis.md#part-13-release-measurements)

## Final polish · Part 12

The integrated review used both languages at 1440 × 900, 1920 × 1080 and 390 × 844. It also checked the public page beside the supplied Trade Republic crops and replayed the same date states in both personas. The mobile pass exposed two issues that desktop captures missed. Tight controls now have full-size hit areas, and WebKit cannot paint a closed card’s reverse.

| Area | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home, Payday and approval | 5 | 4 | 5 | 5 | 5 | 5 | 4 | 4 |
| Invest, Payments and Profile | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |
| Welcome, identity and launch | 5 | 5 | 4 | 5 | 5 | 4 | 4 | 4 |
| Landing and calculator | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |
| Trust photography | 5 | 4 | 3 | 5 | 5 | 4 | 4 | 4 |

The regression review preserved the budget check for approved plans. Unsigned plans now have a separate spending-review notification at mid-month. The existing assertion that unsigned plans receive no budget notification remains valid. The trust portrait and simulated mobile performance are tracked in the handover. [Final QA](QA.md#final-polish-screen-inventory)

## Final polish · Part 11

The Arabic pass covered consent, investments, transaction details, transfers, help and Zakat. The phone review expanded clipped tap targets. In WebKit, the card’s reverse could bleed through the front, so the app mounts the reverse only after the user opens authenticated details. The front remains masked in the default state.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Core tabs and payments | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |
| Consent, starter plan and trust | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Investment orders, risk and Zakat | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Landing on a phone | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |

The two-engine phone review covered 144 page checks at 360, 390 and 430 px. Both engines opened and closed the presenter sheet with touch. Chromium checked the inward swipe with touch input. The direct label and overflow audit checked 128 localized views. The local desktop and phone captures are under `.gstack/polish-review/11/` and `.gstack/polish-review/11-mobile/`. Native iPhone browser chrome, VoiceOver and the share sheet remain device checks. [Arabic proofread](arabic-proofread.md)

## Final polish · Part 10

The hero projects the preview into one photographed phone. The second pass constrained the tall image to its grid column and moved the mobile crop to keep the top of the screen in frame. A single Dubai street photo sits behind the calendar’s graduated overlay. The card studio fans all three finishes on travertine. The calculator explains the fee difference and shows editable amounts inline.

| Section | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Month, plan and calculator | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Send, spend and Grow | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 |
| Made for the UAE | 5 | 4 | 3 | 5 | 5 | 4 | 4 | 4 |
| Final app entry | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |

The hero and trust sections use credited colour photographs with visible phone screens. The trust subject’s location is unverified. Three searches and the second crop pass did not supply a publishable UAE portrait with a visible screen. The page labels CMA licensing as required for launch and 2027 as a target. Chromium checked all six desktop media swaps and 360, 390 and 430 px reflow in both languages. The fresh photo-screen crops and the visual comparisons with the supplied Trade Republic references are under `.gstack/polish-review/10-landing/`.

## Final polish · Part 9

Invest uses a three-choice anchored menu with keyboard selection, Escape dismissal and focus return. Its allocation keeps nonzero categories and uses a lower-volatility portfolio series. Payments shows the three newest transfers with local or overseas flags, and a month-to-date card summary linked to the same breakdown. Currency runs stay together in the narrow rows.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Portfolio and sort menu | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |
| Payments, transfers and spending | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 |
| Transaction marks and narrow amounts | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 4 |

The browser review includes 360 px amount checks in both languages and a 2× contact sheet for all 47 local marks. The second pass added a dark mat behind the original white Emirates NBD mark and tightened the Dubai Islamic Bank crop. Kibsons and Salik retain the credited publisher artwork. The rent cheque uses the House icon. Captures are in `.gstack/polish-review/9/` and `.gstack/polish-review/9-details/`. [Mark sources](logo-sources.md)

## Final polish · Part 8

The Payday card follows the presenter date and the signed or executed state. The collapsed header keeps a stable height and an opaque surface for the compact title. Bills expands beneath its amount on both the preview and proposal. The projected Rent and School fees contributions show the amount beside the due date. Pre-approval has its own check, run date and cancel action, and it keeps the ledger unchanged until payday.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Payday tab and collapsed title | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Preview, proposal and fee disclosure | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 |
| Verification and approval | 5 | 4 | 5 | 5 | 5 | 5 | 4 | 4 |
| Dated Home and notifications | 5 | 4 | 5 | 5 | 5 | 4 | 4 | 4 |

The mock month shows a due reminder when a designated pot cannot cover a scheduled payment. The mid-month reminder reports spend against the approved plan, or offers a spending review if approval is still pending. The posting and notification tests cover each persona's five controls. [Payday QA](QA.md#final-polish--payday)

## Final polish · Part 7

Welcome puts three existing card finishes over the dusk artwork. The screen balances the headline and all three entry choices below the composition. UAE PASS uses a separate green header with the mark from the official button artwork. Verification shows a fingerprint, a visible result and a short return to the grouped identity, contact and work fields.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Welcome and email entry | 5 | 5 | 4 | 5 | 5 | 5 | 4 | 4 |
| UAE PASS consent and verified details | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Landing to app opening | 5 | 5 | 4 | 5 | 5 | 5 | 4 | 4 |

The launch stage now mounts with the first iOS frame and keeps a dusk gradient behind the wallpaper while it decodes. Both the landing CTA and desktop QR showed the iOS Home state before the black launch screen. The sequence played once per session and was bypassed with Reduce Motion. Chromium captured English and Arabic at all three review sizes. UAE PASS consent remains a local simulation.

## Final polish · Part 6

The banking labels identify the balance, its available and set-aside portions, market movement, and cash flows. Stock details explain annual fund cost and fund registration. The quote price and exchange rate keep their single illustrative marker. Other price and fee views use a short disclosure at the bottom of the relevant section.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Balance, activity and statements | 5 | 4 | 4 | 5 | 5 | 4 | 4 | 4 |
| Quotes and investment details | 5 | 4 | 4 | 5 | 4 | 4 | 4 | 4 |
| Payday, starter and related settings | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 4 |

Direct persona routes now wait for persisted state before selecting a persona. The first Arabic review found that writing the persona at mount could replace a saved language with the default. [Label and quote checks](QA.md#final-polish--labels-and-disclosures)

## Final polish · Part 5

The shared rows keep merchant and asset marks. Their fallback uses a neutral icon, with tighter matches for the plan parts and common account actions. Family uses the saved recipient’s flag, and the dated rent and school payments use housing and education icons. Inbox rows use event icons. Banners keep the app mark in the header and the category beside the title. The second pass keeps notification titles and their amounts in one wrapping text flow.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| App rows and plan parts | 5 | 4 | 4 | 4 | 4 | 4 | 5 | 4 |
| Inbox and banners | 5 | 4 | 5 | 4 | 5 | 4 | 5 | 4 |
| Empty and success states | 5 | 4 | 4 | 5 | 5 | 5 | 5 | 4 |
| Gold detail | 5 | 4 | 5 | 4 | 5 | 5 | 5 | 4 |

Gold uses its accent on the chart, table heading and buy outline. The empty Search state uses the existing copy and a single tray illustration. The 0.97 button press, check drawing and pot transitions settle immediately with Reduce Motion. Gold purchase weight animation loads when the receipt uses it. The bilingual captures and contact sheets are in `.gstack/polish-review/5/`, with the last pass in `.gstack/polish-review/5-final/`.

## Final polish · Part 4

Home uses the selected card texture over its balance and account details. The first review exposed too much space between the quick actions and the status. The next pass centred the status in the remaining space and reserved the inline feedback line for copying the masked IBAN. The fold ends before the three balance rows. The market chart is on Invest, and Home loads a separate sparkline beneath the fold.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Balance header and actions | 5 | 4 | 4 | 5 | 5 | 4 | 5 | 3 |
| Dated plan and payment status | 5 | 4 | 5 | 5 | 5 | 4 | 5 | 3 |
| Balance rows, pots and activity | 5 | 4 | 4 | 5 | 5 | 4 | 5 | 3 |

Both personas passed the Home browser flow from preview to approval, payday, their scheduled payment and mid-month. Copy yielded the masked IBAN, and More reached the existing screens. Tests cover each persona’s dated state, a held plan and an unfunded cheque. Arjun’s synthetic account ends in 4417 so the Home and Profile details agree. The two-language captures and interaction states are in `.gstack/polish-review/4-final/` and `.gstack/polish-review/4-states/`.

The final review deferred the mid-month panel and switched the pointer sweep off under Reduce Motion. The host scored below its Part 1 CPU benchmark on both the unchanged control and the new Home. The new Home scored 61 EN and 71 AR for performance, with 100 for accessibility and best practices. The Home performance recheck remains open for release. [Control and candidate](perf-diagnosis.md#part-4-home-recheck)

## Final polish · Part 3

The desktop phone fills 92% of the viewport height and stays centred through tab changes. The guide stays physically left across languages, and the presenter panel stays right. The first review exposed a hanging word on the English persona line and tight tab text near the Arabic bezel. The second pass widened the guide and padded the tab row.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Desktop stage and guide | 5 | 4 | 4 | 5 | 5 | — | 5 | 4 |
| Device and tab bar | 5 | 4 | 5 | 5 | 5 | 5 | 5 | 4 |

Playwright checked all five tabs in both languages at 1280 × 720, 1440 × 900 and 1920 × 1080. The bezel stayed fully visible, the document stayed fixed, and the tab labels rendered at 11 px or larger. The guide hides below 1100 px. The bilingual captures include the requested phone view at 390 × 844. Evidence is in `.gstack/polish-review/3/` and `.gstack/polish-review/3-final/`. The landing comparison is recorded in Part 1.

## Final polish · Part 2

The desktop Presenter controls use a 280 px panel with internal scrolling. The first captures showed the longer dates wrapping to a third line. The next pass uses weekday, day and month on the chip and keeps the neighbouring controls compact. The Arabic review also caught the visible tab aligning to the inside of its hit area. Its visual alignment is now physical right in both languages. The 6 × 48 px tab has a 44 × 48 px target. The side sheet opens with touch or keyboard and preserves the app’s reading direction.

| State | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Desktop controls | 5 | 4 | 4 | 5 | 5 | — | 5 | 5 |
| Mobile edge and controls | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 5 |
| App screens and disclosures | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 |

The browser checked the control panel at 1280 × 720, the mobile tap and touch swipe, Escape and focus return, and five correctly ordered dates for each persona. Visual checks at 1440 × 900, 1920 × 1080 and 390 × 844 include the tabs, onboarding and the renamed disclosures. The app uses “illustrative data” in the disclosure and the word “Prototype” remains visible where context is needed. The landing reference from Part 1 still applies. [Part 1 performance](perf-diagnosis.md)

## Final polish · Part 1

Captured the five unlocked tabs and the landing in English and Arabic at 1440 × 900, 1920 × 1080 and 390 × 844. App content and the landing had no horizontal overflow in those captures. The landing comparison uses the supplied Trade Republic hero still. Captures, the comparison and layout checks are in `.gstack/polish-review/1/`.

| Screen | Clarity | Life | Realism | Labels | RTL | Mobile | Accessibility | Performance |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home | 4 | 4 | 3 | 3 | 4 | 4 | 5 | 5 |
| Invest | 4 | 4 | 4 | 3 | 3 | 4 | 5 | 5 |
| Payday | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 5 |
| Payments | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 5 |
| Profile | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 5 |
| Landing | 5 | 4 | 4 | 5 | 4 | 4 | 5 | 4 |

The initial app capture caught Face ID before the view cleared. The final round waits for the destination heading, presenter controls and desktop QR. Home still presents a market chart in place of its new account header. Invest still has English sort and allocation labels on Arabic. The next design parts cover the presenter controls, Home and Invest copy. Performance results and measurement settings are in [the diagnosis](perf-diagnosis.md).

## Landing v3 · Part 1

The removed controls, labels, and repeated sections leave four interim content areas. Amounts render at their settled values and the calculator still hands off a draft. The desktop reference puts a full human image beside one call to action. That gap remains visible in the [Part 1 comparison](tr-vs-ours/part-01-desktop.webp); Parts 3 and 4 supply the photo and new two-line compositions. The [mobile comparison](tr-vs-ours/part-01-mobile.webp) uses the accessible reference frame.

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Interim hero | 2 | 4 | 3 | 2 | 3 | 4 | 4 | 4 | — |
| Figures and calculator | 2 | 4 | 3 | 2 | 4 | 4 | 4 | 5 | — |
| Fees | 2 | 4 | 3 | 2 | 4 | 4 | 4 | 4 | — |
| FAQ and final band | 3 | 4 | 4 | 2 | 4 | 4 | 4 | 5 | — |

Part 1 kept the interim layout usable while deleting the widget code. The comparison showed that the remaining phone-first hero and standalone figures still needed the larger real-media composition. Speed is measured on the production candidate in Part 8.

## Landing v3 · Part 2

The publisher still shows the wordmark floating directly over the media and the QR in a separate card. The UAE frame uses the same official mark, a distinct smaller QR card and a language switch. The mobile app action waits until after the hero. The full risk link wraps on narrow phones to keep the wording and tap target available. [Desktop comparison](tr-vs-ours/part-02-desktop.webp) · [Mobile comparison](tr-vs-ours/part-02-mobile.webp)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Floating frame | 4 | 5 | 4 | — | 4 | 4 | 4 | 5 | — |

Playwright checked dark and light logo rendering, the pinned desktop QR, the mobile menu and its Escape focus return, and the post-hero app bar in both languages. The production build and 18 responsive checks passed.

## Landing v3 · Part 3

The reference spends a full side of the hero on one candid shot. Our interim photograph establishes the human subject and keeps the separate phone preview clear of his face. It still needs the larger media column and two-line heading in Part 4. [Desktop comparison](tr-vs-ours/part-03-desktop.webp) · [Mobile comparison](tr-vs-ours/part-03-mobile.webp)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero photograph and preview | 3 | 4 | 4 | 4 | 4 | 4 | 4 | 5 | — |

The photographer’s location places the man in a Dubai café. The stock phone shows its back, so the app is shown as a separate preview. The other photo slots use a real old Dubai street, hands with a visible phone or card surface, and a candid Dubai café portrait. The two AVIF sizes for each slot stay under 160 KB. The 12 app captures were inspected with the presenter controls hidden. [Photo licence](https://www.pexels.com/license/) · [Capture manifest](../src/assets/landing/screens/v3/README.md)

## Landing v3 · Part 4

The section captures compare the hero, period chart, phone and card layouts, trust portrait, and FAQ to the supplied stills. The new page gives each subject a separate media plate, and the Arabic version mirrors the columns while leaving real photos and card artwork intact. The first review exposed long English headings falling onto a third line and two cards covering the gold card. The revision reduces the display size for the longest headings and places the gold render above the fan. [Section comparisons](tr-vs-ours/README.md#desktop-section-comparisons)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero | 4 | 5 | 4 | 4 | 4 | 5 | 4 | 5 | — |
| Monthly salary | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 5 | — |
| Payday and calculator | 4 | 5 | 5 | 4 | 4 | 5 | 4 | 5 | — |
| Send and spend | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | — |
| Grow | 4 | 5 | 5 | 4 | 4 | 5 | 4 | 4 | — |
| Made for the UAE | 4 | 5 | 4 | 5 | 4 | 5 | 4 | 4 | — |
| FAQ and final band | 4 | 5 | — | — | 5 | 4 | 5 | 5 | — |

The calculator preserves the pots, cheque frequency and unsigned handoff. Both English and Arabic flows carried an 18,000-dirham salary, 60,000-dirham annual rent in two cheques and 1,600 dirhams for family into the demo app. Desktop and mobile Playwright captures show the projected app screens beside the readable content. Part 5 adds motion to the static media.

## Landing v3 · Part 5

The paired captures show the final poses of the rings, cards and phone screens. Normal-motion scroll recordings cover the 500 ms headline reveal, one-time calendar reveal, centre-triggered ring and staggered fee and rent labels. The ring animation played once. The plan screen changed while visible and kept its last frame off-screen. Reduced Motion exposed the settled screens and hid the animated ring. The reference reproduces the lighter approach to small movements within one large media plate. [Desktop section comparisons](tr-vs-ours/README.md#desktop-section-comparisons)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero and payday motion | 4 | 5 | 5 | 4 | 4 | 5 | 4 | 5 | — |
| Card reveal and screen crossfades | 4 | 5 | 4 | 4 | 4 | 5 | 4 | 5 | — |

## Landing v3 · Part 6

The paired copy review kept a short lead and a gray explanation on the same line where space allowed. Aani, UAE PASS, AlTareq and Eid are explained at their first substantive mention. The Arabic pass checked reading direction, local terminology and the matching FAQ. The rendered sentence audit found zero over-length sentences, “Example” labels, exclamation marks or emoji in either language. An independent native-editor sign-off remains open. The licensing and 2027 lines distinguish the prototype’s requirements and roadmap from actual application or launch status. [Section comparisons](tr-vs-ours/README.md#desktop-section-comparisons)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Bilingual feature and FAQ copy | 4 | 5 | 4 | 4 | 4 | 5 | 4 | 5 | — |

## Landing v3 · Part 7

The calculator and footer share one bilingual disclosure. The two statistics keep their source links beneath the figures. Photo credits remain in the footer and identify photographers only. Both pre-rendered routes passed the copy and responsive checks with the indexing hold intact. The close-band comparison exposed oversized footer labels, which are corrected in the responsive pass. [Section comparisons](tr-vs-ours/README.md#desktop-section-comparisons)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Calculator disclosure and footer | 4 | 5 | 4 | 4 | 4 | 3 | 4 | 5 | — |

## Landing v3 · Part 8

The mobile pass corrected the footer’s heading scale, gave the app bar clear space below the last link, and checked interactive sizes at 320, 360, 390, 430, 768 and 1024 px in both languages. Calculator amounts can be typed, with Eastern Arabic digits accepted in the same field. The range and step buttons remain available. [Desktop comparison](tr-vs-ours/part-08-desktop.webp) · [Mobile comparison](tr-vs-ours/part-08-mobile.webp)

The first production audit scored 73 in English and 85 in Arabic for mobile performance. The next iterations reduced startup work and removed a below-the-fold layout estimate that caused English layout shift. The final candidate scored 99 in English and 100 in Arabic, with 1.4 s LCP and zero CLS in each. Accessibility, best practices, and SEO were 100. SEO used the loopback indexing test. Playwright confirmed the app code stays off the landing network path, and the QR, calculator and Arabic app entry still work.

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobile and calculator controls | 4 | 5 | 4 | 4 | 4 | 5 | 5 | 5 | 5 |

## Landing v3 · Part 9

The final paired review checks the product sections at the settled states. The frame switches colour as each section reaches the logo. The phone inset stays clear of the face in the hero and trust scenes. On narrow screens the headings and text reflow above each image. The calculator, app entry and footer keep a clear reading order in both languages. [Final desktop and mobile pairs](tr-vs-ours/README.md)

Scores use a 1–5 scale. Dashes indicate criteria without a corresponding feature. Speed is measured for each route. The scores reflect the English and Arabic views together. [Mobile Lighthouse and QA](QA.md#mobile-lighthouse)

| Area | Visual family | Clarity | Media | Warmth | Restraint | Type | Mobile | Honesty |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero | 4 | 5 | 4 | 4 | 4 | 5 | 4 | 5 |
| Monthly salary | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 5 |
| Payday and calculator | 4 | 5 | 5 | 4 | 4 | 5 | 5 | 5 |
| Send and spend | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 5 |
| Grow | 4 | 5 | 5 | 4 | 4 | 5 | 4 | 5 |
| Made for the UAE | 4 | 5 | 4 | 5 | 4 | 5 | 4 | 5 |
| FAQ | 4 | 5 | — | — | 5 | 4 | 5 | 5 |
| Final band and footer | 4 | 5 | — | — | 5 | 4 | 5 | 5 |

## Landing rebuild · Part 0

The old page is archived in local Playwright captures at the five requested sizes. The new foundation makes the payday story the first heading in both languages and keeps the first app link above the fold at 390px.

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero foundation | 5 | 2 | 4 | 3 | 2 | 4 | 5 | — | 4 | — |

Apple’s iPhone page pairs the headline with the product within the first screen. The next hero pass fills the reserved space with the app preview. Motion and imagery are scored again when those parts are present.

## Landing rebuild · Part 1

The headline settles in place without changing its accessible name. The rotating word pauses off screen and keeps the first word for reduced motion. The mobile English and Arabic views use the same headline scale and layout.

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero typography | 5 | 3 | 4 | 4 | 4 | 4 | 5 | — | 4 | 2 |

Linear’s type stays readable through transitions. The landing exposes the settled wording to assistive technology and uses a separate masked visual layer.

## Landing rebuild · Part 2

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Hero and header | 5 | 4 | 4 | 3 | 4 | 4 | 4 | 4 | 4 | 3 |

Apple places the device beside the full headline on desktop. The first capture put the device in a second grid row. The follow-up gives it a dedicated column and reduces the last line to fit. The full reduced-motion frame includes the fee.

## Landing rebuild · Part 3

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Problem and calculator | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 3 |

Wise puts inputs beside the result and ties each control to a quote. Here, equal-width inputs and outputs sit together on larger displays. Numeric fields and buttons provide alternatives to dragging.

## Landing rebuild · Part 4

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Payday story | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 3 |

Apple’s iPhone presentation keeps the product visible through each transition. The story pins one frame on wide screens and gives each chapter its own frame on mobile. The initial capture exposed a blank frame while the next screenshot loaded. The near-viewport preload now warms all five frames for the desktop story.

## Landing rebuild · Part 5

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| UAE feature tiles | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 3 |

The reference library records Revolut’s varied product-card sizes. This section uses a wide language tile, a separate calendar and compact quote and identity tiles. Visual review replaced the temporarily blurred Home crop, and the contrast audit led to black source text on the gold tile.

## Landing rebuild · Part 6

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Investing and cards | 4 | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 3 |

Apple Card keeps product art visible without explaining the render. The landing uses the app’s actual card front and textures. The stock preview uses the same price series and curve as the app and gives the scrubber a keyboard path.

## Landing rebuild · Part 7

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Fees and trust | 5 | 4 | 4 | 4 | 4 | 5 | 5 | — | 5 | 3 |

Wise puts each charge on its own line. The receipt gives the monthly cost included in the estimate and shows the annual fund cost directly beneath it. The trust list pairs each brief lead with its next step.

## Landing rebuild · Part 8

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| FAQ and final call | 5 | 4 | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 3 |

Apple Card’s last invitation pairs the product and the next step. The final invitation uses the app card face over a material plate. The QR occupies a fixed space and its label is also an app link.

## Landing rebuild · Part 9

The five bilingual viewport captures retain their challenge and product hierarchy. The Arabic share image uses the app’s actual approved ring. The final crop now keeps Arabic type entirely inside the share canvas.

| Area | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Arabic and share preview | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 5 | 3 |

Trade Republic’s reference keeps product imagery prominent around localized type. The Arabic share layout places the actual Arabic app view across from the text and keeps the card artwork unmirrored.

## Landing rebuild · Part 10

The Dubai photo anchors the problem next to the four research sources. Local 200% material-detail comparisons informed the choice of hero, silk and stone plates. The real app crops were checked for the destination heading, money values and whether an authentication overlay covered the view.

| Area | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Material and product imagery | 4 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 4 | 3 |

Apple’s product imagery makes the rendered device distinct from the photographic background. The bokeh and stone remain material layers, while the actual app supplies the screen and card details.

## Landing rebuild · Part 11

| Area | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| App opening | 5 | 4 | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 3 |

Apple’s product transitions preserve the device as a visual reference. The opening sequence takes its starting geometry from the hero phone, moves to the silk springboard, and keeps the black wordmark through the handoff.

## Landing rebuild · Part 12

The review kept the source-backed estimates and full first paint while trimming browser work. The initial interaction opened a race between static fields and React. The final calculator lets the first edit happen after the controls are ready, and the language link keeps an explicitly selected section. The dirham tile now makes its short heading and explanatory caption separate.

## Landing rebuild · Final section scores

The seven rows summarize the bilingual Part 12 captures. Scores are internal judgments on a 1–5 scale. The speed score reflects the unresolved mobile performance gate. See the [final Lighthouse results](QA.md#landing-rebuild--part-12) for measured values.

| Section | Clarity | Wow | Type | Rhythm | Motion | UAE | Honesty | Images | Access | Speed | Reference comparison and change |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Hero and header | 5 | 4 | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 3 | Apple puts copy and product in the same viewport. The dedicated phone column keeps the full headline visible on desktop. Linear pairs its main claim with a short supporting sentence and product views. Here, the masked motion leaves the accessible heading intact. |
| Problem and calculator | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 3 | Wise keeps the quote close to the inputs. The desktop calculator mirrors that proximity, and numeric fields and step buttons accompany the sliders. |
| Payday story | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 3 | Apple maintains the same device position during its chapter changes. This story warms the five frames before switching the pinned image and gives each chapter its own frame on mobile. |
| UAE feature tiles | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 4 | 3 | Revolut varies the space each feature receives. The wide language tile leads, with compact quote and identity cards beside the calendar. |
| Investing and cards | 4 | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 4 | 3 | Apple Card gives materials room to read. The three finishes use app card faces. Trade Republic’s chart treatment informs the shared price curve and readable scrub position. |
| Fees and trust | 5 | 4 | 4 | 4 | 4 | 5 | 5 | — | 5 | 3 | Wise presents the fee next to the transfer quote. The sample receipt separates conversion and the monthly fund cost and shows the annual fund cost underneath. Stripe groups distinct services under short headings. The landing groups the receipt and trust terms under separate labels. |
| FAQ and final call | 5 | 4 | 4 | 4 | 4 | 4 | 5 | 4 | 5 | 3 | Apple Card pairs the last invitation with a single product view. The final call uses the card face over travertine, with a fixed QR and an equivalent text link. |

The final browser pass loaded Wise, Stripe and Linear after the first attempts timed out, and refreshed Apple’s iPhone page. The earlier pass reached Apple Card and Revolut’s security page. Trade Republic returned its risk banner and a regional error page, so the chart comparison draws on its documented App Store gallery. The [existing reference notes](reference-patterns.md) also document the finance app layouts. The [image log](../src/assets/generated/prompts.md#landing-rebuild-materials) captures the 200% material inspection and Unsplash credit. Mobile Lighthouse remains below the speed target, and the internal Arabic review has no native editorial sign-off. [Apple iPhone](https://www.apple.com/iphone/) · [Apple Card](https://www.apple.com/apple-card/) · [Wise](https://wise.com/gb/) · [Stripe](https://stripe.com/) · [Linear](https://linear.app/)

## Part 1 · Device and typography

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home | 4 | 4 | 4 | 3 | 3 | 4 | 4 | Revolut gives a clearer balance trend and puts more account activity in the first view. |
| Invest | 4 | 4 | 4 | 3 | 3 | 4 | 3 | Trade Republic uses instrument marks and a calmer price curve. |
| Payday | 4 | 4 | 4 | 3 | 4 | 4 | 3 | Wio makes scheduled commitments and their destinations easier to distinguish at a glance. |
| Payments | 4 | 3 | 4 | 3 | 3 | 4 | 3 | Revolut gives the card itself the first visual position. |
| Profile | 4 | 4 | 4 | 4 | 4 | 4 | 3 | Monzo gives settings groups stronger separation from the account header. |

The revised frame preserves its measurements under scaling. The wider, quieter Demo controls improve the action labels and reduce competition with the phone. The title now starts directly below navigation. Remaining scores below 4 correspond to the focus, objects, chart and motion work in the next numbered parts.

## Part 2 · Route focus

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Payday | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Wio's salary view makes the next scheduled decision more prominent. |
| Payments | 4 | 3 | 4 | 3 | 3 | 4 | 4 | The card still needs the visual weight it has in Revolut. |

Focus now waits for the destination route to finish rendering. Clicking either tab focuses the heading without drawing an outline. Tab still draws the outline on the next interactive control. The shared rule applies across the app.

## Part 3 · Logos and card

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Wise's transaction timeline exposes a longer glance of recent activity. |
| Invest and search | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Trade Republic uses an intraday curve instead of the current demo graph. |
| Payments and card | 4 | 5 | 4 | 4 | 4 | 4 | 4 | Revolut can show a system-provided Wallet path. The prototype simulates it in a sheet. |
| Profile and legal | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Monzo has real documents and support status. This build shows demo records. |

Phone review exposed a cramped Visa badge and excessive space above headings without navigation actions. The badge now centres the unmodified mark, and the empty navigation row occupies less space. The second card face still requires simulated Face ID or passcode. [Logo sources and fallbacks](logo-sources.md).

## Part 4 · Charts

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Wise puts currency-account balances closer to the top. |
| Invest | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Trade Republic graphs actual market prices. This build shows a repeatable simulated session. |
| Asset detail | 4 | 5 | 4 | 4 | 4 | 4 | 4 | Trade Republic has richer market detail below the price without crowding the chart. |

Verified the dashed previous close, keyboard scrub and reset, a new price tick, and a range change in Chromium. The phone capture exposed the floating Demo button over the Sell action, so the button now clears sticky actions. Native haptics still depend on the target device.

## Part 5 · Motion and controls

| Screen or surface | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home and Invest navigation | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Native apps can dedicate the iOS edge gesture to navigation. The browser may reserve it. |
| Asset detail and buy | 4 | 4 | 4 | 4 | 4 | 4 | 4 | The app has an instant simulated authentication result instead of an operating-system prompt. |
| Payday proposal and managed risk | 4 | 4 | 4 | 4 | 4 | 4 | 4 | The prototype exposes a number field and step buttons alongside the slider for precision and keyboard use. |
| Card limit drawer and transfer review | 4 | 4 | 4 | 5 | 4 | 4 | 4 | The native device's haptic confirmation still needs hands-on verification. |

The drawer opens with two detents. The Playwright recording verifies dragging to the large detent, adjusting the slider with the keyboard, closing with Escape and recovering trigger focus. A second recording verifies swipe confirmation through to the transfer receipt. A third shows pointer scrubbing. The eight chart, haptic and detent tests cover deterministic prices and safe handling on unsupported platforms.

## Part 6 · Landing launch

| Screen or surface | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Landing to springboard, splash and Home | 4 | 4 | 4 | 4 | 5 | 4 | 4 | The App Store references begin in-app. The prototype pairs a simulated iOS launch with a visible demo disclosure. |

The measured first launch took 2.44 seconds from click to unlocked Home. The replay check skipped the overlay within the same tab, and system Reduce Motion skipped the overlay in a fresh launch path.

## Part 7 · Payday plan and balances

| Screen or surface | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home balance summary | 4 | 5 | 4 | 4 | 5 | 4 | 4 | Wise exposes multiple currency accounts. This app shows the three UAE balance categories. |
| Payday overview and plan | 4 | 5 | 4 | 4 | 5 | 4 | 4 | Wio handles more savings goals. Here Bills and Safety have deliberately different roles from Family and Grow. |
| Family receipt and tracking | 4 | 4 | 4 | 4 | 5 | 4 | 4 | Wise's arrival times come from real payment rails. The prototype simulates settlement. |
| Grow holding | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Live allocation and fees would come from a real managed portfolio. |

Both personas approved the new model in Playwright. The Family transfer used the chosen recipient and recorded the quoted fee. Grow increased managed investments. The three Home amounts reconciled to the displayed total. Review led to two accessibility fixes. The Demo pill moved clear of mobile money rows, and route transitions use a snapshot so headings, actions and dialogs occur only once in the live document.

## Final review

Scores are in the order **iPhone realism / hierarchy / spacing / motion / data and logos / copy and visual audit / accessibility**. The visual review uses the three requested sizes. The lowest scores reflect a specific limit of the simulated product, as described in the comparison. [Screen-by-screen screenshots](qa/craft/screens.md).

| Screen | Scores | Biggest reference gap |
|---|---|---|
| Landing and launch | 4 / 4 / 4 / 4 / 5 / 4 / 4 | The App Store references begin inside their products. This landing introduces the prototype before the launch. |
| Home | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Wise gives individual currency accounts permanent real-time balances. |
| Bills detail | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Wio's spaces include a longer activity history. |
| Safety detail | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Monzo's savings view has a longer goal history below the progress bar. |
| Invest | 4 / 5 / 4 / 4 / 4 / 4 / 4 | Trade Republic's real portfolio has more instruments and account-level history. |
| Search | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Wise's Explore view has editorial categories beyond the prototype's market filters. |
| Asset detail | 4 / 5 / 4 / 4 / 4 / 4 / 4 | Trade Republic shows live market context below its chart. |
| Order | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Trade Republic's order controls connect to a real live quote. |
| Savings plan | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Revolut's savings view includes an account-level balance history. |
| Managed risk | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Trade Republic's forecast has a denser projection surface than the five-question prototype. |
| Payday overview | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Wio's salary screen includes more features around income. |
| Payday proposal | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Wio's salary and transfer surfaces each focus on one action. The prototype presents all plan parts together. |
| Payday approval | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Wio's review verifies details against live account data. |
| Zero-money trial | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wio's salary screens focus on live activity. The prototype previews a month of simulated events. |
| Payday history | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Trade Republic's interest history contains real posted rows. |
| Limits | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Revolut's security lists use operational controls. The prototype stores demo limits. |
| Arjun trust | 4 / 4 / 4 / 4 / 4 / 5 / 4 | Trade Republic's reference support screen can point to published account terms. |
| Arjun questions | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Trade Republic's App Store forecast can use a customer's existing portfolio. |
| Arjun starter | 4 / 4 / 4 / 4 / 5 / 4 / 4 | The Trade Republic forecast visualizes longer timescales in more detail. |
| Farah bank connection | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wio's salary view connects to live bank activity. |
| Farah payday | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wio gives income history more space alongside the latest salary. |
| Farah protected expenses | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Wio's spaces represent actual scheduled outgoing payments. |
| Payments overview | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Revolut includes more card details and recent card-specific activity. |
| Card and controls | 4 / 5 / 4 / 4 / 5 / 4 / 4 | Revolut can add the card to native Wallet. |
| Transactions | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Monzo shows actual balances and contextual merchant data across more activity. |
| Spending breakdown | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wio's distribution bar is linked to real accounts. |
| Transaction detail | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Monzo can surface live merchant attributes. |
| Send money | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wise can quote real destination funding methods. |
| Add money | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wise can list live funding providers with status and limits. |
| Transfers | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wio can show real routing and pending transfers. |
| Transfer tracking | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Wise can update the arrival state from actual settlement data. |
| Profile | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Monzo gives settings and support separate status signals. |
| Personal details | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Revolut can keep live identity details verified. |
| Documents | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Trade Republic issues actual account statements. |
| Tax and residency | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Real account settings show verified and editable residency details. |
| Trusted devices | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Revolut's security controls can identify active devices. |
| Appearance | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Device preferences can also follow native operating-system settings. |
| Language | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Wise can offer its shipped locale options. Arabic remains labelled as coming soon. |
| Plan settings | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Wio can pause live account automations. |
| Help | 4 / 4 / 4 / 4 / 4 / 4 / 4 | Monzo's support screen reports real support status. |
| Legal | 4 / 4 / 4 / 4 / 4 / 4 / 4 | A live account can link published legal and licence details. |
| Notifications | 4 / 4 / 4 / 4 / 5 / 4 / 4 | Revolut's sent status and activity can update from real events. |

Part 8 moved desktop drawers into the phone footprint, preserved keyboard focus when loading them on demand, and deferred amount and layout animation code. The approved visual review covers the screenshots and recorded interactions. The separate [performance gate](QA.md) tracks load and responsiveness.

## Made for the UAE · Part 1

The currency pass checked the landing page and seven app routes at 390 × 844, 1280 × 800 and 1920 × 1080 in both app directions. The currency treatment scored at least 4 on the ten review criteria. The scores below cover the currency change. The Arabic copy review belongs to Part 2.

| Screen | English | Arabic direction | Observation |
|---|---:|---:|---|
| Landing | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | The landing keeps English and displays the official sign. |
| Home | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | The balance and rows keep the sign beside the digits. |
| Invest | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | Foreign currency values keep their own currency marks. |
| Payday | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | The salary uses the dirham sign. |
| Payday proposal | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | Review found a chart SVG width leaking into the balance. The fix scopes it to the chart artwork. |
| Payday review | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | Approval amounts keep the glyph with the value. |
| Payments | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | Payment amounts keep their leading sign in both directions. |
| About | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | The attribution is visible with the prototype information. |

Score order follows the brief: iPhone realism, hierarchy, spacing, motion, data and logo realism, anti-slop, accessibility, clarity, UAE authenticity and RTL correctness.

## Made for the UAE · Part 2

Playwright captured the 17 routes below in English and Arabic at 390 × 844, 1280 × 800 and 1920 × 1080. The 102 route captures had zero horizontal overflow. A separate interaction recording covers handset unlock, the Profile and Demo language controls, and an Arabic transfer.

| Screen | English | Arabic |
|---|---:|---:|
| Unlock | 5 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 | 5 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 |
| Home | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Pot details | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Payday overview | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Payday proposal | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Payday review | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Payday confirmation | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Payday trial | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Payday limits | 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 5 | 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 5 |
| Payments and card | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Card settings | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Send money | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Profile | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Language | 4 / 5 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 |
| Personal details | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Appearance | 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 5 | 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 5 |
| About | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Notifications | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |

The second pass fixed mirrored chevrons and transfer gestures, isolated signed percentages, and kept card artwork and numbers in their original direction. [Home](qa/uae/app-home-ar-phone.webp) · [Payday](qa/uae/app-payday-proposal-ar-phone.webp) · [Payments](qa/uae/app-payments-ar-phone.webp) · [Language](qa/uae/app-profile-language-ar-phone.webp) · [Unlock](qa/uae/unlock-ar-phone.webp)

## Made for the UAE · Part 3

Reviewed 60 captures of the ten onboarding screens across English Arjun and Arabic Farah. The first pass found that the entry transition could intercept the first tap. The revised entry opens the welcome screen directly. The request keeps the logo clear of Demo and the full brand name fits on handset widths.

| Screen | English | Arabic |
|---|---:|---:|
| Welcome | 4 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| UAE PASS request | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Decline | 4 / 5 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 | 4 / 5 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 |
| Sign up with email | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 |
| Email next step | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Confirm details | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Tax residency | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 |
| Source of funds | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 |
| PEP declaration | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 |
| Account ready | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |

The Arabic edit favours plain language in the consent and PEP questions. The two recordings cover the alternative email path, identity verification, and sign-in after the account is ready. [English](qa/uae/uae-pass-en.webm) · [Arabic](qa/uae/uae-pass-ar.webm)

## Made for the UAE · Part 4

The locale sweep checked 13 routes at all three sizes in both languages and exercised the active Halal and weekend quote states. The second pass isolated the exchange-rate equation and percentage in the Arabic interface.

| Screen | English | Arabic |
|---|---:|---:|
| Home with Islamic cash wording | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Payday overview | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Payday history | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Payday proposal | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Add money and bank choices | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Send money and arrival estimate | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Transfer tracking | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Investment Search | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Managed portfolio questionnaire | 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 4 / 4 / 4 / 4 / 5 / 5 |
| Halal investing settings | 4 / 5 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 4 / 5 / 4 / 5 / 5 / 5 |
| Documents | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| About | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 4 / 5 / 5 |
| Notifications | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 5

The bilingual calendar review checked each persona’s date choices at 390 × 844, 1280 × 800 and 1920 × 1080. The smaller controls keep the current date selected and the app’s actual balance visible after the sheet closes.

| Screen | English | Arabic |
|---|---:|---:|
| Prototype controls | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Handset Demo sheet | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Payday before and after salary | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Home after date changes | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |

The review kept the date and label on each control and placed the six choices in a two-column group. The ledger replay follows day order and restores captured checkpoints. [Arabic Demo controls](qa/uae/demo-date-ar-phone.webp)

## Made for the UAE · Part 6

The bilingual review exercised the scheduled payments from setup through clearing at 390 × 844, 1280 × 800 and 1920 × 1080. The Arabic pass retained left-to-right cheque numbers and amounts inside the mirrored timeline.

| Screen or state | English | Arabic |
|---|---:|---:|
| Big payments list | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Before payment | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Payment detail sheet | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Choose payment type | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Eid details and amount | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Funding suggestion | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Review and approval | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Fully covered | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Clearance notification | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Pot after payment | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |

After clearing, the pot shows the next payment without retaining the cleared amount in its balance. The record includes the original payee and date. [Rent clearing](qa/uae/cheque-en.webm) · [School fees clearing](qa/uae/cheque-ar.webm)

## Made for the UAE · Part 7

The preview review captured eight states in English and Arabic at all three sizes. A date change can keep the same route open, so the final layout resets that screen to the top and clears the previous day's approval message.

| Screen or state | English | Arabic |
|---|---:|---:|
| Preview | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Scheduled approval | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Home with scheduled approval | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Payday execution | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Cancelled schedule | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Advanced controls | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 4 / 5 / 5 |
| Salary hold | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |
| Revised plan approved | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 | 4 / 5 / 4 / 4 / 5 / 4 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 10

The recap review covered the before-date view, all five slides, the private share summary and the link to the Eid preset. Both backgrounds are under 10 KB. The second pass extended the artwork to the bottom of the app viewport and moved the story controls with it.

| Screen or state | English | Arabic |
|---|---:|---:|
| Before recap date | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 | 4 / 4 / 4 / 4 / 4 / 5 / 4 / 5 / 4 / 5 |
| January and the five-part ring | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Family transfer | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Cleared payment | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Grow | 5 / 5 / 5 / 5 / 4 / 5 / 4 / 5 / 4 / 5 | 5 / 5 / 5 / 5 / 4 / 5 / 4 / 5 / 4 / 5 |
| Spend and Eid link | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Private share | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Eid preset | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 4 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 8

The halfway check uses a single tick for even spending. The Arabic bar fills from the right and its amounts stay intact. The spending breakdown uses the existing local merchant marks. The second pass gave the breakdown button a white fill so it reads as the primary action on the grey card.

| Screen or state | English | Arabic |
|---|---:|---:|
| Halfway notification | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Home with the halfway check | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Spending breakdown | 5 / 5 / 4 / 4 / 5 / 5 / 5 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 5 / 5 / 5 / 5 |
| Home after dismissal | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 9

The options button stays separate from the editable row. The Arabic sheet review moved the drawer title's reserved close-button space to the logical end. The Spend row rolls to the new amount and keeps a stable announcement for assistive technology.

| Screen or state | English | Arabic |
|---|---:|---:|
| December proposal and skipped parts | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |
| Grow and Safety skip sheets | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Protected part options | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| December preview and plan settings | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| January preview and restored amounts | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 11

The official Aani mark anchors the domestic choice. Recipient names translate in Arabic while UAE numbers keep their reading order. The card split shows the full bill and splits every fils. The second pass verified recipient review, request resolution, and a real decoded demo QR image against the production preview.

| Screen or state | English | Arabic |
|---|---:|---:|
| Send choices and family transfer | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Contacts, manual number and QR | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Amount, fee, confirmation and receipt | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |
| Transfers and requests | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 4 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Equal and custom splits | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 12

The Dubai reference table uses one 24-karat example price for all four karats. The gold confirmation separates gold value and spread before Face ID. The final detail copy keeps the asset and vault description in one text block so it wraps together.

| Screen or state | English | Arabic |
|---|---:|---:|
| Dubai rate and held gold | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |
| Buy and minimum | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |
| Fee review and purchase receipt | 5 / 5 / 5 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |
| Gold allocation and Payday | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Gold weight in recap | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 13

The carousel uses the same card face as Payments and Card settings. The Pearl finish uses black lettering. Desert Gold uses the warm source texture beneath a darker layer to keep white lettering readable. The carousel mirrors arrows and swipe direction while card graphics retain their usual reading order.

| Screen or state | English | Arabic |
|---|---:|---:|
| Payments and card settings | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Black, Desert Gold, and Pearl previews | 5 / 5 / 5 / 5 / 4 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 5 / 4 / 5 / 4 / 5 / 5 / 5 |
| Style confirmed after the flip | 5 / 5 / 5 / 5 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 5 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Part 14

The calculator lists one amount and explanation for each asset category. It keeps gold separate from other investments and uses the same simulated price for the gold balance and nisab. The second pass keeps the disclaimer below the navigation bar when the results are in view.

| Screen or state | English | Arabic |
|---|---:|---:|
| Halal settings and access gate | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Estimate, exclusions, debt and nisab | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Due date, confirmation and Home pot | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 4 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |

## Made for the UAE · Tier 3 recap export

The PNG uses the evening artwork, keeps Latin amount groups intact, and mirrors the Arabic layout. The private export uses checks and the Spend percentage, matching the summary.

| Screen or state | English | Arabic |
|---|---:|---:|
| Share sheet and private image | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |
| Explicit amount reveal | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 | 5 / 5 / 5 / 4 / 5 / 5 / 4 / 5 / 5 / 5 |

## Final visual checks

The final pass kept the official dirham geometry and the same surrounding layout. The language fade runs for a deliberate switch. Restoring Arabic on reload skips the startup fade. Farah's virtual card in onboarding uses the same finish as Payments.

## Prompt 9b · Money and periods

Holding rows put the period beneath the signed amount and percentage. This gives the instrument name enough width on the Arabic phone layout. RTL prose follows Arabic reading order, while signed figures and the dirham glyph stay together in a left-to-right run. Dark Home and recap cards use a light surface behind the signed movement so the specified green and red stay legible.

Payday and the landing calculator keep amounts above their salary shares. The Money Profile outcome cards keep the bad-year example above the typical return. [Before and after captures](screens/prompt-9b/README.md) show both languages and sizes.

## Group 6 · Guided investing handoff

The budget outlook shows monthly income minus expenses, with a zero reference and a month selector for the underlying amounts. A saved profile exposes the same view through View budget outlook. The chart reflects monthly net cash flow and does not model an account balance.

For the AED 4,700 demo surplus, the starter portfolio shows AED 4,000 of illustrative allocations and AED 700 still available. A narrow ring shows asset-class proportions and the legend pairs named example holdings with amounts and percentages. The payday Grow amount remains governed by the existing plan rules.

The budget fields, outlook caption, market quotes and manager fee use the official dirham glyph. Screen readers hear the localised currency name. The venue selector keeps the ISO currency codes. The outlook counts only the unfunded part of an upcoming school bill, using the balance of the designated pot when the budget is captured. The demo retains each persona’s existing income-stability assumption when the questionnaire has no answer for it.

Localised demo disclosures stay visible on initial chat screens, chat replies, individual quotes, price tables, charts and editorial items. Analyst coverage and manager profiles carry fictional labels. Neutral initials identify the fictional managers.

Verification passed for 219 Vitest tests, TypeScript, ESLint with zero warnings and the production build. Chromium Playwright covered both personas and languages at 390px and 1440px. The final numeric-direction check reran all four phone combinations. The saved plan review and dated replay preserved all five canonical amounts for each persona. Axe found no violations or horizontal overflow in ten English and Arabic checks across the capacity, Markets Pro, AI, analyst and manager views at 320px.

Mobile Lighthouse 13.7 used headless Chromium 149, simulated mobile throttling and the restored demo session. Accessibility and Best Practices scored 100 on all five tabs in both languages.

| Tab | English performance | Arabic performance |
|---|---:|---:|
| Home | 99 | 100 |
| Invest | 100 | 97 |
| Payday | 100 | 94 |
| Payments | 99 | 97 |
| Profile | 100 | 100 |

Arabic Payday scored 85 on the first candidate pass and 86 on the rebuilt `6a99d96` control. Candidate reruns scored 93 and 94. Largest Contentful Paint stayed at 1.1 seconds. Total Blocking Time moved from 600ms on the first candidate pass to 320ms and 290ms on the reruns.

## Invest AI Studio

Use AI opens the Studio. The library, installed team, role and reply selectors, and each reply identify the agents as demo content in English and Arabic. Removing the active agent returns the selector to Invest AI. Earlier replies retain the name they were shown with. AI + Analyst Views keeps its separate chat and fictional analyst coverage.

The manual Chromium walkthrough installed, created, selected and removed agents at 390px. It checked the default speaker after removal, keyboard focus after Escape, the analyst consensus reply and the Earnings and Downgrades filters. Farah’s Arabic session confirmed the translated agent and reply labels on both paths at 320px. The team sheet and chat fit that width. The 219 tests, TypeScript, ESLint with zero warnings and production build passed. Mobile Lighthouse 13.7 scored 100 for Performance, Accessibility and Best Practices on Invest in both languages.

## UI polish and unified Invest AI Studio

The presenter presets seed the recurring budget for Arjun and Farah. The Starter Portfolio uses the same received-salary recommendation as the Money Profile and the monthly Grow shown in the demo is 200 dirhams for Arjun and 1,000 dirhams for Farah. The budget breakdown uses recurring expenses and the outlook shows dated cash flows. School fees already set aside stay excluded from the cash needed in the outlook.

The Studio opens on AI Team from the investing choices. The existing analyst route opens the same Studio on Analyst Views. Agent names and replies retain their localized demo labels, and the analyst panel retains its fictional-data disclosure. The adviser action opens a demo callback confirmation. The browser check also covered the localized Studio and Starter Portfolio at 390 px.
