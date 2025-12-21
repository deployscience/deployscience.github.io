## deployscience labs SPA

Single-page-feel Next.js experience for deployscience labs with a persistent canvas-driven dot wave background plus tabs for research, about, contact, and hidden publications routes. The app uses the App Router and statically exports for GitHub Pages.

### Local development

```bash
npm install
npm run dev
```

Visit http://localhost:3000 to browse the SPA. The dot-wave canvas is mounted once in `app/layout.tsx`, so navigation between routes keeps the background alive.

### Configuration

Environment variables (all optional):

- `NEXT_PUBLIC_BASE_PATH` – repo sub-path for GitHub Pages (e.g. `/deployscience.github.io`). When unset the site assumes it is mounted at `/`.
- `NEXT_PUBLIC_ASSET_PREFIX` – override static asset prefix. Defaults to the same value as `NEXT_PUBLIC_BASE_PATH`.
- `NEXT_PUBLIC_SHOW_PUBLICATIONS` – set to `true` to reveal the publications tab in the bottom nav.

### Build & export

```bash
npm run build
```

The project uses `output: "export"` so `next build` writes the static bundle to `out/`, ready for GitHub Pages.

### Publications placeholders

- `/publications` is present but hidden from the navigation unless `NEXT_PUBLIC_SHOW_PUBLICATIONS=true`.
- `/publications/[slug]` currently ships one static example page (`sample-paper`) so the layout is available during export. Add additional slugs by extending `placeholderSlugs` in `app/publications/[slug]/page.tsx`.

### Deployment

`.github/workflows/deploy.yml` builds on pushes to `main` and publishes `out/` to the `gh-pages` branch via `actions/deploy-pages`. Make sure Pages is enabled in repo settings and points at GitHub Actions.
