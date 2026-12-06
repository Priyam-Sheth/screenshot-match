# Codex prompt 5 (v2): Made for the UAE, and the whole month sorted

Paste everything below the line into Codex (same project). This replaces every earlier version of prompt 5.

---

You are the same product team: a senior iOS-minded product designer, a senior front-end engineer, a fintech PM, and now also a **UAE localisation lead** who has lived and banked in Dubai for ten years.

Our brief is to take Trade Republic from Europe into the UAE. The professor will judge one question above all: **how well did you adapt the brand to the UAE?** So far the app is a beautiful European bank with a few UAE details scattered around. This prompt makes it unmistakably a UAE product, within five seconds of opening it, and it completes the month-long story behind our promise: **"One payday. One approval. Your whole month sorted."**

Read AGENTS.md (including Lessons learned), docs/reference-patterns.md, docs/design-review.md and docs/QA.md before you start. Where this prompt conflicts with earlier ones, this prompt wins; update AGENTS.md. Commit and push after each part. Don't ask me questions. List your choices under "Assumptions I made". Use the Impeccable or Taste skills if installed. Run the self-review loop (Part 15) after every part.

## How to work through this prompt

The work is in three priority tiers. Finish Tier 1 completely and beautifully before starting Tier 2. A smaller set done to an exceptional standard beats everything done halfway.

**Tier 1 (must be exceptional):**
- Part 1 (Dirham sign)
- Part 2 (Arabic and right-to-left)
- Part 3 (UAE PASS)
- Part 4 (UAE details sweep)
- Part 5 (Demo calendar)
- Part 6 (Big payments)
- Part 7 (Payday preview)
- Part 10 (Recap)

**Tier 2:**
- Part 8 (Mid-month check)
- Part 9 (Skip a month)
- Part 11 (Aani)
- Part 12 (Gold)
- Part 13 (Card styles)
- Part 14 (Zakat estimate)

**Tier 3 (only if everything else is done):**
- Exporting the recap as an image (Part 10)

## Ground rules (apply everywhere)

- **Nothing moves without approval.** Every feature informs, suggests, or asks for one Face ID approval. No silent automation.
- **Plan model** (exact, from prompt 4):
  - The payday plan has five parts: Bills, Family, Safety, Grow, Spend.
  - "Pots" are only money set aside inside the account.
  - **Invariant:** Total = Available to spend + Set aside (all pots) + Investments. It holds after every action, on every demo date, in every language.
- **Facts are real, demo numbers are labelled.**
  - Every UAE fact in this prompt has been checked; don't change it.
  - Every price, rate, fee and return that isn't live gets the Example chip.
  - Anything religious or date-dependent on moon sighting is labelled as expected or as an estimate.
- **Respect, never assume.** Don't assign a religion to Arjun or Farah. Halal mode, Zakat and Islamic profit wording appear only when the user turns Halal on in Settings. Ramadan and Eid content is gentle, optional and useful to everyone (many UAE residents of all faiths budget for Eid gifts and holiday travel).
- **UAE identity through craft, not decoration.**
  - No flags pasted everywhere, no palm trees, no skyline clip-art, no camel emoji.
  - The UAE comes through in the details: language, currency, identity, payment rails, real life (rent cheques, school terms, gold, Eid).
  - Gold (#B8902F, plus the gradient defined in Part 13) is reserved for gold-related moments only: the gold asset, the Desert Gold card, the Eid pot. It never becomes the general accent colour.
- **Copy:**
  - Trade Republic voice (bold lead phrase, then grey continuation), sentence case, no exclamation marks.
  - No guilt, streaks or gamification.
  - Respect the anti-slop rules and the banned words.
- **Motion and accessibility:** the prompt 4 system (springs, NumberFlow, Vaul, haptics, shared elements). Respect Reduce Motion. WCAG 2.2 AA in both languages, 44pt minimum targets, text alternatives for all visuals.
- **Performance:**
  - Don't make startup slower.
  - Lazy-load every new screen.
  - Load the Arabic font and the Arabic translation file only when Arabic is selected.

## Part 1. The UAE dirham sign everywhere (Tier 1)

The Central Bank of the UAE unveiled an official dirham sign on 27 March 2025. It is encoded in Unicode 18.0 (September 2026) as U+20C3, but most devices don't have the glyph yet. So we ship it ourselves and replace the letters "AED" in the interface.

1. **Source the glyph.** Read the CBUAE "Dirham Currency Symbol Guideline" PDF (centralbank.ae) and use the official vector: the SVG on Wikimedia Commons, "UAE_Dirham_Symbol.svg", or the guideline's downloads. Never redraw it by hand. If an npm package such as `dirham` provides a faithful SVG component or font, you may use it after checking it against the official vector.
2. **Build `<Dirham />`.**
   - An inline SVG using `currentColor`, whose height matches the cap height of the adjacent digits at every size.
   - Stroke weight visually matched to the number's font weight. Provide weights for 400, 500, 600 and 740.
   - A thin space between symbol and number.
   - It is `aria-hidden`, and `<Money>` adds the visually hidden text "UAE dirhams".
3. **Follow the guideline.**
   - The symbol appears in black or white only, never gold, coloured or decorated, even on the gold card or gold screens.
   - Don't stretch, rotate or outline it.
   - Follow the guideline's placement rules for Arabic text.
4. **Where it applies.** Every amount in the app, landing page included, renders as `[sign] 23,418.62`.
   - Keep the letters "AED" only in legal text, fee schedules, statements and exported PDFs, and in screen-reader text. Real banks keep the ISO code where precision matters.
   - Small sizes (the 10pt tab badge, sparklines) still use the sign.
   - Verify at 2× zoom that it stays crisp and aligned.
5. **One small detail in Profile → About:** "The dirham sign: introduced by the Central Bank of the UAE, March 2025."

## Part 2. Arabic, right to left (Tier 1)

The language switch lives in Profile → Preferences → Language (English / العربية) and also in Prototype controls, so the professor can flip it live.

- **Coverage:** these screens must be complete and polished in Arabic:
  - Unlock
  - UAE PASS onboarding
  - Home
  - the Payday plan (preview, proposal, review, done)
  - Payments overview with the card
  - Send money (including Aani)
  - Profile
  - Notifications
  - the tab bar
  - the recap
- **Other screens** may fall back to English text inside a mirrored layout. List exactly which ones in docs/QA.md.
- **Translation quality:**
  - Write Modern Standard Arabic as a UAE bank would: clear, polite, not literal. Keep financial terms consistent through a glossary in `src/i18n/glossary.md`. Examples:
    - Payday plan = خطة يوم الراتب
    - Available to spend = متاح للإنفاق
    - Set aside = مُجنَّب
    - Family = العائلة
    - Rent cheque = شيك الإيجار
    - Approve = موافقة
  - **Translation review:** have the result reviewed by a second pass of yourself acting as a native Emirati copy editor. Fix anything that reads machine-translated. Note in the report that a native speaker should still proof it before the presentation.
- **Layout:**
  - Set `dir="rtl"` and `lang="ar"` on the app root (not the whole page).
  - Use logical CSS properties everywhere (margin-inline, padding-inline, inset-inline). No left or right.
  - Mirror directional icons (back chevrons, arrows, progress direction, swipe-to-confirm direction, the slide transition direction).
  - **Don't mirror:**
    - charts' time axis (time still runs left to right in UAE finance apps)
    - logos
    - the dirham sign
    - phone numbers
    - IBANs and card numbers
    - media controls
- **Numbers:** use Western digits (0–9), as UAE banking apps do, with Arabic text. Format with `Intl.NumberFormat("ar-AE", { numberingSystem: "latn" })`.
  - Each amount is one direction-isolated unit (`<bdi>` or unicode-bidi isolate), so the sign, the minus and the decimals never flip.
  - Dates use `ar-AE` with Gregorian as the primary calendar.
- **Font:**
  - IBM Plex Sans Arabic, self-hosted as woff2 subsets, weights 400/500/600/700.
  - Tune the line-height for Arabic (+10–15%).
  - Make sure Latin text inside Arabic UI still uses Inter.
- **Switching:**
  - The whole app crossfades and mirrors in about 300ms. With Reduce Motion it switches instantly.
  - The choice persists.
- **QA:** screenshot every Arabic screen at 390×844 and 1920×1080. Check for clipped text, wrong mirroring, broken number direction and font fallback boxes.

## Part 3. UAE PASS: onboarding and sign-in (Tier 1)

UAE PASS is the UAE's national digital identity, used by citizens and residents. The Central Bank allows banks to use it to verify customers' identity when they open accounts, and banks use it so customers don't type personal details or submit a physical Emirates ID. Building this proves we understand how UAE banking works.

**Entry change:** the first launch of a persona (after the launch animation) now shows a **Welcome** screen, not straight Face ID:

- Trade Republic wordmark, one line: "Invest, save and plan your salary. Made for the UAE."
- Primary button: **"Continue with UAE PASS"**. It is styled to the UAE PASS brand's button guidelines (use the official mark from the UAE PASS developer or brand page, stored locally, and attribute it in docs/logo-sources.md).
- Secondary button: "Sign up with email". This shows a short fake form, then says "Verify with UAE PASS or visit a branch kiosk to finish."
- Text link: "I already have an account". This goes to Face ID.

**The UAE PASS flow** (simulated, faithful to the real pattern):

1. **Handoff.**
   - A sheet reads "Opening UAE PASS…", then a full-screen simulated UAE PASS app view, visually distinct (its own header and colours, clearly a different app).
   - It shows a request: "Trade Republic UAE wants to verify your identity."
   - It lists the data requested: full name (English and Arabic), Emirates ID number, nationality, date of birth, mobile, email.
   - Buttons: "Approve" and "Decline".
2. **Approve.** The simulated UAE PASS biometric check, then a return to our app with a "Verified with UAE PASS" check.
3. **Confirm your details.** The returned data, prefilled and read-only:
   - name in English, and in Arabic, e.g. أرجون مينون
   - Emirates ID masked as 784-1997-•••••••-•
   - nationality
   - mobile +971 50 ••• 4417
   - email
   - Only the address and employer are editable. The employer is prefilled from the salary (WPS) where we have it.
4. **A few regulatory questions** (as a real CMA-regulated broker would ask): tax residency, source of funds (salary), and the PEP declaration. Use large tappable answers; there are 3 screens maximum.
5. **Account ready.**
   - "Your account is open."
   - The IBAN appears (masked AE.. with a copy button) and the virtual card is issued (it flips in).
   - "Set up Face ID", then Home.
6. **Decline path:** a calm screen explaining what's needed, with "Try again" and "Use email instead".

**Also:**
- The Unlock screen gets a small secondary "Sign in with UAE PASS" link.
- Profile shows a "Verified with UAE PASS" row with the verification date.
- **Persona data:** Arjun Menon, Indian, born 1997. Farah Khan, Pakistani, born 1988. Use these consistently; update AGENTS.md if names differ. Generate valid-looking but fake Emirates ID numbers in the format 784-YYYY-NNNNNNN-C.
- **Prototype controls:** "Replay onboarding" re-runs the welcome and UAE PASS flow for the current persona.

## Part 4. UAE details sweep (Tier 1): small touches, everywhere

Go through every screen and apply these. Each is small; together they make the app feel local.

- **Phone numbers:** +971 50/52/54/55/56/58 formats, displayed as "+971 50 123 4567".
- **Hijri date as a secondary line** on statements, the recap header and the Payday history, e.g. "28 Dec 2026 · 18 Rajab 1448". Compute it with `Intl.DateTimeFormat` using the `islamic-umalqura` calendar; never hard-code it. Gregorian stays primary.
- **Weekend.** The UAE weekend is Saturday–Sunday. Transfer arrival estimates and "next working day" logic respect it, e.g. "Sent Friday after 5 PM · arrives Monday".
- **Addresses:** use real Dubai area names (Dubai Marina, Al Barsha, JLT, Business Bay, Al Nahda). Never use full fake street addresses that could belong to someone.
- **Salary:** arrives via WPS. Salary rows show "Salary (WPS) · employer name".
- **Halal mode** (Settings → Halal investing, off by default). When on:
  - Search defaults to the Halal filter.
  - Managed portfolios show only Halal versions.
  - The cash row reads "Profit on cash (Islamic) · 3.10% expected (Example)" instead of "interest".
  - Zakat (Part 14) becomes available.
- **Merchant and bank logos:** add the UAE banks that send salaries (Emirates NBD, ADCB, FAB, Mashreq, Dubai Islamic Bank, ENBD X) and local merchants that are missing. Use local files as in prompt 4.
- **Family recipients:** the country flag appears next to recipient names only (🇮🇳 Kochi, 🇵🇰 Lahore). That is the one place flags make sense.
- **Number formatting** follows `en-AE` in English and `ar-AE` (Latin digits) in Arabic.
- **Notifications** use the dirham sign and local time ("2:41 PM").
- **About screen** gets a line: "Built for residents of the UAE · regulated by the Capital Market Authority (licence pending, prototype)".

## Part 5. The demo calendar (Tier 1)

Add a **Demo date** control to Prototype controls (and to the mobile Demo pill). It is a compact list of the month's moments:

| Chip | Date | Moment |
|---|---|---|
| Preview | Fri 25 Dec 2026 | Plan ready 3 days before payday |
| Payday | Mon 28 Dec 2026 | Salary lands |
| School fees | Mon 4 Jan 2027 | Farah's Term 2 fees (Farah only) |
| Mid-month | Mon 11 Jan 2027 | The halfway check |
| Rent cheque | Fri 15 Jan 2027 | Arjun's cheque clears |
| Recap | Wed 27 Jan 2027 | The month in review, plus "Ramadan is expected to begin around 8 Feb" |

**Behaviour:**
- **One clock:** a single `demoNow` in the store drives every date-based UI.
- **Jumping forward:** applies scheduled effects in order (salary, pots funded if approved, seeded card spending in the window, cheques and fees clearing, family transfer arriving, recap available).
- **Jumping backward:** restores deterministic snapshots.
- **If not approved:** if the plan wasn't approved, show the truthful consequence. The salary sits in Available to spend, and pots aren't funded. Never fake it.
- **Tests:** the invariant holds on every date, for both personas, approved and not approved, in both languages.

## Part 6. Big payments: rent cheques, school fees, Eid and flight home (Tier 1)

In the UAE, rent is commonly paid with a few large post-dated cheques a year, and school fees come each term, while salary arrives monthly. The plan sets a share aside every payday, so cheque day is a non-event.

**Seed data** (keep plan totals exact; re-seed balances so the invariant holds and the history makes sense):

**Arjun.** Salary 12,000.00.
- **Bills part 5,800.00:**
  - **Rent pot 4,500.00:**
    - The annual rent is 54,000, paid in 4 cheques of 13,500.00 to "Al Barsha Heights Real Estate LLC".
    - The last cheque cleared on 15 Oct 2026 and the next one is due on Fri 15 Jan 2027.
    - The pot holds 9,000.00 before the December payday and 13,500.00 after it, so it is "Fully covered".
  - **Everyday bills pot 1,300.00:** DEWA, du, Salik, Careem.
- **Family 1,500.00:** to his mother in Kochi, INR, at the existing demo rate, labelled Example. Around ₹ 25.3 per dirham is realistic for Dec 2026.
- **Safety 1,200.00, Grow 200.00, Spend 3,300.00.**

**Farah.** Salary 28,000.00.
- **Bills part 19,000.00:**
  - **Rent pot 10,000.00:**
    - The annual rent is 120,000, paid in 2 cheques of 60,000.00.
    - The last cheque cleared on Tue 1 Dec 2026, so the pot holds 0.00 before the December payday and 10,000.00 after it.
    - The six paydays before 1 Jun 2027 cover the next cheque exactly, so the pot is "On track".
  - **School fees pot 7,000.00:**
    - Two children, 14,000.00 each per term, 3 terms a year.
    - Term 2 is due Mon 4 Jan 2027 (28,000.00 in total) to "GEMS Wellington Academy" (use its logo if one is available locally, otherwise the GraduationCap icon).
    - The pot holds 21,000.00 before the December payday and 28,000.00 after it, so it is "Fully covered".
  - **Everyday bills pot 2,000.00.**
- **Family 4,500.00:** to Samina Khan in Lahore, PKR, at the existing demo rate, labelled Example.
- **Safety 1,500.00, Grow 1,000.00, Spend 2,000.00.**

**Screens:**

1. **Pot detail** (Rent, School fees, Eid, Flight home):
   - **Header:** name, icon, balance (NumberFlow), and a status chip: "Fully covered" / "On track · [sign] X to go" / "Short by [sign] X".
   - **Payment timeline:** a horizontal timeline of the year's cheques or terms.
     - Past payments are filled ("Cleared 15 Oct").
     - The next one is highlighted with a countdown ("in 18 days").
     - Future ones are outlined.
     - Tapping a node opens the cheque details: number, payee, amount, date.
   - **Funding line:** "[sign] 4,500.00 from every payday · 3 paydays per cheque".
   - **Actions:** Edit, Move money (Vaul sheet), Pause. Pausing asks for confirmation and shows the consequence in the dirham amount.
2. **Add a big payment** (Payday tab → Big payments → Add; also from Home → Set aside):
   - **Step 1, type:** large options, each with an icon:
     - Rent cheque (House)
     - School fees (GraduationCap)
     - Eid and family celebrations (Moon or Gift; gold accent)
     - Flight home (AirplaneTilt; peak summer fares)
     - Car registration (Car)
     - Something else
   - **Step 2:**
     - the amount per payment (iOS number pad)
     - how many per year (stepper), or the number of terms
     - the next due date (a simple date sheet; no wheel picker)
     - for cheques: payee and an optional cheque number
   - **Step 3, the suggestion:**
     - "[sign] 4,500.00 from each payday covers it by 15 Jan", updating live.
     - If time is too short: "3 paydays left. You'd need [sign] 6,000.00 a month." Offer a single option: change the amount or the date.
   - **Step 4:** review, Face ID, then the new pot animates into Set aside.
3. **Eid pot preset.**
   - Ramadan 2027 is expected to begin around Mon 8 Feb 2027, with Eid al-Fitr expected on 9 or 10 March 2027, subject to moon sighting.
   - The preset suggests "Eid al-Fitr · expected 9–10 Mar 2027" with a default due date of 1 Mar 2027, and suggests 3 paydays.
   - The copy is neutral and useful: "For gifts, family visits and the holiday."
   - Gold accent on this pot only.
4. **Cheque day (Arjun, 15 Jan):**
   - Banner: "Rent cheque cleared · [sign] 13,500.00 paid to Al Barsha Heights Real Estate LLC from your Rent pot."
   - The pot rolls down to 0.00 and shows "Next cheque 15 Apr · on track".
   - The transaction shows the pot as its source.
5. **School fees day (Farah, 4 Jan):** the same pattern, with "Term 2 school fees paid · [sign] 28,000.00 to GEMS Wellington Academy."
6. **In the payday plan:** the Bills part expands to show its pots with their share and a tiny status each.

## Part 7. Payday preview and pre-approval (Tier 1)

1. **Fri 25 Dec notification:** "Your December plan is ready. Salary expected Mon 28 Dec. Review it calmly before it lands."
2. **Preview screen** (also the top card on the Payday tab):
   - The segmented ring and part rows, labelled "Preview · nothing moves until payday".
   - **"What changed since November"**, real differences only, for example:
     - "Rent pot · cheque on 15 Jan"
     - "Family: rate is better · Mum gets ₹ 412.60 more (Example)"
     - "Grow unchanged"
   - **Actions:** "Edit", and "Approve now · runs when salary lands" (HoldToConfirm, then Face ID). Under it: "You approve today. Nothing moves until your salary arrives. You can cancel before then."
3. **Pre-approved.** The Home payday card reads "Approved · runs Mon 28 Dec · Cancel". On the payday date: "Salary landed · December plan done. [sign] 12,000.00 split as approved."
4. **The trust moment** (Advanced → "Salary arrives lower", e.g. 11,400.00):
   - Do not execute.
   - Notify: "Your salary was [sign] 600.00 lower than expected. Your plan is on hold. Review it."
   - Offer a rebalanced suggestion. Big payments stay protected, and the reduction comes from Spend first, then Grow, never from rent or school fees.

## Part 8. Mid-month check (Tier 2)

On Mon 11 Jan:

- **Notification:** "Halfway through the month. [sign] 1,642.18 of 3,300.00 spent · on track."
- **Home card** (days 10–20 only): "Halfway check".
  - A pace bar of spent against the even-pace line, with a thin tick marking where an even pace would be.
  - Statuses: "On track", "A bit ahead of pace · [sign] 104.37 a day for the next 16 days", "Over by [sign] 212.40 · your pots are untouched".
  - Neutral tones; red only for over budget.
- **"See where it went":** a category sheet with merchant logos and a comparison with last month.
- **"Dismiss for this month".**
- **Seed data:** Arjun is on track; Farah is a bit ahead of pace.

## Part 9. Skip a month (Tier 2)

- Grow and Safety can be skipped from the "…" menu on each part. Big payments, Family and Bills cannot ("Big payments can't be skipped. Change the amount instead.").
- **Sheet:** "Skip Grow in December?"
  - "[sign] 200.00 more to spend this month"
  - "Your savings plan pauses once, then continues in January"
  - "5-year bad-year outcome: about [sign] 200 lower (Example)", computed from the existing projection, never hard-coded
  - Buttons: "Skip December" and "Keep it"
- **Afterwards:** a "Skipped · Dec" chip. The amount animates into Spend. January restores it automatically and "What changed" says so.
- **No guilt copy** anywhere.

## Part 10. The month in review (Tier 1; the image export is Tier 3)

On Wed 27 Jan:

- **Notification:** "Your January in review is ready."
- **Story viewer:** full screen, 5 slides, tap / hold / swipe, progress bars, available in both languages:
  1. **"January, sorted."** One approval on 28 Dec, five parts (ring). The header shows both dates: "27 Jan 2027 · [Hijri via Intl]".
  2. **Family.** "Mum received ₹ [amount] in 1 transfer · arrived in 4 hours" (PKR for Farah), with the fee shown.
  3. **Big payments.** "Rent cheque · [sign] 13,500.00 · paid on time from your Rent pot" (Farah: "Term 2 school fees · [sign] 28,000.00 · paid on time").
  4. **Grow.** "[sign] 200.00 invested · portfolio +1.94% (Example)", with a sparkline that draws in. If gold was bought, show the grams.
  5. **Spend and what's next.**
     - "[sign] 3,012.44 of 3,300.00 spent" with the top 3 merchant logos.
     - "February plan ready on 25 Feb."
     - "Ramadan is expected to begin around 8 Feb. Your Eid pot: set one up?" This links to the Eid preset.
- **Artwork:** generate 2 backgrounds with `$imagegen` (art direction: abstract warm dusk gradient with soft grain and gentle light bands, evoking a Dubai evening; no skyline, objects, text or people). WebP, under 150 KB each. Put the prompts in `src/assets/generated/prompts.md`.
- **Share:** "Share recap" opens a summary card with "Hide amounts" on by default, which replaces values with checkmarks and percentages.
  - **Tier 3:** render it to a 1080×1920 PNG and use the Web Share API on phones, with a download fallback.
- **History:** the recap also lives in Payday → History.

## Part 11. Aani: instant payments by mobile number (Tier 2)

Aani is the UAE's national instant payments platform, run by Al Etihad Payments, a subsidiary of the Central Bank. It moves dirhams between UAE accounts in seconds, using a mobile number, email or QR code instead of an IBAN, and it supports requesting money and splitting bills. It is domestic only. We are a UAE app, so local transfers go through Aani.

- **Payments → Send** now has two clear choices: **"To someone in the UAE · Aani · instant"** and **"Abroad · Family transfers"** (the existing international flow).
- **Aani send:**
  - Pick a contact (fake UAE contacts with +971 numbers), type a number, or scan a QR.
  - The recipient's name is confirmed with a masked bank name ("Ahmed R. · Emirates NBD"), as Aani shows it.
  - Enter the amount, then swipe to confirm, then Face ID.
  - "Sent instantly" lands in about 3 seconds, with an animated check.
  - Show the Aani mark (official, local file, attributed).
  - Limits: say "Limits set by your bank apply". Don't invent a number.
- **Request money:** pick a contact and an amount, and the request appears as pending in Transfers.
- **Split a bill:** from a transaction's detail ("Split · Aani"), choose 2–4 contacts, share equally or custom, and send the requests.
- **Seed data:** 2–3 past Aani transfers in history (e.g. "Dinner split · Aani"), plus one incoming request to accept or decline.

## Part 12. Gold, the UAE way (Tier 2)

Gold is part of everyday savings culture in the UAE, and the Dubai gold price is quoted daily per gram by karat. We make it modern: tiny amounts, full transparency.

- **Asset:** "Gold · 24 karat · held in a UAE vault (Example)".
  - Demo price: about [sign] 448.00 per gram for 24K (in line with early December 2026 Dubai rates), Example chip, ticking live on 1D.
  - The detail page also shows the 22K, 21K and 18K reference prices per gram, as Dubai rate boards do, plus a small "Dubai gold rate" label.
- **Buy:**
  - Choose dirhams or grams, with quick chips 10 · 50 · 100 · 500.
  - The minimum is [sign] 10 (the pad shakes below it).
  - A live grams estimate: [sign] 10 ≈ 0.0223 g, [sign] 100 ≈ 0.2232 g at the demo price.
  - **Costs:** spread and storage, shown in dirhams (Example).
  - Swipe to confirm, then Face ID, then "You own 0.0223 g of gold" with a rolling count.
- **Holding:** shows grams and value, with a gold sparkline and the gold allocation colour in Invest.
- **Grow integration:** "Add gold to Grow" with simple chips (0% / 10% / 25% / 50%), not a slider. The plan row reads "Grow · [sign] 150 portfolio · [sign] 50 gold".
- **Roadmap row (disabled):** "Collect as a gold bar or coin · coming 2027".

## Part 13. Card styles: Black, Desert Gold, Pearl (Tier 2)

- **Payments → Card → "Card style"** opens a carousel of three metal cards: **Black** (current), **Desert Gold**, **Pearl**.
- **Textures:** generate them with `$imagegen` (art direction: a real anodised metal card surface, soft studio light, very fine brushed grain, no text, no logos). For Desert Gold: warm champagne gold, satin finish, never yellow or shiny-cheap. For Pearl: soft white with a subtle iridescence.
- **On every card:**
  - the Trade Republic wordmark (white on Black and Gold, black on Pearl)
  - the contactless mark and "•••• 4417"
  - the network mark
- **Interaction:** tilt with a specular highlight, and the gold card's highlight warms slightly. Choosing a style shows "Your new card ships in 3–5 working days · free (Example)", then the card flips into place.
- **Demo default:** Arjun keeps Black. Farah has Desert Gold, so the gold card is visible immediately in her flows.
- **The dirham sign** is never placed on the card.

## Part 14. Zakat estimate (Tier 2, only when Halal mode is on)

Zakat is 2.5% of eligible wealth held for a lunar year above the nisab. The UAE's General Authority of Islamic Affairs (Awqaf) uses the value of 85 grams of gold as the nisab for cash.

- **Where:** Settings → Halal investing → **"Zakat estimate"**.
- **Calculator:**
  - It prefills from the ledger: cash, Safety, other pots, investments, gold grams.
  - Each item can be included or excluded with a short explanation. Big-payment pots that are owed soon can be excluded as liabilities.
  - The user can add other assets and debts.
  - **Nisab:** 85 g × the demo 24K price ([sign] 448.00 gives [sign] 38,080.00, Example). It is recomputed from the live demo price.
  - **Result:**
    - "Above nisab · Estimated zakat [sign] X (2.5%)"
    - or "Below nisab · no zakat due on these assets"
  - **Option:** "Set aside in a Zakat pot". It creates a pot with the estimated amount and a due date the user picks.
- **Tone and disclaimer** (always visible): "This is an estimate. Rules vary between schools of thought. Please confirm with a qualified scholar or the UAE Zakat Fund." Don't name a madhab as correct. Don't add a donate button.

## Part 15. Self-review loop (after every part)

1. **Capture.** Use Playwright to screenshot every new or changed screen at 1280×800, 1920×1080 and 390×844, **in English and in Arabic**. Record videos of:
   - the UAE PASS onboarding
   - the language switch
   - the Preview → Payday auto-run
   - the cheque clearing
   - the recap
   - Aani send
   - gold buy
   - the card style switch
2. **Score each screen 1–5** on:
   - iPhone realism
   - hierarchy
   - spacing
   - motion
   - data and logo realism
   - anti-slop
   - accessibility
   - clarity ("understood in 5 seconds")
   - **UAE authenticity** ("would a Dubai resident believe this is a local app?")
   - **RTL correctness**
3. **Fix and repeat.** Compare against the App Store references and, for UAE patterns, the official UAE PASS and Aani material. Fix anything below 4 and repeat, up to 3 rounds.
4. **Record.** Add lessons to AGENTS.md → Lessons learned, and scores to docs/design-review.md.

## Part 16. Quality gates

- **Unit tests (Vitest):**
  - dirham formatting in both languages
  - bidi isolation
  - Hijri secondary dates (from Intl, not hard-coded)
  - weekend arrival logic
  - big-payment share and shortfall
  - status chips
  - date-jump snapshots
  - invariant on every date, both personas, both languages
  - pre-approval execution and the lower-salary hold
  - skip and restore
  - pace maths
  - Aani send, request and split ledger effects
  - gold minimum, grams and nisab
  - zakat estimate edge cases (below nisab, exclusions)
  - card style persistence
- **End-to-end (Playwright):**
  1. Arjun, English: UAE PASS onboarding → Preview → pre-approve → Payday auto-runs → mid-month → rent cheque clears → recap shared with amounts hidden.
  2. Farah, Arabic: the same month in Arabic, school fees on 4 Jan, then the Desert Gold card.
  3. Salary arrives lower → plan held → rebalanced, with big payments protected.
  4. Aani: send to a contact; split a dinner bill.
  5. Buy gold for [sign] 10 → add 25% gold to Grow.
  6. Halal mode on → zakat estimate above nisab → create a Zakat pot.
  7. Add an Eid pot from the recap link.
- **Builds:** typecheck, lint and the production build are clean. Accessibility is 100 on all tabs in both languages. Performance doesn't drop below current scores.
- **Anti-slop grep:** clean, and its output goes in docs/QA.md. Also grep that no "AED" remains in UI copy outside the allowed places (legal text, fees, statements, PDFs, screen-reader text).
- **docs/QA.md:** add the new screens and routes, the demo dates, and a **"Made for the UAE" checklist** listing every localisation detail with where to see it. That checklist becomes a presentation slide.

## Report back with

1. Commits.
2. The **click-by-click demo script** (about 3 minutes), showing:
   - onboarding with UAE PASS
   - the Arabic switch
   - the month from preview to recap
   - Aani
   - gold
   - the gold card
3. The "Made for the UAE" checklist.
4. Design-review scores (English and Arabic) and new Lessons learned.
5. Test, end-to-end and Lighthouse results.
6. What you couldn't do, and what needs a native Arabic speaker's proofread.
7. Assumptions I made.
