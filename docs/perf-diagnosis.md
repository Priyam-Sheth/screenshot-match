# Final polish performance diagnosis

## Baseline

Measured the unchanged `9717bc6` production build on 8 Dec 2026. Lighthouse 13.7.0 used headless Chromium 149, simulated mobile throttling, a fresh context per route, and a session seeded with the matching language. Each route was measured directly. The app measurement includes its simulated, prefilled content. Scores from the older QA pass used a slower host benchmark and serve as historical context.

| Route | EN performance | AR performance | EN LCP | AR LCP | EN blocking time | AR blocking time | EN CLS | AR CLS |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home | 96 | 82 | 1.06 s | 1.05 s | 226 ms | 741 ms | 0.000 | 0.001 |
| Invest | 98 | 79 | 1.05 s | 1.05 s | 163 ms | 206 ms | 0.003 | 0.367 |
| Payday | 98 | 81 | 0.90 s | 0.90 s | 150 ms | 240 ms | 0.001 | 0.285 |
| Payments | 92 | 83 | 3.20 s | 1.20 s | 122 ms | 122 ms | 0.002 | 0.334 |
| Profile | 97 | 82 | 0.90 s | 0.90 s | 186 ms | 143 ms | 0.000 | 0.326 |
| Landing | 97 | 97 | 1.35 s | 1.35 s | 187 ms | 190 ms | 0.000 | 0.000 |

Accessibility and best practices both scored 100 on all 12 audits. App targets are 90 for performance in each language and 100 for the other two categories. Landing performance targets 95.

### Largest shipped modules

Rollup Plugin Visualizer 7.3.0 ran against the client bundle. Sizes are its rendered module bytes before chunk compression. Startup membership comes from the Arabic Home Lighthouse network log.

| Module | Rendered bytes | Arabic Home startup |
|---|---:|:---:|
| React DOM client | 453,827 | Yes |
| jsQR | 232,993 | |
| Tailwind Merge | 55,910 | Yes |
| Vaul | 54,691 | |
| Seroval | 51,499 | Yes |
| Motion projection node | 48,822 | |
| Arabic dictionary | 45,128 | Yes |
| TanStack Router client load | 44,428 | Yes |
| Payments screen module | 38,298 | |
| TanStack Router instance | 34,508 | Yes |

The Lighthouse treemap, visualizer data and trace captures are under `.gstack/polish-perf/before/`. The Lighthouse request log recorded 266,579 script transfer bytes on English Home, 281,020 on Arabic Home and 108,035 on the English landing. jsQR, Vaul and the Motion projection bundle are already lazy. Home downloads its chart, route registry, presenter implementation, and related component code. The Arabic font and dictionary were absent from the English Home request list. Arabic Home fetched four Arabic font weights totalling 179,000 bytes.

### What delayed paint

| Trace | Largest element | Simulated LCP | Main thread and first paint |
|---|---|---:|---|
| English Home | Account balance, `32,418.62` | 1.06 s | The app stylesheet was the reported render blocker. The trace included a 101 ms style/layout task. Lighthouse attributed a 202 ms simulated task to the document and a 98 ms task to the React client chunk. |
| Arabic Home | Account balance, `32,418.62` before the simulated tick | 1.05 s | The first paint used the English app shell. The RTL switch and Arabic font caused a later paint. The trace included a 116 ms client function and a 114 ms layout task. Lighthouse attributed a 464 ms simulated task to the React client chunk at 4.21 s. |
| English landing | Dubai café hero photograph | 1.35 s | The landing CSS was the reported render blocker. The LCP breakdown measured 360 ms of render delay in the observed trace and 28 ms of image transfer. The largest observed layout task took 73 ms. |

Arabic Invest, Payday, Payments and Profile show the largest repeatable regression through the English-to-Arabic layout shift. Home also starts its periodic quote update within the audit window. The existing card material files are already WebP below 22 KB each.

## Fixes and remeasurement

| Build | What changed | Measured result |
|---|---|---|
| Arabic startup | Resolve the restored Arabic selection before the English shell can paint. Begin loading the Arabic resources alongside the app entry. | Arabic performance across Home, Invest, Payday, Payments and Profile was 94, 99, 98, 99 and 100. CLS fell below 0.001 on all five. English Payments scored 89, with 3.01 s LCP on the card texture. |
| Presenter split | Desktop loads the panel when it can be seen. Phone startup waits for the presenter sheet to open. | Home scored 99 EN and 98 AR. Blocking time was 78 ms EN and 174 ms AR, down from 249 ms and 280 ms on the previous build. The Home request list omitted the presenter chunk. Payments measured 94 EN and 99 AR. |
| Payments split | Keep the card and overview on the tab path. Move transfer forms and full transaction history off that path. | The Payments script transfer fell by 7,214 bytes in each language. English and Arabic scored 91 and 99. Reported English LCP remained around 3 s. |
| Idle quotes | Schedule the first chart quote in idle time. Pause charts off screen, in a hidden browser tab, or with Reduce Motion. | Home scored 97 EN and 98 AR. Its LCP candidate stayed at the seeded first-paint balance in both languages during the measurement. |
| Card texture priority | Give the front texture high fetch priority and defer the reverse. | The focused pass scored 100 on both Payments routes. The final confirmation scored 99 EN and 100 AR, with 1.21 s and 1.20 s LCP. |
| Landing media | Serve the small photos as cacheable AVIF files. Defer painting the fixed-aspect media below the hero. | Externalizing the images alone produced 80 EN and 100 AR. With media paint deferred, the confirmation measured 96 EN and 99 AR, with 1.20 s and 1.36 s LCP. Both layouts reported zero CLS. |

The app already code-splits onboarding, recap, Zakat, Vaul and NumberFlow. The Arabic font uses the Fontsource Arabic subsets, with four weights used at startup. The render guard removes the language swap from first paint. The app preserves its existing Arabic glyph coverage, default seed construction, and the static chart required for a useful first paint.

## Part 1 performance gate

The full pass measured all five tabs and both landing pages after the startup, presenter, Payments and chart changes. It identified a later image candidate on Arabic Payments and a variable main-thread task on the English landing. The last build changed the card and landing media only. Those two routes were measured again in both languages. Accessibility and best practices scored 100 in every recorded pass.

| Route | EN before → Part 1 | AR before → Part 1 |
|---|---:|---:|
| Home | 96 → 97 | 82 → 98 |
| Invest | 98 → 100 | 79 → 98 |
| Payday | 98 → 99 | 81 → 100 |
| Payments | 92 → 99 | 83 → 100 |
| Profile | 97 → 99 | 82 → 99 |
| Landing | 97 → 96 | 97 → 99 |

The final production build was also measured with Face ID already cleared. Home, Invest, Payday, Payments and Profile scored 100, 99, 99, 99 and 99 in English, and 97, 100, 98, 98 and 99 in Arabic. All ten scored 100 for accessibility and best practices.

Part 1 meets the score gates. The run-to-run TBT variation is still material, especially on the public landing. Compare the trace, LCP and CLS alongside the score when measuring later parts. The exact results are retained in `.gstack/polish-perf/{before,arabic-first,presenter-lazy,payments-split,part1,landing-assets,card-priority,part1-final,part1-unlocked}`.

## Part 4 Home recheck

The new Home first scored 61 EN and 69 AR. The trace attributed the longest English task to browser work without a script URL. I kept the chart scrubber off Home, deferred the mid-month panel, and ran the unlocked Part 1 build as a control alongside the redesigned Home. The host benchmark was 697–791 in this pass, compared with 1,563–1,886 for the two Part 1 unlocked Home audits.

| Unlocked Home | EN performance | AR performance | EN blocking time | AR blocking time |
|---|---:|---:|---:|---:|
| Part 1 control | 64 | 69 | 3,452 ms | 2,275 ms |
| Part 4 redesign | 61 | 71 | 4,942 ms | 1,998 ms |

Accessibility and best practices scored 100. The candidate's LCP was 1.56 s EN and 1.35 s AR. Total blocking time still prevents a passing score on this host. The baseline regression on the same host makes the code impact inconclusive. The raw traces are in `.gstack/polish-perf/{part4-unlocked,part4-control-unlocked,part4-review-unlocked}`. Recheck the gate in the final build.

## Part 13 release measurements

Lighthouse 13.7.0 used headless Chromium 149, the default mobile simulation, 150 ms RTT, 1,638.4 Kbps throughput and a 4× CPU slowdown. Each audit used a fresh browser context. Tabs opened in Arjun’s default state with the selected locale restored. The loopback browser required a separate profile and `--no-sandbox` on the Windows host. The first release run also used `--disable-gpu`. The final run and same-host control used the same browser flags.

| Route | EN baseline → Part 1 → final | AR baseline → Part 1 → final | First release run EN / AR |
|---|---:|---:|---:|
| Home | 96 → 97 → 60 | 82 → 98 → 70 | 86 / 69 |
| Invest | 98 → 100 → 71 | 79 → 98 → 77 | 84 / 71 |
| Payday | 98 → 99 → 78 | 81 → 100 → 80 | 99 / 75 |
| Payments | 92 → 99 → 66 | 83 → 100 → 74 | 86 / 66 |
| Profile | 97 → 99 → 71 | 82 → 99 → 84 | 77 / 71 |
| Landing | 97 → 96 → 75 | 97 → 99 → 77 | 79 / 73 |

The host benchmark index in the final run ranged from 430 to 1,310. Blocking time explains most of the score loss. Simulated LCP stayed at 0.90–1.43 s and layout shift at or below 0.001. The English Home trace contains a 10 s task Lighthouse could not attribute, plus work attributed to the document and shared React client. The release build defers offscreen Home details and the Invest holdings list at phone widths.

| Same-host rerun | Part 1 control | Final candidate | Blocking time, control → final |
|---|---:|---:|---:|
| Home EN | 68 | 60 | 2,597 → 12,005 ms |
| Invest EN | 85 | 71 | 596 → 1,933 ms |
| Payments AR | 70 | 74 | 2,818 → 1,258 ms |
| Landing EN | 79 | 75 | 897 → 1,276 ms |

All four unchanged Part 1 controls fell below their original score targets on this host. The final candidate also lost ground on three of those four routes. Run-to-run variance and the unattributed blocking work prevent assigning the difference to a specific change. The release performance gate remains open. Accessibility scored 100 throughout the final run. Best practices scored 100 on the tabs and 96 on the landing because of the intrinsic size of two phone screen images before projection. [All final metrics](QA.md#final-polish--mobile-lighthouse)

Raw Lighthouse reports and selected traces are under `.gstack/polish-perf/{release,release-final,release-control}/`.
