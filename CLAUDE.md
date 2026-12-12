# Encyclopædia Britannica (AC World)

The in-universe encyclopaedia for **AC World / The Eras RP**, an alternate history in which the American Revolution failed. Owner and editor: Ryan (GitHub `AManNamedRyan`). Published at https://amannamedryan.github.io/ac-britannica/ by GitHub Actions on every push to `main`.

Canon lives in the claude.ai Project **"AC World"** (World Bible, Story So Far, Current State, Founding Documents, Planned Timeline). When this repo and the Project disagree, the Project wins. Ask Ryan about anything the canon doesn't settle, and never invent major events without flagging them.

## How the site is built
- `content/articles/<Title>.md` holds one article per file. The file name is the article title, and the URL is `/wiki/<Title_with_underscores>/`.
- `content/images/` holds the images referenced by name.
- `content/main.yml` sets the Main page (featured article, blurb, Did you know). `content/on-this-day.yml` holds anniversaries keyed by `"MM-DD"`.
- `build.js` turns all of that into `site/`. `npm run build` builds it and `npm run preview` serves it locally. Don't edit `site/`.

### Article front matter
```yaml
title: American Colonies          # required; must match the file name
short: One-line description       # used for search and meta description
status: draft                     # shows the "being written" banner; remove when finished
hatnote: "... redirect here. For other uses, see [[X]]."
redirects: [BCA, AC]              # other titles that lead here
categories: [American Colonies]
infobox:
  title: British Colonies of America
  subtitle: optional
  images: [{file: flag.png, caption: Flag}, {file: arms.png, caption: Coat of arms}]
  rows:
    - header: Government          # shaded section header
    - Capital: "[[Georgetown, D.V.]]"
    - "• Monarch": "[[Charles III]]"   # leading • = indented sub-row
    - full: "centred full-width text"
    - image: map.png
      caption: optional
```
Values accept Markdown, `[[links]]` and `<br>`.

### Body markup
- `[[Title]]`, `[[Title|label]]`, `[[Title#Section|label]]`. A link to an article that doesn't exist yet turns red and is listed on `/special/wanted/`.
- Footnotes: inline `text^[Source.]` (what the editor's Footnote button inserts) or `text[^key]` … `[^key]: Source.` They are gathered where `{{reflist}}` appears.
- Templates on their own line: `{{main|A|B}}`, `{{see also|A}}`, `{{further|A}}`, `{{hatnote|text}}`, `{{drafting}}` or `{{drafting|what the section will cover}}`, `{{image|file.png|caption|right/left/center}}`, `{{quote|text|attribution}}`, `{{clear}}`.
- Inline templates: `{{cn}}` (citation needed), `{{lang|la|E pluribus unum}}`.

### Images and image requests
- **How many:** scale with length, about one image per 700–900 words, alternating right and left (most History sections get 2–3).
- When an article needs a picture Ryan doesn't have, add a request: `{{image request|file=short-name.jpg|side=right|aspect=4:3 landscape|caption=…|prompt=…}}`. Use `note=` in place of `prompt=` when AI is the wrong tool, such as real maps, real flags, or his existing artwork. Infobox images take `prompt:`, `aspect:` and `note:` keys the same way, plus `border: true` for a thin frame (use it for flags; leave it off for coats of arms and other transparent art).
- Prompts must be detailed and ready to paste: medium and period style, setting, figures, costume, lighting, palette and aspect, plus explicit exclusions (no text, no modern objects, no stars-and-stripes). Avoid real flags drawn by AI unless a reference image is attached: add `ref=file.png` (comma-separated, files in `content/images/`) to the request, and the prompt should say to copy the flag exactly from the attached reference. The request shows the reference files as download links for Ryan to attach to the generator (e.g. `ref=ac-flag.png` for the AC flag). Never ask for the likeness of a real living person. For in-universe figures, name their long-dead real counterparts in the prompt so the faces come out right (Sir Ryan (1) is drawn as George Washington, Ryan (3) as Jefferson, Sir Rain as John Adams); the caption and credit stay in-universe.
- A request becomes the real image automatically once a file with that name exists in `content/images/`. Every request is listed at `/special/images/`.
- **Image details and the media viewer:** every published image gets a file page at `/file/<name>/` (description, date, author, source, licence, size and the pages that use it), and clicking an image in an article opens a full-screen viewer with its caption, credit, download and copy-link buttons and a "More details" link to the file page. The details come from `content/images.yml`, keyed by file name; add an entry whenever you add an image. `/special/files/` lists every image.
- **Photographs (Ryan, 11 Dec 2026):** from the 1860s on, add period photographs alongside the paintings (not instead of them). **Write every photo prompt from `docs/period-photography-guide.md`**: describe the surviving object as an archive scan (e.g. a faded albumen print, a flaking glass-plate negative) but show only the picture itself, with no border, mount, margin or plate edge (Ryan), with the era's real colour sensitivity (blank white skies, near-black foliage and reds before c.1925), the camera's failures and the material's damage, and none of the trigger words (sepia, vintage, sharp, high detail, film grain). Photos are credited in `images.yml` to the real long-dead photographer or agency of the counterpart (Brady, Gardner, Bain News Service, Harris & Ewing, Underwood & Underwood, official war photographers), with `made_with` giving the real origin.
- **In-universe credits for paintings:** credit every painting or illustration as an in-universe artwork, like Wikipedia's artwork pages: `title`, `artist`, `date`, `medium`, `location` and `description` in `images.yml`, and a caption in the Wikipedia form (*Title* by [[Artist]] (year), showing …). The artist is the real, long-dead painter of the real-world counterpart (Trumbull for the Yorktown surrender, Christy for the Convention, Sidney King for Jamestown), or an institution when there is none. Never credit a living artist. Put the real origin (AI-generated, which real painting it mirrors) in `made_with`, which only shows with editor tools on. Decide the credit when you write the image request and name the painter's style in the prompt.
- **In-page editor** (`editor/editor.js`, bundled by `build.js` with esbuild): when editor tools are on, headings get [edit] links that open a split editor with a live preview, rendered by the same `lib/render.js` as the build. It saves through the GitHub contents API using Ryan's fine-grained token, which is kept in his browser's localStorage only. Image placeholders become drop zones. Keep `lib/render.js` free of Node-only APIs so it bundles for the browser. Rendered headings carry `data-section="n"` matching `splitSections()`.
- Ryan turns on editor tools at `/special/admin/`. They're remembered per browser and show the edit links and prompts. He edits through GitHub's web editor and uploads images through GitHub's upload page.

### The Archive (primary sources)
- `content/archive/<Title>.md` holds one source document, published at `/archive/<Title_with_underscores>/` in period typesetting: Caslon on a paper panel, a drop cap, and an optional long-ſ switch.
- Front matter:
  - `title`, `type` (one of `court-report`, `act`, `proclamation`, `debate`, `letter`, `newspaper`, `treaty`, `declaration`, `speech`, `diary`, `pamphlet`, `book`, `order`, `other`) and `date` (quoted, `"1794"` or `"1794-02-04"`)
  - optional: `court`, `author`, `recipient`, `citation`, `source`, `reference`, `held_by`, `transcribed_by`, `discord` (link to the original post), `summary`, `heading` (a list of small-caps lines above the title, e.g. a regnal year), `doc_title` and `closing` (e.g. "Le Roy le veult.")
- Link to a document with `[[Archive:Title]]`. Cite it in a footnote with `{{cite doc|Title|p. 3|quote=…}}`, which prints a period-style citation for its type and links to it. Every document lists the articles that cite it under "Cited by".
- **No fourth-wall breaks on the public site.** Nothing a reader sees says the RP, Claude, AI, Discord or that events are "provisional". Content set after the RP's present day is written as plain history and revised as the story reaches it. Behind-the-scenes notes (`transcribed_by`, `made_with`) show only with editor tools on.
- Transcribe faithfully. Correct only obvious typing slips, and keep period spelling.

## House style
- Written like a modern, high-quality Wikipedia article, from an in-universe present day (2026) unless the article is explicitly period-bound. The tone is neutral, analytical and historical: no editorialising, no loaded words ("ostensibly", "moral zeal"), and attributed opinion only.
- Use British English and in-universe terms throughout (colonies, Governor-General, Lords Proprietor, Royal Assent, Unity Day, Georgetown, D.V. and so on). The terminology table in the World Bible is the reference.
- About 75% of the history is real US and British history, "anglified", and 25% is alternate. Mirror the structure of the matching real Wikipedia article and rewrite its content for AC World.
- **Length:** each section is at least as long as the matching real Wikipedia section, and may be longer. Never shorter.
- **Footnotes:** every section gets realistic footnotes. Cite primary sources in period bibliographic style, as printed at the time (e.g. *Journal of the Proceedings of the Constitutional Convention* (Philadelphia: Printed by Dunlap & Claypoole, 1787), p. 14). Cite modern in-universe scholarship in Wikipedia's modern style (Author, *Title* (Place: Publisher, Year), pp.). Fictional authors and works are fine. Never attribute alternate-history claims to real modern authors or works.
- Big articles are written **section by section with Ryan**. Draft one section, get his notes, revise, then move on. Leave unfinished sections as `{{drafting|…}}`.
- Infobox figures that Ryan has set (population, GDP, office-holders) stay as he set them unless he changes them.

## Commits
Push straight to `main`, because publishing is the point. Ryan also edits on GitHub, so always run `git pull --rebase` before you change anything and again before you push. Keep commit messages short and descriptive, for example "American Colonies: draft Etymology".
