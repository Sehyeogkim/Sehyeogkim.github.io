# CLAUDE.md

Jekyll + Chirpy blog, deployed to https://sehyeogkim.github.io by GitHub Actions on push to `main`.

Read first:
- `AGENTS.md` — repo-wide rules (archived posts, build, what not to regenerate).
- `README.md` — authoring and local preview.
- `writing_style.md` — Jeff's writing style and the Notion → blog conversion rules.

Skills in `.claude/skills/` (picked up automatically by Claude Code in this repo):
- `notion-to-blog` — review a Notion study page and publish it as a post. The day-to-day workflow.
- `find-blog-images` — find freely licensed real photos for a post, with attribution.

Scripts in `scripts/`: `notion_get_raw.py` → `notion_html2md.py` → `notion2post.py` (Notion → post),
`verify_site.py` (checks a built `_site`).

Rules that matter most:
- This is often a partial clone (`--filter=blob:none`) with old images marked skip-worktree.
  Stage explicit paths only; never `git add -A`.
- Push only when Jeff asks; "올릴 준비" means prepare and stop before push.
- Fresh clone: `git clone --filter=blob:none https://github.com/Sehyeogkim/Sehyeogkim.github.io.git`
