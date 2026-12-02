/* Bridge & Build — site behaviour (vanilla JS, no dependencies)
   1. i18n  2. navigation  3. scroll-in  4. contact tabs  5. forms  6. consent + GTM  7. partners */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var session = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  var langListeners = [];
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- 1. i18n ---------- */
  var LANGS = window.BB_LANGS || ['en', 'de', 'uk'];
  var cache = {};
  var dict = null;
  var page = document.body.getAttribute('data-page') || 'index';

  function lookup(d, key) {
    return key.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, d);
  }
  function t(key) { return dict ? lookup(dict, key) : undefined; }

  function load(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch('i18n/' + lang + '.json').then(function (r) {
      if (!r.ok) throw new Error('i18n ' + r.status);
      return r.json();
    }).then(function (d) { cache[lang] = d; return d; });
  }

  function apply(lang, d) {
    dict = d;
    $$('[data-i18n]').forEach(function (el) {
      var v = lookup(d, el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.textContent = v;
    });
    $$('[data-i18n-html]').forEach(function (el) {
      var v = lookup(d, el.getAttribute('data-i18n-html'));
      if (typeof v === 'string') el.innerHTML = v; // strings come from our own /i18n files
    });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        var v = lookup(d, pair.slice(i + 1));
        if (typeof v === 'string') el.setAttribute(pair.slice(0, i), v);
      });
    });
    $$('option[data-proj-key]').forEach(function (o) {
      o.textContent = lookup(d, 'pipe.ref') + ' [' + o.value + ']: ' + lookup(d, o.getAttribute('data-proj-key'));
    });
    var title = lookup(d, 'meta.' + page + '.title');
    var desc = lookup(d, 'meta.' + page + '.description');
    if (title) {
      document.title = title;
      $$('meta[property="og:title"],meta[name="twitter:title"]').forEach(function (m) { m.setAttribute('content', title); });
    }
    if (desc) {
      $$('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(function (m) { m.setAttribute('content', desc); });
    }
    root.lang = lang;
    langListeners.forEach(function (fn) { try { fn(lang, d); } catch (e) {} });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    $$('[data-lang-field]').forEach(function (f) { f.value = lang; });
  }

  function setLang(lang, remember) {
    if (LANGS.indexOf(lang) === -1) lang = 'en';
    return load(lang).then(function (d) {
      apply(lang, d);
      if (remember) store.set('bb-lang', lang);
    }).catch(function () { /* keep the current language if the file cannot be loaded */ })
      .then(function () { root.classList.remove('i18n-pending'); });
  }

  $$('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); });
  });
  if (window.BB_LANG && window.BB_LANG !== 'en') setLang(window.BB_LANG, false);

  /* ---------- 2. navigation ---------- */
  var menuBtn = $('[data-menu-btn]');
  var nav = $('[data-nav]');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    var closeMenu = function () {
      if (!nav.classList.contains('is-open')) return;
      nav.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    // close after choosing a section link OR a language
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a, [data-lang]')) closeMenu();
    });
    // close with Escape, on a tap outside the header, and when switching to desktop width
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); } });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-nav]') && !e.target.closest('[data-menu-btn]')) closeMenu();
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 64rem)');
      var onMq = function () { if (mq.matches) closeMenu(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    }
  }

  /* ---------- 3. scroll-in ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 4. contact tabs ---------- */
  var tabs = $$('[role="tab"][data-tab]');
  function openTab(name, focus) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-tab') === name;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
    });
    $$('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { openTab(tab.getAttribute('data-tab')); });
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      openTab(next.getAttribute('data-tab'), true);
    });
  });
  // Links that jump to the form with a tab (and optionally a project) pre-selected
  $$('[data-open-tab]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (!tabs.length) return;
      openTab(link.getAttribute('data-open-tab'));
      var project = link.getAttribute('data-project');
      var select = $('[data-project-select]');
      if (project && select) select.value = project;
    });
  });

  /* ---------- 5. forms (Netlify Forms, submitted without page reload) ---------- */
  $$('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $('button[type="submit"]', form);
      var label = $('span', btn);
      var original = label.textContent;
      var error = $('[data-form-error]', form);
      error.hidden = true;
      btn.disabled = true;
      label.textContent = btn.getAttribute('data-sending') || original;
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error('form ' + r.status);
        var ok = $('[data-form-ok="' + form.getAttribute('data-form') + '"]');
        form.hidden = true;
        ok.hidden = false;
        ok.focus();
        window.dataLayer = window.dataLayer || [];
        var payload = { event: 'form_submit', form_name: form.getAttribute('name') };
        if (form.getAttribute('data-form') === 'investor') {
          payload.partner_ref = (form.elements.partner_ref || {}).value || '';
          payload.partner_interest = (form.elements.partner_interest || {}).value || '';
        }
        window.dataLayer.push(payload);
      }).catch(function () {
        error.hidden = false;
      }).then(function () {
        btn.disabled = false;
        label.textContent = original;
      });
    });
  });

  /* ---------- 6. consent + Google Tag Manager (Consent Mode v2) ---------- */
  var gtmId = ((window.BB_CONFIG || {}).gtmId || '').trim();
  var gtmEnabled = /^GTM-[A-Z0-9]+$/.test(gtmId) && gtmId !== 'GTM-XXXXXXX';
  var banner = $('[data-cookie]');
  if (gtmEnabled && banner) {
    window.dataLayer = window.dataLayer || [];
    var gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
      analytics_storage: 'denied', wait_for_update: 500
    });
    var gtmLoaded = false;
    var loadGtm = function () {
      if (gtmLoaded) return;
      gtmLoaded = true;
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtmId);
      document.head.appendChild(s);
    };
    var settings = $('[data-cookie-settings]', banner);
    var cbA = $('[data-cookie-analytics]', banner);
    var cbM = $('[data-cookie-marketing]', banner);
    var saveBtn = $('[data-cookie-save]', banner);
    var toggleBtn = $('[data-cookie-toggle]', banner);
    var decide = function (analytics, marketing) {
      store.set('bb-consent', JSON.stringify({ a: analytics, m: marketing, ts: Date.now() }));
      gtag('consent', 'update', {
        analytics_storage: analytics ? 'granted' : 'denied',
        ad_storage: marketing ? 'granted' : 'denied',
        ad_user_data: marketing ? 'granted' : 'denied',
        ad_personalization: marketing ? 'granted' : 'denied'
      });
      if (analytics || marketing) loadGtm(); // GTM is requested only after consent
      banner.hidden = true;
    };
    var saved = null;
    try { saved = JSON.parse(store.get('bb-consent')); } catch (e) {}
    if (saved) { cbA.checked = !!saved.a; cbM.checked = !!saved.m; decide(!!saved.a, !!saved.m); }
    else banner.hidden = false;
    $('[data-cookie-accept]', banner).addEventListener('click', function () { cbA.checked = cbM.checked = true; decide(true, true); });
    $('[data-cookie-reject]', banner).addEventListener('click', function () { cbA.checked = cbM.checked = false; decide(false, false); });
    toggleBtn.addEventListener('click', function () { settings.hidden = false; saveBtn.hidden = false; toggleBtn.hidden = true; });
    saveBtn.addEventListener('click', function () { decide(cbA.checked, cbM.checked); });
    $$('[data-cookie-open]').forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () { banner.hidden = false; settings.hidden = false; saveBtn.hidden = false; toggleBtn.hidden = true; });
    });
  }
  /* ---------- 7. partners ---------- */
  (function () {
    var grid = $('[data-partners-grid]');
    var form = $('form[data-form="investor"]');
    var refField = $('[data-partner-ref]');
    var interestField = $('[data-partner-interest]');
    var chip = $('[data-partner-chip]');
    var chipText = $('[data-partner-chip-text]');
    var message = form ? form.elements.message : null;
    var defaultPlaceholder = message ? message.getAttribute('placeholder') || '' : '';
    var partnersData = null;
    var currentRef = '';
    var P = window.BBPartners;
    var str = function (key, fallback) { var v = t(key); return typeof v === 'string' ? v : fallback; };
    var fill = function (tpl, name) { return String(tpl || '').replace(/\{name\}/g, name); };

    // Last partner a visitor showed interest in (either button), kept for this browser session
    var interest = session.get('bb-partner-interest');
    if (interest && interestField) interestField.value = interest;

    function track(el, type, url) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'partner_click',
        partner_name: el.getAttribute('data-partner-name'),
        partner_slug: el.getAttribute('data-partner-slug'),
        link_type: type,
        link_url: url
      });
    }
    function remember(name) {
      session.set('bb-partner-interest', name);
      if (interestField) interestField.value = name;
    }
    function updateChip() {
      if (!chip) return;
      chip.hidden = !currentRef;
      if (!currentRef) return;
      chipText.textContent = fill(str('form.partnerChip', 'Introduction request: {name}'), currentRef);
      if (message) message.setAttribute('placeholder', fill(str('form.partnerPlaceholder', ''), currentRef));
    }
    function setRef(name) {
      currentRef = name || '';
      if (refField) refField.value = currentRef;
      if (!currentRef && message) {
        if (defaultPlaceholder) message.setAttribute('placeholder', defaultPlaceholder);
        else message.removeAttribute('placeholder');
      }
      updateChip();
    }

    if (chip) {
      $('[data-partner-chip-clear]', chip).addEventListener('click', function () {
        setRef('');
        if (message) message.focus();
      });
    }

    // Event delegation: works for the pre-rendered cards and after a language re-render
    document.addEventListener('click', function (e) {
      var intro = e.target.closest('[data-partner-intro]');
      if (intro) {
        var name = intro.getAttribute('data-partner-name');
        track(intro, 'intro', '#contact');
        remember(name);
        if (tabs.length) openTab('investor');
        setRef(name);
        return; // the link itself scrolls to #contact
      }
      var site = e.target.closest('[data-partner-site]');
      if (site) {
        track(site, 'website', site.href);
        remember(site.getAttribute('data-partner-name'));
        return; // never block or delay: the link opens in a new tab
      }
      var join = e.target.closest('[data-partner-join]');
      if (join && tabs.length) openTab('partner');
    });

    function render() {
      if (!grid || !P || !partnersData || !dict || !dict.partners) return;
      grid.innerHTML = P.render(partnersData, root.lang || 'en', dict.partners);
    }
    langListeners.push(function () { render(); updateChip(); });

    if (grid && P) {
      fetch('data/partners.json').then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          partnersData = d;
          if (!dict) { return load('en').then(function (en) { dict = dict || en; render(); }); }
          render();
        }).catch(function () { /* keep the pre-rendered cards */ });
    }
  })();
})();
