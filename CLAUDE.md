# Pikmin Bloom guide: working rules

- **Publishing:** the only published copy is the GitHub Pages site (https://lizzb.github.io/pikmin-bloom-guide/). `tools/build_site.py` builds it and `.github/workflows/pages.yml` deploys it on every push to `main`. Add new pages to that build; do not publish standalone artifacts (Claude artifacts, gists, other hosts) of the Big Flower planner, the handbook or anything else from here. Finish a change by committing and pushing it so the site updates.
- **Big Flower helper:** edit `tools/bloom-planner.html` and run `node tools/test_bloom_engine.js` (the deploy runs it too). It is served at `/big-flower-helper/`.
- **Never push the local Discord #faq files:** `guide/discord-faq.md`, `raw/discord-faq.json` and `raw/build_faq.py` are gitignored and stay local. `guide/overview.md` is tracked and published.
- **Run queue:** this repo has one, `plans/PB-1-run-queue.md` (passes in `roadmap.md`, agent rules in `.claude/pass-profile.md`). Every question for the owner (Q), owner action (A) and owner check (C) gets its number there before it is mentioned in chat. `NEXT` or `NEXT PB-1` advances it: invoke the shared `run-queue` skill (`~/.claude/skills/run-queue/`) first. The repo is public: nothing private goes in these files.
- **Decor checklist:** edit `tools/decor-checklist.html`; the list is `tools/decor-checklist.csv`; after editing it run `python3 tools/import_decor_checklist.py`, which writes `tools/decor-checklist-data.json`. Never commit anyone's ticks.
- Keep everything in history; never delete, archive instead.
