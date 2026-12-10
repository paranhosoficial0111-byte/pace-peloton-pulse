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

## Portal architecture
- Public pages use TanStack file routes and Query loaders; growing news and events stay in Cloud tables to avoid bundle growth.
- `src/lib/portal.functions.ts` owns validated RPC operations; authenticated mutations verify `has_role` with the caller's client and retain RLS.
- `src/lib/portal.server.ts` owns server clients and opaque visitor-cookie region persistence; only published content is exposed publicly.
- `src/lib/news-ingestion.ts` prepares provider-neutral classification and canonical URL deduplication; uncertain classifications require review and no source is fetched or published automatically yet.
- Images use CDN asset pointers; uploaded images remain in a private bucket and are served only when linked to published news.
- Shared navigation and footer live at the root; semantic colors and typography are defined in `src/styles.css` for a consistent editorial identity.
