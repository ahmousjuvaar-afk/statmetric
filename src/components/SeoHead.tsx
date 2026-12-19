import { useEffect } from 'react';

export const CANONICAL_ORIGIN = 'https://statmetric.org';

interface SeoProps {
  title: string;
  description: string;
  path: string;
  breadcrumbs?: { name: string; path: string }[];
    schemaType?: 'WebApplication' | 'Article' | 'WebSite' | 'CollectionPage' | 'WebPage';
  faqItems?: { question: string; answer: string }[];
  noIndex?: boolean;
}

export function SeoHead({
  title,
  description,
  path,
  breadcrumbs,
  schemaType = 'WebApplication',
  faqItems,
  noIndex = false,
}: SeoProps) {
  useEffect(() => {
    // 1. Update Document Title cleanly
    const fullTitle = title.includes('StatMetric') ? title : `${title} | StatMetric`;
    document.title = fullTitle;

    const setMetaTag = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // 2. Meta Description & Robots
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${CANONICAL_ORIGIN}${normalizedPath}`;
    const ogImageUrl = `${CANONICAL_ORIGIN}/og-image.svg`;

    // 3. OpenGraph Tags (always anchored to canonical domain https://statmetric.org)
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', 'StatMetric');
    setMetaTag(
      'property',
      'og:type',
      schemaType === 'Article' ? 'article' : 'website'
    );
    setMetaTag('property', 'og:image', ogImageUrl);

    // 4. Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImageUrl);

    // 5. Update Canonical Link (remove canonical on noindex 404 routes)
    const existingCanonical = document.querySelector('link[rel="canonical"]');
    if (noIndex) {
      if (existingCanonical) existingCanonical.remove();
    } else {
      const canonical = existingCanonical || document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      canonical.setAttribute('href', canonicalUrl);
      if (!existingCanonical) document.head.appendChild(canonical);
    }

    // 6. Structured Data JSON-LD
    const schemas: Record<string, unknown>[] = [];
    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'StatMetric',
      url: `${CANONICAL_ORIGIN}/`,
      logo: `${CANONICAL_ORIGIN}/favicon.svg`,
      description: 'Open quantitative computing & research toolkit.',
    };

    if (!noIndex) {
      if (schemaType === 'WebSite') {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'StatMetric',
          url: `${CANONICAL_ORIGIN}/`,
          description,
          inLanguage: 'en',
          publisher: orgSchema,
        });
        schemas.push(orgSchema);
      } else if (schemaType === 'CollectionPage') {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: title.replace(/ \| StatMetric.*$/, ''),
          url: canonicalUrl,
          description,
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            name: 'StatMetric',
            url: `${CANONICAL_ORIGIN}/`,
          },
        });
      } else if (schemaType === 'Article') {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title.replace(/ \| StatMetric.*$/, ''),
          description,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
          },
          publisher: orgSchema,
          inLanguage: 'en',
        });
      } else if (schemaType === 'WebPage') {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: title.replace(/ \| StatMetric.*$/, ''),
          url: canonicalUrl,
          description,
          inLanguage: 'en',
          isPartOf: {
            '@type': 'WebSite',
            name: 'StatMetric',
            url: `${CANONICAL_ORIGIN}/`,
          },
        });
      } else if (schemaType === 'WebApplication') {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: title.replace(/ \| StatMetric.*$/, ''),
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          url: canonicalUrl,
          description,
          inLanguage: 'en',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          publisher: orgSchema,
        });
      }
    }

    if (!noIndex && breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: `${CANONICAL_ORIGIN}${crumb.path === '/' ? '/' : crumb.path}`,
        })),
      });
    }

    if (!noIndex && faqItems && faqItems.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    const existingScript = document.getElementById('statmetric-jsonld');
    if (existingScript) {
      existingScript.remove();
    }

    if (schemas.length > 0) {
      const script = document.createElement('script');
      script.id = 'statmetric-jsonld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
      document.head.appendChild(script);
    }

    return () => {
      const scriptToRemove = document.getElementById('statmetric-jsonld');
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [title, description, path, breadcrumbs, schemaType, faqItems, noIndex]);

  return null;
}
