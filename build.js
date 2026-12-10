// Encyclopædia Britannica (AC World) — static site builder.
// Reads content/articles/*.md (front matter + Markdown with wiki-style templates)
// and writes a finished website to site/.
//
//   node build.js            build with BASE=/ (local preview)
//   BASE=/ac-britannica/ node build.js   build for GitHub Pages

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { execSync } = require('child_process');

const ROOT = __dirname;
const CONTENT = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'site');
const BASE = (process.env.BASE || '/').replace(/\/?$/, '/');
const SITE_NAME = 'Encyclopædia Britannica';

// ---------- helpers ----------
const { createRenderer, esc, slugOf, keyOf, docDate } = require('./lib/render');
const urlOf = (slug) => `${BASE}wiki/${encodeURI(slug)}/`;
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

for (const a of articles) a.url = urlOf(a.slug);

// ---------- archive documents ----------
const archiveDir = path.join(CONTENT, 'archive');
const archiveUrl = (slug) => `${BASE}archive/${encodeURI(slug)}/`;
const DOC_TYPES = { 'court-report': 'Law report', act: 'Act of Parliament', proclamation: 'Proclamation', debate: 'Parliamentary debate', letter: 'Letter', newspaper: 'Newspaper', treaty: 'Treaty', declaration: 'Declaration', speech: 'Speech', diary: 'Diary', pamphlet: 'Pamphlet', book: 'Book', order: 'Order in Council', other: 'Document' };
const siteData = readYaml(path.join(CONTENT, 'site.yml'));
const rpPresent = String(siteData.rp_present || '1798-03-25');
const isoDate = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d || ''));
const docs = fs.existsSync(archiveDir) ? fs.readdirSync(archiveDir).filter((f) => f.endsWith('.md')).map((f) => {
  const file = path.join(archiveDir, f);
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  if (!data.title) throw new Error(`archive/${f} has no title`);
  const slug = slugOf(data.title);
  const date = isoDate(data.date);
  return { file, ...data, date, body: content, slug, url: archiveUrl(slug), archive: true, redirects: data.redirects || [], categories: [],
    provisional: date && date.slice(0, 10) > rpPresent };
}) : [];

// title / redirect lookup
const lookup = new Map();
for (const d of docs) { lookup.set(keyOf(`Archive:${d.title}`), d); for (const r of d.redirects) lookup.set(keyOf(`Archive:${r}`), d); }
for (const a of articles) {
  lookup.set(keyOf(a.title), a);
  for (const r of a.redirects) lookup.set(keyOf(r), a);
}
const wanted = new Map(); // missing title -> Set of articles linking to it
const backlinks = new Map(); // url -> Map(title -> page)

// ---------- wiki markup (shared with the in-page editor) ----------
const REPO = 'AManNamedRyan/ac-britannica';
const uploadUrl = `https://github.com/${REPO}/upload/main/content/images`;
const editUrl = (file) => `https://github.com/${REPO}/edit/main/content/articles/${encodeURIComponent(path.basename(file))}`;
const imageRequests = []; // every image an article asks for, found or not
const R = createRenderer({
  rpPresent,
  BASE, REPO,
  findArticle: (t) => lookup.get(keyOf(t)) || null,
  imageExists: (f) => fs.existsSync(path.join(CONTENT, 'images', f)),
  onLink: (from, a) => { if (!backlinks.has(a.url)) backlinks.set(a.url, new Map()); backlinks.get(a.url).set(from.title, from); },
  onWanted: (from, t) => { if (!wanted.has(t)) wanted.set(t, new Set()); wanted.get(t).add(from.title); },
  onImage: (r) => { if (!imageRequests.some((x) => x.file === r.file && x.from === r.from)) imageRequests.push(r); },
});
const { linkTo, inline, imageHtml, infobox } = R;
const renderArticle = (a) => R.renderBody(a.body, a);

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
<script>window.EB_BASE=${JSON.stringify(BASE)};try{if(localStorage.getItem('eb-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}try{if(localStorage.getItem('eb-admin')==='1')document.documentElement.classList.add('admin')}catch(e){}</script>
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
      <a href="${BASE}archive/">Archive</a>
      <a href="${BASE}special/random/">Random article</a>
      <a href="${BASE}special/all/">All articles</a>
      <button type="button" class="theme-toggle" aria-pressed="false" title="Switch between light and dark mode"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><span>Dark</span></button>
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
const renderedDocs = docs.map((d) => ({ d, ...R.renderBody(d.body, d) }));
for (const { a } of rendered) for (const c of a.categories) { if (!categories.has(c)) categories.set(c, []); categories.get(c).push(a); }
const catUrl = (c) => `${BASE}category/${encodeURI(slugOf(c))}/`;

for (const { a, html, toc } of rendered) {
  const edited = lastEdited(a.file, a.updated);
  const links = backlinks.get(a.url);
  const body = `<article class="article" data-source="content/articles/${esc(path.basename(a.file))}" data-title="${esc(a.title)}" data-slug="${esc(a.slug)}">
  <div class="admin-only edit-top" data-pagefind-ignore></div>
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
  <div class="admin-only admin-bar" data-pagefind-ignore><a href="${editUrl(a.file)}" target="_blank" rel="noopener">Edit on GitHub</a><a href="${uploadUrl}" target="_blank" rel="noopener">Upload images</a><a href="${BASE}special/images/">Image requests</a><a href="${BASE}special/admin/">Editor guide</a></div>
  <p class="lastmod" data-pagefind-ignore>This page was last edited on ${fmtDate(edited)}.${links ? ` <a href="${BASE}special/links/${encodeURI(a.slug)}/">What links here</a> (${links.size})` : ''}</p>
</article>`;
  write(path.join(OUT, 'wiki', a.slug, 'index.html'), page({ title: a.title, body, toc, description: a.short || '', searchable: true }));
  for (const r of a.redirects) {
    write(path.join(OUT, 'wiki', slugOf(r), 'index.html'), `<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${urlOf(a.slug)}"><link rel="canonical" href="${urlOf(a.slug)}"><title>${esc(a.title)}</title><a href="${urlOf(a.slug)}">${esc(a.title)}</a>`);
  }
  if (links) {
    write(path.join(OUT, 'special', 'links', a.slug, 'index.html'), page({ title: `Pages that link to ${a.title}`,
      body: `<article class="article"><h1 class="headword">Pages that link to “${esc(a.title)}”</h1><ul class="plain-list">${[...links.values()].sort((x, y) => x.title.localeCompare(y.title)).map((p) => `<li><a href="${p.url}">${esc(p.title)}</a></li>`).join('')}</ul></article>` }));
  }
}


// ---------- the Archive ----------
const typeLabel = (t) => DOC_TYPES[t] || DOC_TYPES.other;
const docMetaRows = (d) => [
  ['Type', typeLabel(d.type)],
  ['Date', docDate(d.date)],
  ['Court', d.court], ['Author', d.author], ['Recipient', d.recipient],
  ['Citation', d.citation], ['Printed in', d.source], ['Reference', d.reference], ['Held by', d.held_by],
  ['Transcribed by', d.transcribed_by],
].filter(([, v]) => v);
for (const { d, html } of renderedDocs) {
  const cited = backlinks.get(d.url);
  const citedList = cited ? [...cited.values()].sort((x, y) => x.title.localeCompare(y.title)) : [];
  const heading = (d.heading || []).map((h) => `<p>${inline(h, d)}</p>`).join('');
  const body = `<article class="article archive-doc" data-source="content/archive/${esc(path.basename(d.file))}" data-title="${esc(d.title)}" data-slug="${esc(d.slug)}">
  <div class="admin-only edit-top" data-pagefind-ignore></div>
  <p class="doc-crumb" data-pagefind-ignore><a href="${BASE}archive/">The Archive</a> › ${esc(typeLabel(d.type))}</p>
  <h1 class="headword">${esc(d.display_title || d.title)}</h1>
  <p class="tagline">${d.summary ? inline(d.summary, d) : `A primary source held in the Archive of the ${SITE_NAME}.`}</p>
  ${d.provisional ? `<div class="notice provisional" data-pagefind-ignore><strong>Provisional.</strong> This document is dated after ${esc(docDate(rpPresent))}, the present day of the roleplay, so it describes events not yet played. It may change when the story reaches them.</div>` : ''}
  <div class="doc-layout">
    <aside class="doc-card" data-pagefind-ignore>
      <table>${docMetaRows(d).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${inline(String(v), d)}</td></tr>`).join('')}</table>
      <h2 class="doc-card-h">Cited by</h2>
      ${citedList.length ? `<ul>${citedList.map((p) => `<li><a href="${p.url}">${esc(p.title)}</a></li>`).join('')}</ul>` : '<p class="muted">Not yet cited by any article.</p>'}
    </aside>
    <div class="doc-paper type-${esc(d.type || 'other')}">
      <div class="doc-tools" data-pagefind-ignore><button type="button" class="longs-toggle" aria-pressed="false">Show long ſ</button></div>
      ${heading ? `<div class="doc-heading">${heading}</div>` : ''}
      <h2 class="doc-title">${inline(d.doc_title || d.title, d)}</h2>
      ${d.citation && d.type === 'court-report' ? `<p class="doc-citation">${esc(d.citation)}</p>` : ''}
      <div class="article-body doc-body">${html.replace(/<p>(<strong>[\s\S]*?<\/strong>)<\/p>/g, (m, inner) => /<\/strong>[\s\S]*<strong>/.test(inner) ? m : `<p class="doc-head">${inner}</p>`)}</div>
      ${d.closing ? `<p class="doc-closing">${inline(d.closing, d)}</p>` : ''}
    </div>
  </div>
  ${d.discord ? `<p class="lastmod" data-pagefind-ignore>Original transcription: <a href="${esc(d.discord)}" rel="noopener">Discord</a>.</p>` : ''}
  <p class="lastmod" data-pagefind-ignore>This page was last edited on ${fmtDate(lastEdited(d.file))}.</p>
</article>`;
  write(path.join(OUT, 'archive', d.slug, 'index.html'), page({ title: d.title, body, description: d.summary || `${typeLabel(d.type)}, ${docDate(d.date)}`, searchable: true, bodyClass: 'page-archive' }));
}
const byType = new Map();
for (const d of [...docs].sort((x, y) => String(x.date).localeCompare(String(y.date)))) { if (!byType.has(d.type)) byType.set(d.type, []); byType.get(d.type).push(d); }
write(path.join(OUT, 'archive', 'index.html'), page({ title: 'The Archive', bodyClass: 'page-archive',
  body: `<article class="article"><h1 class="headword">The Archive</h1>
  <p class="tagline">Primary sources of the American Colonies and the Empire: Acts, proclamations, debates, judgments, letters and newspapers, transcribed in full.</p>
  <div class="article-body"><p>${docs.length} document${docs.length === 1 ? '' : 's'}. Articles cite these documents in their footnotes, and each document lists the articles that cite it.</p>
  ${[...byType.entries()].map(([t, list]) => `<h2>${esc(typeLabel(t))}s</h2><table class="wikitable archive-list"><thead><tr><th>Date</th><th>Document</th><th>Cited by</th></tr></thead><tbody>
  ${list.map((d) => `<tr><td>${esc(docDate(d.date))}</td><td><a href="${d.url}"><i>${esc(d.title)}</i></a>${d.citation ? `<br><small>${esc(d.citation)}</small>` : ''}${d.provisional ? ' <span class="badge">provisional</span>' : ''}</td><td>${(backlinks.get(d.url) || new Map()).size}</td></tr>`).join('')}
  </tbody></table>`).join('')}
  </div></article>` }));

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

// file description pages (/file/<name>/) and the media viewer's data
const imgMeta = readYaml(path.join(CONTENT, 'images.yml'));
function imageSize(buf) {
  if (buf.slice(1, 4).toString() === 'PNG') return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') {
    const t = buf.slice(12, 16).toString();
    if (t === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
    if (t === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (t === 'VP8L') { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
  }
  return null;
}
const fmtBytes = (n) => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
const fileUrl = (f) => `${BASE}file/${encodeURI(f)}/`;
const imgDir = path.join(CONTENT, 'images');
const imageFiles = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => /\.(png|jpe?g|gif|webp|svg)$/i.test(f)).sort() : [];
const mediaData = {};
for (const f of imageFiles) {
  const buf = fs.readFileSync(path.join(imgDir, f));
  const dim = imageSize(buf);
  const meta = imgMeta[f] || {};
  const uses = imageRequests.filter((r) => r.exists && r.file === f);
  const usedIn = [...new Map(uses.map((r) => [r.from.url || urlOf(r.from.slug), r.from])).entries()];
  const desc = meta.description || (uses.find((r) => r.caption) || {}).caption || '';
  mediaData[f] = { description: desc ? inline(desc) : '', author: (meta.artist || meta.author) ? inline(meta.artist || meta.author) : '', licence: meta.licence ? inline(meta.licence) : '',
    w: dim && dim.w, h: dim && dim.h, size: fmtBytes(buf.length), url: fileUrl(f) };
  const rows = [['Title', meta.title && `*${meta.title}*`], ['Artist', meta.artist], ['Description', desc], ['Date', meta.date], ['Medium', meta.medium], ['Current location', meta.location], ['Author', meta.author], ['Source', meta.source], ['Licence', meta.licence]]
    .filter(([, v]) => v).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${inline(String(v))}</td></tr>`).join('');
  write(path.join(OUT, 'file', f, 'index.html'), page({ title: `File:${f}`, description: desc ? desc.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1') : f,
    body: `<article class="article file-page"><h1 class="headword">File:${esc(f)}</h1>
  <figure class="file-full"><a href="${BASE}images/${encodeURI(f)}"><img src="${BASE}images/${encodeURI(f)}" alt="${esc(f)}"></a>
  <figcaption><a href="${BASE}images/${encodeURI(f)}">Original file</a>${dim ? ` (${dim.w.toLocaleString('en-GB')} × ${dim.h.toLocaleString('en-GB')} pixels` : ' ('}${dim ? ', ' : ''}file size: ${fmtBytes(buf.length)}) · <a href="${BASE}images/${encodeURI(f)}" download>Download</a></figcaption></figure>
  <h2>Summary</h2>
  ${rows ? `<table class="wikitable file-info"><tbody>${rows}</tbody></table>` : '<p class="muted">No description has been added for this file yet.</p>'}
  <h2>File usage</h2>
  ${usedIn.length ? `<p>The following pages use this file:</p><ul>${usedIn.map(([u, pg]) => `<li><a href="${u}">${esc(pg.title)}</a></li>`).join('')}</ul>` : '<p>No pages use this file.</p>'}
  ${meta.made_with ? `<p class="admin-only notice" data-pagefind-ignore><b>Behind the scenes:</b> ${inline(meta.made_with)}</p>` : ''}
  <p class="admin-only muted" data-pagefind-ignore>Add or change this file's details in <code>content/images.yml</code>.</p>
  </article>` }));
}
write(path.join(OUT, 'data', 'media.json'), JSON.stringify(mediaData));
write(path.join(OUT, 'special', 'files', 'index.html'), page({ title: 'All files',
  body: `<article class="article"><h1 class="headword">All files</h1>
  <p>Every image in the encyclopaedia. Select one to see its description and where it is used.</p>
  <ul class="gallery">${imageFiles.map((f) => `<li><a href="${fileUrl(f)}"><img src="${BASE}images/${encodeURI(f)}" alt="" loading="lazy"><span>${esc(f)}</span></a></li>`).join('')}</ul>
  </article>` }));

// editor guide + switch
write(path.join(OUT, 'special', 'admin', 'index.html'), page({ title: 'Editor tools',
  body: `<article class="article editor-guide"><h1 class="headword">Editor tools</h1>
  <div class="notice"><p id="admin-state">Editor tools are <b>off</b> on this device.</p>
  <button type="button" id="admin-toggle" class="btn">Turn editor tools on</button></div>
  <p>With editor tools on, articles show <b>edit</b> links, and image placeholders show their file name, AI prompt and an upload drop zone. The setting is remembered by this browser only, so visitors never see them. Only your GitHub account can save changes.</p>
  <div class="article-body">
  <section class="admin-only">
  <h2>Connect this browser to GitHub</h2>
  <p>To save edits from the site itself, this browser needs a GitHub access token. It works like a password that only opens this one repository. You only do this once per device.</p>
  <ol>
    <li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub's new fine-grained token page</a> (you'll be signed in as AManNamedRyan).</li>
    <li><b>Token name:</b> Britannica editor. <b>Expiration:</b> 1 year, or whatever you prefer.</li>
    <li><b>Repository access:</b> choose <i>Only select repositories</i> and pick <b>ac-britannica</b>.</li>
    <li><b>Permissions → Repository permissions → Contents:</b> set it to <b>Read and write</b>. Leave everything else as it is.</li>
    <li>Click <b>Generate token</b>, copy it (it starts with <code>github_pat_</code>) and paste it below.</li>
  </ol>
  <form id="token-form" class="eb-form" autocomplete="off">
    <label for="token-input" class="visually-hidden">Access token</label>
    <input id="token-input" type="password" placeholder="Paste your github_pat_… token" spellcheck="false">
    <button type="submit" class="btn">Save token</button>
    <button type="button" id="token-remove">Remove from this browser</button>
  </form>
  <p id="token-state" class="muted">Loading…</p>
  <p class="muted">The token is stored only in this browser. It is never written into the site or sent anywhere except GitHub. Anyone using this browser profile could edit the encyclopaedia, so don't save it on a shared computer.</p>
  <h2>Start a new article</h2>
  <form id="new-article" class="eb-form stack">
    <label>Title <input name="title" required placeholder="e.g. Ryan R. Sawyer (1)"></label>
    <label>Short description <input name="short" placeholder="e.g. 1st Governor-General of the American Colonies"></label>
    <button type="submit" class="btn">Create article</button>
  </form>
  <p id="new-state" class="muted"></p>
  </section>
  <h2>Editing on the page</h2>
  <ul><li>Each heading has a small <b>edit</b> link. It opens that section with a live preview beside it, and <b>Save and publish</b> commits the change.</li>
  <li>The buttons above the title edit the introduction, the infobox and details, or the whole article at once.</li>
  <li>Drag a picture onto any “Image to be added” box, or click <b>Choose image</b>, and it uploads under the right file name.</li>
  <li>In the editor, <b>Insert image</b> uploads a new picture and places it where your cursor is.</li></ul>
  <h2>Fixing text on GitHub instead</h2>
  <ol><li>Click <b>Edit on GitHub</b> at the bottom of an article. GitHub opens the article's file.</li>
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
  <tr><td><code>text^[Source.]</code></td><td>A footnote (the Footnote button does this)</td></tr>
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

// data for the in-page editor, and the editor itself
write(path.join(OUT, 'data', 'manifest.json'), JSON.stringify({
  articles: [...articles.map((a) => ({ title: a.title, slug: a.slug, url: a.url, redirects: a.redirects })),
    ...docs.map((d) => ({ title: `Archive:${d.title}`, slug: d.slug, url: d.url, redirects: d.redirects.map((r) => `Archive:${r}`), type: d.type, citation: d.citation, date: d.date, author: d.author, recipient: d.recipient, source: d.source }))],
  images: fs.existsSync(path.join(CONTENT, 'images')) ? fs.readdirSync(path.join(CONTENT, 'images')).filter((f) => !f.startsWith('.')) : [],
}));
require('esbuild').buildSync({ entryPoints: [path.join(ROOT, 'editor', 'editor.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: path.join(OUT, 'assets', 'editor.js'), logLevel: 'warning' });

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
      <p class="more"><a href="${BASE}special/all/">All articles</a> <a href="${BASE}special/wanted/">Articles not yet written</a> <a href="${BASE}special/files/">All files</a></p>
    </section>
  </div>
</div>`;
write(path.join(OUT, 'index.html'), page({ title: 'Main page', body: mainBody, bodyClass: 'page-main', description: 'The free encyclopaedia of the British Colonies of America.' }));
write(path.join(OUT, '404.html'), page({ title: 'Page not found', body: `<article class="article"><h1 class="headword">No article by that name</h1><p>The encyclopaedia has no page at this address yet. Try the search box above, or browse <a href="${BASE}special/all/">all articles</a>.</p></article>` }));
write(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${articles.length} articles, ${categories.size} categories, ${wanted.size} wanted titles → site/ (base ${BASE})`);
