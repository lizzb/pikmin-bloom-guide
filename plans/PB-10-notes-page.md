# PB-10 — Notes page (overview.md on the site)

Owner request, Q5 a, Q6 b: see the PB-10 block in `roadmap.md`.

## Built (2026-12-12)
- `tools/build_overview_html.py`: stdlib-only Markdown-to-HTML converter for the messy notes (headings 1-6, pipe
  tables, nested bullet and numbered lists with tabs, bare URLs, bold, italic, code, links, images, `<br>`).
  All text is escaped; `javascript:` and `data:` links are dropped.
- `tools/build_site.py` writes `/overview/` (whole file, Discord #faq section included), adds a card and link-row
  entry. A render error falls back to a short page with the edit link so the deploy is never blocked.
- Page: every heading is a closed `<details>` nested by level, tables scroll in their own box, light/dark follow
  the phone, "Edit on GitHub" opens `guide/overview.md` in the GitHub editor, Expand all / Collapse all, a
  "# anchor" per heading (a link to `#id` opens that section).
- To edit from a phone: open the page, tap "Edit on GitHub", save (commit to main); the deploy takes about 30 s.
