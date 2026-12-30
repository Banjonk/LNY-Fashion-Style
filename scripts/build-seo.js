// scripts/build-seo.js - Auto Generate Sitemap & JSON-LD Schema for LNY-Fashion-Style
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE_URL = 'https://banjonk.github.io/LNY-Fashion-Style';
const AFFILIATES_JSON = path.join(ROOT, 'database', 'affiliates.json');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const INDEX_PATH = path.join(ROOT, 'index.html');

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function buildSitemap() {
  const today = todayISO();
  const pages = [
    { loc: `${SITE_URL}/`, priority: '1.0', freq: 'daily' },
    { loc: `${SITE_URL}/about.html`, priority: '0.6', freq: 'monthly' },
    { loc: `${SITE_URL}/privacy.html`, priority: '0.5', freq: 'monthly' },
    { loc: `${SITE_URL}/terms.html`, priority: '0.5', freq: 'monthly' }
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url>
    <loc>${p.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.freq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>\n`;

  fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
  console.log(`✅ อัปเดต sitemap.xml เรียบร้อย (${today})`);
}

function injectJsonLd() {
  if (!fs.existsSync(INDEX_PATH) || !fs.existsSync(AFFILIATES_JSON)) return;

  const products = JSON.parse(fs.readFileSync(AFFILIATES_JSON, 'utf8'));
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'LNY-Fashion-Style — รวมแบรนด์แฟชั่น ความงาม สุขภาพ และกีฬา',
    url: `${SITE_URL}/`,
    numberOfItems: products.length,
    itemListElement: products.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      description: item.highlight || item.desc,
      url: item.url
    }))
  };

  let html = fs.readFileSync(INDEX_PATH, 'utf8');
  const scriptBlock = `<!-- SEO-SCHEMA-START -->\n  <script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n  </script>\n  <!-- SEO-SCHEMA-END -->`;

  if (html.includes('<!-- SEO-SCHEMA-START -->')) {
    html = html.replace(/<!-- SEO-SCHEMA-START -->[\s\S]*?<!-- SEO-SCHEMA-END -->/, scriptBlock);
  } else {
    html = html.replace('</head>', `  ${scriptBlock}\n</head>`);
  }

  fs.writeFileSync(INDEX_PATH, html, 'utf8');
  console.log(`✅ ฝัง JSON-LD Schema (${products.length} แบรนด์) ลง index.html เรียบร้อย`);
}

buildSitemap();
injectJsonLd();