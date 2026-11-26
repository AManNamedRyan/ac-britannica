// In-page editor for the encyclopaedia. Loaded only when editor tools are switched on.
// Saves straight to GitHub with the editor's own access token (kept in this browser only).
import yaml from 'js-yaml';
import { createRenderer, splitSections, esc, keyOf } from '../lib/render.js';

const REPO = 'AManNamedRyan/ac-britannica';
const BRANCH = 'main';
const BASE = window.EB_BASE || '/';
const TOKEN_KEY = 'eb-token';
const API = `https://api.github.com/repos/${REPO}/contents/`;

// ---------- GitHub ----------
const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } };
const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');
const b64encode = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
const b64decodeText = (b64) => { const bin = atob(b64.replace(/\n/g, '')); const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0)); return new TextDecoder().decode(bytes); };
async function gh(path, init = {}) {
  const t = token();
  if (!t) throw new Error('No access token yet. Add one on the Editor tools page.');
  const res = await fetch(API + encPath(path) + (init.method ? '' : `?ref=${BRANCH}&t=${Date.now()}`), {
    ...init, headers: { Authorization: `Bearer ${t}`, Accept: 'application/vnd.github+json', ...(init.headers || {}) },
  });
  if (res.status === 404 && !init.method) return null;
  if (!res.ok) {
    let msg = `GitHub said ${res.status}`;
    try { const j = await res.json(); if (j.message) msg += `: ${j.message}`; } catch (e) {}
    if (res.status === 401) msg = 'GitHub rejected the access token. It may have expired, so make a new one on the Editor tools page.';
    if (res.status === 403) msg = 'The access token can’t write to this repository. Check that it has Contents: Read and write for ac-britannica.';
    if (res.status === 409) msg = 'Someone saved this file since you opened it. Copy your text, reload the page and try again.';
    throw new Error(msg);
  }
  return res.json();
}
async function readFile(path) { const j = await gh(path); return j && { sha: j.sha, text: b64decodeText(j.content) }; }
async function writeText(path, text, sha, message) {
  return gh(path, { method: 'PUT', body: JSON.stringify({ message, branch: BRANCH, sha, content: b64encode(new TextEncoder().encode(text)) }) });
}
async function writeBinary(path, bytes, message) {
  const existing = await gh(path);
  return gh(path, { method: 'PUT', body: JSON.stringify({ message, branch: BRANCH, sha: existing?.sha, content: b64encode(bytes) }) });
}

// ---------- renderer with the site's article list ----------
let manifest = { articles: [], images: [] };
const titleMap = new Map();
const images = new Set();
const localImages = new Map(); // file -> object URL for images uploaded this session
async function loadManifest() {
  try { manifest = await (await fetch(`${BASE}data/manifest.json?t=${Date.now()}`)).json(); } catch (e) {}
  for (const a of manifest.articles) { titleMap.set(keyOf(a.title), a); for (const r of a.redirects || []) titleMap.set(keyOf(r), a); }
  for (const f of manifest.images) images.add(f);
}
const R = createRenderer({ BASE, REPO, findArticle: (t) => titleMap.get(keyOf(t)) || null, imageExists: (f) => images.has(f) || localImages.has(f) });
const fixLocalImages = (root) => root.querySelectorAll('img').forEach((img) => {
  const f = decodeURI((img.getAttribute('src') || '').split('/images/')[1] || '');
  if (localImages.has(f)) img.src = localImages.get(f);
});

// ---------- article source ----------
function splitFile(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  return m ? { fm: m[1], body: text.slice(m[0].length) } : { fm: '', body: text };
}
const joinFile = (fm, body) => `---\n${fm.replace(/\s+$/, '')}\n---\n${body.startsWith('\n') ? '' : '\n'}${body}`;
const headingText = (src) => (src.split('\n')[0] || '').replace(/^#+\s*/, '').trim();
const plain = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); };

// ---------- UI helpers ----------
function toast(msg, kind = 'ok', ms = 5000) {
  let t = document.querySelector('.eb-toast');
  if (!t) { t = document.createElement('div'); t.className = 'eb-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.className = `eb-toast ${kind}`; t.innerHTML = msg; t.hidden = false;
  clearTimeout(t._h); if (ms) t._h = setTimeout(() => { t.hidden = true; }, ms);
}
const slugFile = (name) => name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + (name.match(/\.[a-z0-9]+$/i)?.[0].toLowerCase() || '.png');
const pickFile = () => new Promise((resolve) => {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = () => resolve(i.files[0] || null); i.click();
});
async function uploadImage(file, name) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  await writeBinary(`content/images/${name}`, bytes, `Add image ${name}`);
  localImages.set(name, URL.createObjectURL(file));
  images.add(name);
}

// ---------- the editor sheet ----------
let sheet = null;
function openSheet({ title, text, mode, onSave }) {
  closeSheet(true);
  mode = typeof mode === 'string' ? { kind: mode, context: {} } : mode;
  sheet = document.createElement('div');
  sheet.className = 'eb-sheet';
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', title);
  sheet.innerHTML = `
  <div class="eb-bar">
    <div class="eb-title">${esc(title)}</div>
    <div class="eb-tabs" role="tablist"><button type="button" data-tab="write" aria-selected="true">Write</button><button type="button" data-tab="preview" aria-selected="false">Preview</button></div>
    <div class="eb-actions"><button type="button" class="eb-cancel">Cancel</button><button type="button" class="eb-save btn">Save and publish</button></div>
  </div>
  <div class="eb-tools" role="toolbar" aria-label="Formatting">
    ${mode.kind === 'body' ? `
    <button type="button" data-act="bold" title="Bold (Ctrl+B)"><b>B</b></button>
    <button type="button" data-act="italic" title="Italic (Ctrl+I)"><i>I</i></button>
    <button type="button" data-act="link" title="Link to an article">[[Link]]</button>
    <button type="button" data-act="footnote" title="Add a footnote">Footnote</button>
    <button type="button" data-act="h3" title="Subheading">Subheading</button>
    <button type="button" data-act="image" title="Upload a picture and place it here">Insert image</button>
    <button type="button" data-act="request" title="Placeholder with an AI prompt">Image request</button>
    <button type="button" data-act="cn" title="Citation needed">{{cn}}</button>` : '<span class="eb-hint">Infobox and article details. Keep the indentation at the start of each line.</span>'}
    <a class="eb-help" href="${BASE}special/admin/#Markup_cheat_sheet" target="_blank" rel="noopener">Markup help</a>
  </div>
  <div class="eb-imgform" hidden>
    <span class="eb-imgname"></span>
    <label>Caption <input type="text" class="eb-caption" placeholder="What the picture shows"></label>
    <label>Position <select class="eb-side"><option>right</option><option>left</option><option>center</option></select></label>
    <button type="button" class="btn eb-imgok">Upload and insert</button><button type="button" class="eb-imgcancel">Cancel</button>
  </div>
  <div class="eb-panes">
    <div class="eb-write"><textarea spellcheck="true" aria-label="Article text"></textarea></div>
    <div class="eb-preview"><div class="eb-preview-label">Preview</div><div class="article-body"></div></div>
  </div>
  <div class="eb-foot"><label>Edit summary <input type="text" class="eb-summary" placeholder="Briefly describe your change (optional)"></label><span class="eb-status"></span></div>`;
  document.body.appendChild(sheet);
  document.documentElement.classList.add('eb-open');
  const ta = sheet.querySelector('textarea');
  const pv = sheet.querySelector('.eb-preview .article-body');
  const status = sheet.querySelector('.eb-status');
  ta.value = text;
  let dirty = false;
  let timer;
  const preview = () => {
    try { pv.innerHTML = mode.render(ta.value); fixLocalImages(pv); status.textContent = ''; status.className = 'eb-status'; }
    catch (e) { status.textContent = e.message.split('\n')[0]; status.className = 'eb-status err'; }
  };
  mode.render = mode.kind === 'yaml' ? renderYamlPreview : (src) => renderBodyPreview(src, mode.context);
  preview();
  ta.addEventListener('input', () => { dirty = true; clearTimeout(timer); timer = setTimeout(preview, 150); });

  // tabs (narrow screens)
  sheet.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    sheet.dataset.tab = b.dataset.tab;
    sheet.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    if (b.dataset.tab === 'preview') preview();
  }));

  // formatting
  const wrap = (before, after = before, placeholder = 'text') => {
    const s = ta.selectionStart, e = ta.selectionEnd; const sel = ta.value.slice(s, e) || placeholder;
    ta.setRangeText(before + sel + after, s, e, 'end');
    if (sel === placeholder) { ta.selectionStart = s + before.length; ta.selectionEnd = s + before.length + sel.length; }
    ta.focus(); ta.dispatchEvent(new Event('input'));
  };
  const insertLine = (line) => {
    const s = ta.selectionStart; const v = ta.value;
    const pre = s === 0 || v[s - 1] === '\n' ? (s > 1 && v[s - 2] !== '\n' ? '\n' : '') : '\n\n';
    ta.setRangeText(`${pre}${line}\n\n`, s, ta.selectionEnd, 'end'); ta.focus(); ta.dispatchEvent(new Event('input'));
  };
  let pendingFile = null;
  const imgForm = sheet.querySelector('.eb-imgform');
  sheet.querySelector('.eb-tools').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'bold') wrap('**');
    if (act === 'italic') wrap('*');
    if (act === 'link') wrap('[[', ']]', 'Article title');
    if (act === 'cn') wrap('', '{{cn}}', '');
    if (act === 'h3') insertLine('### New subheading');
    if (act === 'footnote') wrap('^[', ']', 'Source, e.g. Journal of the Constitutional Convention, 26 May 1787');
    if (act === 'request') insertLine('{{image request|file=new-image.jpg|side=right|aspect=4:3 landscape|caption=Caption|prompt=Describe the picture in detail}}');
    if (act === 'image') {
      pendingFile = await pickFile(); if (!pendingFile) return;
      sheet.querySelector('.eb-imgname').textContent = slugFile(pendingFile.name);
      imgForm.hidden = false; sheet.querySelector('.eb-caption').focus();
    }
  });
  sheet.querySelector('.eb-imgcancel').addEventListener('click', () => { imgForm.hidden = true; pendingFile = null; });
  sheet.querySelector('.eb-imgok').addEventListener('click', async () => {
    if (!pendingFile) return;
    const name = slugFile(pendingFile.name);
    const caption = sheet.querySelector('.eb-caption').value.replace(/\|/g, '/').trim();
    const side = sheet.querySelector('.eb-side').value;
    status.textContent = `Uploading ${name}…`; status.className = 'eb-status';
    try {
      await uploadImage(pendingFile, name);
      insertLine(`{{image|${name}|${caption}|${side}}}`);
      imgForm.hidden = true; pendingFile = null; dirty = true;
      status.textContent = `${name} uploaded. Save to publish it in the article.`;
    } catch (e) { status.textContent = e.message; status.className = 'eb-status err'; }
  });

  const cancel = () => { if (dirty && !confirm('Discard your changes?')) return; closeSheet(true); };
  const save = async () => {
    const btn = sheet.querySelector('.eb-save');
    btn.disabled = true; status.className = 'eb-status'; status.textContent = 'Saving…';
    try {
      await onSave(ta.value, sheet.querySelector('.eb-summary').value.trim());
      dirty = false; closeSheet(true);
      toast('Saved. Everyone will see the change in about a minute, once the site republishes.', 'ok', 7000);
    } catch (e) { status.textContent = e.message; status.className = 'eb-status err'; btn.disabled = false; }
  };
  sheet.querySelector('.eb-cancel').addEventListener('click', cancel);
  sheet.querySelector('.eb-save').addEventListener('click', save);
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && e.target === ta) { e.preventDefault(); wrap('**'); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i' && e.target === ta) { e.preventDefault(); wrap('*'); }
  });
  window.onbeforeunload = () => (dirty ? 'You have unsaved changes.' : undefined);
  ta.focus(); ta.setSelectionRange(0, 0); ta.scrollTop = 0;
}
function closeSheet() {
  if (sheet) sheet.remove(); sheet = null;
  document.documentElement.classList.remove('eb-open');
  window.onbeforeunload = null;
}

function renderBodyPreview(src, ctx) {
  // carry the article's footnote definitions so references in this section resolve
  const defs = (ctx.notes || []).filter((d) => !src.includes(d.split(']:')[0] + ']:'));
  const { html } = R.renderBody(src + (defs.length ? `\n\n${defs.join('\n')}\n` : ''), { title: ctx.title, slug: ctx.slug });
  return (ctx.withInfobox ? R.infobox(ctx.infobox, ctx) : '') + html;
}
function renderYamlPreview(src) {
  const data = yaml.load(src) || {};
  const facts = [
    ['Title', data.title], ['Short description', data.short], ['Status', data.status || 'finished'],
    ['Redirects', (data.redirects || []).join(', ')], ['Categories', (data.categories || []).join(', ')],
  ].filter(([, v]) => v);
  return `<div class="eb-yaml">${R.infobox(data.infobox, { title: data.title })}</div>
  <table class="wikitable eb-facts"><tbody>${facts.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>
  ${data.hatnote ? `<div class="hatnote">${R.inline(data.hatnote)}</div>` : ''}`;
}

// ---------- article page wiring ----------
function articleContext() {
  const art = document.querySelector('article.article[data-source]');
  return art && { art, path: art.dataset.source, title: art.dataset.title, slug: art.dataset.slug };
}
async function openEditor(which) {
  const ctx = articleContext(); if (!ctx) return;
  toast('Opening the latest version…', 'ok', 0);
  let file;
  try { file = await readFile(ctx.path); } catch (e) { toast(e.message, 'err', 9000); return; }
  if (!file) { toast('This article’s file wasn’t found on GitHub.', 'err'); return; }
  document.querySelector('.eb-toast').hidden = true;
  const { fm, body } = splitFile(file.text);
  const sections = splitSections(body);
  const notes = body.split('\n').filter((l) => /^\[\^[^\]]+\]:/.test(l));
  let meta = {}; try { meta = yaml.load(fm) || {}; } catch (e) {}
  const finish = async (newFile, summary, label) => {
    await writeText(ctx.path, newFile, file.sha, `${ctx.title}: ${summary || `edit ${label}`}`);
    rerender(newFile);
  };

  if (which === 'details') {
    openSheet({ title: `Editing ${ctx.title}: infobox and details`, text: fm, mode: 'yaml',
      onSave: (txt, summary) => { yaml.load(txt); return finish(joinFile(txt, body), summary, 'infobox'); } });
    return;
  }
  if (which === 'all') {
    openSheet({ title: `Editing ${ctx.title}: whole article`, text: body, mode: { kind: 'body', context: { ...ctx, notes, infobox: meta.infobox, withInfobox: true } },
      onSave: (txt, summary) => finish(joinFile(fm, txt), summary, 'article') });
    return;
  }
  // a section: match by heading text first (in case the page is a little out of date), then by number
  let idx = which;
  if (which > 0) {
    const h = ctx.art.querySelector(`[data-section="${which}"]`);
    const want = h ? h.textContent.replace(/edit$/, '').trim() : '';
    const byText = sections.findIndex((s, i) => i > 0 && plain(R.inline(headingText(s))) === want);
    if (byText > 0) idx = byText;
    else if (!sections[which]) { toast('This page is out of date. Reload it and try again.', 'err'); return; }
  }
  const label = idx === 0 ? 'introduction' : headingText(sections[idx]);
  openSheet({ title: `Editing ${ctx.title}: ${idx === 0 ? 'introduction' : label}`, text: sections[idx],
    mode: { kind: 'body', context: { ...ctx, notes, infobox: meta.infobox, withInfobox: idx === 0 } },
    onSave: (txt, summary) => {
      const next = sections.slice();
      next[idx] = txt.endsWith('\n') || idx === sections.length - 1 ? txt : `${txt}\n`;
      return finish(joinFile(fm, next.join('\n')), summary, `“${label}”`);
    } });
}

// After a save, redraw the article from the new source so the page matches immediately.
function rerender(fileText) {
  const ctx = articleContext(); if (!ctx) return;
  const { fm, body } = splitFile(fileText);
  let meta = {}; try { meta = yaml.load(fm) || {}; } catch (e) {}
  const { html } = R.renderBody(body, { title: ctx.title, slug: ctx.slug });
  const target = ctx.art.querySelector('.article-body');
  target.innerHTML = R.infobox(meta.infobox, ctx) + html;
  fixLocalImages(target);
  decorate();
}

function decorate() {
  const ctx = articleContext(); if (!ctx) return;
  ctx.art.querySelectorAll('.article-body [data-section]').forEach((h) => {
    if (h.querySelector('.eb-edit')) return;
    const a = document.createElement('button');
    a.type = 'button'; a.className = 'eb-edit'; a.textContent = 'edit';
    a.setAttribute('aria-label', `Edit section: ${h.textContent}`);
    a.addEventListener('click', () => openEditor(+h.dataset.section));
    h.appendChild(a);
  });
  const top = ctx.art.querySelector('.edit-top');
  if (top && !top.dataset.ready) {
    top.dataset.ready = '1';
    top.innerHTML = `<button type="button" data-ed="0">Edit introduction</button><button type="button" data-ed="details">Edit infobox and details</button><button type="button" data-ed="all">Edit whole article</button>`;
    top.addEventListener('click', (e) => { const b = e.target.closest('[data-ed]'); if (b) openEditor(b.dataset.ed === '0' ? 0 : b.dataset.ed); });
  }
  // drop zones on missing images
  document.querySelectorAll('.img-missing[data-file]').forEach((box) => {
    if (box.dataset.ready || !box.dataset.file) return;
    box.dataset.ready = '1';
    const file = box.dataset.file;
    const zone = document.createElement('div');
    zone.className = 'eb-drop';
    zone.innerHTML = `<button type="button">Choose image</button> or drop it here`;
    box.appendChild(zone);
    const go = async (f) => {
      if (!f || !/^image\//.test(f.type)) { toast('That isn’t an image file.', 'err'); return; }
      zone.textContent = `Uploading as ${file}…`;
      try {
        await uploadImage(f, file);
        const img = document.createElement('img'); img.src = localImages.get(file); img.alt = '';
        box.replaceWith(img);
        toast(`Uploaded <code>${esc(file)}</code>. Everyone will see it in about a minute.`, 'ok', 7000);
      } catch (e) { zone.textContent = e.message; zone.classList.add('err'); }
    };
    zone.querySelector('button').addEventListener('click', async () => go(await pickFile()));
    box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('over'); });
    box.addEventListener('dragleave', () => box.classList.remove('over'));
    box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('over'); go(e.dataTransfer.files[0]); });
  });
}

// ---------- Editor tools page: token + new article ----------
function adminPage() {
  const form = document.getElementById('token-form'); if (!form) return;
  const input = form.querySelector('input'); const out = document.getElementById('token-state');
  const show = async () => {
    if (!token()) { out.innerHTML = 'No access token on this device yet.'; return; }
    out.textContent = 'Checking the token…';
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}`, { headers: { Authorization: `Bearer ${token()}` } });
      const j = await res.json();
      out.innerHTML = res.ok && j.permissions?.push ? '<b>Connected.</b> This browser can save edits to the encyclopaedia.' : `The token was refused (${esc(j.message || res.status)}). Check the steps above.`;
    } catch (e) { out.textContent = 'Couldn’t reach GitHub to check the token.'; }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); if (!input.value.trim()) return; localStorage.setItem(TOKEN_KEY, input.value.trim()); input.value = ''; show(); });
  document.getElementById('token-remove')?.addEventListener('click', () => { localStorage.removeItem(TOKEN_KEY); show(); });
  show();

  const nf = document.getElementById('new-article'); if (!nf) return;
  nf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = nf.querySelector('[name=title]').value.trim().replace(/[\/\\:*?"<>|#]/g, '');
    const short = nf.querySelector('[name=short]').value.trim();
    const msg = document.getElementById('new-state');
    if (!title) return;
    if (titleMap.has(keyOf(title))) { msg.innerHTML = `There is already an article called <a href="${R.urlOf(titleMap.get(keyOf(title)).slug)}">${esc(title)}</a>.`; return; }
    const q = (s) => JSON.stringify(s);
    const text = `---\ntitle: ${q(title)}\nshort: ${q(short || '')}\nstatus: draft\ncategories: []\n---\n\nThe **${title}** is …\n\n## References\n\n{{reflist}}\n`;
    msg.textContent = 'Creating…';
    try {
      await writeText(`content/articles/${title}.md`, text, undefined, `Create ${title}`);
      const url = R.urlOf(title.replace(/\s+/g, '_'));
      msg.innerHTML = `Created. It will be at <a href="${url}">${esc(title)}</a> in about a minute. Open it then and use the edit links.`;
      nf.reset();
    } catch (err) { msg.textContent = err.message; }
  });
}

loadManifest().then(() => { decorate(); adminPage(); });
