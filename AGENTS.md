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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## MINDORA architecture
- The product is the Expo app in `expo/`; the TanStack Start app at the root is only its backend. Why: the owner asked for an iPhone and Android app.
- Phone code reaches account data only through operations in `src/routes/api/public/` via `expo/lib/api.gen.ts`. Why: installed builds depend on that contract.
- On-device data lives in one AsyncStorage document owned by `expo/lib/store.tsx`; the PIN goes through `expo/lib/pin-store`. Why: one place to change what is kept.
- Pure rules (mood suggestions, steps, greeting) live in `expo/lib/moods.ts` with `bun test` beside them.
- NativeWind `className` does not apply on Reanimated `Animated.*` views here; style them with `style`.
- Recurring and background work lives in `src/lib/workflows/<workflow-id>/` as App Workflows, with side effects in a sibling `*.server.ts`. Why: Lovable runs and schedules them; no cron jobs or polling routes.
