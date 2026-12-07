# Codex prompt 6 (v2): the landing page, rebuilt from zero

Paste everything below the line into Codex (same project). This replaces the earlier version of prompt 6.

---

You are the same team, now joined by a senior brand designer, a motion designer and a conversion copywriter who have shipped launch pages for Apple-level consumer products and top fintechs.

Read AGENTS.md (especially Lessons learned), docs/reference-patterns.md, docs/design-review.md and docs/QA.md first. Where this prompt conflicts with earlier ones, this prompt wins; update AGENTS.md. Commit and push after each part. Don't ask me questions; list your choices under "Assumptions I made". Use the Impeccable or Taste skills if installed. Run the self-review loop (Part 11) after every part.

## The job

The current landing page is ordinary: weak lines, thin content, empty white space, nothing that moves you. **Delete it and rebuild it from zero.** Keep nothing of its copy, layout or sections, only the legal risk line and the prototype disclosure (both rewritten below).

The new page is where our ad lands. It must do three things:
- **Open eyes wide in the first 5 seconds:** it's alive, playful and full of motion, and still calm and premium.
- **Be understood without thinking:** anyone scrolling once can say our idea in one sentence: **"Your salary lands, the app plans the whole month, you approve once."**
- **Feel real:** the product shown is our actual app, real screens and real components, not mock-ups.

**Short beats long.** The page has **7 sections**. Every section must earn its place. If a section can be cut without losing understanding, cut it.

## Part 0. Rules that make or break this page

**Plain language (applies to every word):**
- Sentences of 14 words or fewer. Headlines of 8 words or fewer.
- Everyday words, aimed at a 12-year-old reader. "Money home", not "remittances". "Every fee before you pay", not "full cost transparency".
- Each term that might confuse (UAE PASS, Aani, WPS, pots) gets a 4–8 word explanation right next to it the first time it appears.
- Active voice, talking to "you". No jargon, no clever wordplay that needs a second read.

**Anti-slop, the landing-page edition.** Grep for these and remove every one:
- No hype headlines: "Unlock your financial future", "Banking reimagined", "The future of money", "Take control".
- No filler words: seamless, effortless, empower, revolutionise, next-generation, cutting-edge, smart (as an adjective), journey, game-changer.
- **No generic feature grid** (icon + title + two lines, repeated six times). Every section has its own layout.
- No gradient blobs, purple/blue glows, glass cards stacked on gradients, 3D emoji coins.
- No stock photos of smiling people holding phones. **No AI-generated people, faces or hands at all.**
- **No fake social proof:** no testimonials attributed to our product, no "as seen in" logos, no star ratings, no user counts.
- No exclamation marks, no emoji, no "Get started for free" hype.
- **Every number has a visible source** in small text under it.

**Honesty, quiet but present:**
- **Footer line:** "Prototype by EMLV Group 6 with demo data. Not an offer of financial services. Not affiliated with Trade Republic Bank GmbH."
- Unbuilt features are labelled "Coming 2027".
- Licence status: "CMA licence pending".
- Robots meta set to noindex (Part 9).

**Design language** (Trade Republic's measured tokens; see AGENTS.md):
- **Colour:**
  - Black and white do the work.
  - Greys: #6B7079 on white, #9AA0A8 on black.
  - Green #00843D and red #C5221F only for market gains and losses.
  - **Gold:** #B8902F and the Desert Gold texture, only in the cards moment, the gold tile and the Eid tile.
- **Type:**
  - Inter 740 for headings, tracking −1.5% on display sizes.
  - IBM Plex Sans Arabic on /ar.
  - Hero 96/92 desktop, 52/52 mobile. Section headlines 60/60 desktop, 38/40 mobile. Body 19/28.
- **Layout:**
  - 12-column grid, max width 1200px.
  - Sections alternate black and white, like a heartbeat.
  - Section padding 120px desktop, 80px mobile.
  - No empty white space without a strong visual anchoring it.

**Real product, everywhere:**
- **Live components:** inside iPhone frames, import and render the app's real components (PaydaySplit ring, plan rows, Rent pot timeline, recap slide, card render, gold price, Aani confirmation).
- **Real screenshots:** for static collage pieces and mobile fallbacks, capture real app screens with Playwright (3× device scale, both personas, English and Arabic). Crop them into "UI cut-outs" and export as AVIF/WebP. Store them in `src/assets/landing/screens/` with a manifest saying which route and state each came from. Never draw fake UI.

## Part 1. Motion system: alive, playful, never noisy

Build one small motion system (`src/landing/motion.ts`) and use it everywhere. Use Framer Motion (`motion`), NumberFlow, IntersectionObserver, and CSS scroll-driven animations where supported.

**Signature moves:**

1. **Kinetic headlines.**
   - Headline lines rise into view through a mask, one line after another, 60ms stagger, spring.
   - Exactly one word per headline is the hero word. It changes on a gentle loop: "sorted" ↔ "planned" ↔ "covered", every 2.5s, max 3 cycles, then it rests.
2. **UI pop-outs (the wow device).**
   - As a phone enters view, 2–4 real UI cut-outs spring out of the screen and float beside it, with depth and soft shadows, slightly rotated (±3°).
   - Each pops with a small overshoot (spring stiffness 260, damping 18), then drifts 4–6px on a slow, subtle float.
   - Examples:
     - the salary notification
     - a Rent pot tile reading "Fully covered"
     - the fee receipt "Fee 8.27"
     - the Aani "Sent instantly" chip
     - the gold price chip
   - The choreography is staggered so it feels spontaneous, but it is scripted.
3. **Rolling numbers.** Every money value and statistic rolls into place once with NumberFlow.
4. **Sticky story.** A pinned phone changes screens as you scroll (Part 4).
5. **Magnetic tilt.** Cards and phones tilt up to 8° toward the pointer on desktop, with a moving specular highlight.
6. **The marquee.** A slow, continuous ticker of real research quotes (Part 3). Pause on hover. Static with reduced motion.

**Rules:**
- Transform and opacity only. Hold 60 fps.
- Nothing loops forever except the hero phone and the marquee, and both pause when off-screen or the tab is hidden.
- **Reduced motion:** with `prefers-reduced-motion`, every move becomes an instant final state. The page must still look complete and beautiful.

## Part 2. Header + Hero (black)

**Risk line** (slim top bar, dismissible, choice persists): "Investing involves risk. You may get back less than you invest. Every fee is shown in dirhams before you pay. Risks and costs →"

**Header:**
- **Left:** the wordmark.
- **Centre (desktop):** How it works · Made for the UAE · Fees · FAQ. Anchor links with smooth scroll, and an active underline.
- **Right:** EN | عربي · Log in · **Open the app** (white pill).
- **Behaviour:** transparent over the hero. After it, white with blur and a hairline border. Hides on scroll down, shows on scroll up.
- **Mobile:** wordmark + Open the app + a menu sheet.

**Hero copy:**
- **Eyebrow:** "Made for the UAE"
- **H1:** "One payday. / One approval. / Your month, **sorted**." ("sorted" is the rotating hero word.)
- **Subline:** "Your salary lands. We plan rent, family, savings and investing. You approve once."
- **Buttons:** "Open the app" (white pill) · "See how it works ↓"
- **Trust row (small, grey):** "Sign up with UAE PASS · Every fee in dirhams · Nothing moves without you"

**Hero visual:**
- A real iPhone frame, angled (rotateY −8°), with a soft floor reflection.
- **The live loop inside it:**
  1. lock screen
  2. salary notification "Salary (WPS) · Acme Technologies LLC · +[dirham sign] 12,000.00"
  3. the payday plan
  4. the ring splits into Bills, Family, Safety, Grow, Spend, with numbers rolling
  5. Face ID
  6. "December plan approved"
  7. a pause, then repeat
- **UI pop-outs around the phone,** in sequence, synced to the loop:
  - "Rent cheque · fully covered"
  - "Mum receives ₹ 37,812 (Example)"
  - "Fee [dirham sign] 8.27"
- **Background:** image **A** (Part 10) as a barely moving parallax layer, plus fine grain.
- **Film slot:** a `heroMedia` prop, so a muted autoplay MP4 loop (made later with Remotion) can replace the live phone with one line of code.

## Part 3. The problem, and try your own month (white)

**Headline:** "Your salary is monthly. Your life isn't."

**Lead:** "Rent goes out in a few big cheques. School fees come every term. Money goes home every month. The rest often just sits there."

**Three big rolling numbers**, each with a one-line meaning and its source underneath:
1. **188.8 billion dirhams:** "Sent abroad from the UAE in 2025." Source: Central Bank of the UAE, Financial Stability Report 2025.
2. **49%:** "Of savings in the UAE sit in cash." Source: BlackRock, Read on Retirement GCC 2026.
3. **24%:** "Of UAE workers save in a long-term plan." Source: BlackRock, Read on Retirement GCC 2026.

**The quote marquee** (under the numbers): real public comments about investing apps in the UAE, collected for our research in November 2026. Show them anonymised and attributed to none of our product. Label: "What UAE investors are asking today · public comments, Nov 2026". Use exactly these six, each followed by our answer in grey:
- "What are the fees?" → "Every fee in dirhams, before you pay."
- "high trading fees, and not so great conversion rates" → "One clear rate. Fee shown first."
- "there was some spread" → "No hidden spread. You see the rate."
- "transferring funds alone is inconvenient" → "Your salary is seen the moment it lands."
- "1-2 days to reflect on your account" → "Pay in the UAE instantly with Aani."
- "I can't check the availability without opening an account" → "Browse everything before you sign up."

**Try your own month:** an interactive plan builder, the section people will play with.
- **Headline:** "See your month in 10 seconds."
- **Inputs (sliders with detents and rolling values):**
  - Monthly salary: 5,000–60,000, default 12,000.
  - Rent per year, plus chips for the number of cheques: 1 / 2 / 4 / 12.
  - Money home each month: 0–10,000.
  - School fees: a toggle plus a per-term amount.
- **Output:** a live plan built with the app's real plan logic:
  - the ring and the five parts in dirhams
  - "Rent pot: [sign] 4,500 each payday covers every cheque"
  - "Left to spend: [sign] X"
- **Rules:** the parts always add up to the salary. Impossible inputs get an honest message ("Your fixed costs are higher than your salary. Let's start with what fits."), never a negative number.
- **Button:** "Open the app with this plan →" passes the values to /app as demo state.
- **Small print:** "Illustrative. Your real plan uses your actual salary and bills, with your consent."

## Part 4. How it works (black): one month, one scroll

**Headline:** "Here's your month."

**Layout:** a pinned iPhone on the right (desktop); five short chapters scroll on the left. A date ticker above the phone advances as you scroll: 25 Dec → 28 Dec → 11 Jan → 15 Jan → 27 Jan. Each chapter swaps the phone screen (crossfade + 12px rise) and fires 1–2 UI pop-outs.

The five chapters (bold lead, then one grey line):
1. **"25 Dec · Your plan arrives early."** "Change anything. Approve now. It runs on payday." Pop-out: the plan rows.
2. **"28 Dec · One tap. Done."** "Bills, family, savings and investing, all at once." Pop-outs: Face ID, then a pot filling.
3. **"11 Jan · A gentle halfway check."** "Know if you're spending fast, before it's too late." Pop-out: the pace bar.
4. **"15 Jan · Rent day, no stress."** "Your Rent pot filled every payday. The cheque just clears." Pop-out: "Cheque cleared · 13,500".
5. **"27 Jan · Your month in one story."** "Rent paid. Family paid. Money invested." Pop-out: a recap slide.

**Mobile:** the chapters stack, each with its own small phone and pop-out.

**Trust card under the story:** "Salary lower than expected? Nothing runs. Your plan waits for you, and rent and school fees stay safe."

## Part 5. Made for the UAE (white)

**Headline:** "Built here. For here."

**Lead:** "Not a European app with a translated menu. Made for how life and money work in the Emirates."

**A bento of 6 tiles in varied sizes,** never a uniform grid. Each tile has one live micro-interaction:
1. **Dirham sign + Arabic** (large tile)
   - "AED" morphs into the official dirham sign.
   - Then the mini Home screen flips into Arabic and mirrors.
   - Caption: "The new dirham sign. Full Arabic, right to left."
2. **UAE PASS**
   - The "Continue with UAE PASS" button presses itself, and the details fill in.
   - Caption: "Open an account with your national digital ID. No forms."
3. **Aani**
   - A 3-second transfer to a +971 number: "Sent instantly".
   - Caption: "Pay anyone in the UAE by phone number. In seconds."
4. **Rent cheques + school fees**
   - A 4-cheque timeline and a term countdown filling.
   - Caption: "Big payments, saved every payday."
5. **Gold** (gold accent)
   - The 24K price per gram ticking, with 22/21/18K below.
   - Caption: "Dubai gold, from 10 dirhams."
6. **Eid + Halal mode**
   - An Eid pot filling, plus a Halal toggle.
   - Caption: "Plan for Eid. Optional Halal investing."

**Under the bento, a "Made for" strip:** a horizontal row of situation chips that scrolls on mobile.
- **Built:**
  - "First time investing"
  - "Family costs first"
  - "Rent by cheque"
  - "Want full control"
- **Labelled "Coming 2027":**
  - "Saving for a flat"
  - "Talk to an adviser"

## Part 6. Invest and spend (black): the cards moment

**Headline:** "Grow your money. Spend it in style."

**Left: invest, three short rows.** Each has a small live element:
- "Stocks and funds from 100 dirhams. Fees shown first." (a mini chart you can scrub)
- "Not sure what to pick? Answer 5 questions. Get a ready portfolio." (the result card, bad year first)
- "Gold from 10 dirhams, at the Dubai rate." (the gold chip)

**Right: "Choose your metal."**
- The Black, Desert Gold and Pearl cards, rendered large with the real textures.
- On scroll-in they fan out from a stack. They tilt toward the pointer, and a spotlight sweeps the Desert Gold card once.
- Three facts underneath: "Freeze in one tap" · "Pay in 150+ currencies (Example)" · "Free to order (Example)".

**Footnote:** "Capital at risk. Past ranges, not a forecast."

## Part 7. Fees and trust (white)

**Headline:** "Every fee in dirhams. Nothing moves without you."

**Left: a receipt card** (real app component style). "Investing 1,000 dirhams":
- order fee
- currency conversion
- fund cost per year
- **Total ≈ 2.67 dirhams (Example)**

The lines must add up exactly. Underneath: a compact fee table (plan 0.00, Aani 0.00, family transfer, gold spread). Its header says "Example values".

**Right: four trust rows** with Phosphor icons:
- "CMA licence pending. Check the register at launch."
- "Your investments are held in your name by a regulated custodian."
- "Face ID, plus limits you set yourself."
- "Every plan waits for your approval."

## Part 8. FAQ and final call (black), plus footer

**FAQ:** an accessible accordion, 6 questions. Each answer is 2 short sentences, plain words.
1. "How does the app see my salary and bills?"
2. "Does anything move without my approval?"
3. "What does it cost?"
4. "What if my salary is lower one month?"
5. "Is there Arabic and a Halal option?"
6. "I'm a freelancer or business owner. Can I use it?"
   - Answer: "Version one is for salaried residents. Freelancer and business accounts are coming in 2027."

**Final call (full height):**
- **Headline:** "Your next payday could be your first sorted one."
- **Buttons:** "Open the app" + a large QR code labelled "Open on your phone".
- **Background:** image **D** (Part 10) with the real Desert Gold card render composited in code on top.

**Footer:**
- product links
- legal
- the honest prototype line
- the risk warning
- **Sources** (every number on the page, linked)
- photo and image credits
- a trademark line
- EN | عربي

## Part 9. Arabic, SEO, share preview

**Arabic:** a full version at `/ar`.
- `dir="rtl"`, `lang="ar"`, logical CSS properties.
- Translate with the app's glossary, in Modern Standard Arabic as a UAE bank writes, with a native-editor self-review pass.
- Charts, logos, numbers and the dirham sign are not mirrored. Use Western digits.
- The switch keeps the current section.

**SEO** (built fully, but kept out of search):
- **Titles:** EN "Trade Republic UAE · One payday. One approval." and AR equivalent.
- **Meta descriptions** under 155 characters.
- **Language tags:** canonical + hreflang (en-AE, ar-AE, x-default).
- **Share images:** Open Graph and Twitter cards with a 1200×630 share image per language. Image **A** is the background; compose the headline, the real phone with the ring, and the Desert Gold card edge in code. No text inside the generated image itself.
- **JSON-LD:** WebSite and FAQPage only. No schema claiming to be a licensed bank.
- **Keep out of search:** `sitemap.xml`, `robots.txt` with `Disallow: /`, and the meta tag `noindex, nofollow`, with a code comment "Flip at launch".
- **Pre-render / and /ar to static HTML at build time** (a Vite prerender plugin or a build-time render step). Verify with view-source that the H1 and section text are in the HTML.

## Part 10. Images: photographic quality or nothing

**Principle:**
- Real things (places, streets, buildings) use real licensed photographs from Unsplash or Pexels: no identifiable faces, credited in the footer, downloaded and stored locally.
- Generated images (`$imagegen`) are used only for materials, light and abstract backgrounds, where generation looks real.
- **Never generate people, hands, phones, readable text or logos.**

**How to write every generation prompt:** like a photographer's shot list. Always specify:
- subject
- setting
- time of day
- light source and direction
- camera and lens (focal length, aperture)
- depth of field
- composition and negative space for text
- colour grade
- film grain
- **what to avoid**

**The "real photo" bar.** Generate 4 variants per image, then inspect each at 200% zoom. Reject any image with:
- warped straight lines
- melted edges
- fake text or glyphs
- plastic or waxy surfaces
- HDR halos
- oversaturated teal-orange
- impossible reflections
- too-perfect symmetry

If no variant passes, use a real photo or a code-drawn gradient instead. Afterwards:
- Post-process the image: crop, grade toward the page palette, add 2–3% film grain.
- Compress to AVIF/WebP within budget.
- Log the prompt, the chosen seed or variant, and the rejected reasons in `src/assets/generated/prompts.md`.

**The prompts:**

- **A. Hero and share background: "Dubai dusk bokeh"**
  > Photograph, not illustration. View from a high-floor apartment window in Dubai Marina at blue hour, about 20 minutes after sunset. The city lights are rendered as large, soft, out-of-focus bokeh discs. Warm sodium-orange and white points sit against a deep indigo-to-charcoal sky gradient, with a faint last band of amber on the horizon. Shot on a full-frame camera with an 85mm lens at f/1.4, focus set to a point in the near foreground so the whole city is completely defocused. No buildings recognisable. Composition: lights concentrated in the lower right third; the upper left two thirds is dark, smooth negative space for headline text. Subtle natural film grain (Kodak Portra 800 look), gentle contrast, true blacks, no HDR, no lens-flare streaks, no stars, no text, no people, no reflections of a room or window frame. 16:9, high resolution.

- **B. iOS wallpaper for the open-the-app sequence: "desert silk"**
  > Macro photograph of heavy matte silk fabric in soft, wide folds, lit by a single large window light from the upper left at golden hour. Colours: warm sand, muted apricot and deep shadow brown, low saturation. Shot with a 100mm macro lens at f/5.6, the folds slightly out of focus at the edges. Smooth tonal transitions, no visible weave pattern, no sheen hotspots, no text, no objects. Portrait 9:19.5, calm, so app icons stay readable on top.

- **C. Card textures** (reuse the existing generated textures only if they pass the bar above; otherwise regenerate):
  - **Black:**
    > Extreme macro photograph of black anodised aluminium with a very fine brushed grain running horizontally. Soft studio softbox light from above creates one gentle gradient highlight. No scratches, no fingerprints, no text, no logos. Flat, front-on, evenly in focus, 85.6:54 aspect.
  - **Desert Gold:**
    > The same, but warm champagne-gold anodised aluminium, satin finish, subtle and expensive, never yellow or shiny.
  - **Pearl:**
    > The same, but soft white ceramic-like metal with a barely visible iridescent shift from cool to warm.

- **D. Final call background: "travertine light"**
  > Overhead photograph of a pale travertine stone surface in a Dubai apartment. Late-afternoon sun comes through window blinds, casting long soft diagonal stripes of warm light and shadow across the stone. Natural stone pores and texture visible but subtle. Shot with a 50mm lens at f/4, top-down, slight vignette. Warm neutral grade, no objects, no text, no people. Large empty area in the centre for a card to be composited in code. 16:9.

- **E. Problem section photo: use a real photograph.** Search Unsplash or Pexels for "Dubai residential tower blue hour", "Al Barsha street evening" or "Dubai apartment balcony dusk". Choose one with no identifiable people, no prominent brand signage and an honest, documentary feel, not a postcard. Credit it in the footer. If nothing suitable exists, use image A cropped differently.

## Part 11. Performance, the open-the-app moment, self-review

**Performance (non-negotiable):**
- **Targets:** Lighthouse mobile **Performance ≥ 95**, Accessibility 100, Best Practices 100, SEO 100 (scored without noindex during the test run only; note this), on both / and /ar.
- **A slim landing entry:** the landing must not load the app's routes, store, presenter code or the charts library until "Open the app" is clicked. In-page app components are dynamically imported when their section nears the viewport.
- **Images:**
  - AVIF/WebP with explicit width and height
  - the hero background under 120 KB
  - photos under 180 KB
  - UI cut-outs under 60 KB each
  - lazy-loading below the fold
  - `fetchpriority="high"` only for hero media
- **Fonts:** self-hosted subsets; preload only the hero weights; Arabic font only on /ar.
- **Layout stability:** CLS < 0.02.
- **Measure before and after each part,** recorded in docs/QA.md. If a part pushes Performance below 95, fix it before moving on.

**The open-the-app sequence** (finishing what prompt 4 left undone). Clicking "Open the app" runs:
1. The page fades.
2. The hero phone glides to centre.
3. An iOS home screen appears: wallpaper B, 8 neutral generic app icons, and the Trade Republic icon in the dock.
4. The Trade Republic icon is tapped and expands (iOS app-open zoom).
5. A black launch screen with the wordmark shows for about 0.8 seconds.
6. Then Welcome / UAE PASS on a first visit, or Face ID otherwise.

**Timing:** under 2.5 seconds, played once per session; Reduce Motion jumps straight in.

**Self-review loop (after every part):**
1. **Capture.** Use Playwright to screenshot / and /ar at 1440×900, 1920×1080, 1280×800, 768×1024 and 390×844. Record videos of:
   - the hero loop with its pop-outs
   - the plan builder
   - the scroll story
   - the bento
   - the cards fan-out
   - the open-the-app sequence
2. **Compare against the best:** trade-republic.com, apple.com product pages (iPhone, Apple Card), revolut.com, wise.com, stripe.com and linear.app. Write one sentence per section on what the best reference does better, then close that gap.
3. **Score each section 1–5 on:**
   - **5-second clarity:** could a 12-year-old say what it means?
   - wow (would eyes widen?)
   - typography
   - rhythm
   - motion quality
   - UAE authenticity
   - honesty (sources visible, nothing fake)
   - **image realism:** would a photo editor believe it?
   - accessibility
   - performance
4. **Fix and repeat.** Fix everything below 4 and repeat, up to 3 rounds. Add lessons to AGENTS.md → Lessons learned, and scores to docs/design-review.md.

## Part 12. Quality gates

- **Tests:**
  - plan builder maths (the parts always equal the salary, impossible inputs are handled, no negative values)
  - the receipt lines add up to the total
  - number formatting in both languages
  - FAQ accordion accessibility
  - the language switch keeps the section
  - reduced-motion paths render complete
- **End-to-end checks:**
  - landing → plan builder → open the app with that plan
  - landing → /ar → open the app in Arabic
  - every anchor link
  - the QR code target
- **Build:** typecheck, lint and the production build are clean. The pre-rendered HTML contains the H1 on / and /ar.
- **Anti-slop grep clean.** No "AED" in landing copy except the fee table and legal text. Every number has a source line. Every sentence is 14 words or fewer (script check, reported).
- **docs/QA.md** gets the landing section inventory, the screenshot manifest, and a 60-second landing demo script for the presentation.

## Report back with

1. Commits.
2. Lighthouse for / and /ar (mobile and desktop), before and after.
3. Design-review scores per section, and the reference comparison notes.
4. Image log: prompts used, variants rejected and why, sources and credits.
5. The 60-second landing demo script.
6. What you couldn't do.
7. Assumptions I made.
