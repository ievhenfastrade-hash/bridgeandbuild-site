#!/usr/bin/env node
/**
 * Bridge & Build — tiny static build (no dependencies).
 *
 *   node tools/build.mjs
 *
 * Reads   src/pages/*.html      (page templates)
 *         src/partials/*.html   (shared head / header / footer / ...)
 *         public/i18n/en.json   (default language, baked into the HTML)
 * Writes  public/*.html
 *
 * Template syntax
 *   <!-- @page key=value ... -->        page variables (first line of a page)
 *   <!-- @include name -->              inserts src/partials/name.html
 *   <!-- @icon name -->                 inserts src/icons/name.svg inline (brand line icons)
 *   <!-- @partners -->                  partner cards from public/data/partners.json (English)
 *   {{var}}                             page variable
 *   {{t:some.key}}                      English string, HTML-escaped (use inside attributes)
 *   <p data-i18n="some.key"></p>        filled with the English string (text)
 *   <div data-i18n-html="some.key"></div>  filled with the English string (HTML)
 *
 * The same data-i18n attributes are used by js/main.js to switch language at
 * runtime, so EN is always present in the HTML (SEO, no-JS) and DE / UK are
 * loaded from /i18n/*.json on demand. To add RU or PL: add i18n/ru.json and
 * one entry in LANGS in js/boot.js + js/main.js + the switcher in header.html.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://bridgeandbuild.eu';
const read = (p) => readFileSync(join(root, p), 'utf8');
const dict = JSON.parse(read('public/i18n/en.json'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (key, page) => {
  const v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
  if (typeof v !== 'string') throw new Error(`Missing i18n key "${key}" (page: ${page})`);
  return v;
};

// Icons: brand line icons live in src/icons/*.svg (48×48, stroke="currentColor").
// "menu" and "check" are not in the brand set and stay inline (Lucide, 24×24).
const INLINE_ICONS = {
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
};
const icon = (name) => {
  const attrs = 'class="icon" width="24" height="24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  if (INLINE_ICONS[name]) return `<svg ${attrs} viewBox="0 0 24 24" stroke-width="1.5">${INLINE_ICONS[name]}</svg>`;
  const file = join(root, 'src/icons', `${name}.svg`);
  if (!existsSync(file)) throw new Error(`Unknown icon "${name}"`);
  const inner = readFileSync(file, 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<svg ${attrs} viewBox="0 0 48 48" stroke-width="2">${inner}</svg>`;
};

// Partner cards: same renderer as the browser (public/js/partners-render.js)
const BBPartners = createRequire(import.meta.url)(join(root, 'public/js/partners-render.js'));
const partnersData = JSON.parse(read('public/data/partners.json'));

const partial = (name) => read(`src/partials/${name}.html`);

function render(file) {
  let html = read(`src/pages/${file}`);
  const vars = { site: SITE };
  html = html.replace(/^<!-- @page (.+?) -->\n/, (_, s) => {
    for (const kv of s.trim().split(/\s+/)) { const i = kv.indexOf('='); vars[kv.slice(0, i)] = kv.slice(i + 1); }
    return '';
  });
  const page = vars.page;
  for (let i = 0; i < 3; i++) html = html.replace(/<!-- @include ([\w-]+) -->/g, (_, n) => partial(n));
  html = html.replace(/<!-- @icon ([\w-]+) -->/g, (_, n) => icon(n));
  html = html.replace('<!-- @partners -->', () => BBPartners.render(partnersData, 'en', dict.partners));
  html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
  html = html.replace(/\{\{t:([\w.]+)\}\}/g, (_, k) => esc(t(k, page)));
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-i18n-html="([^"]+)"[^>]*>)(<\/\2>)/g, (_, open, tag, k, close) => open + t(k, page) + close);
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)(<\/\2>)/g, (_, open, tag, k, close) => open + esc(t(k, page)) + close);
  const left = html.match(/\{\{[^}]+\}\}|<!-- @\w+[^>]*-->/);
  if (left) throw new Error(`Unresolved token ${left[0]} in ${file}`);
  writeFileSync(join(root, 'public', file), html);
  console.log(`built public/${file}`);
}

// sanity check: every language file has the same keys as en.json
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, p + k + '.') : [p + k]));
const enKeys = new Set(flat(dict));
for (const f of readdirSync(join(root, 'public/i18n'))) {
  if (f === 'en.json' || !f.endsWith('.json')) continue;
  const keys = new Set(flat(JSON.parse(read(`public/i18n/${f}`))));
  const missing = [...enKeys].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !enKeys.has(k));
  if (missing.length || extra.length) throw new Error(`${f}: missing [${missing}] extra [${extra}]`);
}

for (const f of readdirSync(join(root, 'src/pages'))) if (f.endsWith('.html')) render(f);
