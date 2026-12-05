<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Prototype foundation

- Retain TanStack Router and Tailwind v4 CSS-first configuration; the platform supplies these instead of React Router and a legacy Tailwind configuration file.
- Keep demo scenario amounts and financial assumptions in `src/data/scenarios.ts` as integer fils; all rendered money must use the shared Money primitive to prevent inconsistent formatting and rounding.
- Keep session state in DemoProvider with validated sessionStorage restoration after hydration; this prototype must not create remote persistence or real financial actions.
- Define shared visual styles and tokens in `src/styles.css` and reuse the foundation primitives and shadcn variants; this keeps the supplied design consistent across future screens.
- Keep every content screen in its own leaf route with unique metadata; parent app and settings routes only render Outlet so direct links mount correctly.
- Keep financial calculations and permission classification pure and testable; classification never executes a transfer or substitutes for explicit user approval.
- Keep the analytics stub console-only; no tracking requests or scripts belong in the prototype.
- PaydaySplit in `src/components/foundation/payday-split.tsx` is the single signature animation; reuse it in the app instead of adding another animation.
- Plan screens read the working plan through `usePlan` (session draft or scenario); plan-balance, duplicate and limit rules live in `src/lib/plan.ts` so every screen applies the same checks.
