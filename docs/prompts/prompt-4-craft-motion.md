# Codex prompt 4: craft, motion and realism pass

Paste everything below the line into Codex (same project). Before starting, save it as docs/prompts/prompt-4-craft-motion.md and commit it.

---

You are the same product team. Prompt 3 got the structure right; this pass makes it feel like a shipped, premium iOS app.

Read AGENTS.md, docs/reference-patterns.md and docs/QA.md first. Where this prompt conflicts with earlier ones, this prompt wins; update AGENTS.md. Commit and push after each part, and don't ask me questions. List any choices you made under "Assumptions I made". If the Impeccable or Taste skills are installed, use them.

## What a review of the live site found

1. **Wrong proportions.** The device stretches with the viewport instead of keeping iPhone proportions. On a 13-inch laptop the phone is short and wide, and everything inside it is oversized: the "Invest" title, the balance, and the segmented controls. It doesn't read as an iPhone.
2. **A visible black outline box around page titles** ("Payments", "Payday") after navigation. A programmatic focus ring is showing to mouse users.
3. **The prototype controls panel looks heavier than the app.** Its buttons are 24px bold.
4. **Placeholder feel.**
   - Letter circles stand in for stocks, merchants and the user ("AM", "K", "S").
   - The card is a list row, not a card.
   - The chart is a jagged random line with a flat grey fill.
5. **Nothing feels alive.** The chart can't be scrubbed, numbers don't move, there are no real sliders and no haptics, and transitions are plain.
6. **Big empty areas** at the top of Payday and Payments.

## Part 1. Render a true iPhone, scaled (fixes 1 and 6)

**Screen size and scaling**

- Lay out the app screen at the real iPhone 15 Pro logical size, 393 × 852 pt, inside a correctly proportioned frame: 19.5:9, about 55px corner radius at full size, titanium edge, Dynamic Island.
- Scale the whole device with a CSS `transform: scale()`. The scale is `min(1.3, (viewportHeight − 48px) / deviceHeight, (viewportWidth − panelWidth − 96px) / deviceWidth)`. This must work universally, on any screen and any browser window size: a small laptop, a large monitor, and a 1920×1080 projector, where the phone should fill most of the height. Recalculate on resize.
- Never stretch the device or change its aspect ratio. Inside, everything stays in iOS points.

**iOS type scale** (Inter standing in for SF Pro, sizes in pt at scale 1)

| Role | Size / line height | Weight | Notes |
|---|---|---|---|
| Large title | 34/41 | 740 | collapses to a 17pt inline title on scroll |
| Balance | 40/48 | 740 | tabular figures |
| Body | 17/22 | — | — |
| Secondary | 15/20 | — | — |
| Caption | 13/18 | — | — |
| Tab labels | 10 | 500 | — |

- Segmented controls are 32pt tall with 13pt labels.
- Primary buttons are 50pt tall with 17pt semibold labels.

**Layout**

- Fill every screen top to bottom with real content. Payday and Payments get the content from Parts 3 and 4.
- Remove dead top padding: the large title starts directly under the nav bar.
- **Desktop:** centre the device. The background is #F2F2F4, with very subtle grain (inline SVG noise at 3%) and a soft radial light behind the phone.
- **Prototype panel:**
  - compact: 280px wide, 13–15pt text
  - small 36pt buttons
  - an iOS-style segmented persona switch
  - native-looking switches
  - grouped like iOS settings
  - visually quieter than the phone
- **Under 500px wide:** full screen, no frame, and the panel moves behind a small "Demo" pill.

## Part 2. Focus and accessibility fix (fixes 2)

- After a route change, move focus to the page heading with `tabIndex={-1}` and `outline: none`.
- Show focus rings only via `:focus-visible` on interactive elements.
- Keep accessibility at 100 in Lighthouse.

## Part 3. Real logos and real objects (fixes 4)

**Logos**

- **Stocks, ETFs and merchants** use their real logos, as Trade Republic, Revolut and Wise do.
  - Download each logo once into `public/logos/` (SVG preferred, otherwise PNG at least 128px).
  - Source them from the company's official press or brand page, Wikimedia Commons, or Simple Icons (CC0).
  - Don't hotlink, and don't redraw or recolour logos.
  - Render them in a 40pt circle (stocks: white background with a hairline border; merchants: as the brand presents it).
- **Coverage:** every asset in Search, every holding, and these merchants: Carrefour, Spinneys, Talabat, Careem, Noon, ENOC, Salik, DEWA, du, e&, Kibsons, Starbucks, VOX Cinemas, Dubizzle, plus Emirates NBD, ADCB, FAB and Mashreq in Add money.
- **Fallback:** keep the monogram only if a logo genuinely can't be found, and list those cases.
- **Licensing note:** these logos identify real companies in a non-commercial student prototype. Add a line to the Legal screen saying that trademarks belong to their owners.

**User avatar**

- Initials stay; this is what real banks do without a photo. Use a neutral #E9E9EC circle with black initials, not a green tint.

**The card**

- Payments opens with a real card render at the top, 85.6:54 ratio, about 330pt wide:
  - matte black, a very fine brushed-metal texture (generated with Codex image generation `$imagegen`, art direction: black anodised metal, soft studio light, no text, no logos), the Trade Republic wordmark, the contactless glyph, "•••• 4417" and the Visa mark
  - pointer or gyro tilt up to 8° with a moving specular highlight
  - tap to flip it
  - frozen state: a frost overlay and desaturation
- Below the card: the controls row (Freeze · Details · Limits · Wallet) as round 56pt icon buttons with labels, then the transactions preview.

**App icon**

- Generate the Trade Republic UAE app icon with `$imagegen`: the black squircle with the white Trade Republic mark, no extra decoration, exported at 1024px.
- Use it in notification banners, the launch screen (Part 6) and the favicon.

## Part 4. Charts that feel like Trade Republic (fixes 4 and 5)

Replace the chart with a custom SVG chart built with `d3-shape` and `d3-scale`. No heavy chart library.

**Data**

- Generate realistic series from a seeded geometric Brownian motion, with volatility that fits each asset.
- **1D** is intraday: 5-minute points during market hours, with a dashed "previous close" reference line, as Trade Republic shows it.
- 1W, 1M, 1Y and Max are daily or weekly points, with real-looking drawdowns. No sawtooth.

**Look**

- Smooth monotone curve, 2pt stroke.
- Stroke colour follows the period's direction: gain #00843D, loss #C5221F, flat black.
- Very light gradient fill from the line colour at 10% to 0%.

**Interaction**

- Press and drag to scrub: a vertical hairline plus a dot. The headline number and its change update live via NumberFlow, and the date and time show above the chart.
- Light haptic tick each time the scrub crosses a day or hour boundary. Release returns the headline with a spring.
- Switching range morphs the line (interpolate the path, 350ms) rather than redrawing.

**Live prices**

- On the 1D view, prices tick every 4–6 seconds (small random step), the last point extends, and the headline balance updates via NumberFlow. Real Trade Republic does this during market hours.
- Pause the ticking when Reduce Motion is on or the tab is hidden.

**Small charts and accessibility**

- Sparklines (40×16pt) in holding rows and watchlist rows.
- Each chart has an accessible text summary.

## Part 5. Motion and feel (fixes 5)

Install `motion` (Framer Motion, already present), `@number-flow/react` and `vaul` (iOS-style draggable sheets).

**Navigation**

- Push and pop slide at 350ms (spring stiffness 380, damping 38) with a parallax of the previous screen (−30%) and a dimmed shadow edge. Swipe from the left edge to go back on touch.
- Switching tabs is instant, like iOS (no slide).
- The large title collapses into the nav bar as you scroll, and the nav bar gains blur only once content is under it.
- **Shared elements** (`layoutId`):
  - a holding row's logo, name and price travel into the Asset detail header
  - a pot tile expands into Pot detail
  - the payday ring flies into the Home "Set aside" section after approval

**Sheets** (Vaul everywhere)

- Detents (medium/large), drag to dismiss and rubber banding.
- The background scales to 0.94 with rounded corners, as in iOS.

**Numbers**

- Every money value that changes because of a user action or a live tick rolls with NumberFlow, using tabular figures.

**Haptics**

- One `haptic(type)` helper:
  - iOS Safari: use the `<input type="checkbox" switch>` toggle technique (or the `ios-haptics` package if it is available)
  - Android: `navigator.vibrate(5–12ms)`
  - otherwise: nothing
- **Fire on:**
  - slider detents
  - segmented control changes
  - swipe-to-confirm completion
  - hold-to-confirm completion
  - Face ID success
  - pull-to-refresh threshold
  - chart scrub boundaries
  - number-pad taps

**Real controls**

- **Amount slider** (Grow amount, risk check stepper, spending limit):
  - a custom track with detents at meaningful values (AED 100, 200, 500, 1,000)
  - a haptic at each detent
  - the value rolls above the thumb
  - full keyboard support
  - Radix Slider underneath for accessibility
- **Number pad** (Buy, Send): iOS-style keys with a pressed state, backspace with long-press repeat, and a shake plus haptic when the amount exceeds available cash.
- **Swipe to confirm:** the thumb follows the finger with resistance, the track fills, it snaps back if released early, and on completion it morphs into a check.
- **Hold to confirm:** a ring fills around the button over 600ms, with haptic and a check on completion.
- **Pull to refresh** on Home and Invest: an iOS-style refresh with rubber band.
- **Swipe actions on rows:** transactions (Split, Category) and notifications (Mark read).
- **Tab bar:** the selected icon switches from Regular to Fill with a small 120ms scale bounce.

**Success moments**

- An animated check draws itself (SVG stroke, 400ms), the amount rolls in, and haptic success fires.
- No confetti.

**Reduced motion**

- With Reduce Motion on, everything above becomes instant crossfades or instant states, and the live ticking stops.

## Part 6. App launch from the landing page

- The landing page's "Open the app" (and the header app link) runs this sequence:
  1. The page content fades.
  2. The device glides to centre and shows an iOS home screen: wallpaper (generate an abstract dusk gradient with `$imagegen`, no objects or text), 8 neutral generic app icons drawn as simple shapes (no real brands), and the Trade Republic icon in the dock.
  3. The Trade Republic icon is tapped and expands to full screen, as an iOS app opens.
  4. A black launch screen with the wordmark shows for about 0.8 seconds.
  5. The Face ID system dialog appears.
  6. Home appears.
- **Timing:** under 2.5 seconds total. Play it once per session; direct visits to /app skip to Face ID. With Reduce Motion, jump straight in.

## Part 7. Plan model clean-up (small, but do it now)

- **Rename:** the payday split is "your payday plan" and its lines are "parts". The word "pots" is used only for money set aside inside the account: Bills and Safety.
- **Merge Home and Send home into one part called "Family".**
  - It is a real transfer to the saved recipient.
  - It shows the fee in AED and the amount the recipient gets.
  - It appears in Payments → Transfers after approval.
- **Grow** becomes investment into the linked portfolio. It shows in Invest, not as a pot.
- **Home screen summary under the chart:** three rows, which must add up to the total.
  - Available to spend
  - Set aside (Bills + Safety pots)
  - Investments
- Update the store, the copy, the tests and the invariants.

## Part 7b. Generated imagery: your call, within rules

Beyond the card texture, app icon and wallpaper above, you decide where generated images (`$imagegen`) would clearly raise the quality of the app.

**Good candidates:**
- the Day-30 recap artwork
- the empty-state background for a new watchlist
- the Managed-for-you result header
- statement/PDF preview covers
- the notification app icon

**Rules for every image:**
- **One art direction everywhere:** black, white and warm dusk tones, soft studio light, calm, premium.
- **No faces or identifiable people, no text inside images, no fake brand logos,** and no cartoon illustrations (blobs, rockets, coins).
- **File format:** WebP or AVIF, under 150 KB, with alt text, or `alt=""` if purely decorative.
- **Location:** store the image in `src/assets/generated/` with its prompt in `src/assets/generated/prompts.md`. This is written by you automatically, not a manual log for me.
- **The bar:** if an image doesn't clearly beat a clean UI-only version in your self-review (Part 7c), don't ship it.

## Part 7c. Self-review loop (run it, don't ask me)

After each part, and again at the end, review your own work the way a demanding design lead would, then improve it, without waiting for me.

1. **Capture.** Use Playwright to screenshot every screen you touched at 1280×800, 1920×1080 and 390×844. Record short videos of key interactions: the chart scrub, a sheet drag, swipe-to-confirm, and the launch sequence.
2. **Look at them yourself** and score each screen 1–5 on these points:
   - iPhone realism (proportions, type sizes, spacing)
   - hierarchy (what you see first)
   - alignment and spacing consistency
   - motion quality (smooth, purposeful, not decorative)
   - realism of data and logos
   - anti-slop rules (prompt 3, Part 0)
   - accessibility
3. **Compare** each screen side by side with the matching App Store reference in `docs/reference-patterns.md`, and write one sentence per screen on the biggest gap.
4. **Fix** everything scored below 4. Then capture and score again. Repeat up to 3 rounds per part, or until every score is 4 or higher.
5. **Make the learning permanent.** Append each lesson as a short rule to a "Lessons learned" section in AGENTS.md (e.g. "Never show focus rings on headings for mouse users"). Future sessions start from these rules, so the same mistake never comes back.
6. **Keep the scores and fixes** in `docs/design-review.md`: the final scores per screen, what you changed, and what still isn't 5 and why.

## Part 8. Quality gates

- All tests pass, including the new ones: haptic helper no-ops safely, chart scrub values, slider detents, and the plan model invariants.
- Lighthouse mobile ≥ 90 on every tab, accessibility 100. NumberFlow, Vaul and the charts must not push the initial JS over budget; lazy-load per tab.
- **Screenshots in docs/QA.md:**
  - every tab at 1280×800, at 1920×1080 (projector) and at 390×844 (phone)
  - the card, a sheet and a scrubbed chart
- **Re-run the anti-slop grep** from prompt 3 and keep it clean.

## Report back with

1. Commits.
2. Before and after screenshots list, plus the final design-review scores per screen and the new Lessons learned.
3. Logo sources and fallbacks.
4. Lighthouse.
5. What you couldn't do.
6. Assumptions I made.
