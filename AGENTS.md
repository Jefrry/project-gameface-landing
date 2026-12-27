## Agent skills

### Issue tracker

Issues and specs are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the five default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

### Frontend architecture

Follow the directory conventions of `E:/programming/jefrry` using Astro. Keep route entry points in `app/pages`, page composition in `app/views`, shared layouts in `app/layouts`, and UI components, constants and types grouped by domain. Use the `~/` alias for imports across these directories. Keep shared styles under `app/assets/css` and directly served assets under `public/assets`. Follow this repository's ADRs for rendering and language URLs.
