import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildStructuredDataJson, getSeoMetaForPath } from '../lib/seoConfig';

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = getSeoMetaForPath(pathname);
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${meta.canonicalPath}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);

    upsertMeta('property', 'og:type', meta.ogType);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);

    upsertCanonical(canonicalUrl);

    let script = document.head.querySelector<HTMLScriptElement>('script[data-seo-ld="true"]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-ld', 'true');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildStructuredDataJson(meta, origin));
  }, [pathname]);

  return null;
}
