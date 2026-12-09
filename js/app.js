/* Solutions Showcase: a small hash-routed single-page app.
 * Routes:  #/                 home (categories grouped by section, plus search)
 *          #/search?q=…&in=…  search results
 *          #/tag/<slug>        one category and its case studies
 *          #/case/<id>         one case study
 */

// ---------- helpers ----------
const esc = (v) => String(v == null ? '' : v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const catBySlug = (slug) => CATEGORIES.find((c) => c.slug === slug);
const casesForTag = (slug) => CASE_STUDIES.filter((c) => c.tags.includes(slug));

// Inline formatting: **bold**, *italic*, `code`, [label](https://…). Everything else is escaped.
function inline(text) {
  const held = [];
  const hold = (html) => `\u0000${held.push(html) - 1}\u0000`;
  let s = String(text == null ? '' : text)
    .replace(/`([^`\n]+)`/g, (m, code) => hold(`<code>${esc(code)}</code>`))
    .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
      if (!/^(https?:\/\/|mailto:|#)/i.test(url)) return m;
      const ext = /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return hold(`<a href="${esc(url)}"${ext}>${esc(label)}</a>`);
    });
  s = esc(s)
    .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*(?=[^\s*])([\s\S]*?[^\s*])\*(?![\w*])/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => held[i]);
}

// ---------- logos ----------
function logoSrc(cat) {
  if (cat.logoFile) return cat.logoFile;
  if (cat.logo) return `https://cdn.simpleicons.org/${encodeURIComponent(cat.logo)}`;
  return null;
}

function iconTile(cat) {
  const tint = cat.tint ? ` tint-${cat.tint}` : '';
  const src = logoSrc(cat);
  if (!src) return `<div class="card-icon${tint}"><span class="emoji-icon">${cat.icon}</span></div>`;
  return `<div class="card-icon${tint}" data-fallback-emoji="${esc(cat.icon)}"><span class="logo-badge"><img class="brand-logo" src="${esc(src)}" alt="" loading="lazy" /></span></div>`;
}

function pillIcon(cat) {
  const src = logoSrc(cat);
  if (!src) return `<span class="emoji-icon">${cat.icon}</span>`;
  return `<span class="pill-logo" data-fallback-emoji="${esc(cat.icon)}"><span class="logo-badge"><img class="brand-logo" src="${esc(src)}" alt="" loading="lazy" /></span></span>`;
}

// A logo that fails to load (offline, unknown slug) is swapped for the category emoji.
function attachLogoFallbacks(root) {
  root.querySelectorAll('img.brand-logo').forEach((img) => {
    img.addEventListener('error', () => {
      const wrap = img.closest('[data-fallback-emoji]');
      img.closest('.logo-badge')?.remove();
      if (wrap && !wrap.querySelector('.emoji-icon')) {
        wrap.insertAdjacentHTML('beforeend', `<span class="emoji-icon">${wrap.dataset.fallbackEmoji}</span>`);
      }
    }, { once: true });
  });
}

// One card fills the row, two split it, three or more flow in a 3-column grid.
const gridClass = (n) => (n === 1 ? 'grid grid--solo' : n === 2 ? 'grid grid--duo' : 'grid');

const tagPills = (cs) => cs.tags.map(catBySlug).filter(Boolean)
  .map((c) => `<a class="tag-pill" href="#/tag/${c.slug}">${pillIcon(c)} ${esc(c.name)}</a>`).join('');

// ---------- cards ----------
function categoryCard(cat, solo) {
  const count = casesForTag(cat.slug).length;
  return `
    <a class="card${solo ? ' card--row' : ''}" href="#/tag/${cat.slug}">
      ${iconTile(cat)}
      <h3>${esc(cat.name)}</h3>
      <p>${esc(cat.description)}</p>
      <span class="card-cta">View ${count} project${count === 1 ? '' : 's'} <span aria-hidden="true">&rarr;</span></span>
    </a>`;
}

function caseCard(cs, solo) {
  // Pills inside a link would nest links, so cards show plain pills.
  const pills = cs.tags.map(catBySlug).filter(Boolean)
    .map((c) => `<span class="tag-pill">${pillIcon(c)} ${esc(c.name)}</span>`).join('');
  const cover = cs.cover ? `<div class="card-cover"><img src="${esc(cs.cover)}" alt="" loading="lazy" /></div>` : '';
  const icon = cs.icon ? `<span class="card-case-icon" aria-hidden="true">${esc(cs.icon)}</span> ` : '';
  return `
    <a class="card${solo ? ' card--row card--row-case' : ''}${cs.cover ? ' card--cover' : ''}" href="#/case/${esc(cs.id)}">
      ${cover}<h3>${icon}${esc(cs.title)}</h3>
      <p>${esc(cs.description)}</p>
      <div class="tag-row">${pills}</div>
      <span class="card-cta">Read case study <span aria-hidden="true">&rarr;</span></span>
    </a>`;
}

// ---------- search ----------
// "All" searches title, description, tools, categories and body text; "Names only" searches titles.
// Every typed word must match. Words of 4+ letters also match with one typo (two for 8+ letters).
const SCOPES = { all: 'All', name: 'Names only' };

const fold = (s) => String(s).normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(textOf).join(' ');
  if (typeof v === 'object') return Object.keys(v).filter((k) => k !== 'type' && k !== 'file').map((k) => textOf(v[k])).join(' ');
  return String(v);
}

function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, row[j]);
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

let indexCache = null;
function searchIndex() {
  if (indexCache) return indexCache;
  const field = (s) => { const text = fold(s); return { text, words: text.split(/[^a-z0-9]+/).filter((w) => w.length > 2) }; };
  indexCache = CASE_STUDIES.map((cs) => ({
    cs,
    title: field(cs.title),
    meta: field(`${(cs.tools || []).join(' ')} ${cs.tags.map((t) => (catBySlug(t) || {}).name || '').join(' ')}`),
    desc: field(cs.description),
    body: field(textOf(cs.content)),
  }));
  return indexCache;
}

function wordScore(word, f) {
  if (f.text.includes(word)) return 1;
  if (word.length < 4) return 0;
  const max = word.length >= 8 ? 2 : 1;
  for (const w of f.words) {
    const d = Math.min(editDistance(word, w, max), w.length > word.length ? editDistance(word, w.slice(0, word.length), max) : max + 1);
    if (d <= max) return d === 1 ? 0.7 : 0.4;
  }
  return 0;
}

function search(query, scope) {
  const words = [...new Set(fold(query).split(/[^a-z0-9]+/).filter(Boolean))];
  if (!words.length) return [];
  const weights = scope === 'name' ? { title: 4 } : { title: 4, meta: 3, desc: 2, body: 1 };
  const out = [];
  searchIndex().forEach((entry, order) => {
    let score = 0;
    for (const w of words) {
      let best = 0;
      for (const k of Object.keys(weights)) best = Math.max(best, wordScore(w, entry[k]) * weights[k]);
      if (!best) return;
      score += best;
    }
    if (entry.title.text.includes(fold(query).trim())) score += 2;
    out.push({ cs: entry.cs, score, order });
  });
  return out.sort((a, b) => b.score - a.score || a.order - b.order).map((r) => r.cs);
}

function searchBar(query, scope) {
  return `
    <form class="site-search" role="search" data-search>
      <label class="site-search-box">
        <span class="site-search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span>
        <input type="search" name="q" value="${esc(query)}" placeholder="Search case studies by name, tool or keyword" aria-label="Search case studies" autocomplete="off" />
      </label>
      <div class="site-search-scope" role="radiogroup" aria-label="Search in">
        ${Object.keys(SCOPES).map((k) => `<button type="button" role="radio" class="site-search-chip${k === scope ? ' is-on' : ''}" data-scope="${k}" aria-checked="${k === scope}">${SCOPES[k]}</button>`).join('')}
      </div>
    </form>`;
}

function homeSections() {
  const intro = SITE.intro ? `<p class="home-intro">${esc(SITE.intro)}</p>` : '';
  return intro + GROUPS.map((g) => {
    const cats = CATEGORIES.filter((c) => c.group === g.key);
    if (!cats.length) return '';
    return `
      <section class="category-section">
        <h2 class="section-title">${esc(g.title)}</h2>
        <div class="${gridClass(cats.length)}">${cats.map((c) => categoryCard(c, cats.length === 1)).join('')}</div>
      </section>`;
  }).join('');
}

function searchResults(query, scope) {
  const found = search(query, scope);
  const count = `<p class="search-count" role="status">${found.length} case stud${found.length === 1 ? 'y' : 'ies'} found for “${esc(query.trim())}”</p>`;
  if (!found.length) return `${count}<div class="empty-state">Nothing matched. Try another word${scope === 'name' ? ', or search All instead of Names only' : ''}.</div>`;
  return `${count}<div class="${gridClass(found.length)}">${found.map((cs) => caseCard(cs, found.length === 1)).join('')}</div>`;
}

const searchHash = (q, scope) => (q.trim() ? `#/search?q=${encodeURIComponent(q)}${scope === 'name' ? '&in=name' : ''}` : '#/');

// ---------- pages ----------
function renderHome(query = '', scope = 'all') {
  const app = document.getElementById('app');
  app.innerHTML = `${searchBar(query, scope)}<div class="home-body">${query.trim() ? searchResults(query, scope) : homeSections()}</div>`;
  attachLogoFallbacks(app);

  const form = app.querySelector('[data-search]');
  const input = form.querySelector('input');
  const body = app.querySelector('.home-body');
  let current = scope;
  let timer = null;
  const update = () => {
    const q = input.value;
    history.replaceState(null, '', searchHash(q, current));
    body.innerHTML = q.trim() ? searchResults(q, current) : homeSections();
    attachLogoFallbacks(body);
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(update, 120); });
  form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(timer); update(); });
  form.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-scope]');
    if (!chip) return;
    current = chip.dataset.scope;
    form.querySelectorAll('[data-scope]').forEach((b) => {
      b.classList.toggle('is-on', b === chip);
      b.setAttribute('aria-checked', String(b === chip));
    });
    update();
    input.focus();
  });
  if (query) { input.focus(); input.setSelectionRange(query.length, query.length); }
  document.title = SITE.brand;
}

function renderCategory(slug) {
  const app = document.getElementById('app');
  const cat = catBySlug(slug);
  if (!cat) {
    app.innerHTML = `<a class="back-link" href="#/">&larr; Back to all categories</a><div class="empty-state">Category not found.</div>`;
    return;
  }
  const cases = casesForTag(slug);
  const cards = cases.length
    ? cases.map((cs) => caseCard(cs, cases.length === 1)).join('')
    : `<div class="empty-state">No case studies here yet. More coming soon.</div>`;
  app.innerHTML = `
    <a class="back-link" href="#/">&larr; Back to all categories</a>
    <div class="category-header">
      ${iconTile(cat)}
      <div>
        <h1>${esc(cat.name)}</h1>
        <p>${esc(cat.description)}</p>
      </div>
    </div>
    <div class="${gridClass(cases.length)}">${cards}</div>`;
  attachLogoFallbacks(app);
  document.title = `${cat.name} · ${SITE.brand}`;
}

// "Term: explanation" list items get a bold term, but only when most items are written that way.
function leadIn(text) {
  const m = String(text).match(/^([^:]{2,60}):\s+(\S[\s\S]*)$/);
  return m && m[1].trim().split(/\s+/).length <= 8 ? m : null;
}

function listHtml(items, ordered) {
  const bold = items.filter(leadIn).length * 2 >= items.length;
  const li = (t) => {
    const m = bold && leadIn(t);
    return `<li>${m ? `<strong>${inline(m[1])}:</strong> ${inline(m[2])}` : inline(t)}</li>`;
  };
  const tag = ordered ? 'ol' : 'ul';
  return `<${tag} class="content-list${ordered ? ' content-olist' : ''}">${items.map(li).join('')}</${tag}>`;
}

// Turns a YouTube / Loom / Vimeo link into an embeddable address.
function embedUrl(url) {
  let m;
  if ((m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/))) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  if ((m = url.match(/loom\.com\/(?:share|embed)\/([\w-]+)/))) return `https://www.loom.com/embed/${m[1]}`;
  if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return `https://player.vimeo.com/video/${m[1]}`;
  return null;
}

const TONES = ['default', 'green', 'blue', 'yellow', 'red', 'gray'];

function blockHtml(b) {
  switch (b.type) {
    case 'heading': return `<h3>${esc(b.text)}</h3>`;
    case 'subheading': return `<h4>${esc(b.text)}</h4>`;
    case 'list': return listHtml(b.items, false);
    case 'olist': return listHtml(b.items, true);
    case 'divider': return '<hr class="content-divider" />';
    case 'stats':
      return `<div class="content-stats">${b.items.map((s) => `<div class="stat-tile"><div class="stat-value">${esc(s.value)}</div><div class="stat-label">${esc(s.label)}</div></div>`).join('')}</div>`;
    case 'callout': {
      const tone = TONES.includes(b.tone) ? b.tone : 'default';
      const icon = b.icon ? `<span class="callout-icon" aria-hidden="true">${esc(b.icon)}</span>` : '';
      return `<div class="content-callout callout-${tone}">${icon}<div class="callout-text">${inline(b.text)}</div></div>`;
    }
    case 'img': {
      const caption = b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : '';
      return `<figure class="content-figure"><img class="content-image" src="${esc(b.file)}" alt="${esc(b.caption || '')}" loading="lazy" tabindex="0" role="button" aria-label="Enlarge image" />${caption}</figure>`;
    }
    case 'table': {
      const head = `<tr>${b.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`;
      const rows = b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('');
      return `<div class="content-table-wrap"><table class="content-table"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
    }
    case 'code': return `<pre class="content-code" tabindex="0"><code>${esc(b.text)}</code></pre>`;
    case 'quote': return `<blockquote class="content-quote"><p>${inline(b.text)}</p>${b.attribution ? `<cite>${esc(b.attribution)}</cite>` : ''}</blockquote>`;
    case 'video': {
      const src = b.url && embedUrl(b.url);
      if (!src) return `<div class="content-video content-video--empty"><span>▶</span><p>Video placeholder: add a YouTube, Loom or Vimeo link in <code>js/data.js</code></p></div>`;
      return `<div class="content-video"><iframe src="${esc(src)}" title="Video" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
    }
    default: return `<p>${inline(b.text)}</p>`;
  }
}

function renderCase(id) {
  const app = document.getElementById('app');
  const cs = CASE_STUDIES.find((c) => c.id === id);
  if (!cs) {
    app.innerHTML = `<a class="back-link" href="#/" data-back>&larr; Back</a><div class="empty-state">Case study not found.</div>`;
    return;
  }
  const cover = cs.cover ? `<div class="case-cover"><img src="${esc(cs.cover)}" alt="" /></div>` : '';
  const icon = cs.icon ? `<div class="case-icon${cs.cover ? ' case-icon--over' : ''}" aria-hidden="true">${esc(cs.icon)}</div>` : '';
  const tools = (cs.tools || []).length
    ? `<div class="quick-facts"><span class="quick-facts-label">Works with</span><ul class="quick-facts-list">${cs.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '';
  const links = (cs.links || []).length
    ? `<div class="case-links">${cs.links.map((l, i) => `<a class="case-link${i === 0 ? ' case-link--primary' : ''}" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} <span aria-hidden="true">&nearr;</span></a>`).join('')}</div>` : '';

  // Related: other case studies sharing a category.
  const related = CASE_STUDIES.filter((o) => o.id !== cs.id && o.tags.some((t) => cs.tags.includes(t))).slice(0, 3);
  const relatedHtml = related.length
    ? `<section class="related"><h2 class="section-title">Related case studies</h2><div class="${gridClass(related.length)}">${related.map((r) => caseCard(r, related.length === 1)).join('')}</div></section>` : '';

  app.innerHTML = `
    <div class="case-detail-wrap">
      <a class="back-link" href="#/" data-back>&larr; Back</a>
      ${cover}
      <div class="case-detail-header">
        ${icon}
        <h1>${esc(cs.title)}</h1>
        <p>${esc(cs.description)}</p>
        <div class="tag-row">${tagPills(cs)}</div>${tools}${links}
      </div>
      <div class="case-detail-content">${(cs.content || []).map(blockHtml).join('')}</div>
    </div>
    ${relatedHtml}`;
  attachLogoFallbacks(app);
  document.title = `${cs.title} · ${SITE.brand}`;
}

// ---------- shared page pieces ----------
const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  out: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9.5c.5 2 2 3.5 4.5 4.5l1.2-1.2 2 1-.5 1.7c-3.6.2-7.7-3.6-7.7-7.4l1.7-.6 1 2z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z"/></svg>',
  github: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
  upwork: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M17.5 7.6c-2 0-3.5 1.3-4.1 3.4-.9-1.4-1.6-3-2-4.4H9.3v5.5a2 2 0 1 1-4 0V6.6H3.2v5.5a4.1 4.1 0 0 0 8.2 0v-.9c.4.8.9 1.7 1.5 2.4L11.6 20h2.1l.9-4.4c.8.5 1.8.8 2.9.8a4.4 4.4 0 0 0 0-8.8zm0 6.7c-.9 0-1.8-.4-2.5-1l.2-.9v-.1c.2-.9.7-2.6 2.3-2.6a2.3 2.3 0 0 1 0 4.6z"/></svg>',
};

const isExternal = (href) => /^https?:/i.test(href);
const linkAttrs = (href) => (isExternal(href) ? ' target="_blank" rel="noopener noreferrer"' : '');
const mailto = (subject) => `mailto:${SITE.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

function trustLine() {
  return (SITE.trust || []).length ? `<ul class="trust-line">${SITE.trust.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
}

// The big page opening used on Services, Work, About, Blog and Contact (breadcrumb, eyebrow, title, text, buttons).
function pageHero({ crumb, eyebrow, title, text, buttons = 'default', extra = '' }) {
  const btns = buttons === 'default'
    ? `<div class="hero-actions"><a class="btn btn--primary" href="${esc(SITE.hireUrl)}"${linkAttrs(SITE.hireUrl)}>Hire me ${ICONS.arrow}</a><a class="btn btn--ghost" href="${esc(mailto('New project'))}">Email me</a></div>`
    : buttons;
  return `
    <section class="page-hero">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><span aria-current="page">${esc(crumb)}</span></nav>
      <p class="eyebrow">${esc(eyebrow)}</p>
      <h1>${esc(title)}</h1>
      <p class="page-hero-text">${esc(text)}</p>
      ${btns}
      ${extra}
      ${trustLine()}
    </section>`;
}

function sectionHead(eyebrow, title, text) {
  return `<div class="section-head"><p class="eyebrow">${esc(eyebrow)}</p><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}</div>`;
}

function ctaBand() {
  return `
    <section class="cta-band">
      <h2>Have a process to automate? Let’s talk.</h2>
      <p>Tell me what you’re working on. I reply ${esc(SITE.replyTime)} with next steps and an honest estimate.</p>
      <div class="hero-actions"><a class="btn btn--primary" href="${esc(SITE.hireUrl)}"${linkAttrs(SITE.hireUrl)}>Hire me ${ICONS.arrow}</a><a class="btn btn--ghost" href="${esc(mailto('New project'))}">Email me</a></div>
      <p class="cta-band-note">Prefer details first? See the <a href="#/contact">contact page</a>.</p>
    </section>`;
}

// Service card: one per category, used on the Services page.
function serviceCard(cat, i) {
  const count = casesForTag(cat.slug).length;
  return `
    <a class="card svc-card" href="#/tag/${cat.slug}">
      <div class="svc-card-top">${iconTile(cat)}<span class="svc-num">${String(i + 1).padStart(2, '0')}</span></div>
      <p class="svc-label">${esc(cat.short || '')}</p>
      <h3>${esc(cat.name)}</h3>
      <p>${esc(cat.description)}</p>
      <span class="svc-link">See ${count} case stud${count === 1 ? 'y' : 'ies'} ${ICONS.arrow}</span>
    </a>`;
}

function setPage(html, title) {
  const app = document.getElementById('app');
  app.innerHTML = html;
  attachLogoFallbacks(app);
  document.title = title ? `${title} · ${SITE.brand}` : SITE.brand;
}

// ---------- Services ----------
function renderServices() {
  const featured = CASE_STUDIES.slice(1, 4);
  setPage(`
    ${pageHero({ crumb: 'Services', eyebrow: 'Services', title: 'n8n Automations and AI Agents for Your Business', text: 'I build automations and AI agents that take repetitive work off your team: n8n workflows, AI agents for WhatsApp, voice calls and online stores. Pick the service closest to what you need, or tell me about your project.' })}
    <section class="page-section">
      ${sectionHead('What I offer', 'Services')}
      <div class="${gridClass(CATEGORIES.length)}">${CATEGORIES.map(serviceCard).join('')}</div>
    </section>
    <section class="page-section split">
      <div>${sectionHead('Where I work', `Based in ${SITE.location}, working with ${SITE.workRegions}`)}</div>
      <p class="split-text">I work remotely and keep every project on written progress updates, so decisions never wait for a shared working hour. You always know what is done, what is next and what I need from you.</p>
    </section>
    <section class="page-section">
      ${sectionHead('Proof', 'Case studies')}
      <div class="${gridClass(featured.length)}">${featured.map((cs) => caseCard(cs, featured.length === 1)).join('')}</div>
      <p class="section-more"><a class="text-link" href="#/work">See all case studies ${ICONS.arrow}</a></p>
    </section>
    ${ctaBand()}`, 'Services');
}

// ---------- Work (all case studies, filter by service) ----------
function renderWork(filter = '') {
  const chips = [{ slug: '', name: 'All' }, ...CATEGORIES]
    .map((c) => `<button type="button" class="site-search-chip${c.slug === filter ? ' is-on' : ''}" data-filter="${c.slug}">${esc(c.name)}</button>`).join('');
  const list = filter ? casesForTag(filter) : CASE_STUDIES;
  setPage(`
    ${pageHero({ crumb: 'Work', eyebrow: 'Work', title: 'Case Studies', text: 'Real projects, written up: the problem, what I built, the tools, and what changed for the client.', buttons: '' })}
    <div class="work-filters" role="group" aria-label="Filter by service">${chips}</div>
    <div class="${gridClass(list.length)}" id="work-grid">${list.map((cs) => caseCard(cs, list.length === 1)).join('') || '<div class="empty-state">No case studies here yet.</div>'}</div>
    ${ctaBand()}`, 'Work');
  document.querySelector('.work-filters').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (chip) location.hash = chip.dataset.filter ? `#/work?service=${chip.dataset.filter}` : '#/work';
  });
}

// ---------- About ----------
function renderAbout() {
  const a = SITE.about;
  const featured = CASE_STUDIES.slice(1, 4);
  setPage(`
    ${pageHero({ crumb: 'About', eyebrow: 'About', title: a.headline, text: a.summary })}
    <section class="page-section prose">
      <h2>Who I am</h2><p>${inline(a.whoIAm)}</p>
      <h2>Experience</h2><p>${inline(a.experience)}</p>
      <h2>Stack</h2><ul class="chip-list">${a.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <h2>Location and education</h2><p>I live and work in ${esc(SITE.location)} and work remotely with ${esc(SITE.workRegions)}. ${inline(a.education)}</p>
      <h2>Find me online</h2>
      <ul class="link-list">${SITE.socials.map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a></li>`).join('')}<li>Email: <a href="${esc(mailto())}">${esc(SITE.email)}</a></li></ul>
    </section>
    <section class="page-section">
      ${sectionHead('Work', 'Case studies')}
      <div class="${gridClass(featured.length)}">${featured.map((cs) => caseCard(cs, featured.length === 1)).join('')}</div>
    </section>
    ${ctaBand()}`, 'About');
}

// ---------- Blog ----------
const fmtDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function renderBlog() {
  const posts = typeof BLOG_POSTS !== 'undefined' ? BLOG_POSTS : [];
  setPage(`
    ${pageHero({ crumb: 'Blog', eyebrow: 'Blog', title: 'Notes on Automation and AI Agents', text: 'Practical write-ups on n8n, AI agents and what it really takes to put them into production.', buttons: '' })}
    <div class="${gridClass(posts.length)}">${posts.map((p) => `
      <a class="card post-card" href="#/blog/${esc(p.id)}">
        <p class="post-meta"><span>${esc(p.tag)}</span>${esc(fmtDate(p.date))} · ${esc(p.readTime)} read</p>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        <span class="card-cta">Read article <span aria-hidden="true">&rarr;</span></span>
      </a>`).join('') || '<div class="empty-state">Articles coming soon.</div>'}</div>
    ${ctaBand()}`, 'Blog');
}

function renderPost(id) {
  const p = (typeof BLOG_POSTS !== 'undefined' ? BLOG_POSTS : []).find((x) => x.id === id);
  if (!p) { setPage(`<a class="back-link" href="#/blog">&larr; All articles</a><div class="empty-state">Article not found.</div>`, 'Blog'); return; }
  setPage(`
    <div class="case-detail-wrap">
      <a class="back-link" href="#/blog">&larr; All articles</a>
      <div class="case-detail-header">
        <p class="post-meta"><span>${esc(p.tag)}</span>${esc(fmtDate(p.date))} · ${esc(p.readTime)} read</p>
        <h1>${esc(p.title)}</h1>
        <p>${esc(p.description)}</p>
      </div>
      <div class="case-detail-content">${(p.content || []).map(blockHtml).join('')}</div>
    </div>
    ${ctaBand()}`, p.title);
}

// ---------- Contact ----------
function renderContact() {
  const needs = [...CATEGORIES.map((c) => c.name), 'Something else'];
  const radios = (name, opts) => opts.map((o, i) => `<label class="opt"><input type="radio" name="${name}" value="${esc(o)}"${name === 'need' && i === 0 ? ' required' : ''} /><span>${esc(o)}</span></label>`).join('');
  const emailBtn = `
    <div class="hero-actions">
      <a class="btn btn--primary" href="${esc(mailto('New project'))}">Email me: ${esc(SITE.email)}</a>
      <button type="button" class="btn btn--icon" data-copy="${esc(SITE.email)}" aria-label="Copy email address">${ICONS.copy}</button>
      <a class="btn btn--ghost" href="${esc(SITE.hireUrl)}"${linkAttrs(SITE.hireUrl)}>Hire me on Upwork</a>
    </div>`;
  setPage(`
    ${pageHero({ crumb: 'Contact', eyebrow: 'Contact', title: `Hire ${SITE.owner} for Your Automation or AI Agent`, text: `The fastest way to start is an email describing what you want to automate, or an offer on Upwork. I reply ${SITE.replyTime} with next steps and an honest estimate.`, buttons: emailBtn })}

    <div class="contact-cards">
      <a class="contact-card" href="${esc(mailto('New project'))}"><span class="contact-card-label">${ICONS.mail} Email</span><strong>${esc(SITE.email)}</strong><span class="contact-card-go">${ICONS.arrow}</span></a>
      <a class="contact-card" href="${esc(SITE.bookingUrl)}" target="_blank" rel="noopener noreferrer"><span class="contact-card-label">${ICONS.calendar} Free call</span><strong>Book a free 30-minute call</strong><small>30 minutes, no cost, no obligation. We’ll talk about your project and whether I’m the right fit.</small><span class="contact-card-go">${ICONS.out}</span></a>
      <a class="contact-card" href="${esc(SITE.whatsappLink)}" target="_blank" rel="noopener noreferrer"><span class="contact-card-label">${ICONS.whatsapp} WhatsApp</span><strong>${esc(SITE.whatsapp)}</strong><span class="contact-card-go">${ICONS.out}</span></a>
    </div>

    <section class="brief">
      <p class="eyebrow">Project brief</p>
      <h2>Tell me what you want to automate.</h2>
      <form class="brief-form" id="brief-form" novalidate>
        <div class="field-row">
          <label class="field"><span>Name <b>*</b></span><input name="name" required autocomplete="name" /></label>
          <label class="field"><span>Email <b>*</b></span><input name="email" type="email" required autocomplete="email" /></label>
        </div>
        <fieldset class="field"><legend>What do you need? <b>*</b></legend><div class="opts">${radios('need', needs)}</div></fieldset>
        <label class="field"><span>Project details <b>*</b></span><textarea name="details" rows="5" required minlength="20" placeholder="What happens today, which tools you use, and what you want to happen instead."></textarea><small class="field-hint" id="details-hint">20 more characters needed</small></label>
        <div class="field-row">
          <fieldset class="field"><legend>Budget range <i>Optional</i></legend><div class="opts">${radios('budget', ['Under $1k', '$1k - $5k', '$5k - $15k', '$15k+', 'Not sure yet'])}</div></fieldset>
          <fieldset class="field"><legend>Timeline <i>Optional</i></legend><div class="opts">${radios('timeline', ['ASAP', '1-2 months', '3+ months', 'Flexible'])}</div></fieldset>
        </div>
        <label class="field"><span>Company or website <i>Optional</i></span><input name="company" placeholder="Website URL" /></label>
        <p class="form-error" id="form-error" role="alert" hidden></p>
        <button class="btn btn--primary" type="submit">Send message ${ICONS.arrow}</button>
        <p class="form-note">Sending opens your email app with the brief filled in. No spam: your details are only used to reply.</p>
      </form>
    </section>

    <section class="page-section contact-info">
      <div>
        <h2>What to include in your message</h2>
        <p>A few lines are enough to start. Tell me what process you want to automate, which tools you use today, the timeline you are working to, and a budget range if you have one. With those four things I can reply with real questions and a first estimate instead of a generic pitch.</p>
        <h2>Book a discovery call</h2>
        <p>If a call is easier, <a href="${esc(SITE.bookingUrl)}" target="_blank" rel="noopener noreferrer">pick a time on my booking page</a> or <a href="${esc(SITE.whatsappLink)}" target="_blank" rel="noopener noreferrer">message me on WhatsApp</a>. After the call you get a written scope and estimate.</p>
      </div>
      <div>
        <h2>What happens next</h2>
        <ol class="content-list content-olist">
          <li>I reply ${esc(SITE.replyTime)} with questions or a first estimate.</li>
          <li>We agree the scope, milestones and timeline in writing.</li>
          <li>I build in milestones, each ending with a working automation and a progress report.</li>
          <li>We launch, and I support you after you go live.</li>
        </ol>
        <h2>Every way to reach me</h2>
        <ul class="link-list">
          <li>Email: <a href="${esc(mailto())}">${esc(SITE.email)}</a></li>
          <li><a href="${esc(SITE.bookingUrl)}" target="_blank" rel="noopener noreferrer">Book a free 30-minute call</a></li>
          <li>WhatsApp: <a href="${esc(SITE.whatsappLink)}" target="_blank" rel="noopener noreferrer">${esc(SITE.whatsapp)}</a></li>
          ${SITE.socials.map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a></li>`).join('')}
        </ul>
      </div>
    </section>

    <section class="page-section">
      ${sectionHead('Services', 'What I can help with')}
      <div class="${gridClass(CATEGORIES.length)}">${CATEGORIES.map(serviceCard).join('')}</div>
    </section>`, 'Contact');

  const form = document.getElementById('brief-form');
  const details = form.elements.details;
  const hint = document.getElementById('details-hint');
  const err = document.getElementById('form-error');
  const updateHint = () => {
    const left = 20 - details.value.trim().length;
    hint.textContent = left > 0 ? `${left} more character${left === 1 ? '' : 's'} needed` : 'Looks good';
    hint.classList.toggle('ok', left <= 0);
  };
  details.addEventListener('input', updateHint);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const need = (form.querySelector('input[name="need"]:checked') || {}).value;
    const problems = [];
    if (!f.name.value.trim()) problems.push('your name');
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) problems.push('a valid email');
    if (!need) problems.push('what you need');
    if (details.value.trim().length < 20) problems.push('a few more project details');
    if (problems.length) { err.textContent = `Please add ${problems.join(', ')}.`; err.hidden = false; return; }
    err.hidden = true;
    const pick = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || 'Not given';
    const body = [`Name: ${f.name.value.trim()}`, `Email: ${f.email.value.trim()}`, `Need: ${need}`, `Budget: ${pick('budget')}`, `Timeline: ${pick('timeline')}`, `Company: ${f.company.value.trim() || 'Not given'}`, '', details.value.trim()].join('\n');
    location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Project brief: ${need}`)}&body=${encodeURIComponent(body)}`;
  });
}

// ---------- header, mobile menu, footer ----------
const NAV = [
  { key: 'services', label: 'Services', href: '#/services', menu: true },
  { key: 'work', label: 'Work', href: '#/work' },
  { key: 'about', label: 'About', href: '#/about' },
  { key: 'blog', label: 'Blog', href: '#/blog' },
  { key: 'contact', label: 'Contact', href: '#/contact' },
];

const logoHtml = () => `${esc(SITE.logoText)}<span class="logo-dot">.</span>`;

function megaMenuHtml() {
  return `
    <div class="mega" role="menu">
      <div class="mega-grid">${CATEGORIES.map((c, i) => `
        <a class="mega-item" role="menuitem" href="#/tag/${c.slug}">
          <span class="mega-num">${String(i + 1).padStart(2, '0')}</span>
          <span><strong>${esc(c.name)}</strong><small>${esc(c.short || '')}</small></span>
        </a>`).join('')}
      </div>
      <div class="mega-foot"><a href="#/">Browse every case study</a><a class="mega-all" href="#/services">All services ${ICONS.arrow}</a></div>
    </div>`;
}

function initShell() {
  document.getElementById('logo').innerHTML = logoHtml();
  const hire = document.getElementById('hire-btn');
  if (hire) {
    hire.href = SITE.hireUrl;
    if (isExternal(SITE.hireUrl)) { hire.target = '_blank'; hire.rel = 'noopener noreferrer'; }
  }
  const call = document.getElementById('float-call');
  call.href = SITE.bookingUrl;

  const nav = document.getElementById('main-nav');
  nav.innerHTML = NAV.map((n) => (n.menu
    ? `<div class="nav-item has-menu"><a class="nav-link" data-nav="${n.key}" href="${n.href}" aria-haspopup="true">${n.label} <span class="nav-chevron">${ICONS.chevron}</span></a>${megaMenuHtml()}</div>`
    : `<a class="nav-link" data-nav="${n.key}" href="${n.href}">${n.label}</a>`)).join('');
  // Close the menu after picking an item (hover would otherwise keep it open until the mouse leaves).
  nav.addEventListener('click', (e) => {
    if (e.target.closest('.mega a')) { const item = e.target.closest('.has-menu'); item.classList.add('menu-closed'); item.addEventListener('mouseleave', () => item.classList.remove('menu-closed'), { once: true }); }
  });

  // Mobile menu
  const menu = document.getElementById('mobile-menu');
  const toggle = document.getElementById('menu-toggle');
  menu.innerHTML = `
    <nav class="mobile-nav">
      ${NAV.map((n) => `<a href="${n.href}" data-nav="${n.key}">${n.label}</a>${n.menu ? `<div class="mobile-sub">${CATEGORIES.map((c) => `<a href="#/tag/${c.slug}">${esc(c.name)}</a>`).join('')}</div>` : ''}`).join('')}
      <a class="btn btn--primary" href="${esc(SITE.hireUrl)}"${linkAttrs(SITE.hireUrl)}>Hire me ${ICONS.arrow}</a>
    </nav>`;
  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('hashchange', () => setMenu(false));

  // Footer
  const year = new Date().getFullYear();
  const col = (title, links) => `<div class="footer-col"><h4>${title}</h4><ul>${links.map(([label, href]) => `<li><a href="${esc(href)}"${linkAttrs(href)}>${esc(label)}</a></li>`).join('')}</ul></div>`;
  document.getElementById('site-footer').innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="#/" class="logo">${logoHtml()}</a>
          <p>${esc(SITE.tagline)}</p>
          <p class="availability"><span class="pulse-dot"></span>${esc(SITE.availability)}</p>
          <p class="footer-email"><a href="${esc(mailto())}">${esc(SITE.email)}</a><button type="button" class="btn btn--icon btn--sm" data-copy="${esc(SITE.email)}" aria-label="Copy email address">${ICONS.copy}</button></p>
          <div class="socials">${SITE.socials.map((s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}">${ICONS[s.icon] || esc(s.label[0])}</a>`).join('')}<a href="${esc(mailto())}" aria-label="Email">${ICONS.mail}</a></div>
        </div>
        ${col('Services', [...CATEGORIES.map((c) => [c.name, `#/tag/${c.slug}`]), ['All services', '#/services']])}
        ${col('Work', [...CASE_STUDIES.slice(1, 6).map((c) => [c.title, `#/case/${c.id}`]), ['All case studies', '#/work']])}
        <div class="footer-col">
          <h4>Contact</h4>
          <ul>
            <li><a href="#/contact">Contact</a></li>
            <li><a href="${esc(SITE.hireUrl)}"${linkAttrs(SITE.hireUrl)}>Hire me</a></li>
            <li><a href="${esc(SITE.bookingUrl)}" target="_blank" rel="noopener noreferrer">Book a free call</a></li>
            <li><a href="${esc(SITE.whatsappLink)}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a href="#/about">About</a></li>
            <li><a href="#/blog">Blog</a></li>
          </ul>
          <p class="footer-note">Replies ${esc(SITE.replyTime)}.</p>
          <a class="btn btn--primary btn--sm" href="#/contact">Start a project</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${year} ${esc(SITE.owner)}. All rights reserved.</span>
        <a href="#/" data-top>Back to top ↑</a>
      </div>
    </div>`;
}

function setActiveNav(key) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === key;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

// Copy-to-clipboard buttons, back-to-top, scroll progress, header shadow once scrolled.
document.addEventListener('click', async (e) => {
  const top = e.target.closest('[data-top]');
  if (top) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  try { await navigator.clipboard.writeText(btn.dataset.copy); } catch (err) { return; }
  toast('Email copied');
});

function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.setAttribute('role', 'status');
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.getElementById('scroll-progress').style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  const header = document.getElementById('site-header');
  header.classList.toggle('is-scrolled', scrollY > 8);

  // Hide the navbar when scrolling down, bring it back when scrolling up.
  // Same on phones, tablets and desktop. Never hides near the top of the
  // page, while the mobile menu is open, or while a menu has focus/hover.
  const y = Math.max(scrollY, 0);
  const delta = y - lastScrollY;
  const busy = document.body.classList.contains('menu-open') || header.matches(':hover') || !!header.querySelector(':focus-visible');
  if (y < 80 || busy) header.classList.remove('is-hidden');
  else if (delta > 6) header.classList.add('is-hidden');
  else if (delta < -6) header.classList.remove('is-hidden');
  if (Math.abs(delta) > 6 || y < 80) lastScrollY = y;
}
let lastScrollY = 0;
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);

// ---------- router ----------
function router() {
  const hash = location.hash || '#/';
  let m;
  let nav = '';
  if ((m = hash.match(/^#\/case\/([a-z0-9-]+)$/i))) { renderCase(m[1]); nav = 'work'; }
  else if ((m = hash.match(/^#\/tag\/([a-z0-9-]+)$/i))) { renderCategory(m[1]); nav = 'services'; }
  else if ((m = hash.match(/^#\/search\?(.*)$/))) {
    const p = new URLSearchParams(m[1]);
    renderHome(p.get('q') || '', p.get('in') === 'name' ? 'name' : 'all');
  } else if (hash === '#/services') { renderServices(); nav = 'services'; }
  else if ((m = hash.match(/^#\/work(?:\?service=([a-z0-9-]+))?$/i))) { renderWork(m[1] || ''); nav = 'work'; }
  else if (hash === '#/about') { renderAbout(); nav = 'about'; }
  else if (hash === '#/blog') { renderBlog(); nav = 'blog'; }
  else if ((m = hash.match(/^#\/blog\/([a-z0-9-]+)$/i))) { renderPost(m[1]); nav = 'blog'; }
  else if (hash === '#/contact') { renderContact(); nav = 'contact'; }
  else renderHome();
  setActiveNav(nav);
  window.scrollTo(0, 0);
  onScroll();
}

// ---------- theme ----------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }
  try { localStorage.setItem('theme', theme); } catch (e) {}
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  applyTheme(saved === 'dark' ? 'dark' : 'light');
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
}

// ---------- back button + lightbox ----------
document.addEventListener('click', (e) => {
  const back = e.target.closest('[data-back]');
  if (back) {
    e.preventDefault();
    if (history.length > 1) history.back(); else location.hash = '#/';
  }
});

let lightboxReturn = null;
function closeLightbox() {
  const box = document.querySelector('.lightbox');
  if (!box) return;
  box.remove();
  document.body.classList.remove('lightbox-open');
  if (lightboxReturn && document.contains(lightboxReturn)) lightboxReturn.focus();
  lightboxReturn = null;
}
function openLightbox(img) {
  closeLightbox();
  lightboxReturn = img;
  const caption = img.closest('figure')?.querySelector('figcaption')?.textContent || '';
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<button class="lightbox-close" type="button" aria-label="Close">&times;</button>
    <img class="lightbox-img" src="${esc(img.currentSrc || img.src)}" alt="${esc(caption)}" />
    ${caption ? `<p class="lightbox-caption">${esc(caption)}</p>` : ''}`;
  document.body.appendChild(box);
  document.body.classList.add('lightbox-open');
  box.querySelector('.lightbox-close').focus();
}
document.addEventListener('click', (e) => {
  if (e.target.closest('.lightbox-close') || (e.target.closest('.lightbox') && !e.target.closest('.lightbox-img'))) { closeLightbox(); return; }
  const img = e.target.closest('.content-image');
  if (img) openLightbox(img);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('content-image')) { e.preventDefault(); openLightbox(e.target); }
});

window.addEventListener('hashchange', closeLightbox);
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => { initShell(); initTheme(); router(); });
