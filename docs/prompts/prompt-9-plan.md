# Prompt 9 · Money profile implementation plan

## Delivery order

1. Implement the pure rules, default fixtures, and tests. Add the six lazy-loaded steps and result. Keep UAE PASS and the existing plan approval as the entry and exit paths.
2. Add the five Why? sheets to plan review and wire first fund order explanations to the completed order.
3. Add the saved Profile view, source history, edits, redo, disconnect, calculation notes and the presenter shortcuts.
4. Replace the landing trust photo with the profile explanation and a capture of the actual outcome picker. Keep both landing routes pre-rendered.
5. Add confirmation-only Home profile checks. Run the bilingual end-to-end flows and screenshot review, then finish the rationale and QA handover. Merge after gates pass.

## Screens and routes

| Screen | Content and entry |
|---|---|
| What we found | Enter through Profile, the Home link after UAE PASS, or the presenter. Explain AlTareq simulation, consent and manual entry. Label the source, date and confidence of each fact. |
| Your situation | Income stability and dependants. Explain the visa gap, commitments and cushion target. |
| Your goal | Goal, time horizon, staying in the UAE and currency. Show the goal in both currencies where relevant. |
| Ups and downs | Three real-money outcomes and a reaction to a loss. Use CSS range bars and native radio controls. |
| What you know | Product experience and two required questions. Explain missed answers inline and carry them to the first fund buy. |
| How you like it | Halal choice, help preference and a demo adviser request sheet. |
| Your money profile | Four editable cards, saved facts and answers, redo, disconnect and the calculation sheet. |
| Plan review | Five Why? sheets with the numbers, reasons and relevant Edit targets. Existing hold, spend, fees and approval remain in place. |
| Home profile check | A card with two actions for an event raised through the demo controls. |

Use `/app/profile/money-profile` for the saved result and `/app/profile/money-profile/{step}` for the six steps. Use a URL return target drawn from internal routes for an edit or first order. Maintain progress and focus on screen changes. Keep the presenter persona labels in the presenter surface.

## State and invariants

- Store one optional draft and saved profile per simulated account. Store consent or manual source, captured date, editable observations, answers (including skipped values), preferences, overrides, and review acknowledgements. Derive capacity, product explanation and the suggested split in the rules module. Keep a saved profile when a user starts a redo.
- Store the proposed mix with the plan that gets signed. Keep the unsigned proposal separate from the signed snapshot and posted ledger. Editing, disconnecting, viewing or confirming a profile check cannot debit money or rewrite an approved month.
- Keep amounts as integer fils. Keep Bill and Family bases aligned with the canonical plan fixtures. Changes to read rent, usual bills and family transfers flow through as deltas. Farah’s existing rent, school and other commitments still total 19,000 in the plan even though the newly displayed facts describe a different rent amount and a term invoice.
- Use 0.8 and 4 months as the profile’s demo cushion inputs. Keep the existing balances and allocations intact. Distinguish the raw capacity band from tolerance and product understanding. Use a conservative default after a skip.
- Preserve the existing fee calculation outside the five headline allocations. Represent bands as a suggested range and save an explicit override. Keep the first fund warning until a purchase succeeds. Keep presenter prompts and private sample data outside public output.

## Rules and regression tests

| Rule | Expected checks |
|---|---|
| Capacity | Starter below the 3- or 6-month target, Building at it, and Full with 6 months and a horizon of at least 5 years. Income changing and still below target gives zero. Cover exact boundaries. |
| Horizon | Under 3 years diverts the suggested Grow amount to Safety. Show the additional illustrative conversion for INR or PKR goals. |
| Tolerance | Use the picker and a behaviour cap. Growth plus Sell everything yields Balanced and an explanation. Show the bad year first. |
| Understanding | An answer is required for each check. A wrong answer explains the concept and leads to a first fund buy warning. Cancelling or failing an order keeps the warning. A completed buy clears it. |
| Preferences and override | An explicit Halal answer filters recommendations. Help changes guidance only. Preserve an override with a reason when above band. Not yet sets Grow to zero and adds its amount to Safety. |
| Canonical allocations | Arjun 5,800 / 1,500 / 1,200 / 200 / 3,300. Farah 19,000 / 4,500 / 1,500 / 1,000 / 2,000. Verify all five parts and their mix. |
| Persistence and consent | Edits survive a reload, update the unsigned draft and preserve signatures. No Home card changes an answer until confirmation. Check English and Arabic, keyboard selection, focus and 44 px controls. |

## Landing inventory

| Current section | Planned change |
|---|---|
| Payday hero | Keep the hook and app links. |
| Your month | Keep the UAE calendar context. |
| How it works | Keep the illustrated plan and the interactive calculator. |
| Send and spend | Keep the card and transfers content. |
| Grow | Keep the investment and loss context. |
| Made for the UAE | Replace the trust photograph with Your situation first. Then the plan., immediately after the calculator. Preserve the anchor and move the licence, custody and limits wording to the footer. |
| FAQ, final app entry, footer | Keep the FAQ, app links, QR and independent prototype disclosure. |

The hero introduces the idea, the plan section shows an actual review, and the calculator gives the reader a way to test it. The remaining sections explain different jobs. Keep them pending the visual review.
