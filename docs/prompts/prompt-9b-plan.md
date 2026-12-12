# Prompt 9b implementation plan

1. Capture the production build at `8d2706f` in English and Arabic. Pin both canonical plans with regression assertions.
2. Add shared signed performance, fee and share formatting. Apply it across the inventory using existing values and the correct denominator for each display.
3. Make verified UAE PASS signup continue into Money Profile and the existing plan review. Remove the older flows, update entry points and walk-throughs, and verify that retired URLs no longer resolve.
4. Recapture the changed screens and landing media. Run the tests, build, lint, type check, bilingual browser matrix and sampled Lighthouse accessibility. Merge after verification.

## Part A inventory

| Surface | Displays and source |
|---|---|
| Home and pots | Daily account market movement, Investments summary and sparkline, Islamic cash annual illustration, pot progress and mid-month spending pace in `home-overview.tsx`, `mid-month-check.tsx` and pot details. |
| Invest and search | Portfolio headline and chart, allocation mix, managed holding, position values and cost basis, market rows, sparklines and sort in `invest.tsx`, `chart.tsx` and `sparkline.tsx`. Keep the existing price series and match the selected chart period to the displayed move. |
| Assets and orders | Asset chart and selected period, owned position, annual fund cost, dividend yield, cost example, order execution fee, currency conversion and yearly fund cost in `invest.tsx`. Use the user's contribution or the existing labelled example order where applicable. Show past performance only where the existing series or data provides it. |
| Gold | Per-gram quote and daily move, held gold cost basis, allocation to Grow, buy spread and karat quote table in `gold.tsx`. Karat prices remain quotes in dirhams per gram. |
| Money Profile and illustrations | Paid in, typical and bad-year outcomes, calculation sheet, goal currency conversion, plan reasons, skip illustration and the yearly cash example in `money-profile.tsx`, `money-profile-why.tsx`, `plan-skip.tsx` and supporting rules. Use the existing scenario assumptions and label them as illustrations. |
| Payday | Five allocation shares in overview, preview, proposal, review, trial, approval, history and January. Bills and scheduled payment progress use the existing targets. In the receipt, show the family fee against the principal, gold spread against gold and annual fund cost against the portfolio contribution. |
| Payments, transfers and Aani | International quote, review, tracking and transaction detail, local transfer review, fee Help and spending breakdown. Preserve FX rates as currency units. Show a margin only against an existing reference rate. Aani review states No fee. |
| Monthly recap and export | Grow portfolio movement and monthly period, signed contributions, transfer fee, Safety target, Spend and shared image. Preserve the existing 1.94% monthly illustration and export privacy. |
| Landing | Calculator parts, transfer fee and after-fee figure, product fee and gold callouts, public FAQ/metadata and both versions of the app captures. Replace displayed screenshots that carry old amounts-only labels or old questions. |
| Other ratios | Payment category distribution, budget pace, rent and other big-payment pots, Zakat estimate, Halal preference and other contextual rates. Ratios stay tied to their explicit basis. Keep precise fee terms visible where one decimal would misstate a rate. |

Use the existing values and sum the five displayed salary shares with largest-remainder rounding for valid plans. Use an owned position's cost basis for its All time change, and the previous price or plotted start for a market period. Suppress signed investment return percentages below 50 dirhams, while retaining the amount and period. Keep hidden figures private, including on the recap export.

## Part B removal inventory

| Old item | Replacement | Files |
|---|---|---|
| Arjun trust, three questions and starter recommendation | Money Profile consent, questions and result before the shared plan | `src/routes/app.arjun.*`, `src/components/fintech/payday.tsx`, `src/components/plan/arjun-screens.tsx`, `src/data/arjun-questions.ts`, legacy demo state and tests |
| Farah's separate bank, payday and protected-expense onboarding | Money Profile's data and dependants steps, and the shared Payday Bills breakdown | `src/routes/app.farah.*`, `src/components/fintech/payday.tsx`, `src/components/plan/farah-screens.tsx` |
| Persona-coded proposal, review, approve and trial aliases | Shared Payday URLs and the presenter persona control | `src/routes/app.$story.*`, `src/components/fintech/payday.tsx`, legacy plan screens and route tests |
| Invest risk and managed-portfolio questionnaire | Money Profile from Invest, with the existing portfolio valuation and fund disclosures | `src/routes/app.invest.risk.tsx`, `src/components/fintech/managed.tsx`, `src/components/fintech/invest.tsx`, `src/lib/managed.ts`, stage guide and associated tests |
| UAE PASS follow-up tax, funds and PEP choices, and alternate email signup | Keep verified identity review and Face ID. Continue new signup into Money Profile. Keep the existing-account sign-in path. | `src/routes/app.onboarding.tsx`, `src/components/fintech/uae-pass-onboarding.tsx`, `src/routes/app.index.tsx` |
| Legacy component tree, strings, labels and walkthroughs | Remove dead components and question state. Replace public product copy and active links with the Money Profile. Preserve source briefs as dated records. | `src/components/plan/`, `src/context/`, both Arabic dictionaries, landing copy/FAQ/metadata, Profile and Help, `docs/QA.md`, `docs/qa/`, `README.md`, current test scripts |

The final grep covers shipped source, active scripts and documentation. This removal inventory records the retired identifiers. The Lovable build pack points to the shared flow, and Git history retains its earlier brief. Verify both the real signup path and the continued absence of those screens in navigation.
