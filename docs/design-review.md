# Craft and motion design review

Scores use a 1–5 scale. The columns track the brief's seven criteria. Intermediate captures compare the visible changes for each part; the final captures belong in [QA](QA.md).

## Part 1 · Device and typography

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home | 4 | 4 | 4 | 3 | 3 | 4 | 4 | Revolut gives a clearer balance trend and puts more account activity in the first view. |
| Invest | 4 | 4 | 4 | 3 | 3 | 4 | 3 | Trade Republic uses instrument marks and a calmer price curve. |
| Payday | 4 | 4 | 4 | 3 | 4 | 4 | 3 | Wio makes scheduled commitments and their destinations easier to distinguish at a glance. |
| Payments | 4 | 3 | 4 | 3 | 3 | 4 | 3 | Revolut gives the card itself the first visual position. |
| Profile | 4 | 4 | 4 | 4 | 4 | 4 | 3 | Monzo gives settings groups stronger separation from the account header. |

The revised frame preserves its measurements under scaling. The wider, quieter Demo controls improve the action labels and reduce competition with the phone. The title now starts directly below navigation. Remaining scores below 4 correspond to the focus, objects, chart and motion work in the next numbered parts.

## Part 2 · Route focus

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Payday | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Wio's salary view makes the next scheduled decision more prominent. |
| Payments | 4 | 3 | 4 | 3 | 3 | 4 | 4 | The card still needs the visual weight it has in Revolut. |

Focus now waits for the destination route to finish rendering. Clicking either tab focuses the heading without drawing an outline. Tab still draws the outline on the next interactive control. The shared rule applies across the app.

## Part 3 · Logos and card

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Wise's transaction timeline exposes a longer glance of recent activity. |
| Invest and search | 4 | 4 | 4 | 3 | 4 | 4 | 4 | Trade Republic uses an intraday curve instead of the current demo graph. |
| Payments and card | 4 | 5 | 4 | 4 | 4 | 4 | 4 | Revolut can show a system-provided Wallet path. The prototype simulates it in a sheet. |
| Profile and legal | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Monzo has real documents and support status. This build shows demo records. |

Phone review exposed a cramped Visa badge and excessive space above headings without navigation actions. The badge now centres the unmodified mark, and the empty navigation row occupies less space. The second card face still requires simulated Face ID or passcode. [Logo sources and fallbacks](logo-sources.md).

## Part 4 · Charts

| Screen | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Wise puts currency-account balances closer to the top. |
| Invest | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Trade Republic graphs actual market prices. This build shows a repeatable simulated session. |
| Asset detail | 4 | 5 | 4 | 4 | 4 | 4 | 4 | Trade Republic has richer market detail below the price without crowding the chart. |

Verified the dashed previous close, keyboard scrub and reset, a new price tick, and a range change in Chromium. The phone capture exposed the floating Demo button over the Sell action, so the button now clears sticky actions. Native haptics still depend on the target device.

## Part 5 · Motion and controls

| Screen or surface | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home and Invest navigation | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Native apps can dedicate the iOS edge gesture to navigation. The browser may reserve it. |
| Asset detail and buy | 4 | 4 | 4 | 4 | 4 | 4 | 4 | The app has an instant simulated authentication result instead of an operating-system prompt. |
| Payday proposal and managed risk | 4 | 4 | 4 | 4 | 4 | 4 | 4 | The prototype exposes a number field and step buttons alongside the slider for precision and keyboard use. |
| Card limit drawer and transfer review | 4 | 4 | 4 | 5 | 4 | 4 | 4 | The native device's haptic confirmation still needs hands-on verification. |

The drawer opens with two detents. The Playwright recording verifies dragging to the large detent, adjusting the slider with the keyboard, closing with Escape and recovering trigger focus. A second recording verifies swipe confirmation through to the transfer receipt. A third shows pointer scrubbing. The eight chart, haptic and detent tests cover deterministic prices and safe handling on unsupported platforms.

## Part 6 · Landing launch

| Screen or surface | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Landing to springboard, splash and Home | 4 | 4 | 4 | 4 | 5 | 4 | 4 | The App Store references begin in-app. The prototype pairs a simulated iOS launch with a visible demo disclosure. |

The measured first launch took 2.44 seconds from click to unlocked Home. The replay check skipped the overlay within the same tab, and system Reduce Motion skipped the overlay in a fresh launch path.

## Part 7 · Payday plan and balances

| Screen or surface | iPhone realism | Hierarchy | Spacing | Motion | Data and logos | Copy and visual audit | Accessibility | Biggest reference gap |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Home balance summary | 4 | 5 | 4 | 4 | 5 | 4 | 4 | Wise exposes multiple currency accounts. This app shows the three UAE balance categories. |
| Payday overview and plan | 4 | 5 | 4 | 4 | 5 | 4 | 4 | Wio handles more savings goals. Here Bills and Safety have deliberately different roles from Family and Grow. |
| Family receipt and tracking | 4 | 4 | 4 | 4 | 5 | 4 | 4 | Wise's arrival times come from real payment rails. The prototype simulates settlement. |
| Grow holding | 4 | 4 | 4 | 4 | 4 | 4 | 4 | Live allocation and fees would come from a real managed portfolio. |

Both personas approved the new model in Playwright. The Family transfer used the chosen recipient and recorded the quoted fee. Grow increased managed investments. The three Home amounts reconciled to the displayed total. Review led to two accessibility fixes. The Demo pill moved clear of mobile money rows, and route transitions use a snapshot so headings, actions and dialogs occur only once in the live document.
