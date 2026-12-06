# Prompt 5 QA

Tested 6 Dec 2026 on the local Trade Republic UAE prototype with Chromium, gstack and Lighthouse 13.7.0. All amounts and approvals were simulated.

- [x] **Keyboard-only.** Arjun completed the questions and starter plan, adjusted Grow with the arrow keys, opened and closed the options sheet, tried the zero-money preview, cancelled approval with Escape, then approved with passcode. Farah connected AlTareq, opened the payday notification, protected her expenses, reviewed the plan, approved using simulated Face ID, and skipped and restored the next month. The rerun found no keyboard trap or invisible focus in either story. Activity filtering, the pause switch, bank disconnect, text size, limits confirmation and persistence, and opening and closing Help were checked separately.
- [ ] **Screen reader.** VoiceOver was unavailable on the Windows host. Chromium’s accessibility tree exposed the following:
  - **S06 · Proposal:** “Your plan for December”, salary in UAE dirhams, the final allocation and share for each pot, and the amount left to spend. The chart hides the moving values. The disclosure and edit controls have separate names.
  - **S09 · Approval:** “What changes” as a dialog, followed by the pot and fee lists, the limits status, and the Face ID, passcode and cancel actions. Farah’s December plan exposes “Within your limits”. The confirmation puts “Plan approved” in a polite live region inside the dialog.
  - **S10 · Home:** “Home”, “December plan approved”, the next payday, the approved pot amounts, and the amount left to spend. The skip message is a status with an Undo action.
- [x] **Contrast.** Black on white or panel measured 21.00:1 and 19.26:1. Secondary text on white or panel measured 4.98:1 and 4.57:1. White and secondary text on the dark panel measured 18.42:1 and 6.99:1. Gain and loss text on white measured 4.81:1 and 5.80:1. Input and switch outlines use the visible ink and secondary pairs. The dark ring outline measured 3.70:1. Light-glass header text measured 10.54:1 over black and 21.00:1 over white. Sheet secondary text at 96% white measured 4.56:1 over black and 4.98:1 over white. Tab secondary text measured 4.98:1 on its white backing. Dark-glass notification text measured 19.25:1 for white and 7.30:1 for secondary on its black backing. The light track and divider carry no information by themselves.
- [x] **Reflow.** Checked all 20 reachable screens at 320 CSS pixels and again with 200% CSS zoom in a 640-pixel viewport, 40 checks in total. The rerun found no horizontal overflow or visible clipping. At 320 pixels the Help icon retains the accessible name “Help”. At 200% zoom the visible label stays on one line. The zoom check used CSS emulation.
- [x] **Reduced motion and transparency.** With Reduce motion enabled in Chromium, the salary split showed final values immediately, the AlTareq progress bar stayed static, and Face ID confirmed without a scan animation. Reduce transparency removed blur from the tab bar and Help sheet. A test with the system reduced-motion media query mocked confirmed the final salary split, with Replay disabled. The native OS setting was not exercised end to end.
- [x] **Writing.** The string-literal and JSX text scan found zero banned words or punctuation across 38 source files after replacing the proposal error’s exclamation mark with an alert icon. The specified copyright symbol is retained.
- [x] **Money and totals.** Calculated amounts use `Money`, and interactive amount fields expose their currency in context. Default totals equal AED 12,000 for Arjun and AED 28,000 for Farah. Arjun’s starter adjustments offset Grow against Left to spend, including the zero-investment cash recommendation. Unbalanced plans block approval.

## Mobile Lighthouse

| Route | Performance | Accessibility | Best practices |
|---|---:|---:|---:|
| `/` | 70 | 100 | 100 |
| `/app/arjun/starter` | 83 | 100 | 100 |
| `/app/farah/proposal` | 74 | 100 | 100 |
| `/app/home` | 81 | 100 | 100 |

All four routes met the accessibility and best-practices targets. All four scored below the 90 performance target in the final run. The audits ran against a local production build with Lighthouse’s default mobile throttling. The Home audit starts with a fresh session. The approved Home state was checked separately in the keyboard flows.

## Fixes from the QA pass

- Approval cancellation returns focus to the approval link on Review. Sheets start focus on their heading and return it to their trigger on close. Question transitions move focus to the new heading.
- The landing header and large salary amounts wrap when enlarged. Help keeps the full word or shows its labelled icon at narrow widths.
- The limits stepper edits its field without opening confirmation. Submitting the passcode closes the sheet and retains the edited limit after a reload.
- Reduced motion immediately shows the final split. Animated amounts, plan error amounts and inline copy use the shared money formatter through `Money`.
