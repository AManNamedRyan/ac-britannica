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
- When an article needs a picture Ryan doesn't have, add a request: `{{image request|file=short-name.jpg|side=right|aspect=4:3 landscape|caption=…|prompt=…}}`. Use `note=` in place of `prompt=` when AI is the wrong tool, such as real maps, real flags, or his existing artwork. Infobox images take `prompt:`, `aspect:` and `note:` keys the same way, plus `border: true` for a thin frame (use it for flags; leave it off for coats of arms and other transparent art).
- Prompts must be detailed and ready to paste: medium and period style, setting, figures, costume, lighting, palette and aspect, plus explicit exclusions (no text, no modern objects, no stars-and-stripes). Avoid real flags drawn by AI. Never ask for the likeness of a real living person.
- A request becomes the real image automatically once a file with that name exists in `content/images/`. Every request is listed at `/special/images/`.
- **In-page editor** (`editor/editor.js`, bundled by `build.js` with esbuild): when editor tools are on, headings get [edit] links that open a split editor with a live preview, rendered by the same `lib/render.js` as the build. It saves through the GitHub contents API using Ryan's fine-grained token, which is kept in his browser's localStorage only. Image placeholders become drop zones. Keep `lib/render.js` free of Node-only APIs so it bundles for the browser. Rendered headings carry `data-section="n"` matching `splitSections()`.
- Ryan turns on editor tools at `/special/admin/`. They're remembered per browser and show the edit links and prompts. He edits through GitHub's web editor and uploads images through GitHub's upload page.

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
