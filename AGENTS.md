This repo is synced with Lovable through GitHub. Always pull before starting work and push small, clearly named commits to main.
TRADE REPUBLIC UAE · PROJECT INSTRUCTIONS

WHO WE ARE
You are working with the Trade Republic UAE launch team (product, design, engineering). We are building a high-fidelity, clickable pre-launch prototype of Trade Republic for UAE residents. It will be used in moderated usability tests and a leadership review. Bar: looks shippable, fully accessible, honest about money.

WORKING AGREEMENT
- Follow docs/prompts/prompt-8-final-polish.md for the presentation polish, visual checks and performance gates.
- Follow docs/prompts/prompt-5-made-for-uae.md for UAE localisation and the month demo. Use docs/prompts/prompt-4-craft-motion.md for the underlying craft and motion system. Record decisions in docs/design-review.md.
- Make one commit per numbered part and push it to main after verification.
- After each change, report: what you built, what you skipped, and any rule below you could not meet.

THE PRODUCT IN ONE SENTENCE
Your salary lands, the app proposes a payday plan in AED across four parts (Bills, Family, Safety, Grow), shows every fee and the bad year first, and nothing moves until you approve. Bills and Safety are set aside in pots, Family goes to a saved recipient, and Grow funds the linked portfolio.

USERS
- Arjun Menon, Indian, born 1997, QA engineer in Dubai, rents alone, net AED 12,000/month. Wants to start investing, fears losses and scams, freezes at the first product choice.
- Farah Khan, Pakistani, born 1988, marketing manager in Dubai, married, two children in school, household net AED 28,000/month. Rent, school fees, family transfers and trips home come first.
Design constraint: price sensitivity. Every fee and currency conversion is shown in AED before any approval.

TECH
React + Vite + TypeScript, Tailwind, shadcn/Radix, Phosphor at Regular 24px, Framer Motion, TanStack Router, and Zustand persisted to sessionStorage in src/state/store.ts. Phosphor Fill marks the active tab. The app is a local simulation with no backend, live authentication, external APIs, or tracking. Demo amounts are integers in fils. Give each screen a direct URL.
Money: AmountText and Money show the official dirham sign with two decimals, tabular figures and a screen-reader amount. Keep AED for legal and fee copy, statements and PDFs. Use NumberFlow for user-caused changes and render final values immediately with Reduce Motion.

DESIGN SYSTEM
- Self-hosted Inter. Balance 40/48 and large title 34/41 at 740. Inline title 17, body 17/22, secondary 15/20, caption 13/18 and tab labels at weight 500. Captions and tab labels render at 11 px or above inside the scaled device. Use tnum and cv11 for numbers.
- Black, white, #F5F5F5 panels, #E6E6E6 dividers, #6B7079 secondary text. Green #00843D and red #C5221F are reserved for market movement. Incoming payments keep the default text colour and add a plus sign. Use local, attributed company marks and neutral user initials. Use a monogram only when an original company mark is unavailable.
- 20px margins, 8px spacing scale, 56px list rows, 12px list radius, 16px buttons and sheets. At least 44px per target.
- Use iOS-style push transitions (350ms, spring 380/38), spring-up sheets, and 0.97 button press scale. Glass is reserved for the scrolled navbar, tab bar, sheets, and Face ID. The iPhone 15 Pro frame disappears below 500px.
- Presenter controls stay beside the phone on desktop and behind the right-edge handle on mobile. Tabs are Home, Invest, Payday, Payments, Profile.

WRITING (every string)
- Trade Republic's voice: short, plain, second person, sentence case, one idea per sentence.
- Keep in-app copy to short labels. Open a sheet for context. Use a statement of fact on confirmations and a next action on errors.
- Buttons say what happens ("Approve plan", "Try with AED 0"). Avoid "Submit", "Learn more", "Get started".
- Numbers beat adjectives: "AED 0 plan fee", never "low fees".
- Banned: em dashes, exclamation marks, emojis, unlock, seamless, empower, elevate, effortless, journey, revolutionise, game-changer, Oops, "Welcome to", "We're excited", "Let's", lorem ipsum, testimonials, star ratings, user counts, confetti and stock photos of people. Generated textures and wallpaper follow the active brief and live with their prompts.
- Never invent facts: no licence numbers, awards, customer counts, partner banks or returns. Example values show a visible "Example" label.

PRODUCT RULES
- Nothing moves without explicit approval. Viewing a plan or the Invest tab never creates an investment. Approval applies the Family transfer and Grow contribution once.
- The payday preview remains read-only. Use deliberate Hold to confirm or Swipe to confirm and simulated Face ID for money movement.
- Losses before gains: bad year first, with a minus sign and the words "Bad year".
- No pre-selected investing, sales countdowns, or guilt copy. A transfer quote expires after 30 seconds and refreshes without blocking review.
- Every landing page and the app's first screen show: "Prototype with demo data. Not an offer of financial services."

ACCESSIBILITY: WCAG 2.2 AA, every item is a release blocker
- Contrast: text 4.5:1 (3:1 from 24px, or 18.66px bold); UI parts and focus indicators 3:1.
- Focus: use a 2px solid :focus-visible outline with 2px offset on interactive elements. Move route focus to the heading without an outline. Sticky header and tab bar never hide focused controls.
- Keyboard: everything operable, logical order. Sheets and dialogs trap focus, close on Esc, return focus to their trigger.
- Targets at least 44x44px.
- No drag-only controls: every slider also has − and + buttons and a number field.
- Semantics: one h1 per view, ordered headings, landmarks (header, nav, main, footer), real lists, links for navigation and buttons for actions, switches with role="switch" and labels, tab bar as nav with aria-current.
- Never colour alone: gain, loss, status and errors always have text and a symbol.
- Rings, charts and timelines: role="img" with an aria-label that states the values, plus a visually hidden list.
- Animated numbers are aria-hidden while moving; final values live in accessible text.
- Announce changes with aria-live="polite" ("Plan approved", "Grow changed to AED 1,000").
- Forms: visible labels, error text beside the field, aria-describedby, aria-invalid. Errors say how to fix it: "Add AED 300 to match your salary."
- Simulated Face ID offers a six-digit passcode alternative. Approval itself has no time limit.
- Text in rem; layout reflows at 320px; works at 200% zoom.
- Keep <html lang="en"> for the landing page. Set lang and dir on the app shell and its portalled dialogs. Use logical CSS. Keep chart time, logos, card numbers, IBANs and currency runs left to right.
- Support sits in Profile. Home and Invest link to the notification inbox.
Targets on mobile Lighthouse: Accessibility 100, Best Practices 95+, Performance 90+ on all five tabs.

UAE CONVENTIONS
- AED with comma thousands. Dates as Today, Yesterday, then weekday and date. Times are 12-hour. Gulf Standard Time. Weekend Saturday–Sunday. Phone numbers +971.
- Capital markets regulator: Capital Market Authority (CMA), successor to the SCA since 1 Jan 2026.
- UAE open finance is called AlTareq. Salary detection reads "via AlTareq Open Finance, with your consent".
- Halal is a first-class choice: asked once, editable anywhere, respected by every plan.

## Lessons learned

- Keep Money Profile recommendations apart from signed plans and settled balances. Save the selected mix with the signature, and ask before using a new observation to update a draft.
- Keep the bilingual outcome copy on the lazy profile path. Give the input the full card’s hit area, and use the read-out of the bad year and the typical value as part of the radio’s accessible name.
- Link a lower-salary notice to the revised Payday preview. Use the persona’s expected salary when an older session has no salary baseline, and keep scheduled pots unchanged until the user signs again.
- When Lighthouse’s host benchmark drops, rerun an unchanged control with the same browser flags and compare blocking time alongside first paint and layout shift. Keep the release score gate open until the release build meets it.
- Keep the unsigned spending reminder separate from the approved-plan budget notification. Review event identity as well as visible copy when adding a fallback state to the replay.
- Review the three narrow widths in Chromium and WebKit. Give the actual control a 44 px hit area, and render the back of a card only while authenticated details are open.
- Give a near-viewport-height photograph its own column width. Use the projected phone’s bounds for the opening transition. Verify that the real screen edges stay visible at the narrowest crop.
- Keep the Payments summary and spending detail on the same settled, dated transactions. Test long currency runs at 360 px, and check original logos at 2× on their actual surface.
- Compute the Payday fee receipt from the same totals as the cash debit. Place yearly fund costs outside the charged total, and show a reminder when a dated payment is due and the pot cannot cover it.
- Mount the first launch frame with the click and start its exit timer once the frame can render. Give the backdrop a colour while the wallpaper decodes. Keep the official UAE PASS mark separate from Trade Republic account details.
- Wait for persisted preferences before selecting a persona on direct app routes. Keep a single illustrative note with each set of example figures and reserve per-number markers for the FX rate and quoted gold price.
- Use Prompt 7’s six photo-led landing sections, calculator, settled amounts and independent prototype disclosures with the revisions in Prompt 8. Preserve existing approval rules.
- Measure each route in the restored session language. Prewarm the Arabic resources and keep the default-language shell hidden until the Arabic shell is ready.
- Keep presenter controls and transfer forms off the app tab startup path. Give the first-screen card texture high fetch priority.
- Start simulated price updates after the first paint in idle time. Suspend chart ticks off screen and with Reduce Motion.
- Keep the presenter handle's physical position in RTL and mirror the sheet's content. Give the 6 px tab a 44 px hit area and use the same accessible drawer for a tap or an inward swipe.
- Filter date chips by the active persona. Preserve the full replay calendar for ledger and history checks.
- Size the desktop phone from the viewport before hydration. Keep the 393 × 852 inner screen, cap the scale at 1.3, and keep stage panels out of the phone's scroll area.
- Derive the Home status from the dated ledger. Show a scheduled payment as paid only after settlement, and copy only the debit account's masked IBAN from Home.
- Keep the market chart and its scrub controls on Invest. Give Home a separate sparkline and keep its headline balance equal to spending cash, all pots and investments.
- Reuse a row icon when there is no company mark. Use the saved Family recipient’s flag, and derive notification icons from ledger and route identifiers before translating their text.
- Keep the bilingual landing server-rendered. Use anchor and app links with real destinations so navigation works before the page hydrates.
- Give the landing its own hydration entry. Verify both the landing request list and the production app handoff after splitting client bundles.
- Reserve the phone screen’s geometry in CSS, preload the responsive hero AVIF, and keep later photos at low fetch priority. Measure layout shift again after changing off-screen rendering.
- Render public landing amounts at their settled value. Keep the displayed number and its accessible equivalent in sync when calculator inputs change.
- Keep the initial phone still in the page markup. Load the alternate near the viewport and wait for it to load before changing opacity. Suspend the loop when the display leaves the viewport or the document hides.
- Sample section contrast at the fixed frame’s reading line. Keep each QR destination on a genuine link and reserve its dimensions before loading the code.
- Check the responsive hero on a full screenshot. Give its text and phone explicit columns so shared CSS cannot silently move the phone below the fold.
- Carry calculator input into an unsigned demo draft. Preserve posted or signed plans, and verify a cited figure against the source population before publishing it.
- Label roadmap features and required approvals as such. Avoid implying that an independent prototype has applied for a licence, arranged custody or announced a release date.
- Share the landing disclosure between the calculator and footer. Keep source scope next to each statistic and move photographer credits into the footer.
- Capture app states through the dated demo controls. Warm the story crops near the viewport so the pinned phone does not flash on its chapter change.
- Check the destination screen itself before capturing. A route change can finish while the previous screen or Face ID still covers the new view. Recheck source-text contrast on tinted panels.
- Share the chart geometry and the card face between the app and landing. Load chart code near the chart, and keep the three card materials independent of the lettering.
- Put the fee period beside the amount. Show the same period on every line that contributes to an estimated total.
- Reserve the QR’s dimensions before its code loads. Give the caption the same link as the code.
- Give each locale a pre-rendered document, and carry the reader’s section fragment between them. Set the deployed origin before enabling indexing.
- Use credited, licensed photography for people, hands and places. Present people only as lifestyle subjects. Generated images are limited to backgrounds and materials.
- Match screen or card geometry to the source photograph. Give team replacements a separate preview until their display corners are measured. Remove presenter controls at capture time.
- Fit the longest heading at the smallest two-column viewport as well as on desktop. Keep the hero and product photography directional without mirroring the photographed subjects.
- Keep account providers in the app route, share viewport observers, and cache the official glyph on content-heavy pages. Leave public app links usable before the landing becomes interactive.
- For pre-rendered calculators, enable inputs when their handlers are ready so the shopper keeps the first edit. Preserve explicit URL fragments when switching languages.
- Keep the official dirham vector physically before the Western digits in one left-to-right bidi isolate. Keep accounting exports available with the currency code.
- Scope chart and control SVG sizing to their own artwork. A currency glyph inside a chart label or button needs to size against its digits.
- Load IBM Plex Sans Arabic and the Arabic dictionary on selection. Test RTL swipe coordinates and CSS together, and keep navigation selectors independent of translated labels.
- Keep UAE PASS consent and verified details in the local prototype. Reuse the salary fixture’s employer and keep all identity numbers masked. Avoid a view transition from the empty app entry route so the first onboarding action is available immediately.
- Use Gulf Standard Time and a shared Friday cut-off for transfer quotes and tracking. Keep Gregorian dates primary, add Umm al-Qura dates through Intl, and enable the Islamic cash example only through the Halal investing setting.
- Drive the demo with one date. Replay dated ledger events in order, keep salary posting idempotent, and keep preferences when restoring earlier balances.
- Put rent and school-fee contributions inside Bills. Keep fees visible outside the five plan parts. A scheduled payment draws only from its designated pot, and the ledger retains the source and clearance date.
- Keep pre-approval separate from ledger state. Recheck the received salary and limits on payday. A lower salary holds the signed plan and uses Spend first when suggesting a revised split.
- Build the monthly recap from settled entries and the original approval dates. Keep playback optional and hide amounts every time the share view opens.
- Calculate spending pace from settled card activity and the approved Spend allocation. Compare the same number of days in each pay cycle, and mirror the fill and tick together.
- Keep a skipped contribution with its approved month and restore it only in the following draft. Reserve drawer heading space on the logical end so Arabic titles clear the close button.
- Keep Aani requests separate from settled transaction history. Allocate odd fils deterministically, and resolve demo QR data only against the seeded contact list.
- Keep gold quotes stable during approval. Store weight precisely, round it for display, and record spread separately from the investment so balances and Payday allocations reconcile.
- Keep metal textures separate from card lettering. Give the preview a keyboard and swipe path, and keep each account’s active finish and masked number consistent after reload.
- Prefill Zakat from disjoint ledger balances so gold is counted once. Keep the disclaimer in view with the results, and freeze the set-aside quote while the user confirms the due date.
- Prepare the recap PNG from the current privacy setting before opening the native share sheet. Treat a global hidden-amount setting as private in exports too.
- Audit the app in its restored language. Animate deliberate language changes after startup, and keep the Aani form and QR decoder off the Payments startup path.

- Give the desktop iPhone a fixed 393 × 852 logical screen. Scale the bezel and screen together with a transform, and give the browser layout a footprint to match.
- Style the Prototype controls separately so their type and spacing do not compete with the phone.
- Use a programmatically focusable heading for route announcements. Keep the visible focus outline on interactive controls.
- Record each original logo source with its local asset. Keep the card number and controls in accessible HTML above the card texture.
- Keep the visual curve and the scrub values on the same deterministic price series. Pause simulated ticks when the tab is hidden or motion is reduced.
- Keep mobile demo controls clear of sticky trade actions.
- Keep keyboard, pointer and touch paths to each money action. Use one haptic helper and treat missing device feedback as a normal browser state.
- Keep drawer headings, detents and close actions within an accessible modal. Return focus to the trigger after dismissal.
- Keep launch choreography under 2.5 seconds, play it once per session, and bypass it for reduced motion and direct app visits.
- Keep account balances separate from plan parts. Home must reconcile cash, Bills and Safety, and investments. Family and its fee leave the account on approval.
- Animate a snapshot of the old route so the app has only one live set of controls and headings during a transition.
- Deliver meaningful first-paint values as text. Load number animation and drawer code when the value changes or the drawer opens.
- Report the Lighthouse settings and results for each tab so the performance gate remains measurable.
