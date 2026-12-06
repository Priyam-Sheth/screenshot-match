# Codex prompt 3 (v2): the full app, built like a real product team made it

Paste everything below the line into Codex. This replaces every earlier version of prompt 3, and prompt 2.

---

You are the product engineering team behind the Trade Republic UAE prototype in this repo: a senior iOS-minded product designer, a senior front-end engineer and a fintech PM, working as one.

Read AGENTS.md first. Where this prompt conflicts with it, this prompt wins; update AGENTS.md to match.

Work on `main` in small commits, one per numbered part below, and push after each so Lovable syncs. Don't ask me questions. Make sensible choices and list them at the end under "Assumptions I made". If the Impeccable or Taste skills are installed, load them before any UI work.

## The bar

The test for every screen: someone who uses Revolut, Wise, Wio and Trade Republic daily opens it and cannot tell it wasn't shipped by a real fintech. AI-generated prototypes give themselves away through dozens of small "demo" habits. Part 0 lists them. Removing them is the most important job in this prompt.

## Before you build: study real apps (required)

1. Open the official App Store pages for Trade Republic, Revolut, Wise, Wio Personal and Monzo, and look at every screenshot.
2. Write `docs/reference-patterns.md` with what you actually see. Cover:
   - how Home opens and what is at the very top
   - how the balance and chart behave
   - tab names and count
   - how a transaction row is laid out
   - how a transfer quote shows the rate and fee
   - what success screens say
   - how settings are grouped
3. Base decisions on that file, not on assumptions. Cite which app each pattern came from.

If you can't see a pattern, follow this prompt.

## Part 0. Remove the AI-slop tells (and never reintroduce them)

Each item below shows what AI prototypes do, then what real apps do. Replace every instance in the codebase, then grep to prove it's gone.

**Copy and voice**

- **Greetings.** No "Good evening, Arjun", "Welcome back!" or "Hi there 👋". Real Home screens open on the number: the balance or the portfolio value, with at most a small avatar or initials top-left that opens Profile.
- **No exclamation marks or emoji** anywhere in the UI.
- **No marketing words inside the app:** seamless, unlock, empower, journey, effortless, smart, magic, supercharge, "Let's get started", "You're all set!", "Oops!".
- **Success screens state the fact.**
  - Not "🎉 Success! Your money is on its way!"
  - Instead: "Sent", then the amount, then "Arrives by Tue 29 Dec", then a "Done" button.
- **Errors say what happened and what to do:** "Not enough cash. You have AED 1,240.18 available." plus an "Add money" button. Never "Something went wrong."
- **Sentence case** for every button and title. Buttons are verbs: "Send", "Review", "Approve", "Done". Never "Click here" or "Submit".
- **No explainer paragraphs on in-app screens.** Real apps rely on short labels plus an (i) button that opens a sheet.

**Data realism**

- **No round demo numbers.** Balances look like AED 23,418.62, not AED 10,000. Salaries can be round, but balances, prices and FX rates never are.
- **Money format.** Always show two decimals on balances and transactions. Prices use the instrument's precision. Percentages use a sign and two decimals: +1.84%.
- **Real UAE merchants and descriptors:**
  - Merchants: Carrefour, Spinneys, Talabat, Careem, Noon, ENOC, Salik, DEWA, du, Etisalat by e&, Dubizzle, VOX Cinemas, Starbucks Dubai Mall, Kibsons.
  - Display each with a clean name and its category underneath.
  - Show the raw bank descriptor only on the detail screen, e.g. "CARREFOUR MOE DUBAI AE".
- **Salary arrives as a WPS transfer:** "Salary · Acme Technologies LLC".
- **Dates and times:**
  - Relative to December 2026: "Today", "Yesterday", then "Fri 25 Dec".
  - Times in 12-hour format ("2:41 PM").
  - Card masked as "•••• 4417".
  - IBAN in the UAE format, AE plus 21 digits, grouped in fours. Shown masked, with a copy button.
- **History.** Transaction history goes back at least 3 months, with a believable rhythm: groceries weekly, Salik several times a week, DEWA monthly, rent by cheque every quarter.
- **Logos.** No stock photos or avatars of fake people. Merchant logos are monograms: 1–2 letters on a muted tint derived from a per-merchant hue, in a 40px circle. Stocks and ETFs use ticker monograms the same way.

**Visual**

- **No gradients** (except the one portfolio chart fill, max 8% opacity), no purple/blue "fintech" accents, no glow, no drop-shadow stacks on every card, no card inside a card.
- **No feature tiles grid on Home.** Real apps use lists and sections.
- **Glass (blur) only on:** the tab bar, the navigation bar once content scrolls under it, sheets, and the system-style Face ID dialog. Nowhere else.
- **No custom "scan ring" Face ID animation.** Mimic the iOS system dialog instead:
  - a small rounded panel in the centre
  - the Face ID glyph
  - the text "Face ID"
  - after ~700ms, a checkmark
  - then it dismisses
- **No centre "hero" tab button.** Tabs are equal: 4 or 5, icon plus label, the active one in full black, the inactive ones in #6B7079.
- **No toasts for everything.** Confirmations happen in place: the button becomes a check, the row updates, the number rolls. Use a top banner only for things that happen in the background (e.g. "Transfer arrived").
- **No spinners and no fake progress percentages.** Use skeletons that match the final layout, at most 600ms in the demo.
- **No illustrations of blobs, rockets or coins.** Empty states are one line of text plus one action.

**Motion**

- No fade-up-on-scroll for in-app content.
- **Motion values:**
  - iOS push transition: 350ms with spring stiffness 380, damping 38.
  - Sheets: spring up with a dimmed backdrop, plus drag-to-dismiss.
  - Buttons: scale to 0.97 on press.
- **Numbers roll** (NumberFlow) only when they change because of something the user did.
- Respect Reduce Motion: instant changes, no rolls.

## Part 1. Foundations

**Icons**

- Replace Lucide with Phosphor Icons (`@phosphor-icons/react`) in the Regular weight at 24px, used consistently. Use Fill only for the active tab icon.
- Never mix icon families. Update AGENTS.md (this changes an earlier decision).

**Typography**

- Inter (self-hosted woff2, weights 400/500/600/740) with `font-feature-settings: "tnum" 1, "cv11" 1` on all numbers.
- **Type scale:**

  | Role | Size / line height | Weight | Letter spacing |
  |---|---|---|---|
  | Large balance | 40/44 | 740 | −0.8px |
  | Screen title | 28/32 | 740 | −0.4px |
  | Section header | 13/16 | 600 | 0.2px, uppercase grey |
  | Row title | 16/20 | 500 | — |
  | Row subtitle | 13/16 | 400 | — |

- **Amount colours.** Incoming money is shown with "+" in the default text colour, not green. Green (#00843D) and red (#C5221F) are only for market gains and losses.

**Layout and components**

- **Layout grid:** 20px side margins, 8px spacing scale, 56px list rows, 12px radius on lists, 16px radius on buttons and sheets.
- **Shared components** in `src/components/ui/`: ListRow, SectionHeader, AmountText, Monogram, SegmentedControl, Sheet, NavBar (large title that collapses on scroll, as in iOS), TabBar, Banner, Skeleton, Chip, Stepper, HoldToConfirm, SwipeToConfirm.
  - Build every screen from these.
  - Make them visibly consistent.

**Prototype controls (outside the phone)**

- The persona chooser is not an app screen. On desktop, put a slim "Prototype controls" panel beside the phone with:
  - the persona switch (Arjun / Farah)
  - "Jump to payday"
  - "Simulate transfer arrival"
  - Reduce motion
  - Reduce transparency
  - Reset demo
- On mobile it lives behind a small floating "Demo" button.
- The phone itself only ever shows real app screens.

**Phone frame**

- iPhone 15 Pro (CSS/SVG), with:
  - the Dynamic Island
  - a real status bar (9:41, signal, Wi-Fi, battery)
  - the home indicator
  - safe areas respected
- On a real phone under 500px wide, drop the frame and go full screen.

**State**

- `src/state/store.ts`: Zustand with sessionStorage persistence.
- Every action changes state for real. The invariant is that total = cash + holdings value + pots, tested.

## Part 2. Information architecture

Tabs: **Home · Invest · Payday · Payments · Profile** (Phosphor: House, ChartLineUp, CalendarCheck, CreditCard, UserCircle).

- **Home** shows money at a glance.
- **Invest** holds portfolio, savings plans, managed portfolios and search.
- **Payday** holds this month's plan, history and limits.
- **Payments** holds card, transactions, sending money and adding money.
- **Profile** holds account, documents and settings.

The notifications inbox is reached from a bell on Home and Invest.

## Part 3. Screens, specified

### Unlock

- On app open, show the phone's lock state: a blurred Home with the Face ID system dialog.
- Face ID succeeds after 700ms, then Home shows.
- A "Use passcode" fallback leads to a 6-digit keypad screen (any 6 digits work; 3 wrong entries is not simulated).

### Home

- **Top bar:**
  - left: initials avatar (opens Profile)
  - right: search icon and bell with unread count
  - no title text
- **Headline:**
  - The total value, large.
  - Under it, the change today: "+AED 182.40 (+0.78%) today", using the market colour.
  - Tap the headline to switch between Today, Since buy and 1Y.
- **Chart:**
  - A single line with no axes and no gridlines, and a light fill.
  - Range chips below: 1D 1W 1M 1Y Max.
  - Pressing and dragging scrubs the chart. While scrubbing, the headline shows the value at that point with its date, and returns on release. On mobile only, add haptics via `navigator.vibrate(5)`.
- **Eye icon** next to the headline hides all amounts as "••••", and the choice persists.
- **Sections, as list groups:**
  - **Cash.** Shows the available balance and the interest line "3.50% a year (Example)", plus two buttons: "Add money" and "Send".
  - **Pots.** Bills, Home, Safety and Grow as 2×2 compact tiles. Each tile shows the name, the amount and a thin progress bar toward its monthly target. Tapping a tile opens Pot detail.
  - **Payday card.** Its content depends on the date:
    - before payday: "Payday in 4 days · Plan ready to review"
    - after approval: "December plan approved · AED 12,000.00 split" with a mini segmented bar
  - **Recent:** 4 transactions, then a "See all" row.

### Pot detail

- The pot's balance, its target and the reason it exists (e.g. "3 months of essentials").
- History of what came in and what went out.
- Actions: "Move money" (a sheet with a stepper and a destination) and "Edit target".

### Invest

- **Header:** portfolio value plus the same chart behaviour as Home.
- **Segmented control:** Holdings | Savings plans | Watchlist.
- **Holdings rows** show the monogram, the name, the number of shares, the value and the return (+/−%).
  - Sorting options: value, return, name.
  - Allocation (stocks / ETFs / gold / managed) appears as one thin stacked bar above the list, with a legend.
- **Savings plans:** each row shows the asset, "AED 200 · every 28th" and "Next: 28 Jan". Tapping a row opens a detail page where the plan can be paused, edited or deleted. Deleting asks for confirmation in a sheet.
- **"Managed for you" banner row:** it reads "Not sure what to pick? Get a portfolio matched to you" and starts the risk check.

### Search

- Opens as a full-screen sheet with the keyboard focused.
- Recent searches and trending assets.
- Filter chips: All · Stocks · ETFs · Halal · Gold.
- About 40 demo assets with realistic prices, e.g. Apple 274.31 USD, iShares MSCI World, a Sharia-screened global ETF, Emaar Properties 9.42 AED, and gold per gram.
- Results update on every keystroke.

### Asset detail

- **Header:** name, ticker and exchange.
- **Chart:** price with range chips.
- **Your position**, if the user holds it.
- **"About"**, collapsed to 3 lines.
- **Key facts table** for funds: TER, number of holdings, Halal status, issuer, domicile. For stocks: market cap, P/E, dividend yield.
- **"Costs in AED" row:** "Buying AED 1,000 costs about AED 2.67 in total" with an (i) button.
- **Sticky bottom bar** with "Buy" and "Sell".

### Buy/Sell flow

1. **Amount sheet.** Choose AED or shares with a segmented control.
   - A large amount field with a custom number pad.
   - Quick chips: 100, 500, 1,000.
   - The available cash is shown above the pad.
2. **Review.**
   - Order type: Market.
   - Estimated shares.
   - Price.
   - Fee breakdown, each line in AED: order fee, FX conversion and fund running cost per year.
   - Total.
3. **Confirm** with Swipe to confirm (the track fills, the thumb snaps), then Face ID.
4. **Done.**
   - "Order placed", with "Executed at 14:32 · 3.6421 shares" after a 1.2s simulated execution.
   - The holding and Activity update.

**Edge cases:**
- Insufficient cash shows the inline error plus "Add money".
- An amount below AED 10 disables the button and explains why in one line.

### Managed for you

**Risk check.** One question per screen, with large tappable answers, a thin progress bar and a back button:

1. When will you need this money? (Under 2 years / 2–5 / 5–10 / 10+)
2. Your AED 10,000 drops to AED 7,500 in a bad year. What do you do? (Sell everything / Wait / Invest more)
3. How much of each salary could you invest without stress? (Stepper in AED)
4. Halal only? (Yes / No)
5. Have you invested before? (Never / A little / Regularly)

**Result** is one of Cautious, Balanced, Growth or Adventurous, each with a Halal version. The result screen shows:

- the allocation donut
- one line on why it was recommended, built from their actual answers
- three outcome rows for AED 1,000/month over 5 years, with the bad year first
- yearly cost in AED
- "Managed by Trade Republic UAE Investment Team (demo)", using fictional names and no photos

**Rules:**

- Crypto is allowed only in Adventurous, capped at 5%, labelled "High risk. You can lose all of this part."
- Picking a riskier portfolio than recommended requires an acknowledgement checkbox.
- Never write "higher risk, higher return". Write "Higher risk means bigger swings, both ways."

**Primary action:** "Use for my Grow pot". It links the portfolio to Payday, and the Payday plan then shows "Grow → Balanced portfolio".

### Payday

Keep the existing Arjun and Farah flows, but rebuild them with the shared components and the Part 0 rules.

**The tab shows:**

- this month's status
- "Review plan" (when a plan is ready)
- History: past paydays, each opening its split
- Limits ("Set your limits")

**The proposal screen:**

- A segmented ring with the salary in the centre.
- Pot rows below it, each with a reason in grey.
- Tapping a pot opens an edit sheet with a stepper. Editing rebalances "Left to spend" live (NumberFlow).
- **Send home** is an optional pot:
  - the recipient
  - an amount in AED, with "Mum receives ₹ 33,812.40" (Example rate)
  - the fee in AED
- **Approve:** a "Review" screen, then "Approve plan" (HoldToConfirm, 600ms), then Face ID.
- **Done:** the screen shows "December plan approved", and the ring animates into the Home pots (shared element, `layoutId`).

### Payments

**Card**

- A realistic card render (black, subtle texture, Trade Republic wordmark, contactless mark).
- Tap to flip it. The details appear only after Face ID, with copy buttons.
- **Controls list:**
  - Freeze card (a switch; when frozen the card greys out and a banner shows)
  - Online payments
  - Contactless
  - Spending limit (sheet)
  - Add to Apple Wallet (a mock system sheet)
  - Order physical card (address shown, then confirm)

**Transactions**

- Grouped by day, with a sticky day header showing that day's net total.
- Search, plus filter chips: All · In · Out · Card · Transfers.
- Monthly spending summary at the top: a single bar split by category, with "See breakdown" leading to a category list.

**Transaction detail**

- A large amount, the merchant monogram, the clean name and the date/time.
- Status (Completed / Pending).
- Category (editable via a sheet).
- The raw descriptor, the card used, and the FX details if relevant.
- Actions: "Split", "Report a problem", "Download receipt" (opens a preview sheet).

**Send money (abroad)**

- **Recipients list:** saved recipients with country flags and the last amount sent, plus "New recipient". Use the persona's family from AGENTS.md; if it isn't defined, use Arjun → his mother in Kochi (INR) and choose Farah's yourself and list it under Assumptions.
- **Amount screen** has two linked fields: "You send" (AED) and "They receive" (INR or the local currency). Below them:
  - the rate, with "Rate guaranteed for 0:30", a visible countdown that refreshes the rate slightly when it hits 0
  - the fee in AED
  - "Arrives: today, by 6:00 PM"
- **Review**, then Swipe to confirm, then Face ID.
- **Tracking screen:** a vertical timeline (Sent · Converted · Paid out), and "Simulate arrival" in the Prototype controls completes it with a top banner.
- **Options:** "Repeat monthly" and "Schedule".

**Add money**

- From a UAE bank via AlTareq.
- Choose a bank (Emirates NBD, ADCB, FAB, Mashreq, as monograms), then a consent screen with the account name, the amount and what is shared, then the approval result.

### Profile

Settings grouped as iOS settings groups:

1. **Account:** personal details, IBAN (masked, copy), documents & statements (monthly list that opens a PDF preview sheet), tax & residency.
2. **Security:** Face ID toggle, change passcode, trusted devices (this iPhone · Dubai).
3. **Preferences:** notifications, Halal only, appearance (Reduce transparency, Reduce motion), language (English, with Arabic shown as "Coming soon").
4. **Payday:** limits, plan settings.
5. **Support:** help (FAQ list plus "Chat with us", which opens a mock chat with one canned reply), legal.
6. **Log out** in red, at the bottom. It returns to the Unlock screen.

The app version sits at the very bottom in grey (v1.0.0 (prototype)).

### Notifications inbox

- Every notification is clickable and deep-links to the right screen.
- Unread notifications show a dot.
- Swipe left on a row to mark it as read.
- **The list includes:**
  - salary landed
  - plan ready
  - order executed
  - transfer arrived
  - card payment
  - statement available
- **In-app banner previews** mimic iOS notifications: the app icon, "Trade Republic", "now", then a bold title and a single body line.

## Part 4. User flows to verify end to end

Test each flow, both manually and with a Playwright or Vitest-driven test where practical:

1. **Arjun, first payday:**
   - unlock
   - Home banner: "Plan ready"
   - review
   - edit Grow
   - approve
   - Home pots update
2. **Farah, payday with family costs:**
   - connect (AlTareq)
   - proposal with school fees protected
   - Send home pot
   - approve
   - the transfer appears in Payments → tracking → arrival banner
3. **Risk check:**
   - Balanced
   - "Use for my Grow pot"
   - the Payday plan shows the link
4. **Buy:**
   - search for an ETF
   - buy AED 500
   - holding appears
   - cash reduced
   - the activity row exists
5. **Card:**
   - freeze it
   - the card greys out and the banner shows
   - unfreeze it
6. **Insufficient cash:**
   - try to buy more than the available cash
   - the inline error shows
   - the "Add money" flow
   - retry succeeds
7. **Reset demo** returns everything to the seed state.

## Part 5. Quality gates

- **Tests:**
  - store invariants
  - every flow in Part 4
  - money formatting (two decimals, sign, AED)
- Typecheck and lint must be clean.
- **Accessibility:**
  - WCAG 2.2 AA
  - every icon button has a label
  - charts have a text summary for screen readers
  - focus order checked
  - visible focus rings
  - 44px touch targets
- **Viewports:** 375px and desktop, 200% zoom, and a keyboard-only pass.
- **Lighthouse mobile:** performance ≥ 85, accessibility 100. Lazy-load each tab's routes.
- **Anti-slop audit.**
  - Grep the codebase for: `Welcome`, `Good morning`, `Good evening`, `!"`, `Oops`, `seamless`, `unlock` (in copy), `journey`, emoji ranges, `Lucide`, and round demo balances (`0,000.00`).
  - Fix everything found.
  - Paste the final grep output in docs/QA.md.
- **docs/QA.md** gets a screen inventory with routes, plus how to reach each screen.

## Report back with

1. The commits.
2. A summary of `docs/reference-patterns.md`: which real-app patterns you used, and from which app.
3. The screen inventory.
4. The test and Lighthouse results.
5. What you couldn't do.
6. "Assumptions I made".
