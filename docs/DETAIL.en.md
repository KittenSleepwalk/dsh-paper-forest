# Paper Forest · Usage and Design

## Why a plugin instead of a local website

The old `paper2forest` started an 8787-port website with `start.bat`. That had three practical problems: port conflicts, a service lifecycle DSH could not manage, and a data directory separated from the UI. This plugin moves the presentation layer into native DSH pages: the host plugin only registers `/paper-forest/api/*`, the client page renders in the `main` slot, and the sidebar provides the entry point. No extra process, no fixed port, no `start`/`stop` scripts.

## Page structure

- **Overview**: paper counts, tree/node/concept statistics, recent imports, concept hotspots, import entry.
- **Papers**: paper list on the left, structure tree on the right; selecting a node opens details (one-line / plain / academic / source).
- **Reader**: source and Chinese side by side, with headings, tables, code blocks and images rendered.
- **Graph**: paper, skeleton and concept nodes; concept-to-concept `links` are drawn as thin edges.
- **Settings**: library root, index refresh, format checks (with auto-fix), PDF import notes.

## Data rules

1. Papers come from `references/researches` and `references/surveys`; type prefers `details.type` from `.forest.json`.
2. Tree lists prefer `trees` in `.forest.json` (object-shaped `master` / `slave` also accepted), falling back to `trees/*/*.pmeta`.
3. Addresses resolve first against the paper directory, then against the library root; both historical forms work.
4. A node is a concept when its `tag` contains `概念` or its id starts with `concept-`; the same concept across trees/papers merges into one graph node.
5. Reading prefers `source/*.md` / `*_zh.md`, and still accepts the older `source/<name>/<name>.md`.

## Validation

Three bundled scripts (all accept `--root`):

- `skill/scripts/validate.mjs`: checks `.forest.json` and `.pmeta` trees/nodes, addresses and concept files.
- `skill/scripts/mdcheck.mjs`: checks YAML fences, CRLF, status, summary length and quote style.
- `skill/scripts/terminology.mjs`: checks and fixes machine-translation jargon and concept/node names; `--lookup` queries terminology sources (concept library → Wikipedia with cross-language verification → web_search majority vote), recording per-source hit flags in the paper's `.forest.json` (`terminology.sources`); `--review` re-reviews the concept library from trusted sources first, prioritizing concepts without Wikipedia provenance.

The in-app 「校验」 button runs the plugin's own copy, so the library does not need to contain the scripts.

## Troubleshooting

**No sidebar entry**: confirm the plugin is enabled and DSH was restarted; check the plugin detail page for load errors.

**“Library not configured”**: set the root in Settings. The root must contain `references/`.

**Empty tree**: check that `.pmeta` `address` values point to real files, or run 「校验」 once.

**Broken images**: image paths must stay inside the library. Absolute paths and `../` escapes are rejected.

**No new paper after PDF import**: the plugin only places files into `incoming/`; parsing is still performed by the agent through the `paper2forest` skill. Say “parse the paper in incoming” in a session.
