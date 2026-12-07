# Codex prompt 7: landing page v3, built the way Trade Republic's own team builds

Paste everything below the line into Codex (same project).

---

You are the same team: a senior brand designer, a motion designer, a conversion copywriter and a front-end engineer. Read AGENTS.md (Lessons learned), docs/design-review.md and docs/QA.md first. This prompt overrides prompt 6 wherever they differ; update AGENTS.md. Commit and push after each part. Don't ask me questions; list your choices under "Assumptions I made". Run the self-review loop (Part 8) after every part.

## Why we are redoing it

A review of the live landing page found that it works, but it reads as a collection of widgets, not a page a Trade Republic designer would ship. Specific problems:

**It still looks like a demo:**
- "Example ·" captions under almost every block ("Example · Arjun's December demo", "Example · App gold quote", "Source: Prototype card features")
- a "Demo" pill inside the phone screens
- a "Freeze example card" button
- a "Show English" button
- a checkbox toggle

**It looks unfinished:**
- visible horizontal scrollbars under the quotes and the "Made for" chips
- empty grey phone frames before content loads
- gold prices visibly mid-roll ("22⁴.00")
- big empty black gaps in the hero and the scroll story

**It looks generic:**
- a postcard Burj Khalifa skyline photo
- a bento of unrelated tiles
- no real people anywhere
- the logo isn't the real Trade Republic logo, and it doesn't stay put as you scroll

**It's too long and too busy:** the quote marquee, the "Made for" chips, the bento, the mini risk quiz and the card toggles all compete.

## Study the real thing first (required)

Open https://traderepublic.com/en-de (and /en-fr) in Playwright at 1440×900 and 390×844, and scroll the whole page. Write `docs/tr-landing-anatomy.md` describing exactly what you see. What we observed:

**Layout:**
- **A floating logo:** "TRADE REPUBLIC" plus the flag mark, fixed top-left. There is no header bar behind it, and it changes colour (black ↔ white) to stay visible over light and dark sections.
- **Top right:** "Log in", and a **sticky black "Get the app" card with a QR code** that stays on screen on desktop the whole way down, inverting to white on dark sections.
- **A one-line risk bar** at the very top: "Grow your money responsibly. Explore all benefits & risks ›".

**Content:**
- **The hero is human:** a real person in a selfie-style video on the left, a short product headline on the right, three bold/grey lines and one black pill button.
- **Every section uses one repeated pattern:**
  - a huge 2-line headline (2–4 words per line, e.g. "Earn while you spend", "Save now for later")
  - three lines of **bold lead + grey continuation**
  - one large real photo or video: real hands holding the phone or card on a light background, or a real person
  - sections alternate left and right
- **A "Trusted by millions" section** with a real ambassador holding the card, plus 3 bold/grey stat lines.
- **A plain FAQ** with + toggles.

**Motion:** restrained. Headlines sharpen from a soft blur as they reach the top. Videos loop silently. There's lots of white, but every section is anchored by big media.

**Our page must feel like it came from the same team: same pattern, same restraint, our UAE story.** Fewer sections, bigger media, real people and real hands, and no widget clutter.

## Part 1. Delete list

Remove all of these completely:
- every "Example ·" / "Source: Prototype…" caption under blocks (disclosure moves to Part 7)
- the "Demo" pill inside every phone screen (render app screens with presenter controls hidden)
- the "Freeze example card" button, the "Show English" button, the Halal checkbox, the Eid progress bar tile
- the quote marquee (the research quotes move to our presentation, not the landing)
- the "Made for" chip strip and its scrollbar
- the bento grid
- the mini risk quiz
- the card style toggle buttons
- the Burj Khalifa skyline photo
- the "Here's your month" five-chapter scroll story (replaced by one strong section; see Part 4)
- all visible scrollbars, and any number visible mid-animation (NumberFlow must finish before the element is visible, or show the final value with reduced motion)

## Part 2. Global frame: logo, sticky QR, risk bar, mobile bar

**The real logo:**
- Use the official Trade Republic wordmark with the flag mark, as an SVG, untouched: no redrawing, recolouring beyond black/white, or stretching.
- Source it from the real site's own asset (inspect traderepublic.com and download the logo SVG it serves) or from Wikimedia Commons.
- Store it in `public/brand/` with its source noted in docs/logo-sources.md.

**Floating logo:** fixed top-left, no bar behind it.
- It stays readable on every section: switch black/white per section theme using IntersectionObserver on `data-theme="light|dark"` sections, with a 200ms crossfade. Don't use mix-blend-mode, which breaks on video.
- Our only addition is a small "UAE" label after the mark, in the same weight and a lighter grey.

**Top right (desktop):** "Log in", an EN | عربي switch, and a **sticky "Get the app" card** with a real QR code to /app.
- It stays on screen while scrolling and inverts on dark sections, as on the real site.
- Clicking the card on desktop also opens the app (with the open-the-app sequence).

**Risk bar:** one line at the very top: "Grow your money responsibly. Explore all benefits and risks ›", linking to the fees and risks section.

**Mobile:**
- The floating logo stays top-left; a menu button sits top-right.
- No QR card. Instead, a **sticky bottom bar** with an "Open the app" pill appears after the hero.
- Everything is single-column, media full-bleed, with 20px side margins and no horizontal scroll at 320px.

## Part 3. People and photography: the human element

The real Trade Republic site is built on real people and real hands. We do the same, honestly.

**People:**
- Use real licensed photographs of real people living a UAE life. They're lifestyle imagery, **never presented as customers or endorsers**: no names, no quotes, no "ambassador" label.
- **Source:** Unsplash or Pexels, licence-checked. Download them, store them locally, and credit them in the footer.
- **What we're looking for:**
  - a young South Asian professional in Dubai on a balcony at dusk looking at their phone
  - a woman in a modern Dubai apartment
  - a family moment at home
  - hands holding a phone over a café table
- Choose natural, documentary-feeling shots over glossy posed stock.

**Our own photos come first:** create `src/assets/landing/people/` with a README. Any photo placed there by the team (e.g. a group member's shoot) automatically replaces the stock photo with the same slot name. Slot names:
- `hero-person`
- `plan-hands`
- `send-hands`
- `grow-hands`
- `trust-person`

**Hands and devices:**
- Find real photos of hands holding a phone or a card against a light background (search "hand holding phone white background", "phone mockup hand").
- Composite our real app screens onto the phone screens in code (CSS 3D transform matched to the screen corners), so the UI is crisp and real.
- Do the same for the card: composite our real card render (Desert Gold for one shot, Black for another) into a hand photo.

**Never generate people, faces, hands or bodies with AI.** Generated images are allowed only for backgrounds and materials (the existing dusk and texture assets), under prompt 6's quality bar.

## Part 4. The page: 6 sections in Trade Republic's pattern

Each section uses the same anatomy:
- an eyebrow (optional, small)
- a **2-line headline, 2–4 words per line**, Inter 740, 88/86 desktop, 52/52 mobile
- **three bold/grey lines** (bold lead + grey continuation, 20/28)
- one black pill button
- **one large media block** (real photo with composited UI, or the live phone), sections alternating left and right

Sections alternate between light (#FFFFFF, or #F5F5F4 for the calculator card) and dark (#000).

**1. Hero (light)**
- **Media, left:** `hero-person`, full height of the hero. A real person in Dubai at dusk looking at their phone. Its screen shows our salary notification sliding in, then the plan ring splitting (composited live UI). If the Remotion film arrives later, it replaces this via the `heroMedia` prop.
- **Right:**
  - **H1:** "One payday. / One approval."
  - **Lines:**
    - **"Your month, sorted."** Your salary lands, we plan rent, family, savings and investing.
    - **"You approve once."** One Face ID. Nothing moves without you.
    - **"Every fee in dirhams."** Shown before you pay, always.
  - **Button:** "Open the app".

**2. The problem (dark)**
- **Headline:** "Monthly salary. / Lumpy life."
- **Lines** (real numbers, source in small grey under each line):
  - **"188.8 billion dirhams"** sent abroad from the UAE in 2025. *(Central Bank of the UAE, Financial Stability Report 2025)*
  - **"49% of savings"** in the UAE sit in cash. *(BlackRock, Read on Retirement GCC 2026)*
  - **"Rent in a few big cheques."** School fees every term. Payday comes once a month.
- **Media:** a real, documentary photo of a UAE residential building or a quiet street at blue hour, not a skyline postcard. Overlay a thin, elegant calendar strip across its bottom edge marking 12 paydays, 4 rent cheques, 3 school terms and Eid. The strip animates once on view.

**3. Plan your payday (light)**
- **Headline:** "Plan your / payday."
- **Lines:**
  - **"One plan for the whole month."** Bills, family, safety, investing and spending.
  - **"Rent cheques and school fees, covered."** A little set aside every payday, so the big day is calm.
  - **"Salary lower than expected?"** Nothing runs. Your plan waits for you.
- **Button:** "See your month ↓" (scrolls to the calculator).
- **Media:** `plan-hands`, a real hand holding a phone. The phone shows our Payday preview, then the Rent pot with "Fully covered", crossfading every 4s. Two subtle UI pop-outs float beside the phone: "Rent cheque · fully covered" and "Fee [dirham sign] 8.27".

**Calculator band (light grey card, directly under section 3), like Trade Republic's "Calculate subsidies":**
- **Headline:** "See your month in 10 seconds."
- **The same plan builder logic as now, restyled:**
  - **Inputs:** salary, rent per year with the number of cheques, money home, school fees.
  - **Output:** the ring, the five parts, "Rent pot: [sign] X per payday" and "Left to spend".
  - **Controls:** iOS-style sliders, no web number inputs.
  - One line of small print, and the "Open the app with this plan" button.

**4. Send and spend (dark)**
- **Headline:** "Send home. / Spend anywhere."
- **Lines:**
  - **"Money home at a clear rate."** The fee in dirhams and what they receive, before you send.
  - **"Pay anyone in the UAE in seconds."** With Aani, the Central Bank's instant payments: just a phone number.
  - **"A metal card that feels like it."** Black, Desert Gold or Pearl. Freeze it in one tap.
- **Media:** `send-hands`, a real hand holding the Desert Gold card (composited render) on travertine. On scroll, the Black and Pearl cards slide out behind it and fan, tilting toward the pointer on desktop. No buttons on the cards.

**5. Grow your money (light)**
- **Headline:** "Grow from / 100 dirhams."
- **Lines:**
  - **"Stocks and funds, fees shown first."** Start small, add a little every payday.
  - **"Not sure what to pick?"** Five questions, one ready portfolio. The bad year is shown first.
  - **"Dubai gold from 10 dirhams."** 24 karat, at the Dubai rate. Investing involves risk.
- **Media:** `grow-hands`, a real hand holding a phone with our Invest screen; it crossfades to the Gold screen. One pop-out: the 24K price per gram (static final value, no visible rolling).
- **Under the lines, one quiet sentence:** "Saving for your own flat? Property slices are coming in 2027."

**6. Made for the UAE: our "Trusted by millions" (dark)**
- **Headline:** "Built here. / For here."
- **Media:** `trust-person`, a real person, natural and warm, e.g. a professional in Dubai holding a phone. On the phone screen, our Home flips from English to Arabic every 5s (composited live UI).
- **Lines** (five here, the only exception to three):
  - **"Sign up with UAE PASS."** Your national digital ID. No forms, no branch.
  - **"Full Arabic, right to left."** And the new dirham sign everywhere.
  - **"Your salary, seen the moment it lands."** Through AlTareq open finance, only with your consent.
  - **"Eid, school terms and rent cheques."** Planned like the UAE actually lives.
  - **"An optional Halal mode."** Sharia-screened investing, when you want it.
- **Trust line under it** (grey, small): "CMA licence pending · Investments held in your name by a regulated custodian · Face ID and limits you set".

**FAQ (light):** same as prompt 6 (6 questions), styled exactly like Trade Republic's: a large "FAQ" title, question rows with "+", and thin dividers.

**Final band (dark):**
- "Your next payday could be your first sorted one."
- An "Open the app" button and the QR code.

**Footer:** product links, legal, risk warning, sources, photo credits, the honest prototype line, trademark line, EN | عربي.

## Part 5. Motion: Trade Republic's restraint, plus one signature

- **Headlines:** sharpen from a 12px blur and 0.6 opacity to crisp as they enter (as on the real site), 500ms ease-out. They slightly blur again as they pass under the floating logo at the top.
- **Media:** fade and rise 24px once on entry.
- **Composited phone screens:** crossfade on a slow loop (4–5s). The loops pause off-screen.
- **Signature:** in section 3, the plan ring split plays once, perfectly, when the phone reaches the centre of the viewport. Pop-outs spring out after it.
- **Cards** fan on scroll in section 4.
- **No other animation.** No rotating hero words, no marquee, nothing continuous except the screen crossfades.
- **Reduced motion:** with `prefers-reduced-motion`, everything shows its final state instantly.

## Part 6. Copy rules

- Use only the copy in this prompt. Every sentence is 14 words or fewer.
- Plain everyday words; every UAE term is explained in 4–8 words at first use.
- No "Example" labels on the page body. No exclamation marks, no emoji.
- Arabic (/ar) is translated with the glossary, then the native-editor self-review pass.

## Part 7. Honesty without clutter

- **One disclosure** in the footer, plus one line in small grey under the calculator: "Prototype by EMLV Group 6 with demo data. Not an offer of financial services. Not affiliated with Trade Republic Bank GmbH. Numbers in the app are illustrative."
- **Stats** keep their sources, as small grey lines under the stat, not "Example" tags.
- **Photo credits** go in the footer. People in photos are never named, quoted or described as customers.
- Keep **noindex**, the pre-render, sitemap, robots, hreflang and Open Graph from prompt 6.

## Part 8. Performance, mobile, self-review

**Performance:**
- Lighthouse mobile **≥ 95** on / and /ar (A11y, Best Practices and SEO all 100, SEO scored without noindex during the test).
- Photos are AVIF, sized per breakpoint with `srcset`, under 160 KB each. The hero photo is preloaded.
- The composited UI is lazy-loaded per section. The app bundle loads only on "Open the app".

**Mobile:**
- Check at 320, 360, 390 and 430 widths, plus iPad 768 and 1024.
- **Checklist:**
  - no horizontal scroll
  - the sticky bottom bar never covers content (add bottom padding)
  - the floating logo stays readable
  - tap targets are 44px or larger
  - photos are cropped well (set `object-position` per breakpoint)

**Self-review loop:**
1. Capture / and /ar at 1440×900, 1920×1080, 1280×800, 390×844 and 360×740, and video the full scroll.
2. **Put each of our sections side by side with the matching section of traderepublic.com** (same viewport) in `docs/tr-vs-ours/`. Score 1–5 on:
   - "same team?"
   - clarity in 5 seconds
   - media quality
   - human warmth
   - restraint
   - typography
   - mobile
   - honesty
   - performance
3. Fix anything below 4 and repeat, up to 3 rounds.
4. Record the lessons in AGENTS.md and the scores in docs/design-review.md.

## Part 9. Quality gates

- **Tests:**
  - the logo theme switching per section
  - the sticky QR card on desktop only
  - the mobile sticky bar
  - the calculator maths
  - no "Example" string in landing body copy
  - no visible scrollbars (`overflow` checks)
  - reduced-motion final states
- **End-to-end flows:**
  - landing → QR card click → open-the-app sequence → Welcome
  - landing → calculator → app with plan
  - /ar → app in Arabic
- **Build:** typecheck, lint and the build are clean. Pre-rendered HTML contains the H1.
- **docs/QA.md:** landing v3 inventory, image credits and a 45-second landing demo script.

## Report back with

1. Commits.
2. The `docs/tr-landing-anatomy.md` summary.
3. Side-by-side scores per section.
4. Lighthouse for / and /ar.
5. Photo sources and credits, and which slots are ready for our own team photos.
6. What you couldn't do.
7. Assumptions I made.
