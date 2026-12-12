# The Money Profile

## The three checks and two context questions

| Check | What we learn | What we do with it |
|---|---|---|
| Capacity | Salary stability, commitments, dependants and months of essential costs already covered | Protect recurring bills and family transfers and size the suggested Grow contribution |
| Tolerance | The range of outcomes someone accepts and what they would do after a loss | Suggest Steady, Balanced or Growth |
| Understanding | Product experience and answers to concrete fund questions | Choose the explanations to show before an order |
| Goal and horizon | Why the user is saving, when they need it, where they expect to live and what currency they will spend | Recommend Safety when money is needed soon and show the currency risk for foreign goals |
| Preferences | Sharia screening and the kind of help the user wants | Filter investment suggestions and provide the requested support |

A single score would hide trade-offs. Someone can understand funds and be comfortable with losses while needing cash for a cheque in January. The profile keeps the reasons visible on the plan. European suitability guidance is a design reference. The UAE prototype uses simulated information and orders.

## Rules shown to the user

| Rule | Effect on the suggestion |
|---|---|
| Capacity sizes Grow | The cushion target is 3 months for steady income and 6 if income could change. Below target, we start at 1–2% of salary, with Safety funded first. At target, we suggest 3–5%. With at least 6 months saved and a horizon of at least 5 years, the user can choose up to 15%. We suggest zero when income is changing and the cushion is still below target. Family remains protected, and dependants bring the capacity assessment down a step below the target, with Starter as the investing-band floor. |
| Horizon determines what to suggest | Under 3 years, suggested Grow is moved to Safety. A foreign currency goal shows its dirham amount and an illustrative conversion. |
| Tolerance sets the mix | The outcome picker and response to a loss are both considered. Growth with a plan to sell everything after a drop results in Balanced, with the reason shown. Either selling response caps the suggestion at Balanced. A Steady selection is preserved. |
| Understanding changes the explanation | The two fund checks must be answered. Incorrect answers receive an explanation. The user can confirm the first-fund warning and place an order. The warning clears on a completed buy. |
| Preferences shape results | An explicit Sharia choice guides screened recommendations. Help can be self-directed, explanatory or a demo request for a licensed adviser. |
| The user can change a suggestion | Edit a fact or recommendation, or set a different Grow amount. Above the suggested band, the review explains why the amount was originally lower. Existing approval and account limits still apply. |
| The user can choose Not yet | The proposed Grow contribution goes to Safety until the user switches it back on. |
| Learning remains explicit | A profile check offers an action. Dismissing it leaves answers and allocations intact. A confirmed change can update a draft, and any movement still needs approval. |

The outcome picker compounds contributions at the end of each month. On the typical path, the annual assumptions are +3% for Steady, +5% for Balanced and +7% for Growth. On the bad-year path the last year uses −4%, −12% and −25% respectively. The horizon options use 1, 2, 5 and 7 illustrative years. These illustrations exclude fees and taxes. They are not forecasts.

## Questions, reasons and effects

| Question or decision | Why we ask | What changes |
|---|---|---|
| Connect or enter the facts yourself | Avoid retyping recurring income and costs. Let the user decide what to share. | Simulation facts show a source, date and confidence. Users can edit the figures or disconnect. |
| How steady does income feel for the next 12 months? | A gap between UAE jobs can mean a gap in pay and extra costs around a work visa. | A possible change increases the cushion target to 6 months. For income already changing, we suggest zero until target. |
| Who relies on this income? | Dependants abroad or in the UAE make a loss harder to absorb. | We protect Family and lower the capacity assessment below the cushion target. |
| What is this money for? | A first home, school costs and long-term growth are different priorities. | We name the main purpose in the profile and plan explanation. |
| When might you need it? | Money needed soon has less time to recover from a fall. | We suggest Safety under 3 years, and show outcomes for the selected time frame. |
| Do you expect to still live in the UAE then? | A move can affect when and where the money will be spent. | We save that context with the goal so the user can reassess it later. |
| Which currency will you spend it in? | A home in Kochi or school fees in Lahore may cost more in dirhams as exchange rates change. | We show the contribution total in dirhams and the selected currency with an illustrative currency note. |
| Which outcome could you live with? | Amounts in dirhams make a potential loss concrete. | We start with the chosen Steady, Balanced or Growth mix. |
| What would you do after a fall from 10,000 to 8,000 dirhams? | A response to an example is more informative than a self-rating. | If the answers pull in different directions, we suggest the steadier mix and explain why. |
| Which products have you put your own money into? | Understanding a bank account does not establish experience with funds or individual shares. | The relevant experience is saved and can lead to extra context before buying a fund. |
| What happens when one of 500 companies in a fund goes bankrupt? | Test diversification with a concrete example. | Explain that one company can lose its value while the fund still holds the others. |
| What does last year’s 12% gain say about next year? | Test whether the user takes past returns as a promise. | Explain that next year is uncertain and the fund can lose value. |
| Only show Sharia-screened investments? | Screening is a preference the user must choose. | Filter suggestions after an explicit Yes. Ask me later records no new preference. |
| How much help do you want? | Decision support differs from a request to speak to someone. | Save the help preference. The adviser action opens a local demo request. |

## Demo inputs

Amounts are stored in fils. The prototype uses 0.8 and 4 cushion months, independent of the existing ledger balances. The plan keeps the original fixed commitments. Edits to newly displayed facts are applied as changes to those amounts. This preserves Farah’s agreed 19,000-dirham Bills total and keeps the 28,000-dirham term invoice visible as a future obligation. Farah’s existing rent figure for the allocation and the money-profile observation are deliberately distinct. The illustrative rate for PKR and INR comes from the existing transfer fixtures. USD, EUR and GBP use fixed illustrative rates.

| Profile | Bills | Family | Safety | Grow | Spend | Suggested mix |
|---|---:|---:|---:|---:|---:|---|
| Arjun | 5,800 | 1,500 | 1,200 | 200 | 3,300 | Balanced |
| Farah | 19,000 | 4,500 | 1,500 | 1,000 | 2,000 | Steady |

## Sources for the presentation

- ESMA’s suitability guidance separates the client’s ability to bear losses, investment objectives and risk tolerance, and knowledge and experience. Its supervisory work on the 2020 exercise informed the update. [Final report and 2022 guidelines](https://www.esma.europa.eu/sites/default/files/library/esma35-43-3172_final_report_on_mifid_ii_guidelines_on_suitability.pdf) · [Results of the 2020 supervisory exercise](https://www.esma.europa.eu/press-news/esma-news/esma-publishes-results-its-2020-common-supervisory-action-mifid-ii-suitability)
- Greg Davies discusses the importance of distinguishing tolerance from the practical ability to take risk. [CFA Institute Research Foundation, New Vistas in Risk Profiling (2017)](https://rpc.cfainstitute.org/research/foundation/2017/new-vistas-in-risk-profiling)
- Daniel Goldstein, Eric Johnson and William Sharpe tested an outcome-led way to elicit preferences. The prototype adapts the idea to three readable examples in dirhams. [Choosing Outcomes versus Choosing Products (2008)](https://doi.org/10.1086/589562)
- John Grable and Ruth Lytton developed a multi-item financial risk-tolerance instrument that used concrete situations. [Financial Risk Tolerance Revisited (1999)](https://doi.org/10.1016/S1057-0810(99)00041-4)
- The first-order explanation follows the product-understanding check described by Trade Republic. [Trade Republic support, “Why am I asked about my trading knowledge and experience when placing an order?”](https://support.traderepublic.com/en-de/848-Why-am-I-asked-about-my-trading-knowledge-and-experience-when-placing-an-order)

The article URL redirected to a missing page when checked. The link above preserves the supplied article citation.
