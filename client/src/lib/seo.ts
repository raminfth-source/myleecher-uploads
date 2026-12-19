import { useEffect } from 'react';

type SeoOptions = {
  title?: string;
  description?: string;
  image?: string;
  path?: string;
  type?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
};

function upsertMeta(attr: 'name' | 'property', key: string, content?: string) {
  if (!content) return;
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let tag = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

export function useSeo({ title, description, image, path, type = 'website', jsonLd, noindex }: SeoOptions) {
  useEffect(() => {
    const origin = window.location.origin;
    if (title) document.title = title;
    if (description) upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title || '');
    upsertMeta('property', 'og:description', description || '');
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', path ? `${origin}${path}` : window.location.href);
    if (image) upsertMeta('property', 'og:image', image.startsWith('http') ? image : `${origin}${image}`);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title || '');
    upsertMeta('name', 'twitter:description', description || '');
    if (image) upsertMeta('name', 'twitter:image', image.startsWith('http') ? image : `${origin}${image}`);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    upsertLink('canonical', path ? `${origin}${path}` : window.location.href);

    let script: HTMLScriptElement | null = null;
    if (jsonLd) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', 'page');
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [title, description, image, path, type, noindex, JSON.stringify(jsonLd || null)]);
}
