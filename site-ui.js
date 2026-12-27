/* Public marketing navigation and consent-free event hooks. No telemetry is transmitted. */
(function () {
  'use strict';
  var body = document.body;
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('site-nav');
  var language = document.querySelector('.language-menu');
  var mobile = window.matchMedia('(max-width: 1100px)');
  function closeLanguage(restoreFocus) {
    if (!language || !language.open) return;
    language.open = false;
    if (restoreFocus) language.querySelector('summary').focus();
  }
  function setMenu(open, restoreFocus) {
    if (!toggle || !panel) return;
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    if (!open) closeLanguage(false);
    if (restoreFocus) toggle.focus();
  }
  if (toggle && panel) {
    toggle.hidden = false;
    document.documentElement.classList.add('menu-enhanced');
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true', false); });
    mobile.addEventListener('change', function () { setMenu(false, false); });
    panel.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (link && mobile.matches && !link.closest('.language-menu')) setMenu(false, false);
    });
    document.addEventListener('click', function (event) {
      if (language && !language.contains(event.target)) closeLanguage(false);
      if (!panel.contains(event.target) && !toggle.contains(event.target) && mobile.matches) setMenu(false, false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (language && language.open) { closeLanguage(true); return; }
      if (mobile.matches && toggle.getAttribute('aria-expanded') === 'true') setMenu(false, true);
    });
  }
  // Fixed, non-identifying event names only. A future privacy-reviewed integration
  // may subscribe to this browser event; this script sends nothing to any server.
  var allowed = ['view_landing','tester_guide_view','tester_guide_click','join_group_click','opt_in_click','store_click','web_app_click','sign_in_click','support_click'];
  var locales = ['en','es','pt-BR'];
  var pages = ['home','pricing','support','privacy','terms','delete-account','testers','pantry-guide','meal-planning-guide','shopping-list-guide'];
  function signal(name) {
    var locale = body.dataset.locale;
    var page = body.dataset.marketingPage;
    if (!allowed.includes(name) || !locales.includes(locale) || !pages.includes(page)) return;
    window.dispatchEvent(new CustomEvent('vivapantry:marketing', { detail: { name: name, locale: locale, page: page } }));
  }
  if (body.dataset.marketingPage === 'home') signal('view_landing');
  if (body.dataset.marketingPage === 'testers') signal('tester_guide_view');
  document.addEventListener('click', function (event) {
    var tracked = event.target.closest('a[data-track]');
    if (tracked) signal(tracked.dataset.track);
  });
})();
