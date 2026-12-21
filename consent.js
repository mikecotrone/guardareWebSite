/* Domani cookie notice.
   Google Tag Manager (and through it Google Analytics) loads only after the visitor accepts.
   The choice is kept in localStorage under 'domani_consent' ('granted' | 'denied').
   Footer gains three links on every page: Trust, Privacy, and Cookie settings (reopens this notice). */
(function () {
  var GTM_ID = 'GTM-TRHDVN3V';
  var KEY = 'domani_consent';
  var T = {
    en: { text: 'We use Google Analytics cookies to count visits and see which pages are read. They are set only if you accept.', more: 'Privacy policy', yes: 'Accept', no: 'Decline', privacy: 'Privacy', settings: 'Cookie settings', label: 'Cookie notice' },
    it: { text: 'Usiamo i cookie di Google Analytics per contare le visite e vedere quali pagine vengono lette. Vengono impostati solo se accetti.', more: 'Informativa sulla privacy', yes: 'Accetta', no: 'Rifiuta', privacy: 'Privacy', settings: 'Impostazioni dei cookie', label: 'Avviso sui cookie' },
    pt: { text: 'Usamos cookies do Google Analytics para contar as visitas e ver quais páginas são lidas. Eles só são definidos se você aceitar.', more: 'Política de privacidade', yes: 'Aceitar', no: 'Recusar', privacy: 'Privacidade', settings: 'Configurações de cookies', label: 'Aviso de cookies' },
    fr: { text: 'Nous utilisons des cookies Google Analytics pour compter les visites et voir quelles pages sont lues. Ils ne sont déposés que si vous acceptez.', more: 'Politique de confidentialité', yes: 'Accepter', no: 'Refuser', privacy: 'Confidentialité', settings: 'Paramètres des cookies', label: 'Bandeau cookies' },
    es: { text: 'Usamos cookies de Google Analytics para contar las visitas y ver qué páginas se leen. Solo se instalan si usted las acepta.', more: 'Política de privacidad', yes: 'Aceptar', no: 'Rechazar', privacy: 'Privacidad', settings: 'Configuración de cookies', label: 'Aviso de cookies' },
    ja: { text: 'アクセス数を数え、どのページが読まれているかを知るために、Google アナリティクスの Cookie を使用します。Cookie は、同意いただいた場合にのみ設定されます。', more: 'プライバシーポリシー', yes: '同意する', no: '拒否する', privacy: 'プライバシー', settings: 'Cookie 設定', label: 'Cookie のお知らせ' }
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  /* Nothing is allowed until the visitor says so; advertising storage is never granted. */
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  function lang() { var l = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); return T[l] ? l : 'en'; }
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function loadTag() {
    if (loaded) return; loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }
  /* Analytics cookies are first-party (_ga, _ga_<id>): remove them when consent is withdrawn. */
  function clearCookies() {
    var host = location.hostname, parts = host.split('.');
    var domains = [host, '.' + host];
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      domains.forEach(function (d) { document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d; });
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }

  var bar = null, links = null;
  function style() {
    if (document.getElementById('ck-style')) return;
    var st = document.createElement('style'); st.id = 'ck-style';
    st.textContent =
      '.ck-bar{position:fixed;left:16px;right:16px;bottom:16px;z-index:300;max-width:760px;margin:0 auto;background:#fff;color:#2F4444;border:1px solid rgba(47,68,68,.18);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.18);padding:18px 20px;display:flex;gap:18px;align-items:center;font-size:.92rem;line-height:1.55}' +
      '.ck-bar p{margin:0;flex:1}.ck-bar a{color:inherit;text-decoration:underline}' +
      '.ck-btns{display:flex;gap:10px;flex:none}' +
      '.ck-btn{font:inherit;font-weight:600;border-radius:999px;padding:9px 20px;cursor:pointer;border:1px solid #2F4444;background:#fff;color:#2F4444;min-width:104px}' +
      '.ck-btn:focus-visible{outline:3px solid #7FB3B3;outline-offset:2px}' +
      'footer .ck-links{margin:12px 0 0;text-align:center;font-size:1rem;font-weight:600}' +
      'footer .ck-links a,footer .ck-links button{color:inherit;text-decoration:underline;font:inherit;background:none;border:0;padding:0;cursor:pointer}' +
      '@media (max-width:640px){.ck-bar{flex-direction:column;align-items:stretch}.ck-btns{justify-content:stretch}.ck-btn{flex:1}}';
    document.head.appendChild(st);
  }
  function close() { if (bar) { bar.parentNode.removeChild(bar); bar = null; } }
  function open() {
    close(); style();
    var t = T[lang()];
    bar = document.createElement('div');
    bar.className = 'ck-bar'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', t.label);
    var p = document.createElement('p'); p.appendChild(document.createTextNode(t.text + ' '));
    var a = document.createElement('a'); a.href = '/privacy'; a.textContent = t.more; p.appendChild(a);
    var box = document.createElement('div'); box.className = 'ck-btns';
    /* Two equal buttons: declining is as easy as accepting. */
    var no = document.createElement('button'); no.type = 'button'; no.className = 'ck-btn'; no.textContent = t.no;
    var yes = document.createElement('button'); yes.type = 'button'; yes.className = 'ck-btn'; yes.textContent = t.yes;
    no.addEventListener('click', function () {
      var had = read() === 'granted';
      write('denied'); gtag('consent', 'update', { analytics_storage: 'denied' }); clearCookies(); close();
      if (had && loaded) location.reload();
    });
    yes.addEventListener('click', function () { write('granted'); close(); loadTag(); });
    box.appendChild(no); box.appendChild(yes);
    bar.appendChild(p); bar.appendChild(box);
    document.body.appendChild(bar);
  }
  var TRUST = { en: 'Trust', it: 'Fiducia', pt: 'Confiança', fr: 'Confiance', es: 'Confianza', ja: 'トラスト' };
  document.addEventListener('click', function (e) { var el = e.target && e.target.closest ? e.target.closest('[data-ck-open]') : null; if (el) { e.preventDefault(); open(); } });
  function footer() {
    var fine = document.querySelector('footer .fine'); if (!fine) return;
    style();
    var t = T[lang()];
    if (!links) {
      links = document.createElement('p'); links.className = 'ck-links';
      var tr = document.createElement('a'); tr.href = '/trust'; tr.setAttribute('data-ck', 'trust'); links.appendChild(tr);
      links.appendChild(document.createTextNode(' · '));
      var a = document.createElement('a'); a.href = '/privacy'; a.setAttribute('data-ck', 'privacy'); links.appendChild(a);
      links.appendChild(document.createTextNode(' · '));
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-ck', 'settings'); b.addEventListener('click', open); links.appendChild(b);
      fine.parentNode.insertBefore(links, fine.nextSibling);
    }
    links.querySelector('[data-ck="trust"]').textContent = TRUST[lang()] || TRUST.en;
    links.querySelector('[data-ck="privacy"]').textContent = t.privacy;
    links.querySelector('[data-ck="settings"]').textContent = t.settings;
  }
  function relabel() { footer(); if (bar) open(); }

  function init() {
    footer();
    var c = read();
    if (c === 'granted') loadTag();
    else if (c !== 'denied') open();
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
