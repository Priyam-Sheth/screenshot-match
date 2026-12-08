# Codex prompt 8: the final polish pass (app + landing)

Paste everything below the line into Codex (same project).

---

You are the same team. This is the **final polish pass before our presentation**. No new features. Everything here makes what exists faster, clearer, more alive and flawless.

Read AGENTS.md (Lessons learned), docs/design-review.md, docs/QA.md and docs/tr-landing-anatomy.md first. Where this prompt conflicts with earlier ones, this prompt wins; update AGENTS.md. Commit and push after each part. Don't ask me questions; list your choices under "Assumptions I made". Run the self-review loop (Part 12) after every part.

**Order of work:** follow Parts 1 → 13 in order. Part 1 (performance) comes first because every later change must stay inside its budget.

## Part 1. Performance: measure first, then fix (app + landing)

**Current:** app mobile Lighthouse is 63–70 in English and 47–53 in Arabic. **Targets:**
- app: ≥ 90 on every tab, in both languages
- landing (/ and /ar): ≥ 95
- Accessibility and Best Practices: 100 everywhere

**1. Measure before touching anything.** Use the Lighthouse treemap, `rollup-plugin-visualizer` (or `vite-bundle-visualizer`) and a Performance trace for /app/home (EN and AR) and /. Write `docs/perf-diagnosis.md` with:
- the 10 largest modules
- what blocks first paint
- main-thread long tasks
- the Largest Contentful Paint element and its timing
- what loads eagerly that isn't needed on first screen

**2. Fix in the order of measured impact.** Expected suspects (confirm each before fixing):
- **One large upfront bundle.** Split by route and by tab. Load the presenter panel, onboarding, recap, Zakat, the charts and the card renderer lazily.
- **The Arabic font and translations are loaded eagerly.** Load them only when Arabic is selected, and subset the font.
- **Live ticks and chart series start immediately.** Generate the series lazily, and start the ticks after first paint (`requestIdleCallback`). Pause them when off-screen.
- **Generated textures and photos are uncompressed or oversized.** Convert to AVIF/WebP, set exact sizes with `srcset`, lazy-load below the fold, and keep each texture under 80 KB.
- **Animation libraries are loaded eagerly.** Use `LazyMotion` + `domAnimation`, and dynamically import NumberFlow and Vaul where they're used.
- **Store hydration and seeded data are computed on startup.** Precompute the seeds at build time or compute them lazily per persona.

**3. Re-measure after each fix** and log the before/after in docs/perf-diagnosis.md. Stop only when the targets are met in both languages, or explain exactly what blocks them.

## Part 2. Presenter controls: invisible to the audience

- **Remove the "Demo" pill from every phone screen, everywhere.** No app screen may ever show the word "Demo".
- **Desktop:**
  - Rename the side panel to **"Presenter controls"**.
  - Make it quieter than the phone: 280px wide, 13–15pt text, 36pt controls, iOS-settings grouping.
  - It must fit the viewport height and scroll inside itself.
- **Mobile (no frame):** a slim **edge handle** (a 6×48px tab with a small chevron) sits on the right edge, vertically centred. Tapping or swiping it slides the controls in as a sheet from the right.
- **Demo-date chips are persona-specific:**
  - Arjun: Preview, Payday, Mid-month, Rent cheque, Recap
  - Farah: Preview, Payday, School fees, Mid-month, Recap

## Part 3. Device frame and stage

- **The phone never moves and is always fully visible.** Only the screen inside it scrolls. On no route may the page itself scroll or crop the device at any viewport (check 1280×720, 1440×900, 1920×1080).
- **Use more of the height:** the device fills about 92% of the viewport height (respecting the 1.3× cap).
- **The empty left side on desktop:** add a quiet caption block:
  - the persona name and one line about them ("Arjun · 29 · QA engineer in Dubai · first-time investor")
  - "Try:" with 2–3 suggested actions for the current screen

  Grey, 14px. Hide it when the window is narrower than 1100px.
- **Tab labels and small captions** must stay readable at every scale: minimum rendered size 11px on screen.

## Part 4. Home: the approved redesign (make it the best Home screen we can)

**Above the fold, only:**
1. **A living header** (about 300pt tall) in the texture of the user's chosen card:
   - Black: dark brushed metal
   - Desert Gold: warm champagne satin
   - Pearl: soft iridescent white

   Use the existing generated textures, or regenerate them under the prompt 6 image-quality bar. A soft light sweep follows pointer or tilt (max 6% opacity change). The header fades to white as you scroll. All text on it passes WCAG contrast; use a subtle scrim if needed.
2. On the header:
   - a small initials avatar (left), plus search and the notification bell (right)
   - the label **"Total balance"**
   - the big number with the dirham sign, and today's change
   - **"Personal · Dirham account · AE07 •••• 4417"** with a copy icon (copies the masked IBAN, with toast-free inline feedback)
3. **Four round quick actions** (56pt circles, Phosphor icons, labels):
   - **Add money**
   - **Send**
   - **Payday**
   - **More**, which opens a sheet: Card, Statements, Big payments, Invest, Gold, Zakat (only if Halal is on), Help
4. **One contextual card** that follows the demo date and plan state, animating in when it changes:

   | When | Card | Action |
   |---|---|---|
   | Before preview | "Payday in N days" | (none) |
   | Preview | "Plan ready · payday in 3 days" | Review |
   | Pre-approved | "Approved · runs Mon 28 Dec" | Cancel |
   | Payday | "Salary landed · plan done" | View |
   | Mid-month | "Halfway check · on track" (or ahead of pace) | (none) |
   | Rent cheque | "Rent cheque cleared · 13,500" | (none) |
   | School fees | "Term 2 fees paid · 28,000" | (none) |
   | Recap | "Your January in review" | Open |
   | Salary held | "Salary lower than expected · review your plan" | (none) |

**Below the fold:**
- **"Where your money is":** three rows with icons:
  - Available to spend (Wallet)
  - In your pots (PiggyBank)
  - Investments (ChartLineUp, with a tiny sparkline)

  A subtle line beneath reads "= Total balance". Then **every pot as a tile**: icon, name, amount and a filling progress bar toward its target or next payment (Bills, Rent, School fees, Safety, Eid, Zakat…). Tiles fill with a spring when money arrives on a date jump.
- **Recent activity:** 4 rows with real logos, then "See all".

**The chart moves to Invest** (Home shows only the sparkline). Fix the "Set aside · Bills and Safety" label everywhere; it's "In your pots" now.

## Part 5. Life everywhere (tasteful, never noisy)

- **Every row** has a real logo or a fitting Phosphor icon. Pots and parts each get their own icon:
  - Bills: Receipt
  - Rent: House
  - School fees: GraduationCap
  - Family: the recipient's flag
  - Safety: ShieldCheck
  - Grow: Plant
  - Spend: Wallet
  - Eid: Moon (gold accent)
  - Gold: Coins (gold accent)
  - Zakat: HandHeart
- **Motion with meaning only:**
  - numbers roll when they change
  - pots fill on arrival
  - contextual cards animate in
  - success checks draw themselves
  - press feedback (scale 0.97) on every button
- **Texture and depth only on hero moments:**
  - Home header
  - card screen
  - recap
  - welcome
  - gold detail (gold accent in the chart line, the karat table header and the buy button outline)

  Elsewhere, clean white.
- **Empty and success states:** one considered visual each (a drawn check, a soft illustration made of our own UI pieces), never blank, never cartoon.
- **Notifications:** category icons (salary: ArrowDownLeft, plan: CalendarCheck, card: CreditCard, transfer: PaperPlaneTilt, statement: FileText, cheque: House), and the app icon in the iOS-style banners.
- **Rule:** life never costs clarity or speed. Reduce Motion turns every move into its final state.

## Part 6. Labels, language and the "Example" clean-up

- **Every number has a label.** Every icon button has a visible or accessible label. Every section has a heading. Audit all screens and list any fixes in QA.
- **Plain banking words throughout:**
  - "Total balance"
  - "Available to spend"
  - "In your pots"
  - "Investments"
  - "Money in" / "Money out"
  - "Send", "Add money", "Statements"

  No jargon without a 4–8 word explanation.
- **Remove all per-number "Example" chips.** Keep one quiet line per screen where needed ("Rates and prices are illustrative"). Keep the chip only on the single key number of a quote screen (the FX rate, the gold price). Keep the prototype line in Profile → About and the landing footer.
- **Phone text size:** on a real phone (no frame), check nothing is oversized. Use the iOS type scale from prompt 4 strictly.

## Part 7. Onboarding and opening

- **Welcome screen:**
  - **Visual:** a hero composition in the top 55%: the three metal cards fanned and gently tilting on the dusk background.
  - **Headline:** "Your salary, planned in one tap." Sub: "Made for the UAE."
  - **Buttons:** Continue with UAE PASS (official styling), Sign up with email, and "I already have an account".
  - Readable sizes, balanced spacing, no empty bottom half.
- **UAE PASS screens look like a different app:** their own header with the official UAE PASS mark, its own colours and type feel, and a title bar reading "UAE PASS". Remove the "Demo request" label. Add a short biometric step after Approve: a fingerprint/face animation, "Verified", then return with a hand-off animation.
- **Confirm details:** larger text, and clear grouping (Identity, Contact, Work).
- **The opening sequence:** verify that the iOS home screen + icon-expand step actually plays from the landing's "Open the app" and from the QR card click. It currently skips straight to the black launch screen.

## Part 8. Payday fixes

1. **Fee total must add up.** If the fund cost isn't charged on payday, show it separately as "Fund cost · yearly, not charged today" and exclude it from "Total charged on payday". Otherwise include it. Test that every receipt in the app sums correctly.
2. **The Payday tab's top card follows the date:** "Preview · payday in 3 days" on 25 Dec, "Approved · runs Mon 28 Dec" after pre-approval, and so on.
3. **The collapsing nav title must never overlap content** (the ring on the Payday tab). Fix the scroll offset and header height.
4. **Pre-approval success screen:** a check draws itself, then "Approved", "Runs Mon 28 Dec when your salary lands", "Cancel anytime before then", with Done and Cancel plan.
5. **Bills expands** on the preview and proposal to show its pots (Rent, School fees, Everyday bills), each with its share and a tiny status.
6. **"What changed since November" rows show amounts:** "Rent pot · +4,500 · cheque on 15 Jan".
7. **Face ID always appears after hold-to-confirm,** including keyboard activation.
8. **Every demo date creates its notification(s)** and Home card. Write a test per date per persona.

## Part 9. Invest, Payments and details

- **Invest:**
  - **Sort:** the native "Sort by" select becomes an iOS menu (a button + popover sheet).
  - **Allocation legend:** hide zero categories ("Gold 0%").
  - **Charts:** portfolio-level series are smoothed (lower volatility); single stocks keep their character.
- **Payments:**
  - Below the card, show **Recent transfers** (3 rows with flags, Aani or Abroad) and **This month's spending** (one stacked bar by category with "See breakdown").
  - The control icons get bigger (56pt).
  - Send money: give the "Abroad" row an icon (GlobeHemisphereEast). Show saved recipients as avatars (flag + initials) and recent transfers.
- **Logos:** re-check every logo at 2× for sharpness and the correct mark (Salik and Kibsons especially). The "Rent cheque cleared" transaction uses the House icon, not an "RE" monogram.
- **Amounts never wrap** onto two lines at any width or language. Use `white-space: nowrap` plus responsive font sizing in tight rows.

## Part 10. Landing page fixes (from the live review after prompt 7)

The landing is close. Fix these:

1. **Hero photo:**
   - Use a photo where a person (a salaried resident, not a tourist: no camera, no sunglasses) holds their phone with the screen facing the camera, and composite our UI exactly onto *that* screen with matching perspective.
   - No second floating phone.
   - Make the hero media near full viewport height, as on Trade Republic.
2. **Problem photo:** use one photo, not two joined with a visible seam.
3. **Calculator:**
   - "Spend" and "Left to spend" must match, or the difference is explained in a line ("after fees [sign] 8.27").
   - Restyle the number boxes so they read as part of the slider (a plain inline value, editable on tap), not as web form fields.
4. **Cards image:**
   - Fix the perspective and orientation: the Desert Gold wordmark is currently rotated or mirrored, and the cards float over the hand.
   - Either composite them correctly into a hand photo with matching light and shadow, or replace the shot with a clean studio composition: the three cards fanned on the travertine background, real shadows, no hands.
5. **"Built here" photo:** replace the black-and-white café photo with a warm colour photo matching the rest, a resident in a UAE setting, with the phone composited onto a phone they actually hold.
6. **One colour grade for all photos:** warm neutral, slight film grain, the same contrast. Apply it in code (CSS filter) or by re-exporting.
7. **Copy fixes:**
   - "Saving for your own flat? Property slices are coming in 2027."
   - Trust line: "CMA licence pending · Investments held in your name by a regulated custodian · Face ID and limits you set".
   - Remove any remaining "prototype roadmap" phrasing from body copy; honesty lives in the footer.
8. **/ar mirroring:** in RTL, every section swaps its media and text sides, the hero included. Verify all sections.
9. **Final band:** make sure its headline, button and QR all render, with a test.
10. **Mobile landing:** capture at 360, 390 and 430, and fix anything awkward (photo crops via `object-position`, the sticky bottom bar, headline sizes).

## Part 11. Arabic and mobile, everywhere

- **Arabic:** run a full RTL pass on the app and landing. List every string still in English on Arabic screens, and fix it. Prepare `docs/arabic-proofread.md`: a two-column table (English, Arabic) of all banking, consent and Zakat strings, so a native speaker can check it in 15 minutes.
- **Mobile:** on real-phone widths (360, 390, 430) in Safari and Chrome emulation:
  - nothing oversized
  - no amount wraps
  - no horizontal scroll
  - tap targets 44pt or larger
  - sheets and swipes work with touch

  Note anything Chrome-iOS-specific.

## Part 12. Self-review loop (after every part)

1. **Capture:**
   - every changed screen at 1440×900, 1920×1080 and 390×844, in English and Arabic
   - the landing next to the matching traderepublic.com references in docs/tr-reference/
2. **Score each screen or section 1–5 on:**
   - clarity in 5 seconds
   - life (does it feel alive?)
   - realism (would a user believe it's a shipped app?)
   - labels and plain language
   - RTL correctness
   - mobile
   - accessibility
   - performance
3. **Fix and record.** Fix everything below 4 and repeat, up to 3 rounds. Add lessons to AGENTS.md and scores to docs/design-review.md.

## Part 13. Quality gates and handover

- **All tests pass**, with new ones for:
  - the Home contextual card per date
  - the receipt sums
  - persona-specific date chips
  - no "Demo" string on app screens
  - no per-number "Example" chips
  - nav overlap
  - Face ID after hold
  - amounts never wrapping (visual test at 360px)
- **Playwright end-to-end:** run the full demo script from prompt 5 for both personas and both languages, plus landing → app.
- **Lighthouse:** app tabs ≥ 90 (EN and AR), landing ≥ 95. All scores in QA.
- **Update docs/QA.md:**
  - the final screen inventory
  - the **3-minute app demo script** and the **45-second landing script**, updated for the new Home and presenter controls
  - a "Known limitations" list (honest, short)

## Report back with

1. Commits.
2. The perf diagnosis summary (before/after per tab and language).
3. Design-review scores.
4. The updated demo scripts.
5. The Arabic proofread file location.
6. What you couldn't do.
7. Assumptions I made.
