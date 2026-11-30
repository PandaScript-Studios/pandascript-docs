# PandaScript Docs

Source for [docs.pandascript.dev](https://docs.pandascript.dev): setup guides and reference for PandaScript plugins. Built with [Astro Starlight](https://starlight.astro.build) and served as a static Cloudflare Worker.

## Layout

- `src/content/docs/<product>/`: one folder per product. Each folder gets its own sidebar (a "topic"), set up in `astro.config.mjs`.
- `src/assets/<product>/`: images used by that product's pages.
- `src/components/ProductGrid.astro`: the product cards on the home page.
- `src/styles/`: fonts and the PandaScript theme.

## Adding a product

1. Make `src/content/docs/<product>/index.md` and the pages under it. Each page needs `title`, `description` and `sidebar.order` in its frontmatter.
2. Add a topic for it in `astro.config.mjs` and a card in `ProductGrid.astro`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview at http://localhost:4321 |
| `npm run check` | Type and content checks |
| `npm run deploy` | Check, build and deploy to docs.pandascript.dev |
