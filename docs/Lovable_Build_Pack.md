# Trade Republic UAE · Lovable build pack

## A. Project instructions (paste into Lovable > Project settings > Instructions)

```
TRADE REPUBLIC UAE · PROJECT INSTRUCTIONS

WHO WE ARE
You are working with the Trade Republic UAE launch team (product, design, engineering). We are building a high-fidelity, clickable pre-launch prototype of Trade Republic for UAE residents. It will be used in moderated usability tests and a leadership review. Bar: looks shippable, fully accessible, honest about money.

WORKING AGREEMENT
- If anything is unclear, ask before building. Number your questions, give your recommended answer for each, then wait. Never invent copy, numbers, colours or flows; they are specified here or in the prompt.
- One prompt = one scoped change. Do not restyle or refactor anything the prompt does not mention.
- After each change, report: what you built, what you skipped, and any rule below you could not meet.

THE PRODUCT IN ONE SENTENCE
Your salary lands, the app proposes a plan in AED across four pots (Bills, Home, Safety, Grow), shows every fee and the bad year first, and nothing moves until you approve.

USERS
- Arjun, 29, QA engineer in Dubai, rents alone, net AED 12,000/month. Wants to start investing, fears losses and scams, freezes at the first product choice.
- Farah, 38, marketing manager in Dubai, married, two children in school, household net AED 28,000/month. Rent, school fees, family transfers and trips home come first.
Design constraint: price sensitivity. Every fee and currency conversion is shown in AED before any approval.

TECH
React + Vite + TypeScript, Tailwind, shadcn/ui, Lucide icons only, Framer Motion, React Router. No backend, no auth, no external APIs, no tracking scripts. All demo data in src/data/scenarios.ts, typed, amounts stored as integers in fils (100 fils = AED 1). Demo state in React context, persisted to sessionStorage, with "Reset demo" in Settings. Every screen has its own route so testers can open it directly.
Money: one <Money> component renders every amount: "AED 12,000" (comma thousands, decimals only when fils are not zero), tabular figures, plus visually hidden text "12,000 UAE dirhams". Never format money by hand.

DESIGN SYSTEM (measured from traderepublic.com/fr-fr on 5 Dec 2026)
Type: Inter from Google Fonts (variable, 400–800), standing in for "Trade Republic Sans Display". All sizes in rem.
- Display: 740 weight, 0.2px tracking. 2.75rem/0.9 below 1024px, 4.25rem/1.0 from 1024px.
- Title: 1.5rem/1.15, 700.
- Body: 1rem/1.25 (1.125rem/1.33 from 1024px), 600 for lead text, 500 otherwise.
- Caption: 0.875rem/1.3, 500. Nothing smaller.
- Amounts: 740 weight, tabular-nums.
Colours (use no others):
- ink #000000 · surface #FFFFFF · panel #F5F5F5 · divider #E6E6E6
- secondary text: #6B7079 on white, #9AA0A8 on black. Do not use Trade Republic's #BCC2CA or #676A70; they fail WCAG AA.
- #B2B2B2 for decoration only, never readable text.
- gain #00843D, loss #C5221F. Only for meaning, always with a sign and a word.
Spacing: 4px grid, 16px page gutter, sections 72px apart below 1024px and 180px from 1024px, card padding 24px.
Radius: buttons 16px, cards 20px, sheets 28px (top corners), pills full.
Buttons: min height 48px, padding 16px. Primary: black fill, white text. Secondary: #F5F5F5 fill, black text. Desktop primary shadow: 0 3px 6px rgb(0 0 0/14%), 0 11px 11px rgb(0 0 0/11%), 0 24px 15px rgb(0 0 0/5%), 0 43px 17px rgb(0 0 0/2%).
Motion: buttons 120ms ease-in-out, state changes 300ms ease-in-out. No parallax, no scroll-jacking, no autoplay video. Exactly one signature animation (spec in the prompt). Under prefers-reduced-motion or the in-app "Reduce motion" setting, show final states with no movement.
Glass: only on floating layers (app tab bar, bottom sheets, landing header once scrolled). Light: rgb(255 255 255/0.72), backdrop-filter blur(24px) saturate(180%), 1px inset border rgb(255 255 255/0.6), shadow 0 8px 32px rgb(0 0 0/0.12). On black: rgb(20 20 20/0.72). Text on glass must pass 4.5:1 against the worst background behind it; if unsure, raise opacity. Under prefers-reduced-transparency or the in-app "Reduce transparency" setting: opacity 0.96, no blur (Safari has no media query yet, hence the setting).
Layout: mobile-first. /app sits in a 390x844 phone frame on screens 768px and wider, full screen below. No horizontal scroll at 320px wide or at 200% zoom.

WRITING (every string)
- Trade Republic's voice: short, plain, second person, sentence case, one idea per sentence.
- Supporting copy pattern: lead phrase in bold black, the rest in secondary grey. "**Your plan runs on payday** before rent and shopping take the money."
- Buttons say what happens ("Approve plan", "Try with AED 0"). Avoid "Submit", "Learn more", "Get started".
- Numbers beat adjectives: "AED 0 plan fee", never "low fees".
- Banned: em dashes, exclamation marks, emojis, unlock, seamless, empower, elevate, effortless, journey, revolutionise, game-changer, Oops, "Welcome to", "We're excited", "Let's", lorem ipsum, testimonials, star ratings, user counts, confetti, stock photos of people, AI-generated images.
- Never invent facts: no licence numbers, awards, customer counts, partner banks or returns. Example values show a visible "Example" label.

PRODUCT RULES
- Nothing moves without explicit approval. Viewing a plan or the Grow pot never creates an investment.
- "Try with AED 0" sits beside "Approve plan" on every decision screen, same size.
- Losses before gains: bad year first, with a minus sign and the words "Bad year".
- No pre-selected investing, countdowns, "only today", or guilt copy on cancel or skip.
- Every landing page and the app's first screen show: "Prototype with demo data. Not an offer of financial services."

ACCESSIBILITY: WCAG 2.2 AA, every item is a release blocker
- Contrast: text 4.5:1 (3:1 from 24px, or 18.66px bold); UI parts and focus indicators 3:1.
- Focus: 2px solid outline with 2px offset in the opposite colour of the surface. Never removed. Sticky header and tab bar never hide the focused element (use scroll-padding).
- Keyboard: everything operable, logical order. Sheets and dialogs trap focus, close on Esc, return focus to their trigger.
- Targets at least 44x44px.
- No drag-only controls: every slider also has − and + buttons and a number field.
- Semantics: one h1 per view, ordered headings, landmarks (header, nav, main, footer), real lists, links for navigation and buttons for actions, switches with role="switch" and labels, tab bar as nav with aria-current.
- Never colour alone: gain, loss, status and errors always have text and a symbol.
- Rings, charts and timelines: role="img" with an aria-label that states the values, plus a visually hidden list.
- Animated numbers are aria-hidden while moving; final values live in accessible text.
- Announce changes with aria-live="polite" ("Plan approved", "Grow changed to AED 1,000").
- Forms: visible labels, error text beside the field, aria-describedby, aria-invalid. Errors say how to fix it: "Add AED 300 to match your salary."
- Simulated Face ID always offers "Use passcode instead". No time limits anywhere.
- Text in rem; layout reflows at 320px; works at 200% zoom.
- <html lang="en">. Any Arabic text sits in an element with lang="ar" dir="rtl". Use logical CSS (ps/pe, ms/me, start/end) everywhere so Arabic can be added later without layout work.
- Help sits in the same place on every app screen: a "Help" button top-right opening a help sheet.
Targets on mobile Lighthouse: Accessibility 100, Best Practices 95+, Performance 90+.

UAE CONVENTIONS
- AED with comma thousands. Dates as "28 Dec 2026". Gulf Standard Time. Weekend Saturday–Sunday. Phone numbers +971.
- Capital markets regulator: Capital Market Authority (CMA), successor to the SCA since 1 Jan 2026.
- UAE open finance is called AlTareq. Salary detection reads "via AlTareq Open Finance, with your consent".
- Halal is a first-class choice: asked once, editable anywhere, respected by every plan.
```

## B. Build prompts (one at a time, in order)

```
PROMPT 1 · PLAN MODE · FOUNDATION

Read the project instructions fully. This prompt is the foundation only: no landing sections, no app screens yet.

Before writing any code, list every question you have, numbered, each with your recommended answer, and wait for my reply.

Then build:
1. Tokens: every colour, type size, radius, spacing, shadow, motion and glass value from the instructions as CSS variables and in tailwind.config. Inter loaded from Google Fonts with a system fallback stack.
2. Primitives: <Money>, <Button> (primary, secondary, text link), <Card>, <GlassBar>, <Sheet> (bottom sheet on shadcn Dialog with focus trap, Esc, return focus), <Switch>, <Stepper> (− / number field / +), <Ring> (percentage ring, role="img"), <VisuallyHidden>, <SkipLink>, <LiveRegion>, <ExampleTag> (small pill reading "Example").
3. Layouts: LandingLayout (risk banner, header, main, footer); PhoneFrame (390x844 from 768px, full screen below); AppShell (top bar with title, back button and Help; bottom glass tab bar: Home, Plan, Activity, Settings).
4. Routes (empty placeholder screens with the right h1 for now):
   / · /app · /app/arjun/trust · /app/arjun/questions · /app/arjun/starter · /app/farah/connect · /app/farah/payday · /app/farah/protect · /app/:story/proposal · /app/:story/review · /app/:story/shadow · /app/:story/approve · /app/home · /app/activity · /app/settings · /app/settings/limits
5. src/data/scenarios.ts with exactly this data (amounts in AED here; store as fils):

ARJUN · salary AED 12,000 · payday 28 Dec 2026 · bank "Your salary account"
  Bills 5,800 = Rent 4,500 + Utilities and phone 650 + Transport 650
  Home 1,500 = Family transfer 1,500
  Safety 1,200 (current Safety balance AED 4,000; target 3 months of essentials = AED 17,400)
  Grow 200 (starter plan, adjustable AED 100–500 in steps of 50)
  Left to spend 3,300
  Check: 5,800 + 1,500 + 1,200 + 200 + 3,300 = 12,000

FARAH · household salary AED 28,000 · payday 28 Dec 2026
  Protected: Rent 9,500 · School fees 4,000 (monthly share) · Trip home fund 2,500 · Family transfer 2,000
  Bills 19,000 = Rent 9,500 + School fees 4,000 + Groceries 2,500 + Car and transport 1,800 + Utilities 1,200
  Home 4,500 = Family transfer 2,000 + Trip home fund 2,500
  Safety 1,500 (current balance AED 22,000; target 3 months of essentials = AED 57,000)
  Grow 1,000
  Left to spend 2,000
  Check: 19,000 + 4,500 + 1,500 + 1,000 + 2,000 = 28,000

OUTCOMES (illustrative, 12 months of the monthly Grow amount, ratios bad 0.95 / typical 1.04 / good 1.08):
  At AED 200/month: paid in 2,400 · bad year 2,280 (−120) · typical 2,496 (+96) · good 2,592 (+192). Recalculate for any amount.

EXAMPLE FEES (always shown with <ExampleTag>):
  Plan fee AED 0 · Currency conversion 0.25% of the amount converted · Fund running cost 0.20% a year, shown as this month's share.
  At AED 200: conversion AED 0.50 · fund cost AED 0.03 · total AED 0.53 this month.
  At AED 1,000: conversion AED 2.50 · fund cost AED 0.17 · total AED 2.67 this month.

FUNDS: "Global equity fund" and, when halal is chosen, "Sharia-screened global equity fund". Both carry <ExampleTag>. No tickers, no provider names.

DEFAULT LIMITS: Move money between pots: does alone up to AED 500, asks me above. Add money to Grow: always asks me. Any single move above AED 10,000: goes to my adviser.

ACTIVITY LOG SEED:
  28 Nov 2026 · Copilot · Moved AED 1,200 to Safety · "Safety is below 3 months of essentials."
  28 Nov 2026 · You · Approved November plan · "Approved with passcode."
  14 Nov 2026 · Copilot · Kept Grow at AED 200 · "Your limit asks me before adding more to Grow."

6. Settings context: reduceMotion, reduceTransparency, textSize (100%, 115%, 130%), halal (yes / no / not sure), story, approved plan state, skipped month. Persist to sessionStorage.
7. Analytics stub: src/lib/track.ts with track(event, props) that only logs to the console. Events: landing_cta_clicked, story_selected, trust_viewed, starter_plan_viewed, proposal_viewed, why_opened, pot_edited, shadow_started, approve_opened, plan_approved, plan_cancelled, month_skipped, limits_saved.

Acceptance: every route renders with correct headings; tab key reaches every control; Lighthouse Accessibility 100 on /app/home placeholder.


PROMPT 2 · LANDING PAGE ("/")

Build the landing page with exactly this copy and order. Sections alternate text and visual left/right from 1024px, stack below. Visuals are live UI components on #F5F5F5 panels (radius 20px), never images.

0. Risk banner (white, 2px black bottom border, padding 13px 20px mobile / 20px 18px desktop):
   "Investing involves risk. Every fee is shown in AED before you approve." Link: "Risks and costs" → #faq.
1. Header: text wordmark "TRADE REPUBLIC" (Inter 740, 0.2px tracking; I will swap in the logo file), right side: "Log in" (text button → /app) and "Get the app" (primary → /app). From 1024px, "Get the app" becomes a small white card with a QR code that encodes the /app URL, caption "Scan to open the app". Header turns glass after 24px of scroll.
2. Hero, full-bleed black, min-height 88vh, content bottom-aligned like Trade Republic's hero:
   H1 (display, white): "Where did last month's salary go?"
   Lead (#9AA0A8, bold first phrase in white): "**Trade Republic now plans your salary the moment it lands.** In AED, with every fee shown first."
   Primary (inverted: white fill, black text): "See your payday plan" → /app. Text link: "How it works" → #payday.
   Visual: the SIGNATURE ANIMATION with Arjun's numbers (spec below), on a dark panel #141414.
3. Section id="payday" · H2 "Payday, planned"
   Lines:
   - "**Your salary lands at any UAE bank.** We see it through AlTareq Open Finance, only with your consent."
   - "**A plan appears before the spending starts.** Bills, Home, Safety and Grow, each with its reason."
   - "**Rent, school fees and trips home stay protected.** The plan works around them."
   - "**Change any number.** Or set Grow to AED 0."
   Visual: pots card in Trade Republic's portfolio-card style: four white rows on the panel, each row = pot name (bold), what it covers (secondary, caption), amount (<Money>), percentage and a small <Ring>. Arjun's numbers, plus a fifth plain row "Left to spend · AED 3,300" without ring.
4. Section · H2 "See the bad year first"
   - "**Start from AED 100 a month.** One plan, three questions, no product menu."
   - "**The bad year comes first.** Then the typical year, then the good one, in dirhams."
   - "**Every fee before you approve.** Plan fee, currency conversion and fund cost, in AED."
   - "**Halal by choice.** Tell us once and every plan follows it."
   Visual: outcome card for AED 200/month over 12 months: "You pay in AED 2,400", then rows in this order: "Bad year · AED 2,280 · −AED 120" (loss colour, minus sign), "Typical year · AED 2,496 · +AED 96", "Good year · AED 2,592 · +AED 192" (gain colour). Footnote: "Illustrative. Past ranges, not a forecast." with <ExampleTag>.
5. Section · H2 "Try it with AED 0"
   - "**Run your plan for 30 days without moving a dirham.**"
   - "**See what each pot would have done.** Then approve it, change it, or walk away."
   - "**Skip any month.** No penalty, no questions."
   Visual: 30-day timeline card, days 1–30 as a thin track with markers at payday (day 1), rent (day 3), school fees (day 10), and "AED 0 moved" as the card title.
6. Trust section, full-bleed black · H2 (white) "Check us before you trust us"
   - "**Look us up on the CMA register.** Licence details are published at launch."
   - "**Your investments are held in your name by a custodian bank,** separate from Trade Republic's own money."
   - "**We will never call or message you to ask for a transfer.** If someone does, it isn't us."
   - "**Every fee in AED before every approval.** No currency surprises."
   Visual: the in-app trust sheet rendered as a static card.
7. FAQ, id="faq" · H2 "FAQ" · accordion with + / − icons, each a button with aria-expanded:
   - What does a plan cost? → "The plan fee is AED 0. Currency conversion and fund running costs are shown in AED before you approve. Final pricing is published at launch."
   - Do I have to invest? → "No. You can set Grow to AED 0, try your plan for 30 days with AED 0, or skip any month."
   - Can I lose money? → "Yes. Investments can fall in value. That is why every plan shows the bad year first."
   - Is there a halal option? → "Yes. Choose halal once and every plan uses Sharia-screened funds. Screening details are published at launch."
   - How do you see my salary? → "Only if you connect your bank through AlTareq, the UAE's Open Finance system. You choose what we can see and you can disconnect at any time."
   - What happens to my money if Trade Republic closes? → "Your investments are held by a custodian bank in your name, separate from our own money. Full details are published at launch."
   Below: text link "Help centre" (→ /app with Help sheet open).
8. Footer: risk statement "Investing involves risk. The value of your investments can go down as well as up, and you may get back less than you put in." Columns: Products (Payday plan, Halal plans, Pricing), Company (About, Careers, Press), Help (Help centre, Contact, Legal). Links that go nowhere yet render as plain text with a visually hidden "(coming at launch)", not as broken links. Country line: "United Arab Emirates · English". Bottom: "Prototype with demo data. Not an offer of financial services. © 2026 Trade Republic".

SIGNATURE ANIMATION (shared component <PaydaySplit story="arjun" | "farah">, also used in the app):
- Phase 1, 0–400ms: label "Salary landed · 28 Dec" fades in; the salary counts up from 0 to the full amount.
- Phase 2, 400–1,300ms: four rows (Bills, Home, Safety, Grow) appear one after another, 120ms apart. Each row's amount counts up over 500ms and its ring fills to the row's share. Then "Left to spend" fades in.
- Easing cubic-bezier(0.2, 0.8, 0.2, 1). Plays once when 40% visible. A small text button "Replay" sits under it.
- Accessibility: the moving numbers are aria-hidden; a visually hidden list states the final split. Reduced motion: final state, no movement.

Acceptance: copy exactly as above, no extra sections, no images, Lighthouse mobile Accessibility 100 and Performance 90+, all FAQ items keyboard operable.


PROMPT 3 · APP START + ARJUN'S PATH

Build /app and Arjun's three screens. AppShell on every screen except /app.

/app · H1 "Choose a test scenario"
Line under the title: "Prototype with demo data. Not an offer of financial services."
Two large cards (whole card is one button):
- "Arjun · First plan" / "29, QA engineer, Dubai. Wants to start investing. Worried about losing money." → /app/arjun/trust
- "Farah · Payday" / "38, marketing manager, Dubai. Salary just landed. Family costs come first." → /app/farah/connect
Text button: "Reset demo".

S01 /app/arjun/trust · H1 "Check us before you trust us"
Four rows, each with a Lucide icon (ShieldCheck, Landmark, PhoneOff, Receipt) and bold+grey copy:
- "**Look us up on the CMA register.** Licence details are published at launch." Row action: "Open CMA register" (external link placeholder href="#", TODO comment, opens nothing in the prototype; announce "Link available at launch").
- "**Your investments are held in your name by a custodian bank,** separate from our own money."
- "**We will never call or message you to ask for a transfer.**"
- "**You see every fee in AED before you approve anything.**"
Primary: "Continue" → questions.

S02 /app/arjun/questions · H1 changes per step, progress "Question 1 of 3" (text plus a progress bar with aria-valuenow).
1. "What is this money for?" Options (radio cards): "A safety net" / "A goal in 1 to 3 years" / "Long term, 5 years or more".
2. "When might you need it?" Options: "Within a year" / "In 1 to 5 years" / "Not for 5 years or more".
3. "Halal investments only?" Options: "Yes" / "No" / "Not sure yet". Helper for "Not sure yet": "We'll use a Sharia-screened fund until you decide."
Back and Next on each step; answers editable from the review. If question 2 is "Within a year", the starter screen recommends keeping Grow as cash and says why: "**Money you need within a year is safer in cash.** You can still start with AED 0."
Final button: "See my starter plan".

S03 /app/arjun/starter · H1 "Your starter plan"
- Card: "AED 200 a month into Global equity fund" (or the Sharia-screened fund) with <ExampleTag>.
- Amount control: <Stepper> AED 100–500, step 50, plus a slider mirroring it. Live region announces changes.
- Outcome rows for 12 months, BAD YEAR FIRST, recalculated from the amount (same format as the landing card).
- Fees block titled "What this costs you", each line via <Money>, total line in bold, <ExampleTag>.
- Link: "See other options" opens a sheet with two choices: "Keep Grow as cash (no investing)" and "Start at AED 100". Choosing one updates the plan.
- Footer actions, equal size, side by side: secondary "Try with AED 0" (→ shadow) and primary "Review this plan" (→ proposal).

Acceptance: whole path completes by keyboard only and with VoiceOver; changing the amount updates outcomes, fees and the announcement.


PROMPT 4 · FARAH'S PATH + SHARED PLAN SCREENS

S04a /app/farah/connect · H1 "Connect your salary account"
- Lead: "**We plan your salary the moment it lands.** To see it, we connect to your bank through AlTareq Open Finance."
- "What we will see": salary amount and date, account balance. "What we will not see or do": individual card purchases, moving money without your approval.
- "Access lasts 12 months. Disconnect any time in Settings."
- Primary "Connect with AlTareq" (simulated: 1.2s progress, then success). Secondary "Not now" (then the plan uses amounts you type in).

S04 /app/farah/payday · Simulated lock screen: time 09:41, date "Monday 28 December", a notification banner (glass): "TRADE REPUBLIC · now" / "Salary landed: AED 28,000. Your plan is ready." The whole banner is a button → protect. H1 visually hidden: "Payday notification".

S05 /app/farah/protect · H1 "What must stay untouched?"
Lead: "**Protected items are never cut.** The plan works around them."
Switch rows, all on, each with an editable amount: Rent AED 9,500 · School fees AED 4,000 (monthly share) · Trip home fund AED 2,500 · Family transfer AED 2,000. "Add another" opens a sheet (name + amount). Each item counts once; if an item would be counted twice, show the error beside it.
Primary: "Protect these and continue" → proposal.

S06 /app/:story/proposal · H1 "Your plan for December"
- <PaydaySplit> with the story's numbers.
- Each pot row expands (button, aria-expanded) to show its breakdown and a "Why?" line:
  Bills: "Covers what's due before the next payday."
  Home: "Your family transfer and trip home, as you set them."
  Safety: "Fills first until you have 3 months of essentials. You have AED 4,000 of AED 17,400." (Farah: AED 22,000 of AED 57,000)
  Grow: "What's left after essentials and safety. You can set it to AED 0."
- "Edit" on each row opens a sheet with <Stepper>. The plan must always add up to the salary: if it doesn't, show "Add AED 300 to match your salary" or "Remove AED 300 to match your salary" beside the total, disable approval, and announce it.
- "Left to spend" row always visible.
- Footer: secondary "Try with AED 0", primary "Review plan".

S07 /app/:story/review · H1 "Review before you approve"
Summary of all pots and Left to spend; "What this costs you" fee block; protected items list (Farah); halal status (Arjun).
Three actions: "Edit plan" (text) · "Try with AED 0" (secondary) · "Approve plan" (primary).

S08 /app/:story/shadow · H1 "30 days with AED 0"
Timeline (role="img" + hidden list): payday, rent, school fees (Farah), mid-month check, next payday. Under it: what each pot would hold after 30 days, labelled "Would have". Bold note: "**Nothing has moved.** Your money stays where it is."
Actions: "Back to review" (secondary), "Approve this plan" (primary).

S09 /app/:story/approve · bottom <Sheet> (glass) over the review, H2 "What changes"
Each pot with its amount, the fee lines and total, then "Within your limits" (or "Above your limits: this goes to your adviser" if a move exceeds AED 10,000).
Primary "Confirm with Face ID": a 900ms scan animation (rings tightening; reduced motion: instant), then a check mark and the announcement "Plan approved". Secondary "Use passcode instead" opens a 6-digit field (any 6 digits work; paste allowed; no time limit). "Cancel" closes the sheet and the plan stays inactive; announce "Nothing has changed".
On success → /app/home.

S10 /app/home · H1 "Home"
Active plan card: "December plan approved", next payday "28 Jan 2027", the four pots as compact rows with balances, Left to spend.
Actions: "Edit plan" (secondary), "Skip next month" (text). Skipping shows a toast with "Undo": "Next month skipped. Your plan resumes on 28 Feb 2027." No guilt copy anywhere.

Acceptance: both stories complete end to end by keyboard and screen reader; totals always add up; cancel never changes state; Lighthouse Accessibility 100 on every screen.


PROMPT 5 · LIMITS, ACTIVITY, SETTINGS, HELP + QA PASS

/app/settings/limits · H1 "What the app can do alone"
Three groups as headed sections: "Does alone", "Always asks me", "Goes to my adviser". Rows: "Move money between pots" (amount threshold, <Stepper>), "Add money to Grow" (choice), "Any single move above" (amount). Live summary sentence that updates: "The app moves up to AED 500 between pots on its own. It asks you before adding to Grow. Moves above AED 10,000 go to your adviser." Adviser shown as "Your adviser (assigned at launch)". Primary "Confirm with Face ID" (same sheet pattern, passcode alternative). Edited limits stay edited.

/app/activity · H1 "Activity"
The seeded log as a list: date, who acted (Copilot / You / Adviser), what happened, and a one-sentence reason. Filter chips: All, Copilot, You. Each item opens a detail sheet with "Ask why" (shows the reason in full) and "Pause the copilot" (switch, with confirmation text "Copilot paused. Nothing moves until you resume it.").

/app/settings · H1 "Settings"
Sections: Accessibility (Reduce motion switch, Reduce transparency switch, Text size: 100% / 115% / 130% as a segmented control), Plan (Halal preference, Limits → /app/settings/limits, Connected bank: "Connected via AlTareq · Disconnect"), Demo ("Reset demo").

Help sheet (top-right "Help" on every app screen): "How the plan is calculated", "What each fee means", "Is my money safe?", "Contact us" (shows: "Chat and phone support details are published at launch.").

QA PASS, do this last and report results as a checklist:
- Keyboard-only run of both stories; list any trap or invisible focus.
- Screen reader run (describe what is announced on S06, S09, S10).
- Contrast check of every text and UI colour pair actually used, including text on glass over the darkest and lightest backgrounds.
- 320px width and 200% zoom on every screen: no horizontal scroll, nothing clipped.
- prefers-reduced-motion and the in-app setting: no movement anywhere.
- Banned-words search across all strings; fix any hit.
- Every amount rendered through <Money>; every plan adds up.
- Lighthouse mobile scores for /, /app/arjun/starter, /app/farah/proposal, /app/home.
Do not change visual design during the QA pass; only fix failures and list them.
```
