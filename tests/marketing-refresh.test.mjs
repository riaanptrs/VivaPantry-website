import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = (p) => readFileSync(new URL('../'+p, import.meta.url),'utf8');
const origin = 'https://vivapantry.com';
const routes = {en:['en/','en/pricing/','support/','delete-account/','testers/'],es:['es/','es/pricing/','es/support/','es/delete-account/','es/testers/'],'pt-BR':['pt-BR/','pt-BR/pricing/','pt-BR/support/','pt-BR/delete-account/','pt-BR/testers/']};
test('closed-testing CTA and guide preserve verified package and group paths, in all locales',()=>{
 for (const [l,[home,pricing,,,guide]] of Object.entries(routes)) {
  const href=l==='en'?'/testers/?lang=en':`/${l}/testers/`;
  for(const p of [home,pricing]) assert.ok(read(p+'index.html').includes(`href="${href}" data-track="tester_guide_click"`));
  const html=read(guide+'index.html');assert.ok(html.includes('content="noindex"'));for(const link of ['https://groups.google.com/g/vivapantry-testers','https://play.google.com/apps/testing/com.riaan.vivapantry','https://play.google.com/store/apps/details?id=com.riaan.vivapantry']) assert.ok(html.includes(link));assert.match(html,/data-track="support_click"/);
 }
});
test('one canonical English homepage; multilingual guides in sitemap; no hardcoded stale app version',()=>{
 for(const p of ['index.html','en/index.html']){assert.ok(read(p).includes(`rel="canonical" href="${origin}/en/"`));assert.doesNotMatch(read(p),/softwareVersion/);}
 const sitemap=read('sitemap.xml');assert.ok(!sitemap.includes(`<loc>${origin}/</loc>`));
 for(const l of Object.keys(routes))for(const g of ['pantry-guide','meal-planning-guide','shopping-list-guide']){
  const path=`${l}/${g}/`;const html=read(path+'index.html');assert.ok(sitemap.includes(`<loc>${origin}/${path}</loc>`));assert.ok(html.includes(`hreflang="${l}" href="${origin}/${path}"`));assert.ok(html.includes(`rel="canonical" href="${origin}/${path}"`));assert.match(html,/data-track="tester_guide_click"/);
 }
});
test('help centre anchors, safe status link and deletion email; localized social assets',()=>{
 for(const [l,[home,,support,del]] of Object.entries(routes)){
  const help=read(support+'index.html');for(const id of ['contact','login','receipts','meal-plans','grocery-lists','voice-shopping','third-party','account-deletion'])assert.ok(help.includes(`id="${id}"`)&&help.includes(`href="#${id}"`));assert.ok(help.includes('https://stats.uptimerobot.com/QNPCqWcCIi'));assert.match(read(del+'index.html'),/mailto:support@vivapantry.com\?subject=/);assert.ok(existsSync(new URL(`../assets/images/social-${l}.jpg`,import.meta.url)));assert.ok(read(home+'index.html').includes(`social-${l}.jpg`));
 }
});
test('public event hook is allowlisted and does not transmit or persist telemetry',()=>{
 const source=read('src/site-ui.js');assert.equal(read('site-ui.js'),source);assert.match(source,/new CustomEvent\('vivapantry:marketing'/);assert.doesNotMatch(source,/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|document\.cookie/);
});
