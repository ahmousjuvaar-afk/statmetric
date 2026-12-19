import fs from 'node:fs';
import path from 'node:path';
import { CALCULATOR_CATALOG, CATEGORY_HUBS } from '../src/data/calculators';

const CANONICAL_ORIGIN = 'https://statmetric.org';
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

interface RouteSnapshot {
  routePath: string;
  outFileRelative: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  extraHtml?: string;
  schemaType: 'WebSite' | 'CollectionPage' | 'WebApplication' | 'Article' | 'WebPage';
  breadcrumbs?: { name: string; path: string }[];
  noIndex?: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function withBrandSuffix(rawTitle: string): string {
  const cleaned = rawTitle.replace(/\s*\|\s*StatMetric\s*$/i, '').trim();
  return cleaned.includes('StatMetric') ? cleaned : `${cleaned} | StatMetric`;
}

function buildSnapshotList(): RouteSnapshot[] {
  const snapshots: RouteSnapshot[] = [];

  // 1. Homepage
  snapshots.push({
    routePath: '/',
    outFileRelative: 'index.html',
    title: 'StatMetric — Calculate. Understand. Make Better Decisions.',
    description:
      'Free, client-side quantitative platform with 29 verified calculators for statistics, research, probability, finance, health, mathematics, and education.',
    h1: 'Free Calculators for Statistics, Research, Finance, Math & Health',
    lead: 'Calculate. Understand. Make Better Decisions. 29 mathematically verified, zero-login calculators with step-by-step derivations, plots, and CSV exports.',
    extraHtml: `<ul>${CATEGORY_HUBS.map(
      (h) => `<li><a href="${h.path}">${escapeHtml(h.category)} — ${escapeHtml(h.shortDesc)}</a></li>`
    ).join('')}</ul>`,
    schemaType: 'WebSite',
  });

  // 2. Main Directory
  snapshots.push({
    routePath: '/calculators',
    outFileRelative: 'calculators/index.html',
    title: 'Calculators Directory — All 29 Quantitative, Finance, Health & Research Tools | StatMetric',
    description:
      'Complete directory of 29 free client-side calculators across Research, Statistics, Probability, Mathematics, Finance, Health, Education, Converters, and Date & Time.',
    h1: 'Calculators Directory',
    lead: 'Explore all 29 peer-reviewed quantitative calculators organized across 9 subject categories.',
    extraHtml: `<ul>${CALCULATOR_CATALOG.map(
      (c) => `<li><a href="${c.path}">${escapeHtml(c.name)} (${escapeHtml(c.category)})</a> — ${escapeHtml(c.description)}</li>`
    ).join('')}</ul>`,
    schemaType: 'CollectionPage',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Calculators', path: '/calculators' },
    ],
  });

  // 3. 9 Category Hubs
  for (const hub of CATEGORY_HUBS) {
    const toolsInCat = CALCULATOR_CATALOG.filter((c) => c.category === hub.category);
    snapshots.push({
      routePath: hub.path,
      outFileRelative: `${hub.path.slice(1)}/index.html`,
      title: `${hub.seoTitle} | StatMetric`,
      description: hub.seoDescription,
      h1: hub.h1,
      lead: hub.intro,
      extraHtml: `<ul>${toolsInCat.map(
        (c) => `<li><a href="${c.path}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`
      ).join('')}</ul>`,
      schemaType: 'CollectionPage',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Calculators', path: '/calculators' },
        { name: hub.category, path: hub.path },
      ],
    });
  }

  // 4. All 29 Calculator Pages
  for (const tool of CALCULATOR_CATALOG) {
    const catSlug = CATEGORY_HUBS.find((h) => h.category === tool.category)?.slug ?? 'calculators';
    const catPath = `/calculators/${catSlug}`;
    snapshots.push({
      routePath: tool.path,
      outFileRelative: `${tool.path.slice(1)}/index.html`,
      title: withBrandSuffix(tool.seoTitle),
      description: tool.seoDescription,
      h1: tool.name,
      lead: tool.description,
      extraHtml: `<p><strong>Inputs:</strong> ${escapeHtml(tool.inputs)}</p><p><strong>Outputs:</strong> ${escapeHtml(
        tool.outputs
      )}</p><p><strong>Formula:</strong> <code>${escapeHtml(tool.formula)}</code></p>`,
      schemaType: 'WebApplication',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Calculators', path: '/calculators' },
        { name: tool.category, path: catPath },
        { name: tool.name, path: tool.path },
      ],
    });
  }

  // 5. Guides & Static Editorial Pages
  const editorialRoutes: RouteSnapshot[] = [
    {
      routePath: '/guides',
      outFileRelative: 'guides/index.html',
      title: 'Statistical Research Guides & Reference Articles | StatMetric',
      description:
        "Clear, authoritative statistical guides explaining p-values, degrees of freedom, Bessel's correction, and Gaussian bell curves without unnecessary jargon.",
      h1: 'Statistical Research Guides',
      lead: 'Rigorous educational guides explaining experimental statistics, estimation bias, and normal distributions.',
      schemaType: 'CollectionPage',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
      ],
    },
    {
      routePath: '/guides/what-is-a-p-value',
      outFileRelative: 'guides/what-is-a-p-value/index.html',
      title: 'What Is a P-Value (And What It Isn’t)? — Complete Guide | StatMetric',
      description:
        'A clear, mathematically sound guide explaining what p-values mean in hypothesis testing, common statistical fallacies, and APA reporting rules.',
      h1: "What Is a P-Value (And What It Isn't)?",
      lead: 'P-value formal definition, cardinal misconceptions, effect size pairing, and APA 7th reporting best practices.',
      schemaType: 'Article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'What Is a P-Value?', path: '/guides/what-is-a-p-value' },
      ],
    },
    {
      routePath: '/guides/sample-vs-population',
      outFileRelative: 'guides/sample-vs-population/index.html',
      title: "Sample vs. Population Standard Deviation & Bessel's Correction | StatMetric",
      description:
        "Comprehensive guide explaining why sample standard deviation divides by n - 1 (Bessel's correction) instead of N, and how degrees of freedom prevent bias.",
      h1: "Sample vs. Population Standard Deviation: Understanding Bessel's Correction",
      lead: 'Conceptual and mathematical breakdown of estimation bias, degrees of freedom, and sample variance.',
      schemaType: 'Article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Sample vs Population', path: '/guides/sample-vs-population' },
      ],
    },
    {
      routePath: '/guides/normal-distribution-guide',
      outFileRelative: 'guides/normal-distribution-guide/index.html',
      title: 'Understanding the Gaussian Normal Distribution & The Empirical Rule | StatMetric',
      description:
        'Learn how the normal distribution bell curve works, how to standardize raw scores into z-scores, and how the 68-95-99.7 empirical rule applies.',
      h1: 'Understanding the Gaussian Normal Distribution',
      lead: 'The 68–95–99.7 empirical rule, z-score standardization, and bell curve tail interpretation.',
      schemaType: 'Article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Normal Distribution Guide', path: '/guides/normal-distribution-guide' },
      ],
    },
    {
      routePath: '/guides/confidence-interval-guide',
      outFileRelative: 'guides/confidence-interval-guide/index.html',
      title: 'How to Calculate & Interpret a Confidence Interval — Guide | StatMetric',
      description:
        "Step-by-step guide to calculating exact Student's t and Z confidence intervals with worked examples, assumptions, and proper frequentist interpretation.",
      h1: 'How to Calculate & Interpret a Confidence Interval',
      lead: 'Worked exact Student’s t interval derivation, margin of error, and long-run frequentist interpretation.',
      schemaType: 'Article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Confidence Intervals', path: '/guides/confidence-interval-guide' },
      ],
    },
    {
      routePath: '/guides/sample-size-guide',
      outFileRelative: 'guides/sample-size-guide/index.html',
      title: 'How to Determine Sample Size & Statistical Power — Guide | StatMetric',
      description:
        "Plan reliable studies and surveys: balance significance level (alpha), statistical power (1 - beta), effect size (Cohen's d), and finite population correction.",
      h1: 'How to Determine Sample Size & Statistical Power',
      lead: 'A priori experimental power planning and survey margin-of-error sample size formulas.',
      schemaType: 'Article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Sample Size & Power', path: '/guides/sample-size-guide' },
      ],
    },
    {
      routePath: '/guides/odds-ratio-vs-risk-ratio',
      outFileRelative: 'guides/odds-ratio-vs-risk-ratio/index.html',
      title: 'Odds Ratio vs. Risk Ratio Explained (With Worked 2×2 Example) | StatMetric',
      description:
        "Clear breakdown of Odds Ratio (OR) vs. Relative Risk (RR), Woolf confidence intervals, the rare-disease assumption, and Fisher's Exact test.",
      h1: 'Understanding Odds Ratios vs. Risk Ratios',
      lead: 'Exact 2×2 cohort formulas, worked numerical example, and when to report OR, RR, or Fisher’s Exact p.',
      schemaType: 'Article',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Guides', path: '/guides' },
        { name: 'Odds Ratio vs. Risk Ratio', path: '/guides/odds-ratio-vs-risk-ratio' },
      ],
    },
    {
      routePath: '/about',
      outFileRelative: 'about/index.html',
      title: 'About StatMetric — Mathematical Rigor & Platform Principles',
      description:
        "Learn about StatMetric's mission to provide free, mathematically verified, client-side statistical utilities for researchers, students, and analysts.",
      h1: 'About StatMetric',
      lead: 'Peer-reviewed numerical precision and client-side privacy for mathematics, statistics, research, finance, and health.',
      schemaType: 'WebPage',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ],
    },
    {
      routePath: '/privacy',
      outFileRelative: 'privacy/index.html',
      title: 'Privacy Policy — 100% Client-Side Computation | StatMetric',
      description:
        'StatMetric privacy commitments: client-side computation, zero storage of user datasets, Microsoft Clarity analytics disclosure, and Google AdSense notice.',
      h1: 'Privacy Policy',
      lead: 'How StatMetric protects user privacy with browser-local quantitative computations.',
      schemaType: 'WebPage',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Privacy Policy', path: '/privacy' },
      ],
    },
    {
      routePath: '/terms',
      outFileRelative: 'terms/index.html',
      title: 'Terms of Use & Statistical Disclaimer | StatMetric',
      description:
        'Terms of service, educational usage guidelines, and formal statistical calculation disclaimer for StatMetric.',
      h1: 'Terms of Use',
      lead: 'Educational scope, limitation of liability, and verification guidelines for StatMetric tools.',
      schemaType: 'WebPage',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Terms of Use', path: '/terms' },
      ],
    },
    // Genuine 404 fallback page (noindex, nofollow, no canonical)
    {
      routePath: '/404',
      outFileRelative: '404.html',
      title: 'Page Not Found | StatMetric',
      description:
        'The requested page could not be found. Browse StatMetric calculators across Statistics, Research, Probability, Finance, Health, and Math.',
      h1: 'Page Not Found',
      lead: 'The URL requested does not exist on StatMetric. Explore our full quantitative directory at /calculators.',
      schemaType: 'WebPage',
      noIndex: true,
    },
  ];

  return [...snapshots, ...editorialRoutes];
}

function buildJsonLd(snap: RouteSnapshot): string {
  if (snap.noIndex) return '';
  const canonicalUrl = `${CANONICAL_ORIGIN}${snap.routePath}`;
  const schemas: Record<string, unknown>[] = [];
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'StatMetric',
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/favicon.svg`,
    description: 'Open quantitative computing & research toolkit.',
  };

  if (snap.schemaType === 'WebSite') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'StatMetric',
      url: `${CANONICAL_ORIGIN}/`,
      description: snap.description,
      inLanguage: 'en',
      publisher: orgSchema,
    });
    schemas.push(orgSchema);
  } else if (snap.schemaType === 'WebApplication') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: snap.title.replace(/ \| StatMetric.*$/, ''),
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'All',
      url: canonicalUrl,
      description: snap.description,
      inLanguage: 'en',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: orgSchema,
    });
  } else if (snap.schemaType === 'Article') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: snap.title.replace(/ \| StatMetric.*$/, ''),
      description: snap.description,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      publisher: orgSchema,
      inLanguage: 'en',
    });
  } else {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': snap.schemaType,
      name: snap.title.replace(/ \| StatMetric.*$/, ''),
      url: canonicalUrl,
      description: snap.description,
      inLanguage: 'en',
      isPartOf: {
        '@type': 'WebSite',
        name: 'StatMetric',
        url: `${CANONICAL_ORIGIN}/`,
      },
    });
  }

  if (snap.breadcrumbs && snap.breadcrumbs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: snap.breadcrumbs.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.name,
        item: `${CANONICAL_ORIGIN}${c.path}`,
      })),
    });
  }

  return `<script id="statmetric-jsonld" type="application/ld+json">${JSON.stringify(
    schemas.length === 1 ? schemas[0] : schemas
  )}</script>`;
}

function renderStaticHtml(templateHtml: string, snap: RouteSnapshot): string {
  const canonicalUrl = `${CANONICAL_ORIGIN}${snap.routePath}`;
  const robotsValue = snap.noIndex ? 'noindex, nofollow' : 'index, follow';
  const canonicalTag = snap.noIndex ? '' : `\n    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  const ogUrlTag = snap.noIndex ? '' : `\n    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`;
  const jsonLdTag = buildJsonLd(snap);

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(snap.title)}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(snap.description)}" />`
  );

  // Replace meta robots
  html = html.replace(
    /<meta name="robots" content="[^"]*"\s*\/?>/,
    `<meta name="robots" content="${robotsValue}" />`
  );

  // Replace OG and Twitter metadata anchored cleanly to https://statmetric.org
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeHtml(snap.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeHtml(snap.description)}" />`
  );
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${snap.schemaType === 'Article' ? 'article' : 'website'}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${CANONICAL_ORIGIN}/og-image.svg" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeHtml(snap.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeHtml(snap.description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${CANONICAL_ORIGIN}/og-image.svg" />`
  );

  // Strip any existing canonical, og:url, or statmetric-jsonld so prerendering is strictly idempotent
  html = html.replace(/\s*<link rel="canonical"[^>]*\/?>/gi, '');
  html = html.replace(/\s*<meta property="og:url"[^>]*\/?>/gi, '');
  html = html.replace(/\s*<script id="statmetric-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');

  // Inject canonical, og:url, and static JSON-LD right before </head>
  html = html.replace(
    '</head>',
    `${canonicalTag}${ogUrlTag}${jsonLdTag ? `\n    ${jsonLdTag}` : ''}\n  </head>`
  );

  // Inject meaningful non-empty semantic fallback content inside #root for crawlers without JS
  // (React replaces #root immediately on client mount)
  const fallbackMain = `<div id="root"><main class="max-w-4xl mx-auto px-4 py-12 font-sans text-slate-900"><h1>${escapeHtml(
    snap.h1
  )}</h1><p>${escapeHtml(snap.lead)}</p>${snap.extraHtml ?? ''}<nav aria-label="Primary"><a href="/">Home</a> · <a href="/calculators">Calculators Directory</a> · <a href="/guides">Research Guides</a> · <a href="/about">About</a></nav></main></div>`;
  html = html.replace(/<div id="root">[\s\S]*?<\/div>/, fallbackMain);

  return html;
}

function main() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    throw new Error(`Missing built entry ${BASE_HTML_PATH}. Run "vite build" first.`);
  }
  const templateHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');
  const snapshots = buildSnapshotList();

  for (const snap of snapshots) {
    const outPath = path.join(DIST_DIR, snap.outFileRelative);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const rendered = renderStaticHtml(templateHtml, snap);
    fs.writeFileSync(outPath, rendered, 'utf8');
  }

  console.log(`Prerendered ${snapshots.length} static route HTML files cleanly into dist/.`);
}

main();
