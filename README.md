## deployscience labs SPA

Single-page-feel Next.js experience for deployscience labs with a persistent canvas-driven dot wave background plus tabs for home, publications, research, and contact routes. The app uses the App Router and statically exports for GitHub Pages.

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

### Build & export

```bash
npm run build
```

The project uses `output: "export"` so `next build` writes the static bundle to `out/`, ready for GitHub Pages.

### Publications

- `/publications` lists every entry defined in `lib/publications.ts` with lab-authored summaries.
- Each card links directly to its `downloadUrl`, so update `lib/publications.ts` to change the target or add new entries.

### Deployment

`.github/workflows/deploy.yml` builds on pushes to `main` and publishes `out/` to the `gh-pages` branch via `actions/deploy-pages`. Make sure Pages is enabled in repo settings and points at GitHub Actions.
