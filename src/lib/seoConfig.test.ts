import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredDataJson,
  getAllConfiguredSeoRoutes,
  getSeoMetaForPath,
  PUBLIC_SITEMAP_ROUTES,
} from './seoConfig.ts';

test('every public route has a unique SEO title and concise meta description', () => {
  const routes = getAllConfiguredSeoRoutes();
  const seenTitles = new Set<string>();
  const seenDescriptions = new Set<string>();

  for (const [path, meta] of Object.entries(routes)) {
    assert.ok(meta.title.length >= 25 && meta.title.length <= 70, `Title length out of range for ${path}: ${meta.title.length}`);
    assert.ok(
      meta.description.length >= 90 && meta.description.length <= 165,
      `Description length out of range for ${path}: ${meta.description.length}`
    );
    assert.equal(seenTitles.has(meta.title), false, `Duplicate SEO title detected on ${path}`);
    assert.equal(seenDescriptions.has(meta.description), false, `Duplicate SEO description detected on ${path}`);
    seenTitles.add(meta.title);
    seenDescriptions.add(meta.description);
  }
});

test('getSeoMetaForPath marks private workspace and auth routes noindex and builds structured JSON-LD', () => {
  const home = getSeoMetaForPath('/');
  assert.equal(home.robots, 'index, follow');
  const homeLd = buildStructuredDataJson(home, 'https://automateai.app');
  assert.equal(homeLd['@type'], 'SoftwareApplication');

  const pricing = getSeoMetaForPath('/pricing/');
  assert.equal(pricing.canonicalPath, '/pricing');
  const pricingLd = buildStructuredDataJson(pricing, 'https://automateai.app');
  assert.equal(pricingLd['@type'], 'FAQPage');

  const appRoute = getSeoMetaForPath('/app/leads');
  assert.equal(appRoute.robots, 'noindex, nofollow');

  const authRoute = getSeoMetaForPath('/auth');
  assert.equal(authRoute.robots, 'noindex, nofollow');

  const notFoundRoute = getSeoMetaForPath('/does-not-exist-xyz');
  assert.equal(notFoundRoute.robots, 'noindex, nofollow');
  assert.ok(notFoundRoute.title.includes('404'));
});

test('buildSitemapXml and buildRobotsTxt include all public pages and disallow private paths', () => {
  const xml = buildSitemapXml('https://automateai.app');
  for (const route of PUBLIC_SITEMAP_ROUTES) {
    assert.ok(xml.includes(`<loc>https://automateai.app${route.path}</loc>`), `Missing ${route.path} in sitemap`);
  }

  const robots = buildRobotsTxt('https://automateai.app');
  assert.ok(robots.includes('Disallow: /app'));
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Sitemap: https://automateai.app/sitemap.xml'));
});
