import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './build-app-routes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stylesheet = readFileSync(path.join(root, 'styles/site.css'), 'utf8');
const stylesheetVersion = createHash('sha256').update(stylesheet).digest('hex').slice(0, 12);
const stylesheetHref = `/styles.css?v=${stylesheetVersion}`;
const siteUrl = 'https://vivapantry.com';
const supportEmail = 'support@vivapantry.com';
const accessHref = `mailto:${supportEmail}?subject=VivaPantry%20app%20access`;
const statusHref = 'https://stats.uptimerobot.com/QNPCqWcCIi';
const testerPath = locale => locale === 'en' ? '/testers/?lang=en' : `/${locale}/testers/`;
const supportMail = (subject, body = '') => `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}${body ? '&body=' + encodeURIComponent(body) : ''}`;
const logoPath = '/assets/vivapantry-icon-96.png';
const ogImage = `${siteUrl}/assets/Mainicon.png`;
const socialImage = locale => `${siteUrl}/assets/images/social-${locale}.jpg`;
const androidPackage = 'com.riaan.vivapantry';
const currentYear = new Date().getFullYear();
const webAppEntry = '/app/sign-in/';
const utilityRoutes = {
  app: 'app/',
  signIn: 'sign-in/',
  createAccount: 'create-account/',
  resetPassword: 'reset-password/',
  updatePassword: 'update-password/',
};
const utilityPathFor = (locale, key) => `/${locale === 'en' ? '' : `${locale}/`}${utilityRoutes[key]}`;
const locales = {
  en: {
    folder: 'en',
    lang: 'en',
    data: JSON.parse(readFileSync(path.join(root, 'src/locales/en.json'), 'utf8')),
  },
  es: {
    folder: 'es',
    lang: 'es',
    data: JSON.parse(readFileSync(path.join(root, 'src/locales/es.json'), 'utf8')),
  },
  'pt-BR': {
    folder: 'pt-BR',
    lang: 'pt-BR',
    data: JSON.parse(readFileSync(path.join(root, 'src/locales/pt-BR.json'), 'utf8')),
  },
};

const guideKeys = ['pantry-guide', 'meal-planning-guide', 'shopping-list-guide'];
const pageKeys = ['pricing', 'privacy', 'terms', 'support', 'delete-account', ...guideKeys];
const pageSlugs = {
  home: '',
  pricing: 'pricing',
  privacy: 'privacy',
  terms: 'terms',
  support: 'support',
  'delete-account': 'delete-account',
};

const canonicalPaths = {
  en: {
    home: '/en/',
    pricing: '/en/pricing/',
    privacy: '/privacy/',
    terms: '/terms/',
    support: '/support/',
    'delete-account': '/delete-account/',
  },
  es: {
    home: '/es/',
    pricing: '/es/pricing/',
    privacy: '/es/privacy/',
    terms: '/es/terms/',
    support: '/es/support/',
    'delete-account': '/es/delete-account/',
  },
  'pt-BR': {
    home: '/pt-BR/',
    pricing: '/pt-BR/pricing/',
    privacy: '/pt-BR/privacy/',
    terms: '/pt-BR/terms/',
    support: '/pt-BR/support/',
    'delete-account': '/pt-BR/delete-account/',
  },
};

for (const locale of Object.keys(locales)) {
  for (const key of guideKeys) {
    canonicalPaths[locale][key] = `/${locale}/${key}/`;
    pageSlugs[key] = key;
  }
}

const h1Overrides = {
  en: {
    privacy: 'VivaPantry Privacy Policy',
    terms: 'VivaPantry Terms of Use',
    support: 'VivaPantry Support',
    'delete-account': 'Delete your VivaPantry account',
  },
};

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function attr(value) {
  return esc(value);
}

function urlFor(locale, key) {
  return `${siteUrl}${canonicalPaths[locale][key]}`;
}

function homeUrlFor(locale) {
  return locale === 'en' ? `${siteUrl}/en/` : urlFor(locale, 'home');
}

function hrefFor(locale, key) {
  return canonicalPaths[locale][key];
}

function localeSwitchPath(locale, key) {
  return hrefFor(locale, key);
}

function formatCopyright(value) {
  return esc(String(value ?? '').replaceAll('{year}', String(currentYear)));
}

function alternates(key) {
  if (key === 'home') {
    return [
      ['en', homeUrlFor('en')],
      ['es', homeUrlFor('es')],
      ['pt-BR', homeUrlFor('pt-BR')],
      ['x-default', `${siteUrl}/`],
    ];
  }

  return [
    ['en', urlFor('en', key)],
    ['es', urlFor('es', key)],
    ['pt-BR', urlFor('pt-BR', key)],
    ['x-default', urlFor('en', key)],
  ];
}

function layout({ locale, key, title, description, canonical, body, noindex = false }) {
  const { data, lang } = locales[locale];
  const nav = data.nav;
  const alternateTags = alternates(key)
    .map(([hreflang, href]) => `  <link rel="alternate" hreflang="${hreflang}" href="${attr(href)}">`)
    .join('\n');
  const robots = noindex ? '  <meta name="robots" content="noindex, nofollow">\n' : '';
  const schema = noindex ? '' : `\n${jsonLdTags(locale, key)}`;
  const pageTitle = `${title}`;

  return `<!DOCTYPE html>
<html lang="${attr(lang)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${attr(description)}">
${robots}  <link rel="canonical" href="${attr(canonical)}">
${alternateTags}
  <meta property="og:site_name" content="VivaPantry">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${attr(pageTitle)}">
  <meta property="og:description" content="${attr(description)}">
  <meta property="og:url" content="${attr(canonical)}">
  <meta property="og:image" content="${attr(socialImage(locale))}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="${locale === 'pt-BR' ? 'pt_BR' : locale === 'es' ? 'es_ES' : 'en_US'}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${attr(pageTitle)}">
  <meta name="twitter:description" content="${attr(description)}">
  <meta name="twitter:image" content="${attr(socialImage(locale))}">
  <meta name="theme-color" content="#4CAF50">
  <link rel="icon" type="image/png" href="${logoPath}">
  <link rel="apple-touch-icon" href="${logoPath}">
  <link rel="stylesheet" href="${stylesheetHref}">
${locale === 'pt-BR' && key === 'home' ? '  <link rel="stylesheet" href="/styles/telas-1035.css">\n' : ''}${schema}</head>
<body data-marketing-page="${attr(key)}" data-locale="${attr(locale)}">
  <a class="skip-link" href="#main">${esc(nav.skipToContent)}</a>
  <header class="site-header">
    <a class="brand" href="${hrefFor(locale, 'home')}" aria-label="${attr(nav.homeAria ?? 'VivaPantry home')}">
      <img src="${logoPath}" width="40" height="40" alt="">
      <span>VivaPantry</span>
    </a>
    <button type="button" class="menu-toggle" aria-controls="site-nav" aria-expanded="false" hidden>${esc(nav.menu)} <span aria-hidden="true">☰</span></button>
    <div class="header-nav" id="site-nav">
    <nav class="nav" aria-label="${attr(nav.primary ?? 'Primary navigation')}">
      <a href="${hrefFor(locale, 'home')}#features">${esc(nav.features)}</a>
      <a href="${hrefFor(locale, 'home')}#how-it-works">${esc(nav.howItWorks)}</a>
      <a href="${hrefFor(locale, 'pricing')}">${esc(nav.pricing)}</a>
      <a href="${hrefFor(locale, 'support')}">${esc(nav.support)}</a>
    </nav>
    <details class="language-menu">
      <summary>${esc(data.language[locale])}</summary>
      <nav class="language-nav" aria-label="${attr(data.language.label)}">
      ${Object.keys(locales)
        .map((code) => `<a href="${localeSwitchPath(code, key)}" hreflang="${code}" lang="${code}"${code === locale ? ' aria-current="true"' : ''}>${esc(locales[locale].data.language[code])}</a>`)
        .join('\n      ')}
    </nav>
    </details>
    <a class="app-cta" href="${utilityPathFor(locale, 'signIn')}" data-track="sign_in_click">${esc(data.webAccess.signIn)}</a>
    <a class="app-cta header-action primary" href="${testerPath(locale)}" data-track="tester_guide_click">${esc(data.access.label)}</a>
    </div>
  </header>
  <main id="main" tabindex="-1">
${body}
  </main>
  <footer class="site-footer">
    <p>${esc(data.footer.tagline)}</p>
    <nav aria-label="${attr(data.footer.navigation)}">
      <a href="${hrefFor(locale, 'privacy')}">${esc(data.footer.privacy)}</a>
      <a href="${hrefFor(locale, 'pricing')}">${esc(data.footer.pricing)}</a>
      <a href="${hrefFor(locale, 'terms')}">${esc(data.footer.terms)}</a>
      <a href="${hrefFor(locale, 'support')}">${esc(data.footer.support)}</a>
      <a href="${hrefFor(locale, 'delete-account')}">${esc(data.footer.deleteAccount)}</a>
      <a href="${utilityPathFor(locale, 'signIn')}">${esc(data.webAccess.signIn)}</a>
      <a href="${utilityPathFor(locale, 'createAccount')}">${esc(data.webAccess.createAccount)}</a>
      <a href="${testerPath(locale)}" data-track="tester_guide_click">${esc(data.marketing.tester.stage)}</a>
      <a href="${statusHref}" target="_blank" rel="noopener noreferrer">${esc(data.marketing.help.status)}</a>
    </nav>
    <p><a href="mailto:${supportEmail}">${supportEmail}</a></p>
    <p>${formatCopyright(data.footer.copyright)}</p>
  </footer>
  <script src="/script.js" defer></script>
  <script src="/site-ui.js" defer></script>
</body>
</html>
`;
}

function jsonLdTags(locale, key) {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'VivaPantry',
    url: siteUrl,
    logo: ogImage,
    email: supportEmail,
  };
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'VivaPantry',
    url: siteUrl,
    inLanguage: ['en', 'es', 'pt-BR'],
  };
  const app = {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'VivaPantry',
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Android',
    identifier: androidPackage,
    url: siteUrl,
    description: locales[locale].data.meta.home.description,
  };
  const nodes = key === 'home' ? [organization, website, app] : [organization];
  return nodes
    .map((node) => `  <script type="application/ld+json">${JSON.stringify(node)}</script>`)
    .join('\n');
}

function accessButton(locale, described = true) {
  return `<a class="button primary" href="${testerPath(locale)}" data-track="tester_guide_click"${described ? ' aria-describedby="access-note"' : ''}>${esc(locales[locale].data.access.label)}</a>`;
}
function webButton(locale) {
  return `<a class="button secondary" href="${utilityPathFor(locale, 'app')}" data-track="web_app_click">${esc(locales[locale].data.webAccess.openWeb)}</a>`;
}
function guidesLinks(locale) {
  const t = locales[locale].data.marketing.guides;
  return `<section class="content-section guide-section"><h2>${esc(t.label)}</h2><div class="guide-grid">${t.items.map((g,i) => `<a href="${hrefFor(locale, guideKeys[i])}"><strong>${esc(g.title)}</strong><span aria-hidden="true">→</span></a>`).join('')}</div></section>`;
}
function closingCTA(locale) {
 const t = locales[locale].data.home;
 return `<section class="content-section closing-cta"><h2>${esc(t.closingTitle)}</h2><p>${esc(t.closingText)}</p><div class="hero-actions">${accessButton(locale,false)}${webButton(locale)}</div></section>`;
}

function screenshot({ name, width, height, smallWidth, sizes, alt, caption, zoom, hero = false }) {
  const base = `/assets/images/${name}`;
  return `<figure class="product-screenshot">
    ${zoom ? `<a href="${base}.png" aria-label="${attr(zoom + ': ' + caption)}">` : ''}<picture>
      <source type="image/webp" srcset="${base}-${smallWidth}.webp ${smallWidth}w, ${base}.webp ${width}w" sizes="${sizes}">
      <img src="${base}.png" width="${width}" height="${height}" alt="${attr(alt)}" decoding="async" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}>
    </picture>${zoom ? '</a>' : ''}
    <figcaption>${esc(caption)}</figcaption>
  </figure>`;
}

function brazilianScreen(id) {
  return { name: `pt-BR/1035/vivapantry-${id}-pt-br`, width: 1080, height: 2340, smallWidth: 540 };
}

function appTour(tour) {
  return `<section class="content-section app-tour" aria-labelledby="tour-title">
      <h2 id="tour-title">${esc(tour.title)}</h2>
      <div class="app-frames">
        ${tour.screens.map(({ id, alt, caption }) => screenshot({
          ...brazilianScreen(id), sizes: '(max-width: 540px) 44vw, 222px',
          alt, caption, zoom: tour.zoom,
        })).join('\n        ')}
      </div>
    </section>`;
}

function homeBody(locale) {
  const { home: t, access, footer } = locales[locale].data;
  const benefits = [
    ['pantry', t.pantry],
    ['shopping-list', t.shopping],
    ['receipt-scan', t.receipts],
  ];
  const faqLinks = [
    null,
    [hrefFor(locale, 'pricing'), footer.pricing],
    null,
    [hrefFor(locale, 'support'), footer.support],
    [hrefFor(locale, 'privacy'), footer.privacy],
  ];

  return `    <section class="hero product-hero">
      <div class="hero-copy">
        <h1>${esc(t.heroTitle)}</h1>
        <p class="lead">${esc(t.heroText)}</p>
        <div class="hero-actions">
          ${accessButton(locale)}
          ${webButton(locale)}
        </div>
        <p class="access-note" id="access-note">${esc(access.note)} <a href="${accessHref}">${esc(access.help)}</a></p>
        <p class="jump-link"><a href="#how-it-works">${esc(t.secondaryCta)} <span aria-hidden="true">↓</span></a></p>
      </div>
      <div class="hero-showcase">
        ${screenshot({ ...(locale === 'pt-BR' ? brazilianScreen('01-inicio') : { name: 'app-home-en', width: 458, height: 994, smallWidth: 320 }), sizes: '(max-width: 600px) 235px, 248px', alt: t.previewAlt, caption: t.previewCaption, hero: true })}
      </div>
    </section>
    <section id="features" class="content-section benefit-section">
      <h2>${esc(t.benefitsTitle)}</h2>
      <div class="benefit-layout">
        <div class="benefit-list">
          ${benefits.map(([icon, item]) => `<article class="benefit">
            <img src="/assets/icons/${icon}.svg" width="36" height="36" alt="" loading="lazy">
            <div>
              <h3>${esc(item.title)}</h3>
              <p>${esc(item.text)}</p>
            </div>
          </article>`).join('\n          ')}
        </div>
        ${screenshot({ ...(locale === 'pt-BR' ? brazilianScreen('02-compras') : { name: 'app-shopping-en', width: 480, height: 1489, smallWidth: 260 }), sizes: '222px', alt: t.shopping.alt, caption: t.shopping.caption })}
      </div>
    </section>
    <section id="how-it-works" class="content-section walkthrough">
      <h2>${esc(t.walkthroughTitle)}</h2>
      <ol class="step-list">
        ${t.steps.map((item) => `<li>
          <img src="/assets/icons/${['pantry', 'meal-plan', 'shopping-list'][t.steps.indexOf(item)]}.svg" width="40" height="40" alt="" loading="lazy">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.text)}</p>
        </li>`).join('\n        ')}
      </ol>
    </section>
    ${t.tour ? appTour(t.tour) + '\n    ' : ''}<section class="content-section supporting-section">
      <h2>${esc(t.supportingTitle)}</h2>
      <div class="supporting-grid">
        ${t.supporting.map((item) => `<article>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.text)}</p>
        </article>`).join('\n        ')}
      </div>
    </section>
    ${guidesLinks(locale)}
    <section class="content-section faq-section">
      <h2>${esc(t.faqTitle)}</h2>
      ${t.faq.map((item, index) => `<details>
        <summary>${esc(item.title)}</summary>
        <p>${esc(item.text ?? access.note)}${faqLinks[index] ? ` <a href="${faqLinks[index][0]}">${esc(faqLinks[index][1])}</a>` : ''}</p>
      </details>`).join('\n      ')}
    </section>
    ${closingCTA(locale)}`;
}

function parseSections(value) {
  return String(value ?? '')
    .split('|||')
    .map((block) => block.split('||').map((part) => part.trim()).filter(Boolean))
    .filter((parts) => parts.length);
}

function legalBody(locale, key) {
  const t = locales[locale].data[key];
  const title = h1Overrides[locale]?.[key] ?? t.title;
  const sections = parseSections(t.sections);
  const help = locales[locale].data.marketing.help;
  const anchors = key === 'support' ? ['contact','login','receipts','meal-plans','grocery-lists','voice-shopping','third-party','account-deletion'] : [];
  const helpTop = key === 'support' ? `<section class="content-section help-panel"><h2>${esc(help.jump)}</h2><div class="help-shortcuts">
    <a href="${utilityPathFor(locale,'signIn')}">${esc(help.account)}</a><a href="${utilityPathFor(locale,'resetPassword')}">${esc(locales[locale].data.accountAccess.resetPassword)}</a><a href="${testerPath(locale)}">${esc(help.testers)}</a><a href="${hrefFor(locale,'pricing')}">${esc(help.billing)}</a><a href="${hrefFor(locale,'delete-account')}">${esc(help.deletion)}</a><a href="${statusHref}" target="_blank" rel="noopener noreferrer">${esc(help.status)}</a></div>
    <h3>${esc(help.requestTitle)}</h3><p>${esc(help.requestText)}</p><a class="button primary" data-track="support_click" href="${attr(supportMail('VivaPantry support', help.templateBody))}">${esc(help.template)}</a>
    <nav class="topic-links" aria-label="${attr(help.jump)}">${sections.map((parts,i)=>`<a href="#${anchors[i] || `topic-${i}`}">${esc(parts[0])}</a>`).join('')}</nav></section>` : '';
  const deleteTop = key === 'delete-account' ? `<section class="content-section help-panel"><a class="button primary" href="${attr(supportMail(locale === 'pt-BR' ? 'Excluir minha conta' : locale === 'es' ? 'Eliminar mi cuenta' : 'Delete my account'))}">${esc(help.deleteRequest)}</a><p>${esc(help.deletionNote)}</p><p><a href="${hrefFor(locale,'privacy')}">${esc(help.privacy)}</a></p></section>` : '';
  return `    <section class="page-hero">
      <p class="eyebrow">${esc(t.eyebrow)}</p>
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(t.lead)}</p>
    </section>
${helpTop || deleteTop ? `    ${helpTop}${deleteTop}\n` : ''}    <section class="legal-content">
      ${sections.map((parts, i) => {
        const [heading, ...items] = parts;
        return `<article${key === 'support' ? ` id="${anchors[i] || `topic-${i}`}"` : ''}>
        <h2>${esc(heading)}</h2>
        ${items.map((item) => renderLegalItem(item)).join('\n        ')}
      </article>`;
      }).join('\n      ')}
    </section>`;
}

function pricingBody(locale) {
  const { pricing: t, access, footer, marketing } = locales[locale].data;
  const c = marketing.pricing;
  return `    <section class="page-hero pricing-hero">
      <h1>${esc(t.title)}</h1>
      <p class="lead">${esc(t.lead)}</p>
      <div class="hero-actions">${accessButton(locale)}</div>
      <p class="access-note" id="access-note">${esc(access.note)}</p>
    </section>
    <div class="pricing-grid">
      <article class="pricing-card">
        <h2>${esc(t.freeTitle)}</h2>
        <ul>${t.freeItems.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </article>
      <article class="pricing-card featured">
        <h2>${esc(t.premiumTitle)}</h2>
        <p class="price-line">${esc(t.premiumPrice)}</p><p>${esc(c.includes)}</p>
        <ul>${t.premiumItems.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
      </article>
    </div>
    <section class="content-section compare-section"><h2>${esc(c.title)}</h2><table class="plan-table"><thead><tr><th scope="col">${esc(c.feature)}</th><th scope="col">${esc(t.freeTitle)}</th><th scope="col">${esc(t.premiumTitle)}</th></tr></thead><tbody>${[[c.core,c.included,c.included],[c.receipts,c.freeLimit,c.premiumLimit],[c.ai,c.excluded,c.included]].map(([n,f,p])=>`<tr><th scope="row">${esc(n)}</th><td>${esc(f)}</td><td>${esc(p)}</td></tr>`).join('')}</tbody></table></section>
    <div class="content-section pricing-note">
      <details><summary>${esc(t.plannedTitle)}</summary><p>${esc(t.voiceNote)}</p><p><a href="${hrefFor(locale,'support')}#voice-shopping">${esc(c.roadmap)}</a></p></details>
      <section>
        <h2>${esc(t.billingTitle)}</h2>
        <p>${esc(t.note)}</p>
        <p><a href="${hrefFor(locale, 'terms')}">${esc(footer.terms)}</a></p>
      </section>
    </div>`;
}

function renderLegalItem(item) {
  const listItems = item.split('|').map((part) => part.trim()).filter(Boolean);
  if (listItems.length > 1) {
    return `<ul>${listItems.map((part) => `<li>${safeInline(part)}</li>`).join('')}</ul>`;
  }
  return `<p>${safeInline(item)}</p>`;
}

function pageBody(locale, key) {
  if (guideKeys.includes(key)) {
    const g = locales[locale].data.marketing.guides.items[guideKeys.indexOf(key)];
    return `<section class="page-hero"><h1>${esc(g.title)}</h1><p class="lead">${esc(g.headline)}</p></section><section class="legal-content"><article><p>${esc(g.intro)}</p><ol>${g.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol><p>${esc(g.example)}</p><a class="button primary" href="${testerPath(locale)}" data-track="tester_guide_click">${esc(locales[locale].data.access.label)}</a><p class="access-note">${esc(locales[locale].data.access.note)}</p></article></section>${guidesLinks(locale)}`;
  }
  if (key === 'pricing') {
    return pricingBody(locale);
  }

  return legalBody(locale, key);
}

function safeInline(value) {
  return esc(value)
    .replaceAll('&lt;a href=&quot;mailto:support@vivapantry.com&quot;&gt;support@vivapantry.com&lt;/a&gt;', `<a href="mailto:${supportEmail}">${supportEmail}</a>`)
    .replaceAll('&lt;a href=&quot;/en/delete-account/&quot;&gt;English&lt;/a&gt;', '<a href="/delete-account/">English</a>')
    .replaceAll('&lt;a href=&quot;/pt-BR/delete-account/&quot;&gt;português&lt;/a&gt;', '<a href="/pt-BR/delete-account/">português</a>')
    .replaceAll('&lt;br&gt;', '<br>');
}

function pageMeta(locale, key) {
  if (guideKeys.includes(key)) { const g = locales[locale].data.marketing.guides.items[guideKeys.indexOf(key)]; return { title: `${g.title} | VivaPantry`, description: g.intro }; }
  const meta = locales[locale].data.meta[key];
  return {
    title: meta.title,
    description: meta.description,
  };
}

function writePage(filePath, html) {
  const fullPath = path.join(root, filePath);
  mkdirSync(path.dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, html, 'utf8');
}

function aliasPage({ filePath, lang = 'en', title, description, canonical, refresh = false }) {
  const refreshTag = refresh ? `  <meta http-equiv="refresh" content="0; url=${attr(canonical.replace(siteUrl, ''))}">\n` : '';
  return `<!DOCTYPE html>
<html lang="${attr(lang)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${attr(description)}">
  <meta name="robots" content="noindex, follow">
${refreshTag}  <link rel="canonical" href="${attr(canonical)}">
  <link rel="icon" type="image/png" href="${logoPath}">
</head>
<body>
  <main>
    <h1>${esc(title)}</h1>
    <p><a href="${attr(canonical.replace(siteUrl, ''))}">Continue to VivaPantry</a></p>
  </main>
</body>
</html>
`;
}

function writeCanonicalPages() {
  for (const locale of Object.keys(locales)) {
    const homeMeta = pageMeta(locale, 'home');
    const homeHtml = layout({
      locale,
      key: 'home',
      title: homeMeta.title,
      description: homeMeta.description,
      canonical: urlFor(locale, 'home'),
      body: homeBody(locale),
    });
    writePage(locale === 'en' ? 'index.html' : `${locales[locale].folder}/index.html`, homeHtml);
    if (locale === 'en') {
      writePage('en/index.html', layout({
        locale,
        key: 'home',
        title: homeMeta.title,
        description: homeMeta.description,
        canonical: homeUrlFor('en'),
        body: homeBody(locale),
      }));
    }

    for (const key of pageKeys) {
      const meta = pageMeta(locale, key);
      const html = layout({
        locale,
        key,
        title: meta.title,
        description: meta.description,
        canonical: urlFor(locale, key),
        body: pageBody(locale, key),
      });
      const canonicalPath = canonicalPaths[locale][key].replace(/^\/|\/$/g, '');
      writePage(`${canonicalPath}/index.html`, html);

      if (locale === 'en' && !guideKeys.includes(key)) {
        writePage(`${pageSlugs[key]}.html`, aliasPage({
          filePath: `${pageSlugs[key]}.html`,
          title: meta.title,
          description: meta.description,
          canonical: urlFor(locale, key),
          refresh: true,
        }));
        const enAliasPath = `/en/${pageSlugs[key]}/`;
        if (canonicalPaths.en[key] !== enAliasPath) {
          writePage(`en/${pageSlugs[key]}/index.html`, aliasPage({
            filePath: `en/${pageSlugs[key]}/index.html`,
            title: meta.title,
            description: meta.description,
            canonical: urlFor(locale, key),
            refresh: true,
          }));
        }
      }
    }
  }

  for (const key of ['home', ...pageKeys.filter(k=>!guideKeys.includes(k))]) {
    const target = urlFor('pt-BR', key);
    const filePath = key === 'home' ? 'pt/index.html' : `pt/${pageSlugs[key]}/index.html`;
    writePage(filePath, aliasPage({
      filePath,
      lang: 'pt-BR',
      title: locales['pt-BR'].data.meta[key].title,
      description: locales['pt-BR'].data.meta[key].description,
      canonical: target,
      refresh: true,
    }));
  }
}

function writeUtilityPages() {
  const utilityLanguageLinks = (currentLocale, key) => Object.keys(locales)
    .map((code) => {
      const active = code === currentLocale ? ' aria-current="true"' : '';
      return `<a href="${utilityPathFor(code, key)}" hreflang="${code}" lang="${code}"${active}>${esc(locales[currentLocale].data.language[code])}</a>`;
    })
    .join('\n      ');
  const utilityLayout = ({
    locale = 'en',
    key,
    title,
    description,
    eyebrow,
    heading,
    text,
    actions = [],
    formHtml = '',
    scriptHtml = '',
  }) => {
    const canonical = `${siteUrl}${utilityPathFor(locale, key)}`;
    return `<!DOCTYPE html>
<html lang="${attr(locales[locale].lang)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${attr(description)}">
  <meta name="robots" content="noindex, nofollow">
  <link rel="canonical" href="${attr(canonical)}">
  <link rel="icon" type="image/png" href="${logoPath}">
  <link rel="stylesheet" href="${stylesheetHref}">
</head>
<body>
  <main class="utility-page web-access-page">
    <img src="${logoPath}" width="48" height="48" alt="">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h1>${esc(heading)}</h1>
    <p>${esc(text)}</p>
${formHtml}
    <div class="hero-actions">
      ${actions.map((action) => `<a class="button ${action.kind ?? 'secondary'}" href="${attr(action.href)}">${esc(action.label)}</a>`).join('\n      ')}
    </div>
    <nav class="utility-language-nav" aria-label="${attr(locales[locale].data.language.label)}">
      ${utilityLanguageLinks(locale, key)}
    </nav>
  </main>
<script src="/script.js" defer></script>
${scriptHtml}</body>
</html>
`;
  };

  const accessPages = ['app', 'signIn', 'createAccount'];

  for (const locale of Object.keys(locales)) {
    const t = locales[locale].data.accountAccess;

    for (const key of accessPages) {
      const copy = t[key];
      const helpAction = key === 'signIn'
        ? { href: utilityPathFor(locale, 'resetPassword'), label: t.resetPassword }
        : { href: hrefFor(locale, 'support'), label: t.contactSupport };
      writePage(`${utilityPathFor(locale, key).slice(1)}index.html`, utilityLayout({
        locale,
        key,
        title: copy.title,
        description: copy.description,
        eyebrow: t.eyebrow,
        heading: copy.heading,
        text: copy.text,
        actions: [{ kind: 'primary', href: webAppEntry, label: t.openApp }, helpAction, { href: hrefFor(locale,'home'), label: t.backHome }],
      }));
    }

    const resetCopy = t.resetPasswordPage;
    writePage(`${utilityPathFor(locale, 'resetPassword').slice(1)}index.html`, utilityLayout({
      locale,
      key: 'resetPassword',
      title: resetCopy.title,
      description: resetCopy.description,
      eyebrow: t.eyebrow,
      heading: resetCopy.heading,
      text: resetCopy.text,
      actions: [{ href: utilityPathFor(locale, 'signIn'), label: t.backToAccountAccess }],
      formHtml: `    <form class="account-form" id="reset-password-form" data-config-error="${attr(resetCopy.configError)}" data-sending-message="${attr(resetCopy.sendingMessage)}" data-success-message="${attr(resetCopy.successMessage)}" data-failure-message="${attr(resetCopy.failureMessage)}">
      <label for="reset-email">${esc(t.emailLabel)}</label>
      <input id="reset-email" name="email" type="email" autocomplete="email" required placeholder="${attr(t.emailPlaceholder)}">
      <button class="button primary" type="submit">${esc(resetCopy.submitLabel)}</button>
      <p class="form-status" id="reset-password-status" role="status" aria-live="polite">${esc(resetCopy.readyMessage)}</p>
    </form>`,
      scriptHtml: `  <script src="/supabase-web-config.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.1/dist/umd/supabase.min.js" defer></script>
  <script src="/password-reset.js" defer></script>
`,
    }));

    const updateCopy = t.updatePasswordPage;
    writePage(`${utilityPathFor(locale, 'updatePassword').slice(1)}index.html`, utilityLayout({
      locale,
      key: 'updatePassword',
      title: updateCopy.title,
      description: updateCopy.description,
      eyebrow: t.eyebrow,
      heading: updateCopy.heading,
      text: updateCopy.text,
      actions: [{ href: utilityPathFor(locale, 'signIn'), label: t.backToAccountAccess }],
      formHtml: `    <form class="account-form" id="update-password-form" data-config-error="${attr(updateCopy.configError)}" data-token-error="${attr(updateCopy.tokenError)}" data-session-ready-message="${attr(updateCopy.sessionReadyMessage)}" data-updating-message="${attr(updateCopy.updatingMessage)}" data-success-message="${attr(updateCopy.successMessage)}" data-failure-message="${attr(updateCopy.failureMessage)}">
      <label for="new-password">${esc(t.newPasswordLabel)}</label>
      <input id="new-password" name="password" type="password" autocomplete="new-password" required minlength="8" placeholder="${attr(t.newPasswordPlaceholder)}">
      <button class="button primary" type="submit">${esc(updateCopy.submitLabel)}</button>
      <p class="form-status" id="update-password-status" role="status" aria-live="polite">${esc(updateCopy.readyMessage)}</p>
    </form>`,
      scriptHtml: `  <script src="/supabase-web-config.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.105.1/dist/umd/supabase.min.js" defer></script>
  <script src="/password-update.js" defer></script>
`,
    }));
  }

  writePage('google-drive-auth.html', `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Connecting Google Drive | VivaPantry</title>
  <meta name="description" content="VivaPantry Google Drive connection callback.">
  <meta name="robots" content="noindex, nofollow">
  <link rel="canonical" href="${siteUrl}/google-drive-auth.html">
  <link rel="icon" type="image/png" href="${logoPath}">
</head>
<body>
  <main class="utility-page">
    <img src="${logoPath}" width="48" height="48" alt="">
    <h1>Connecting Google Drive</h1>
    <p>You can return to the VivaPantry app to finish this connection.</p>
  </main>
</body>
</html>
`);

  writePage('404.html', layout({
    locale: 'en',
    key: 'home',
    title: locales.en.data.meta['404'].title,
    description: locales.en.data.meta['404'].description,
    canonical: `${siteUrl}/404.html`,
    noindex: true,
    body: `    <section class="page-hero">
      <p class="eyebrow">${esc(locales.en.data.notFound.eyebrow)}</p>
      <h1>${esc(locales.en.data.notFound.title)}</h1>
      <p class="lead">${esc(locales.en.data.notFound.lead)}</p>
      <a class="button primary" href="/">${esc(locales.en.data.notFound.cta)}</a>
    </section>`,
  }));
}

function writeRobotsAndSitemap() {
  const sitemapUrls = [
    ['en', 'home'],
    ['es', 'home'],
    ['pt-BR', 'home'],
    ...pageKeys.flatMap((key) => [
      ['en', key],
      ['es', key],
      ['pt-BR', key],
    ]),
  ];
  const unique = new Map();
  sitemapUrls.forEach(([locale, key]) => {
    const loc = locale === 'en-root' ? urlFor('en', key) : key === 'home' ? homeUrlFor(locale) : urlFor(locale, key);
    unique.set(loc, { locale, key });
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...unique.entries()].map(([loc, { key }]) => `  <url>
    <loc>${loc}</loc>
${alternates(key).map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}" />`).join('\n')}
  </url>`).join('\n')}
</urlset>
`;

  writePage('robots.txt', `User-agent: *
Allow: /
Disallow: /callback
Disallow: /callback.html
Disallow: /google-drive-auth.html
Disallow: /app/
Disallow: /sign-in/
Disallow: /create-account/
Disallow: /reset-password/
Disallow: /update-password/
Disallow: /es/app/
Disallow: /es/sign-in/
Disallow: /es/create-account/
Disallow: /es/reset-password/
Disallow: /es/update-password/
Disallow: /pt-BR/app/
Disallow: /pt-BR/sign-in/
Disallow: /pt-BR/create-account/
Disallow: /pt-BR/reset-password/
Disallow: /pt-BR/update-password/
Disallow: /household-invite
Disallow: /dev/
Disallow: /(auth)/
Disallow: /(tabs)/
Disallow: /auth/
Disallow: /onboarding
Disallow: /pantry
Disallow: /grocery
Disallow: /recipes/
Disallow: /meal-plan
Disallow: /settings
Disallow: /shop

Sitemap: ${siteUrl}/sitemap.xml
`);
  writePage('sitemap.xml', sitemap);
}

function writeAssets() {
  writePage('styles.css', stylesheet);

  writePage('script.js', readFileSync(path.join(root, 'src/language-navigation.js'), 'utf8'));
  writePage('site-ui.js', readFileSync(path.join(root, 'src/site-ui.js'), 'utf8'));

  writePage('supabase-web-config.js', `window.VivaPantrySupabaseConfig = {
  supabaseUrl: '',
  supabaseAnonKey: ''
};
`);

  writePage('password-reset.js', `(function () {
  var form = document.getElementById('reset-password-form');
  var status = document.getElementById('reset-password-status');
  if (!form || !status) return;

  function setStatus(message) {
    status.textContent = message;
  }

  function getClient() {
    var config = window.VivaPantrySupabaseConfig || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase) {
      throw new Error(form.getAttribute('data-config-error') || 'Password reset is not configured yet.');
    }
    return window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var email = String(new FormData(form).get('email') || '').trim();
    if (!email) return;

    try {
      setStatus(form.getAttribute('data-sending-message') || 'Sending reset email...');
      getClient().auth.resetPasswordForEmail(email, {
        redirectTo: 'https://vivapantry.com/update-password/'
      }).then(function (result) {
        if (result.error) throw result.error;
        form.reset();
        setStatus(form.getAttribute('data-success-message') || 'If an account exists for that email, a password reset link has been sent.');
      }).catch(function (error) {
        setStatus(error && error.message ? error.message : form.getAttribute('data-failure-message') || 'Password reset could not be started.');
      });
    } catch (error) {
      setStatus(error && error.message ? error.message : form.getAttribute('data-failure-message') || 'Password reset could not be started.');
    }
  });
})();
`);

  writePage('password-update.js', `(function () {
  var form = document.getElementById('update-password-form');
  var status = document.getElementById('update-password-status');
  if (!form || !status) return;

  var client;

  function setStatus(message) {
    status.textContent = message;
  }

  function setFormDisabled(disabled) {
    Array.prototype.forEach.call(form.elements, function (element) {
      element.disabled = disabled;
    });
  }

  function getParams() {
    var params = new URLSearchParams(window.location.search || '');
    var hash = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    hash.forEach(function (value, key) {
      if (!params.has(key)) params.set(key, value);
    });
    return params;
  }

  function getClient() {
    var config = window.VivaPantrySupabaseConfig || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase) {
      throw new Error(form.getAttribute('data-config-error') || 'Password update is not configured yet.');
    }
    if (!client) {
      client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        }
      });
    }
    return client;
  }

  function prepareSession() {
    var params = getParams();
    var error = params.get('error_description') || params.get('error');
    if (error) {
      return Promise.reject(new Error(error));
    }

    var auth = getClient().auth;
    var code = params.get('code');
    var tokenHash = params.get('token_hash');
    var accessToken = params.get('access_token');
    var refreshToken = params.get('refresh_token');

    if (code) return auth.exchangeCodeForSession(code);
    if (tokenHash) return auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
    if (accessToken && refreshToken) return auth.setSession({ access_token: accessToken, refresh_token: refreshToken });

    return Promise.reject(new Error(form.getAttribute('data-token-error') || 'Open the reset link from your email before setting a password.'));
  }

  try {
    prepareSession().then(function (result) {
      if (result.error) throw result.error;
      setFormDisabled(false);
      setStatus(form.getAttribute('data-session-ready-message') || 'Enter a new password to finish the reset.');
    }).catch(function (error) {
      setFormDisabled(true);
      setStatus(error && error.message ? error.message : 'The reset link could not be verified.');
    });
  } catch (error) {
    setFormDisabled(true);
    setStatus(error && error.message ? error.message : 'The reset link could not be verified.');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var password = String(new FormData(form).get('password') || '');
    if (!password) return;

    try {
      setStatus(form.getAttribute('data-updating-message') || 'Updating password...');
      getClient().auth.updateUser({ password: password }).then(function (result) {
        if (result.error) throw result.error;
        form.reset();
        setStatus(form.getAttribute('data-success-message') || 'Your password has been updated. You can return to VivaPantry account access.');
      }).catch(function (error) {
        setStatus(error && error.message ? error.message : form.getAttribute('data-failure-message') || 'Password could not be updated.');
      });
    } catch (error) {
      setStatus(error && error.message ? error.message : form.getAttribute('data-failure-message') || 'Password could not be updated.');
    }
  });
})();
`);
}

writeCanonicalPages();
function writeTesterPages() {
  const links = [
    'https://groups.google.com/g/vivapantry-testers',
    `https://play.google.com/apps/testing/${androidPackage}`,
    `https://play.google.com/store/apps/details?id=${androidPackage}`,
  ];
  for (const lang of ['en', 'pt-BR', 'es']) {
    const copy = locales[lang].data.testers;
    const route = lang === 'en' ? 'testers/' : `${lang}/testers/`;
    const m = locales[lang].data.marketing;
    const feedback = m.help;
    writePage(route + 'index.html', `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${esc(copy.title)} · Android</title>
  <meta property="og:title" content="VivaPantry · Android">
  <meta property="og:description" content="${attr(copy.intro)}">
  <meta property="og:image" content="${socialImage(lang)}">
  <meta property="og:url" content="${siteUrl}/${route}">
  <link rel="icon" href="${logoPath}">
${lang === 'en' ? `<script>
    if (new URLSearchParams(location.search).get('lang') !== 'en' && /^pt(-|$)/i.test(navigator.language)) {
      location.replace('/pt-BR/testers/' + location.search + location.hash);
    }
  </script>` : ''}
  <link rel="stylesheet" href="/styles/testers.css">
</head>
<body data-marketing-page="testers" data-locale="${lang}">
  <header>
    <a class="brand" href="/${lang}/"><img src="${logoPath}" width="40" height="40" alt="">VivaPantry</a>
    <nav class="tester-languages" aria-label="${attr(locales[lang].data.language.label)}">${Object.keys(locales).map(l=>`<a lang="${l}" hreflang="${l}" href="${testerPath(l)}"${l===lang?' aria-current="true"':''}>${esc(locales[lang].data.language[l])}</a>`).join('')}</nav>
  </header>
  <main>
    <section>
      <strong>${esc(m.tester.stage)}</strong>
      <h1>${esc(copy.title)}</h1>
      <p>${esc(copy.intro)}</p>
      <p class="hint">${esc(copy.returnHint)}</p><p class="hint">${esc(m.tester.availability)}</p>
    </section>
    <div>
      <ol>
        ${copy.steps.map(([label, hint], i) => `<li>
          <a href="${links[i]}" data-track="${['join_group_click','opt_in_click','store_click'][i]}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">${i+1}</span>${esc(label)}<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><path d="M4 16L16 4M5 4H16V15" fill="none" stroke="currentColor" stroke-width="2"/></svg></a>
          <p>${esc(hint)}</p>
        </li>`).join('\n        ')}
      </ol>
      <details><summary>${esc(copy.help)}</summary><p>${esc(copy.answer)}</p></details>
      <p class="thanks">${esc(copy.thanks)}</p>
      <p><a href="${hrefFor(lang,'support')}" data-track="support_click">${esc(m.tester.feedback)}</a></p>
      <p><a href="${hrefFor(lang,'home')}">${esc(m.tester.back)}</a></p>
    </div>
  </main>
  <script src="/site-ui.js" defer></script>
</body>
</html>
`);
  }
}

writeTesterPages();
writeUtilityPages();
writeRobotsAndSitemap();
writeAssets();
