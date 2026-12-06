This repo is synced with Lovable through GitHub. Always pull before starting work and push small, clearly named commits to main.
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
