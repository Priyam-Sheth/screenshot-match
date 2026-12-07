# Trade Republic landing anatomy

## Browser observations · 8 Dec 2026

I opened `/en-de` and `/en-fr` in gstack Browse with Playwright at 1440 × 900 and 390 × 844. I scrolled each document to its end. Both routes returned the same regional error template. The root, `/de-de`, and `/fr-fr` returned that template too. The error advises visitors using a VPN to turn it off. [English Germany](https://traderepublic.com/en-de) · [English France](https://traderepublic.com/en-fr)

| Area | Desktop · 1440 × 900 | Mobile · 390 × 844 |
|---|---|---|
| Risk line | One line across the top on white, with a thin black divider below and a chevron after the label. | One compact line with the divider and right chevron. |
| Brand | Black official wordmark and flag at upper left. Both use a single inline SVG with a 211 × 19 viewBox. | Same mark at upper left, below the risk line. |
| App entry | Log in and a separate rounded black Get the app card sit at upper right. Its QR fallback image did not render. | The desktop app card and login are absent in the captured error template. |
| Type and spacing | Large two-line headline, then a short explanatory sentence and a text action. Body content begins about 24 px from the left. | The same headline wraps across five lines. Supporting text wraps across two, with the same 24 px inset. |
| Scroll and contrast | The header is fixed. The 1,062 px error document has one light theme, so it cannot demonstrate theme inversion. | The 1,006 px error document also has one light theme. |

The requested first and last viewport captures are stored locally under `.gstack/tr-landing-reference/`, with route, size and scroll step in each filename. The official template supplied its wordmark directly in the page markup.

## Product-page screenshots supplied in the workspace

The seven desktop stills in `docs/tr-reference/` show the product content. They were available during Part 1. They are cropped screenshots with no original viewport metadata, so they establish composition and hierarchy. The brief describes the corresponding silent loops and heading motion. [Prompt 7 reference notes](prompts/prompt-7-landing-v3.md#study-the-real-thing-first-required)

| Still | What it shows |
|---|---|
| 01 · Hero | A selfie-style crop beside an indoor pool fills the left half below the risk line. The text group at right has a short headline, three compact icon-led lines, and a black action. The logo is white over the video, and a small sound control sits in the video’s lower corner. |
| 02 · Retirement | The large black headline and separate bold/grey statements form a column at left. The chart at right sits on a pale plane with just three labels on its trailing side. The upper portion of the heading is blurred underneath the fixed elements. |
| 03–04 · Spending | The big headline sits at right beside a close crop of a real card and a phone at left. The follow-on still shows three separate benefits with black leads and grey continuations. The next section starts with a new left-aligned two-line headline. |
| 05 · Investing | Bold leads and secondary grey explanations stay together at left. A close crop of hands using the phone fills the rounded panel at right. This light section runs into a black one. |
| 06 · Trust | A person holding a card occupies a single large left panel. The adjacent black surface carries the white headline and stat leads. The pinned app card switches to white over the dark section. |
| 07 · FAQ | Large, standalone FAQ heading above a single left-side column of questions. Each row has an end-aligned plus, with broad white space on the right. |

The side-by-side review uses those stills for desktop product sections and the live mobile screenshot for the frame. The App Store review provides a secondary reference for balance layouts and chart treatment. [Finance app reference notes](reference-patterns.md)
