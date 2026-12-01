# PandaScript Docs

Source for [docs.pandascript.dev](https://docs.pandascript.dev): setup guides and reference for PandaScript plugins. Built with [Fumadocs](https://fumadocs.dev) on Next.js, exported as static files and served by a Cloudflare Worker.

## Layout

- `content/docs/<product>/`: one folder per product. Its `meta.json` has `"root": true`, which makes it a tab in the sidebar's product switcher, and lists the page order.
- `content/docs/index.mdx`: the home page with a card per product.
- `app/global.css`: colours. `lib/layout.shared.tsx`: logo and header links.
- `worker/index.ts`: the MCP server at `/mcp` (search, read and list pages). It reads `/mcp-pages.json`, which the build writes from every page. `wrangler.jsonc` sends only `/mcp` to the Worker, so every other path is served straight from the static files.
- `/llms.txt`, `/llms-full.txt` and `/llms.mdx/...`: Markdown copies of the pages for AI assistants (`app/llms*`). See `content/docs/ai-agents.mdx`.
- MDX components available in every page without imports: `Callout`, `Cards`/`Card`, `Steps`/`Step`, `Tabs`/`Tab`.

## Adding a product

1. Make `content/docs/<product>/index.mdx`, its pages, and a `meta.json` with `"root": true` and the page order.
2. Add it to `content/docs/meta.json` and a `Card` on the home page.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview at http://localhost:3000 |
| `npm run types:check` | Type checks |
| `npm run deploy` | Check, build and deploy to docs.pandascript.dev |
