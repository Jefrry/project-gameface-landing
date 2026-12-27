## Agent skills

### Issue tracker

Issues and specs are tracked as local Markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Ticket completion

After verification, check off the completed acceptance criteria in the ticket and record the results and any remaining limitations. Leave changes unstaged and suggest a commit message. The repository owner commits manually.

### Triage labels

Use the five default triage labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

### Frontend architecture

Follow the directory conventions of `E:/programming/jefrry` using Astro. Keep route entry points in `app/pages`, page composition in `app/views`, shared layouts in `app/layouts`, and UI components, constants and types grouped by domain. Use the `~/` alias for imports across these directories. Keep shared styles under `app/assets/css` and directly served assets under `public/assets`. Follow this repository's ADRs for rendering and language URLs.

Keep home page sections in `app/components/home` and shared UI such as the header and navigation in `app/components/common`.
Keep home page constants in `app/constants/home` and shared site constants in `app/constants/common`.
