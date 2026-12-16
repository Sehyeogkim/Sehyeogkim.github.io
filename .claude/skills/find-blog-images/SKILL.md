---
name: find-blog-images
description: Find real, reusable photos/figures on the internet for Jeff's Notion study notes and blog posts (e.g. "자율주행 박스 그려진 사진 찾아줘", "이 설명에 맞는 실제 사진 넣어줘", "그림 인터넷에서 찾아서 넣어줘"). Searches freely licensed sources first, checks each candidate visually, records attribution, and inserts the chosen images into the Notion page with a source caption.
---

# find-blog-images

Goal: for a concept in a Notion page (e.g. "Scale AI 0장 — 박스그리기"), put 1–3 **real** images next to the text
that make it click for the reader, with a proper source line. Draw a figure yourself only when no real image fits.

## 1. Decide what the picture must show
Read the paragraph and write down, in one line each, the 1–3 shots that would explain it.
e.g. 박스그리기 → (a) street camera photo with 2D boxes on people/cars, (b) boxes with class labels,
(c) lidar point cloud (3D boxes are drawn on this).

## 2. Search freely licensed sources first
Wikimedia Commons is the default (clear license + author on every file):

```bash
S=.claude/skills/find-blog-images/scripts/commons_search.py   # from the repo root
python3 $S "pedestrian detection" -n 10          # JSON lines: title, size, license, author, desc, page, file
python3 $S --cat "Category:Computer vision" -n 50
python3 $S "lidar point cloud" -n 5 --dl <scratchpad>/cand   # download 1600px versions
```

- Only CC0 / CC BY / CC BY-SA / Public domain are printed (pass `--all` to see others; don't use them).
- Commons full-text search is literal and weak: try several short English queries, file-title words
  ("detection", "lidar", "annotation"), and categories. Sleep a few seconds between calls (rate limits).
- Search queries that worked: `pedestrian detection`, `detected with YOLO`, `Bakrol Circle bounding box`
  (drone view with car/truck boxes), `lidar point cloud`, `self-driving car sensors`.
- Fallback when Commons has nothing: WebSearch for the official project/paper page and use a figure only if the
  page's license allows reuse (e.g. CC BY on arXiv/GitHub). Dataset samples like KITTI / nuScenes are
  CC BY-NC-SA — avoid by default and say so if suggesting them. Never use stock photos or news photos.
- Openverse API currently refuses unauthenticated requests — don't rely on it.

## 3. Look at every candidate before choosing
Make small previews (`sips -Z 900 in --out prev.jpg`) and Read them. Reject images where the boxes/labels are not
visible, the subject is off-topic, or the image is mostly text. Prefer 2–3 images that each show a different aspect.

## 4. Prepare and insert into Notion
1. Convert/resize: `sips -s format jpeg -s formatOptions 85 -Z 1600 in --out out.jpg` (keeps upload small).
2. `notion-create-file-upload` per file → `curl -X POST <upload_url> -H "authorization: Bearer <token>" -F "file=@out.jpg;type=image/jpeg"` (expect 200).
3. `notion-update-page` `update_content`: anchor on the paragraph the image explains and append
   `<image source="file-upload://<id>" />` followed by a gray caption line:
   `<span color="gray">한 줄 설명. 출처: Wikimedia Commons, <author>, <license></span>`
4. Image blocks cannot be matched/replaced later via `update_content` — to swap an image, insert the new one and
   ask Jeff to delete the old block.

## 5. Report
Tell Jeff (Korean, short) which images went where, why each one, and the license/author.
Keep the downloaded originals in the scratchpad until the post is published — the blog conversion
(`notion2post.py`) needs the files, and the caption must carry over as `_출처: …_` under the image.
Don't edit his own text while doing this unless asked.
