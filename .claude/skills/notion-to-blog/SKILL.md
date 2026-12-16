---
name: notion-to-blog
description: Review (점검) one of Jeff's Notion study pages and publish it as a post on this Jekyll blog (sehyeogkim.github.io). Use when he says things like "이 페이지 블로그에 올려줘", "part4 점검하고 올려", "노션 글 포스트로 옮겨줘", or asks to re-publish / fix an already-published Notion post.
---

# notion-to-blog

Jeff writes Korean study notes in Notion, under the page "Personal blog contents"
(`3102a46dc68c804f9504cbf4de100196`). For each page: 점검 → fix clear errors in Notion → convert →
push to `main` → check on the live site. Read `writing_style.md` (repo root) before converting; its
section 6 holds the conversion rules and they win over anything here.

## Hard rules

- **Publish only when asked.** "올릴 준비해" = prepare locally and stop before push. "올리지마" /
  "노션만" = don't push. Push straight to `main`; GitHub Pages deploys in ~2–4 min.
- **Partial clone.** The repo is a `--filter=blob:none` clone and ~3,800 old images are skip-worktree.
  Never `git add -A` / `git add .`; stage explicit paths only. Don't download old images — verify on the
  live site instead.
- **Keep his voice and spacing.** Fix only typos and clear factual/math errors, with the smallest Notion
  edit. Every Enter / blank line in Notion is intentional (see writing_style.md). Debatable points:
  don't edit, report them.
- Never publish anything that looks like a secret (API key, bot token). Flag it to Jeff instead.

## Steps

1. **Fetch** the page with the Notion connector. If the result is large and spills to a file, pull the
   `<content>` block out with
   `python3 scripts/notion_get_raw.py <session-transcript.jsonl> <page-id> raw.md`.
2. **점검** and fix clear errors in Notion (`notion-update-page` → `update_content`). Keep a
   before→after list for the report.
3. **Convert** (work in a scratch dir, not the repo):
   ```bash
   python3 scripts/notion_html2md.py raw.md n.md
   python3 scripts/notion2post.py n.md fm.yml _posts/<date>-<slug>.md --shift-headings
   ```
   Then escape `_`, `*`, `\{`, `\}` inside inline `$…$` only (not in `$$` blocks or code).
   Highlighted table rows: bold them by hand if the script drops the highlight.
4. **Images.** Fetch no longer gives signed URLs. Download each `notion-file-block://…` ref with
   `notion-get-file-content` into `blog/<area>/<topic>/<slug>/images/img-NNN.png` (Notion order).
   SVGs come back as text: save them and add a white background rect after `</defs>`.
   Width goes on the same line as the image: `![](images/img-001.png){: w="660" }`.
   Retina screenshots → natural width / 2; AI/photo images ~720; dense figures ~820–860; SVG ~560.
   For real photos from the web, use the `find-blog-images` skill.
5. **Front matter** — copy the shape of the latest post in the same series. For RL:
   ```yaml
   layout: post
   title: "고전 강화학습 (1) - Dynamic Programming"
   date: 2026-12-14 19:50:00 +0900        # Notion page time, KST
   categories: [Study, Robotics]
   section: Study
   study_area: Robotics
   topic: "Reinforcement Learning"
   tags: [...]
   description: "..."
   permalink: /blog/robotics/reinforcement-learning/<slug>/
   media_subpath: /blog/robotics/reinforcement-learning/<slug>/
   math: true
   ```
   Bump the topic's post count in `_data/study_topics.yml`.
6. **Callouts.** `notion2post.py` emits Notion-coloured callouts:
   `{: .callout .callout-<color> data-icon="💡" }` (gray/brown/orange/yellow/green/blue/purple/pink/red;
   CSS in `assets/css/jekyll-theme-chirpy.scss`). Older non-RL posts still use `prompt-info/tip`; convert
   those only when asked.
7. **Local checks:** every referenced image exists; no `prompt-` left in new posts; no raw `<p`/`<span`;
   even number of `$$` lines; no `$$` block whose first line is a lone `=` or `-`
   (`grep -n -A1 '^\$\$$' <post> | grep -E -- '-[0-9]+-(=+|-+)\s*$'` must print nothing).
8. **Commit & push** (only if asked): explicit paths, message ends with the Co-Authored-By line.
9. **Live check** after deploy: page and `img-001` return 200; MathJax renders (`mjx-container` count > 0,
   no `merror`, no raw `$$`); callout colours show.

## Report to Jeff (Korean, short)

Post URL, Notion edits (before→after), and open issues he should decide — content he may want to
change, unclear image sources, unfinished sections.

## Pitfalls already hit

- Notion image URLs used to expire in 5 minutes; now use `notion-get-file-content`.
- Fetch format changed on 2026-10-21 to HTML-ish blocks — that's why `notion_html2md.py` runs first.
- Bold split by colour spans: html2md merges `</b><b>`; notion2post's math-bold rule needs its
  `(?<!\S)` lookbehind. If bold looks wrong around `$…$`, check those two first.
- A `$$` block starting with a line that is only `=` becomes a setext heading in kramdown and the
  equation shows as raw text. Join it with the next line (`= \begin{bmatrix}`).
- `<p color="…">` paragraphs and `<tr color="…">` rows are handled in html2md; if raw HTML shows up in a
  post, a new Notion attribute form is the likely cause.
