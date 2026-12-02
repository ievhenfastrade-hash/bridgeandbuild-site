/* Bridge & Build — partner cards.
   One render function shared by the browser (js/main.js) and the build (tools/build.mjs),
   so the cards in the static HTML and the cards after a language switch are identical.
   Data: /data/partners.json. Strings: "partners" block in /i18n/*.json. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BBPartners = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var UTM = { utm_source: 'bridgeandbuild', utm_medium: 'referral', utm_campaign: 'partners' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fill(tpl, name) { return String(tpl || '').replace(/\{name\}/g, name); }
  function pick(field, lang) {
    if (!field || typeof field !== 'object') return '';
    return field[lang] || '';
  }

  /* Adds the UTM tags to a partner URL, keeping any parameters it already has. */
  function withUtm(url, slug) {
    try {
      var u = new URL(url);
      Object.keys(UTM).forEach(function (k) { u.searchParams.set(k, UTM[k]); });
      u.searchParams.set('utm_content', slug);
      return u.toString();
    } catch (e) {
      return url;
    }
  }

  var ICON_ARROW = '<svg class="icon icon-ext" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';

  function card(p, lang, t) {
    var role = pick(p.role, lang), region = pick(p.region, lang), desc = pick(p.description, lang);
    var logo = p.logoOnLight
      ? '<img class="partner-logo" src="' + esc(p.logoOnLight) + '" width="' + (p.logoWidth || 400) + '" height="' + (p.logoHeight || 200) + '" loading="lazy" decoding="async" alt="' + esc(fill(t.logoAlt, p.name)) + '">'
      : '<span class="partner-logo partner-logo-text" aria-hidden="true">' + esc(p.name) + '</span>';
    var h = '<article class="partner-card" data-partner="' + esc(p.slug) + '">';
    h += '<div class="partner-logo-box">' + logo + '</div>';
    h += '<h3 class="partner-name">' + esc(p.name) + '</h3>';
    if (!p.live) h += '<p class="partner-soon">' + esc(t.soon) + '</p>';
    if (role || region) {
      h += '<p class="partner-meta">';
      if (role) h += '<span class="status partner-role">' + esc(role) + '</span>';
      if (region) h += '<span class="partner-region">' + esc(region) + '</span>';
      h += '</p>';
    }
    if (desc) h += '<p class="partner-desc">' + esc(desc) + '</p>';
    h += '<div class="partner-actions">';
    h += '<a class="btn btn-primary btn-small" href="#contact" data-partner-intro data-partner-slug="' + esc(p.slug) + '" data-partner-name="' + esc(p.name) + '">' + esc(t.intro) + '</a>';
    if (p.live && p.url) {
      var href = withUtm(p.url, p.slug);
      h += '<a class="text-link partner-site" href="' + esc(href) + '" target="_blank" rel="noopener" aria-label="' + esc(fill(t.siteLabel, p.name)) + '" data-partner-site data-partner-slug="' + esc(p.slug) + '" data-partner-name="' + esc(p.name) + '">' + esc(t.site) + ICON_ARROW + '</a>';
    }
    h += '</div></article>';
    return h;
  }

  function becomeCard(t) {
    return '<article class="partner-card partner-card-join">' +
      '<h3 class="partner-name">' + esc(t.joinTitle) + '</h3>' +
      '<p class="partner-desc">' + esc(t.joinText) + '</p>' +
      '<div class="partner-actions"><a class="btn btn-outline btn-small" href="#contact" data-open-tab="partner" data-partner-join>' + esc(t.joinCta) + '</a></div>' +
      '</article>';
  }

  /* data: parsed partners.json, lang: 'en' | 'de' | 'uk', t: the "partners" block of the i18n file */
  function render(data, lang, t) {
    var list = (data && data.partners) || [];
    return list.map(function (p) { return card(p, lang, t); }).join('') + becomeCard(t);
  }

  return { render: render, withUtm: withUtm, fill: fill };
});
