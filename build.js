// Encyclopædia Britannica (AC World) — static site builder.
// Reads content/articles/*.md (front matter + Markdown with wiki-style templates)
// and writes a finished website to site/.
//
//   node build.js            build with BASE=/ (local preview)
//   BASE=/ac-britannica/ node build.js   build for GitHub Pages

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const MarkdownIt = require('markdown-it');
const footnote = require('markdown-it-footnote');
const { execSync } = require('child_process');

const ROOT = __dirname;
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'site');
const BASE = (process.env.BASE || '/').replace(/\/?$/, '/');
const SITE_NAME = 'Encyclopædia Britannica';

const md = new MarkdownIt({ html: true, typographer: true, linkify: false }).use(footnote);
md.renderer.rules.footnote_block_open = () => '<ol class="references">\n';
md.renderer.rules.footnote_block_close = () => '</ol>\n';

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = (title) => title.trim().replace(/\s+/g, '_');
const urlOf = (slug) => `${BASE}wiki/${encodeURI(slug)}/`;
const anchorOf = (text) => text.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').trim().replace(/\s+/g, '_');
const keyOf = (title) => title.trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');
const rmrf = (p) => fs.rmSync(p, { recursive: true, force: true });
const write = (file, html) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, html); };
const readYaml = (file) => fs.existsSync(file) ? matter(`---\n${fs.readFileSync(file, 'utf8')}\n---\n`).data : {};
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, f.name), d = path.join(dst, f.name);
    f.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}
function lastEdited(file, fallback) {
  if (fallback) return new Date(fallback);
  try {
    const out = execSync(`git log -1 --format=%cI -- "${file}"`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (out) return new Date(out);
  } catch (_) { /* not in git yet */ }
  return fs.statSync(file).mtime;
}
const fmtDate = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// ---------- load articles ----------
const articleDir = path.join(CONTENT, 'articles');
const articles = fs.readdirSync(articleDir).filter((f) => f.endsWith('.md')).map((f) => {
  const file = path.join(articleDir, f);
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  if (!data.title) throw new Error(`${f} has no title`);
  return { file, ...data, body: content, slug: slugOf(data.title), categories: data.categories || [], redirects: data.redirects || [] };
});

// title / redirect lookup
const lookup = new Map();
for (const a of articles) {
  lookup.set(keyOf(a.title), a);
  for (const r of a.redirects) lookup.set(keyOf(r), a);
}
const wanted = new Map(); // missing title -> Set of articles linking to it
const backlinks = new Map(); // slug -> Set of titles

// ---------- wiki markup ----------
function linkTo(target, label, from) {
  const [page, section] = target.split('#');
  const text = label ?? target.replace(/#.*/, '');
  if (!page) return `<a href="#${esc(anchorOf(section))}">${esc(text)}</a>`;
  const a = lookup.get(keyOf(page));
  if (a) {
    if (from) { if (!backlinks.has(a.slug)) backlinks.set(a.slug, new Set()); backlinks.get(a.slug).add(from.title); }
    return `<a href="${urlOf(a.slug)}${section ? '#' + encodeURI(anchorOf(section)) : ''}">${esc(text)}</a>`;
  }
  if (from) { const k = page.trim(); if (!wanted.has(k)) wanted.set(k, new Set()); wanted.get(k).add(from.title); }
  return `<a class="new" href="${BASE}special/wanted/#${encodeURI(slugOf(page))}" title="${esc(page)} (article not yet written)">${esc(text)}</a>`;
}
const wikilinks = (src, from) => src.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, l) => linkTo(t.trim(), l?.trim(), from));

const listJoin = (items) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

const REPO = 'AManNamedRyan/ac-britannica';
const uploadUrl = `https://github.com/${REPO}/upload/main/content/images`;
const editUrl = (file) => `https://github.com/${REPO}/edit/main/content/articles/${encodeURIComponent(path.basename(file))}`;
const imageRequests = []; // every image an article asks for, found or not

// opts: { prompt, aspect } — a missing image with a prompt becomes an admin-side image request
function imageHtml(file, caption, cls = 'thumb right', from, opts = {}) {
  const exists = file && fs.existsSync(path.join(CONTENT, 'images', file));
  if (from && file && !imageRequests.some((r) => r.file === file && r.from === from)) {
    imageRequests.push({ file, caption, from, exists, prompt: opts.prompt || '', aspect: opts.aspect || '', note: opts.note || '' });
  }
  let img;
  if (exists) img = `<img src="${BASE}images/${encodeURI(file)}" alt="${esc(caption || '')}" loading="lazy">`;
  else {
    const req = `<div class="admin-only img-request"><b>Save as</b> <code>${esc(file || '')}</code>${opts.aspect ? ` <span class="aspect">${esc(opts.aspect)}</span>` : ''}
      ${opts.prompt ? `<p class="prompt">${esc(opts.prompt)}</p><button type="button" class="copy" data-copy="${esc(opts.prompt)}">Copy prompt</button>` : `<p class="prompt muted">${esc(opts.note || 'No prompt: use your own artwork.')}</p>`}
      <a href="${uploadUrl}" target="_blank" rel="noopener">Upload</a></div>`;
    img = `<div class="img-missing"><span>Image to be added</span>${req}</div>`;
  }
  return `<figure class="${cls}">${img}${caption ? `<figcaption>${inline(caption, from)}</figcaption>` : ''}</figure>`;
}
// named template args: file=..|caption=..
const named = (args) => Object.fromEntries(args.map((a) => { const m = a.match(/^([a-z]+)\s*=\s*([\s\S]*)$/i); return m ? [m[1].toLowerCase(), m[2].trim()] : [null, a]; }).filter(([k]) => k));

// split template arguments on | but not inside [[link|label]]
function splitArgs(inner) {
  const out = []; let cur = ''; let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner.startsWith('[[', i)) { depth++; cur += '[['; i++; continue; }
    if (inner.startsWith(']]', i) && depth) { depth--; cur += ']]'; i++; continue; }
    if (inner[i] === '|' && !depth) { out.push(cur.trim()); cur = ''; continue; }
    cur += inner[i];
  }
  out.push(cur.trim());
  return out;
}

// {{template|arg|arg}} — block-level templates on their own line, inline ones anywhere
function templates(src, from) {
  const block = (html) => `\n\n${html}\n\n`;
  return src.replace(/\{\{([^{}]+)\}\}/g, (whole, inner) => {
    const [nameRaw, ...args] = splitArgs(inner);
    const name = nameRaw.toLowerCase();
    const links = () => listJoin(args.map((t) => linkTo(t, undefined, from)));
    switch (name) {
      case 'main': return block(`<div class="hatnote">Main article${args.length > 1 ? 's' : ''}: ${links()}</div>`);
      case 'see also': return block(`<div class="hatnote">See also: ${links()}</div>`);
      case 'further': return block(`<div class="hatnote">Further information: ${links()}</div>`);
      case 'hatnote': return block(`<div class="hatnote">${inline(args.join('|'), from)}</div>`);
      case 'drafting': return block(`<div class="notice drafting"><strong>This section is being written.</strong> ${args[0] ? inline(args[0], from) : 'It will cover the subjects listed in its headings.'}</div>`);
      case 'image': return block(imageHtml(args[0], args[1], `thumb ${args[2] || 'right'}`, from));
      case 'image request': {
        const o = named(args);
        return block(imageHtml(o.file, o.caption, `thumb ${o.side || 'right'}`, from, { prompt: o.prompt, aspect: o.aspect, note: o.note }));
      }
      case 'quote': return block(`<blockquote class="cquote"><p>${inline(args[0], from)}</p>${args[1] ? `<cite>${inline(args[1], from)}</cite>` : ''}</blockquote>`);
      case 'reflist': return block('<div data-reflist></div>');
      case 'clear': return block('<div class="clear"></div>');
      case 'cn': case 'citation needed': return '<sup class="cn">[<i>citation needed</i>]</sup>';
      case 'lang': return `<i lang="${esc(args[0])}">${esc(args[1])}</i>`;
      default: return whole;
    }
  });
}
function inline(src, from) { return md.renderInline(wikilinks(templates(String(src), from), from)).replace(/\n/g, '<br>'); }

// ---------- infobox ----------
function infobox(box, from) {
  if (!box) return '';
  const rows = [];
  if (box.title) rows.push(`<tr><th colspan="2" class="ib-title">${inline(box.title, from)}</th></tr>`);
  if (box.subtitle) rows.push(`<tr><td colspan="2" class="ib-subtitle">${inline(box.subtitle, from)}</td></tr>`);
  if (box.images) {
    const imgs = box.images.map((i) => imageHtml(i.file, i.caption, 'ib-img', from, i)).join('');
    rows.push(`<tr><td colspan="2"><div class="ib-images n${box.images.length}">${imgs}</div></td></tr>`);
  }
  for (const row of box.rows || []) {
    if (typeof row === 'string') { rows.push(`<tr><td colspan="2" class="ib-full">${inline(row, from)}</td></tr>`); continue; }
    if (row.header) { rows.push(`<tr><th colspan="2" class="ib-header">${inline(row.header, from)}</th></tr>`); continue; }
    if (row.full) { rows.push(`<tr><td colspan="2" class="ib-full">${inline(row.full, from)}</td></tr>`); continue; }
    if (row.image) { rows.push(`<tr><td colspan="2"><div class="ib-images n1">${imageHtml(row.image, row.caption, 'ib-img', from, row)}</div></td></tr>`); continue; }
    const [label, value] = Object.entries(row)[0];
    const sub = label.startsWith('•');
    const lab = sub ? label.replace(/^•\s*/, '') : label;
    rows.push(`<tr class="${sub ? 'ib-sub' : ''}"><th scope="row">${inline(lab, from)}</th><td>${inline(value, from)}</td></tr>`);
  }
  return `<table class="infobox">${rows.join('\n')}</table>`;
}

// ---------- render one article ----------
function renderArticle(a) {
  let html = md.render(wikilinks(templates(a.body, a), a));
  // headings: ids + collect toc
  const toc = [];
  const used = new Set();
  html = html.replace(/<h([23])>(.*?)<\/h\1>/g, (_, lvl, text) => {
    let id = anchorOf(text); let n = 2;
    while (used.has(id)) id = `${anchorOf(text)}_${n++}`;
    used.add(id);
    toc.push({ lvl: +lvl, id, text: text.replace(/<[^>]+>/g, '') });
    return `<h${lvl} id="${esc(id)}">${text}</h${lvl}>`;
  });
  // move footnotes under {{reflist}} (or a generated References heading)
  const fn = html.match(/<hr class="footnotes-sep">\s*<section class="footnotes">([\s\S]*?)<\/section>/);
  if (fn) {
    html = html.replace(fn[0], '');
    if (html.includes('<div data-reflist></div>')) html = html.replace('<div data-reflist></div>', `<div class="reflist">${fn[1]}</div>`);
    else { html += `<h2 id="References">References</h2><div class="reflist">${fn[1]}</div>`; toc.push({ lvl: 2, id: 'References', text: 'References' }); }
  } else html = html.replace('<div data-reflist></div>', '');
  return { html, toc };
}

// ---------- page shell ----------
const crest = fs.readFileSync(path.join(ROOT, 'assets', 'crest.svg'), 'utf8');
function page({ title, body, toc = [], description = '', bodyClass = '', searchable = false }) {
  const tocHtml = toc.length ? `<nav class="toc" aria-label="Contents"><details open><summary>Contents</summary><ol>
    <li class="toc-top"><a href="#top">(Top)</a></li>
    ${(() => { let out = ''; let open = false;
      for (const t of toc) {
        if (t.lvl === 2) { if (open) out += '</ol></li>'; out += `<li><a href="#${encodeURI(t.id)}">${esc(t.text)}</a><ol>`; open = true; }
        else out += `<li><a href="#${encodeURI(t.id)}">${esc(t.text)}</a></li>`;
      } if (open) out += '</ol></li>'; return out.replace(/<ol><\/ol>/g, ''); })()}
  </ol></details></nav>` : '';
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — ${SITE_NAME}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="${BASE}assets/crest.svg" type="image/svg+xml">
<link rel="stylesheet" href="${BASE}assets/fonts.css">
<link rel="stylesheet" href="${BASE}assets/style.css">
<script>window.EB_BASE=${JSON.stringify(BASE)};try{if(localStorage.getItem('eb-admin')==='1')document.documentElement.classList.add('admin')}catch(e){}</script>
</head>
<body class="${bodyClass}" id="top">
<a class="skip" href="#content">Skip to article</a>
<header class="masthead">
  <div class="masthead-inner">
    <a class="brand" href="${BASE}" aria-label="${SITE_NAME} — Main page">
      <span class="crest" aria-hidden="true">${crest}</span>
      <span class="wordmark">Encyclopædia Britannica</span>
    </a>
    <form class="search" action="${BASE}special/search/" role="search">
      <label class="visually-hidden" for="q">Search the encyclopaedia</label>
      <input id="q" name="q" type="search" placeholder="Search the encyclopaedia" autocomplete="off">
    </form>
    <nav class="tools" aria-label="Site">
      <a href="${BASE}special/random/">Random article</a>
      <a href="${BASE}special/all/">All articles</a>
    </nav>
  </div>
</header>
<div class="layout${toc.length ? ' has-toc' : ''}">
  ${tocHtml ? `<aside class="rail">${tocHtml}</aside>` : ''}
  <main id="content" ${searchable ? 'data-pagefind-body' : ''}>
${body}
  </main>
</div>
<footer class="colophon">
  <p>${SITE_NAME} is a work of alternate-history fiction written for the AC World roleplay. It is not affiliated with Encyclopædia Britannica, Inc. or any real publisher.</p>
</footer>
<script src="${BASE}assets/site.js" defer></script>
</body>
</html>`;
}

// ---------- build ----------
rmrf(OUT);
copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
copyDir(path.join(CONTENT, 'images'), path.join(OUT, 'images'));

const categories = new Map();
const rendered = articles.map((a) => ({ a, ...renderArticle(a) }));
for (const { a } of rendered) for (const c of a.categories) { if (!categories.has(c)) categories.set(c, []); categories.get(c).push(a); }
const catUrl = (c) => `${BASE}category/${encodeURI(slugOf(c))}/`;

for (const { a, html, toc } of rendered) {
  const edited = lastEdited(a.file, a.updated);
  const links = backlinks.get(a.slug);
  const body = `<article class="article">
  <div class="admin-only edit-top" data-pagefind-ignore><a href="${editUrl(a.file)}" target="_blank" rel="noopener">Edit this article</a></div>
  <h1 class="headword">${esc(a.display_title || a.title)}</h1>
  <p class="tagline">From ${SITE_NAME}, the free encyclopaedia published by the Royal Encyclopædia Britannica Co.</p>
  ${a.hatnote ? `<div class="hatnote top">${inline(a.hatnote, a)}</div>` : ''}
  ${a.status === 'draft' ? '<div class="notice drafting"><strong>This article is being written.</strong> Sections marked as in progress will be filled in over time.</div>' : ''}
  <div class="article-body">
    ${infobox(a.infobox, a)}
    ${html}
  </div>
  <div class="clear"></div>
  ${a.categories.length ? `<div class="catlinks" data-pagefind-ignore><span>Categories:</span> <ul>${a.categories.map((c) => `<li><a href="${catUrl(c)}">${esc(c)}</a></li>`).join('')}</ul></div>` : ''}
  <div class="admin-only admin-bar" data-pagefind-ignore><a href="${editUrl(a.file)}" target="_blank" rel="noopener">Edit this article</a><a href="${uploadUrl}" target="_blank" rel="noopener">Upload images</a><a href="${BASE}special/images/">Image requests</a><a href="${BASE}special/admin/">Editor guide</a></div>
  <p class="lastmod" data-pagefind-ignore>This page was last edited on ${fmtDate(edited)}.${links ? ` <a href="${BASE}special/links/${encodeURI(a.slug)}/">What links here</a> (${links.size})` : ''}</p>
</article>`;
  write(path.join(OUT, 'wiki', a.slug, 'index.html'), page({ title: a.title, body, toc, description: a.short || '', searchable: true }));
  for (const r of a.redirects) {
    write(path.join(OUT, 'wiki', slugOf(r), 'index.html'), `<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${urlOf(a.slug)}"><link rel="canonical" href="${urlOf(a.slug)}"><title>${esc(a.title)}</title><a href="${urlOf(a.slug)}">${esc(a.title)}</a>`);
  }
  if (links) {
    write(path.join(OUT, 'special', 'links', a.slug, 'index.html'), page({ title: `Pages that link to ${a.title}`,
      body: `<article class="article"><h1 class="headword">Pages that link to “${esc(a.title)}”</h1><ul class="plain-list">${[...links].sort().map((t) => `<li>${linkTo(t)}</li>`).join('')}</ul></article>` }));
  }
}

// categories
for (const [c, list] of categories) {
  write(path.join(OUT, 'category', slugOf(c), 'index.html'), page({ title: `Category: ${c}`,
    body: `<article class="article"><h1 class="headword"><span class="ns">Category:</span> ${esc(c)}</h1>
    <p>${list.length} article${list.length === 1 ? '' : 's'} in this category.</p>
    <ul class="columns">${list.sort((x, y) => x.title.localeCompare(y.title)).map((a) => `<li><a href="${urlOf(a.slug)}">${esc(a.title)}</a></li>`).join('')}</ul></article>` }));
}

// all articles
const sorted = [...articles].sort((x, y) => x.title.localeCompare(y.title));
write(path.join(OUT, 'special', 'all', 'index.html'), page({ title: 'All articles',
  body: `<article class="article"><h1 class="headword">All articles</h1><p>${articles.length} article${articles.length === 1 ? '' : 's'}. See also the <a href="${BASE}special/categories/">list of categories</a> and <a href="${BASE}special/wanted/">articles not yet written</a>.</p>
  <ul class="columns">${sorted.map((a) => `<li><a href="${urlOf(a.slug)}">${esc(a.title)}</a>${a.status === 'draft' ? ' <span class="badge">in progress</span>' : ''}</li>`).join('')}</ul></article>` }));
write(path.join(OUT, 'special', 'categories', 'index.html'), page({ title: 'Categories',
  body: `<article class="article"><h1 class="headword">Categories</h1><ul class="columns">${[...categories.keys()].sort().map((c) => `<li><a href="${catUrl(c)}">${esc(c)}</a> (${categories.get(c).length})</li>`).join('')}</ul></article>` }));

// wanted (red links)
const wantedSorted = [...wanted.entries()].sort((x, y) => y[1].size - x[1].size || x[0].localeCompare(y[0]));
write(path.join(OUT, 'special', 'wanted', 'index.html'), page({ title: 'Articles not yet written',
  body: `<article class="article"><h1 class="headword">Articles not yet written</h1>
  <p>These titles are linked from existing articles but have not been written yet. The most-linked appear first.</p>
  <table class="wikitable"><thead><tr><th>Article</th><th>Linked from</th></tr></thead><tbody>
  ${wantedSorted.map(([t, from]) => `<tr id="${esc(slugOf(t))}"><td><span class="redtitle">${esc(t)}</span></td><td>${[...from].map((f) => linkTo(f)).join(', ')}</td></tr>`).join('')}
  </tbody></table></article>` }));

// image requests (editor page)
const missing = imageRequests.filter((r) => !r.exists);
const added = imageRequests.filter((r) => r.exists);
const reqRow = (r) => `<tr><td><code>${esc(r.file)}</code>${r.aspect ? `<br><span class="aspect">${esc(r.aspect)}</span>` : ''}</td>
  <td><a href="${urlOf(r.from.slug)}">${esc(r.from.title)}</a>${r.caption ? `<br><small>${inline(r.caption)}</small>` : ''}</td>
  <td>${r.prompt ? `<p class="prompt">${esc(r.prompt)}</p><button type="button" class="copy" data-copy="${esc(r.prompt)}">Copy prompt</button>` : `<span class="muted">${esc(r.note || 'Your own artwork (no prompt)')}</span>`}</td></tr>`;
write(path.join(OUT, 'special', 'images', 'index.html'), page({ title: 'Image requests',
  body: `<article class="article"><h1 class="headword">Image requests</h1>
  <p>Images the articles are waiting for. Generate or find each one, save it with <b>exactly</b> the file name shown, and <a href="${uploadUrl}" target="_blank" rel="noopener">upload it to the images folder</a>. It appears in its article on the next publish, about a minute later.</p>
  <h2>Waiting (${missing.length})</h2>
  ${missing.length ? `<table class="wikitable requests"><thead><tr><th>Save as</th><th>Used in</th><th>Prompt</th></tr></thead><tbody>${missing.map(reqRow).join('')}</tbody></table>` : '<p>Nothing waiting.</p>'}
  <h2>Added (${added.length})</h2>
  ${added.length ? `<ul class="columns">${added.map((r) => `<li><code>${esc(r.file)}</code> in <a href="${urlOf(r.from.slug)}">${esc(r.from.title)}</a></li>`).join('')}</ul>` : '<p>None yet.</p>'}
  </article>`, bodyClass: 'page-editor' }));

// editor guide + switch
write(path.join(OUT, 'special', 'admin', 'index.html'), page({ title: 'Editor tools',
  body: `<article class="article editor-guide"><h1 class="headword">Editor tools</h1>
  <div class="notice"><p id="admin-state">Editor tools are <b>off</b> on this device.</p>
  <button type="button" id="admin-toggle" class="btn">Turn editor tools on</button></div>
  <p>With editor tools on, every article shows an <b>Edit this article</b> link, and image placeholders show their file name and AI prompt. The setting is remembered by this browser only, so visitors never see them. Only your GitHub account can save changes.</p>
  <div class="article-body">
  <h2>Fixing text</h2>
  <ol><li>Open the article and click <b>Edit this article</b>. GitHub opens the article's file.</li>
  <li>Make the change and click <b>Commit changes</b>.</li>
  <li>The site republishes by itself in about a minute.</li></ol>
  <h2>Adding images</h2>
  <ol><li>Open <a href="${BASE}special/images/">Image requests</a>, copy a prompt and generate the image.</li>
  <li>Save it with exactly the file name shown, for example <code>franklin-convention-1787.jpg</code>.</li>
  <li><a href="${uploadUrl}" target="_blank" rel="noopener">Upload it to the images folder</a> and commit. It replaces the placeholder automatically.</li></ol>
  <p>To place a picture somewhere new, upload it, then add a line to the article on its own:</p>
  <pre>{{image|my-picture.jpg|Caption text|right}}</pre>
  <h2>Markup cheat sheet</h2>
  <table class="wikitable"><tbody>
  <tr><td><code>[[Ryan R. Sawyer (1)]]</code></td><td>Link to an article</td></tr>
  <tr><td><code>[[Ryan R. Sawyer (1)|Sir Ryan]]</code></td><td>Link with different wording</td></tr>
  <tr><td><code>**bold**</code>, <code>*italic*</code></td><td>Bold and italic</td></tr>
  <tr><td><code>## Heading</code>, <code>### Subheading</code></td><td>Section headings (they appear in Contents)</td></tr>
  <tr><td><code>text[^note]</code> and later <code>[^note]: Source.</code></td><td>A footnote</td></tr>
  <tr><td><code>{{main|Article}}</code></td><td>"Main article:" line under a heading</td></tr>
  <tr><td><code>{{image|file.jpg|Caption|left}}</code></td><td>A picture (right, left or center)</td></tr>
  <tr><td><code>{{image request|file=name.jpg|caption=…|aspect=4:3|prompt=…}}</code></td><td>A placeholder with an AI prompt</td></tr>
  <tr><td><code>{{cn}}</code></td><td>[citation needed]</td></tr>
  </tbody></table>
  <p>Infobox fields are the lines between the <code>---</code> markers at the top of the file. Keep the spacing at the start of each line exactly as it is, because the indentation matters there.</p>
  </div></article>`, bodyClass: 'page-editor' }));

// search + random
write(path.join(OUT, 'special', 'search', 'index.html'), page({ title: 'Search',
  body: `<article class="article"><h1 class="headword">Search</h1><div id="search-results"></div></article>
  <link href="${BASE}pagefind/pagefind-ui.css" rel="stylesheet"><script src="${BASE}pagefind/pagefind-ui.js"></script>`, bodyClass: 'page-search' }));
write(path.join(OUT, 'special', 'random', 'index.html'), `<!DOCTYPE html><meta charset="utf-8"><title>Random article</title><script>
var a=${JSON.stringify(articles.map((a) => urlOf(a.slug)))};location.replace(a[Math.floor(Math.random()*a.length)]);</script>`);

// main page
const mainData = readYaml(path.join(CONTENT, 'main.yml'));
const featured = lookup.get(keyOf(mainData.featured || '')) || articles[0];
const onThisDayRaw = readYaml(path.join(CONTENT, 'on-this-day.yml'));
const onThisDay = Object.fromEntries(Object.entries(onThisDayRaw).map(([k, list]) => [k, list.map((e) => inline(e))]));
const featuredBlurb = mainData.featured_blurb ? inline(mainData.featured_blurb) : '';
const mainBody = `<div class="mainpage">
  <section class="welcome">
    <h1>Welcome to the <span class="wm">Encyclopædia Britannica</span></h1>
    <p>The free encyclopaedia of the British Colonies of America and the wider Empire, with ${articles.length} article${articles.length === 1 ? '' : 's'} and growing.</p>
  </section>
  <div class="mp-grid">
    <section class="mp-box mp-featured">
      <h2>From today’s featured article</h2>
      ${mainData.featured_image ? imageHtml(mainData.featured_image, null, 'thumb left small') : ''}
      <p>${featuredBlurb} (<a href="${urlOf(featured.slug)}"><b>Full article…</b></a>)</p>
    </section>
    <section class="mp-box mp-otd">
      <h2>On this day</h2>
      <script type="application/json" id="otd-data">${JSON.stringify(onThisDay).replace(/</g, '\\u003c')}</script>
      <div id="otd"><noscript>Enable JavaScript to see today’s anniversaries.</noscript></div>
    </section>
    <section class="mp-box mp-dyk">
      <h2>Did you know…</h2>
      <ul>${(mainData.did_you_know || []).map((d) => `<li>… ${inline(d)}</li>`).join('')}</ul>
    </section>
    <section class="mp-box mp-browse">
      <h2>Browse the encyclopaedia</h2>
      <ul class="columns">${[...categories.keys()].sort().map((c) => `<li><a href="${catUrl(c)}">${esc(c)}</a></li>`).join('')}</ul>
      <p class="more"><a href="${BASE}special/all/">All articles</a> <a href="${BASE}special/wanted/">Articles not yet written</a></p>
    </section>
  </div>
</div>`;
write(path.join(OUT, 'index.html'), page({ title: 'Main page', body: mainBody, bodyClass: 'page-main', description: 'The free encyclopaedia of the British Colonies of America.' }));
write(path.join(OUT, '404.html'), page({ title: 'Page not found', body: `<article class="article"><h1 class="headword">No article by that name</h1><p>The encyclopaedia has no page at this address yet. Try the search box above, or browse <a href="${BASE}special/all/">all articles</a>.</p></article>` }));
write(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${articles.length} articles, ${categories.size} categories, ${wanted.size} wanted titles → site/ (base ${BASE})`);
