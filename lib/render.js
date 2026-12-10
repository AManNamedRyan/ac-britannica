// Shared wiki renderer: used by build.js (Node) and by the in-page editor (browser),
// so the live preview looks exactly like the published article.
const MarkdownIt = require('markdown-it');
const footnote = require('markdown-it-footnote');

function createMd() {
  const md = new MarkdownIt({ html: true, typographer: true, linkify: false }).use(footnote);
  md.renderer.rules.footnote_block_open = () => '<section class="footnotes"><ol class="references">\n';
  md.renderer.rules.footnote_block_close = () => '</ol></section>\n';
  return md;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// for attribute values: also neutralise [[ ]] and {{ }} so later wiki passes can't rewrite them
const escAttr = (s) => esc(s).replace(/\[/g, '&#91;').replace(/\]/g, '&#93;').replace(/\{/g, '&#123;').replace(/\}/g, '&#125;');
// plain text from wiki markup, for alt text
const plainText = (s) => String(s ?? '').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\{\{[^}]*\}\}/g, '').replace(/[*_`]/g, '').trim();
const slugOf = (title) => String(title).trim().replace(/\s+/g, '_');
const anchorOf = (text) => String(text).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').trim().replace(/\s+/g, '_');
const keyOf = (title) => String(title).trim().toLowerCase().replace(/_/g, ' ').replace(/\s+/g, ' ');
const listJoin = (items) => items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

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
// named template args: file=..|caption=..
const named = (args) => Object.fromEntries(args.map((a) => {
  const m = a.match(/^([a-z]+)\s*=\s*([\s\S]*)$/i);
  return m ? [m[1].toLowerCase(), m[2].trim()] : [null, a];
}).filter(([k]) => k));

/**
 * opts: {
 *   BASE, REPO,
 *   findArticle(title) -> { title, slug } | null,
 *   imageExists(file) -> boolean,
 *   onLink(from, article), onWanted(from, title), onImage(request)   (optional tracking hooks)
 * }
 */
function createRenderer(opts) {
  const md = opts.md || createMd();
  const BASE = opts.BASE;
  const uploadUrl = `https://github.com/${opts.REPO}/upload/main/content/images`;
  const urlOf = (slug) => `${BASE}wiki/${encodeURI(slug)}/`;
  const noop = () => {};
  const onLink = opts.onLink || noop, onWanted = opts.onWanted || noop, onImage = opts.onImage || noop;

  function linkTo(target, label, from) {
    const [page, section] = target.split('#');
    const text = label ?? target.replace(/#.*/, '');
    if (!page) return `<a href="#${esc(anchorOf(section))}">${esc(text)}</a>`;
    const a = opts.findArticle(page);
    if (a) {
      if (from) onLink(from, a);
      return `<a href="${a.url || urlOf(a.slug)}${section ? '#' + encodeURI(anchorOf(section)) : ''}">${esc(text)}</a>`;
    }
    if (from) onWanted(from, page.trim());
    return `<a class="new" href="${BASE}special/wanted/#${encodeURI(slugOf(page))}" title="${esc(page)} (article not yet written)">${esc(text)}</a>`;
  }
  const wikilinks = (src, from) => src.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, l) => linkTo(t.trim(), l?.trim(), from));

  // opts: { prompt, aspect, note } — a missing image becomes an image request
  function imageHtml(file, caption, cls = 'thumb right', from, o = {}) {
    const exists = !!file && opts.imageExists(file);
    if (from && file) onImage({ file, caption, from, exists, prompt: o.prompt || '', aspect: o.aspect || '', note: o.note || '' });
    let img;
    if (exists) img = `<a class="media-link" href="${BASE}file/${encodeURI(file)}/" data-file="${escAttr(file)}"><img src="${BASE}images/${encodeURI(file)}" alt="${escAttr(plainText(caption))}" loading="lazy"></a>`;
    else {
      const req = `<div class="admin-only img-request"><b>Save as</b> <code>${esc(file || '')}</code>${o.aspect ? ` <span class="aspect">${esc(o.aspect)}</span>` : ''}
      ${o.prompt ? `<p class="prompt">${escAttr(o.prompt)}</p><button type="button" class="copy" data-copy="${escAttr(o.prompt)}">Copy prompt</button>` : `<p class="prompt muted">${esc(o.note || 'No prompt: use your own artwork.')}</p>`}
      <a href="${uploadUrl}" target="_blank" rel="noopener">Upload</a></div>`;
      img = `<div class="img-missing" data-file="${escAttr(file || '')}"><span>Image to be added</span>${req}</div>`;
    }
    return `<figure class="${cls}${o.border ? ' bordered' : ''}">${img}${caption ? `<figcaption>${inline(caption, from)}</figcaption>` : ''}</figure>`;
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
        case 'provisional': {
          // {{provisional}} or {{provisional|note}}: marks the start of content set after the roleplay's present day
          const when = opts.rpPresent ? `${esc(docDate(opts.rpPresent))}, the present day of the roleplay` : 'the present day of the roleplay';
          return block(`<div class="notice provisional"><strong>Provisional.</strong> What follows describes events after ${when}, so it has not yet been played and may change when the story reaches them.${args[0] ? ' ' + inline(args[0], from) : ''}</div>`);
        }
        case 'image': return block(imageHtml(args[0], args[1], `thumb ${args[2] || 'right'}`, from));
        case 'image request': {
          const o = named(args);
          return block(imageHtml(o.file, o.caption, `thumb ${o.side || 'right'}`, from, o));
        }
        case 'cite doc': {
          // {{cite doc|Title|p. 3|quote=...}} -> a period-style citation linking to the Archive document
          const o = named(args.slice(1));
          const loc = args.slice(1).find((a) => !/^[a-z]+\s*=/i.test(a)) || '';
          const d = opts.findArticle(`Archive:${args[0]}`);
          if (!d) { if (from) onWanted(from, `Archive:${args[0]}`); return `<a class="new" href="${BASE}special/wanted/">${esc(args[0])}</a>${loc ? `, ${esc(loc)}` : ''}`; }
          if (from) onLink(from, d);
          return `<a href="${d.url}">${citeText(d)}</a>${loc ? `, ${esc(loc)}` : ''}${o.quote ? `: \u201c${inline(o.quote, from)}\u201d` : ''}`;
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
  function inline(src, from) { return md.renderInline(wikilinks(templates(String(src ?? ''), from), from)).replace(/\n/g, '<br>'); }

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
      if (row == null) continue;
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

  // Render an article body. Headings written in the Markdown get data-section="n"
  // (1-based, in source order) so the editor can map a heading back to its source lines.
  function renderBody(body, from) {
    let html = md.render(wikilinks(templates(body, from), from));
    const toc = []; const used = new Set(); let n = 0;
    html = html.replace(/<h([23])>(.*?)<\/h\1>/g, (_, lvl, text) => {
      let id = anchorOf(text); let k = 2;
      while (used.has(id)) id = `${anchorOf(text)}_${k++}`;
      used.add(id);
      toc.push({ lvl: +lvl, id, text: text.replace(/<[^>]+>/g, '') });
      return `<h${lvl} id="${esc(id)}" data-section="${++n}">${text}</h${lvl}>`;
    });
    const fn = html.match(/(?:<hr class="footnotes-sep">\s*)?<section class="footnotes">([\s\S]*?)<\/section>/);
    if (fn) {
      html = html.replace(fn[0], '');
      if (html.includes('<div data-reflist></div>')) html = html.replace('<div data-reflist></div>', `<div class="reflist">${fn[1]}</div>`);
      else { html += `<h2 id="References">References</h2><div class="reflist">${fn[1]}</div>`; toc.push({ lvl: 2, id: 'References', text: 'References' }); }
    } else html = html.replace('<div data-reflist></div>', '');
    return { html, toc };
  }

  return { md, esc, slugOf, urlOf, anchorOf, keyOf, linkTo, inline, imageHtml, infobox, renderBody };
}

// How an Archive document is cited in a footnote, by type
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function docDate(d) {
  if (!d) return '';
  if (d instanceof Date) d = d.toISOString().slice(0, 10);
  const m = String(d).match(/^(\d{3,4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!m) return String(d);
  return [m[3] ? +m[3] : '', m[2] ? MONTHS[+m[2] - 1] : '', m[1]].filter(Boolean).join(' ');
}
function citeText(d) {
  const t = `<i>${esc(d.title)}</i>`;
  switch (d.type) {
    case 'court-report': return d.citation ? `${t}, ${esc(d.citation)}` : `${t} (${esc(docDate(d.date))})`;
    case 'letter': return `${esc(d.author || 'Letter')}${d.recipient ? ` to ${esc(d.recipient)}` : ''}, ${esc(docDate(d.date))}`;
    case 'act': return `${esc(d.title)}${d.citation ? ` (${esc(d.citation)})` : d.date ? ` (${esc(docDate(d.date))})` : ''}`;
    case 'book': return `${d.author ? esc(d.author) + ', ' : ''}${t}${d.source ? ` (${esc(d.source)})` : d.date ? ` (${esc(docDate(d.date))})` : ''}`;
    default: return `${t}${d.source ? ` (${esc(d.source)})` : ''}${d.date ? `, ${esc(docDate(d.date))}` : ''}`;
  }
}

// Split an article's Markdown body into sections: [lead, ...one per ##/### heading]
function splitSections(body) {
  const lines = body.split('\n');
  const sections = [[]];
  let fence = false;
  for (const line of lines) {
    if (/^(```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^#{2,3}\s/.test(line)) sections.push([]);
    sections[sections.length - 1].push(line);
  }
  return sections.map((s) => s.join('\n'));
}

module.exports = { createMd, createRenderer, splitSections, esc, slugOf, anchorOf, keyOf, docDate, citeText };
