
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const pages = {
  '/': ['A new shape of sound', 'Discover ODDLY, an audio design brand, and explore Object 001, a portable speaker concept in Signal Orange.'],
  '/objects': ['Objects', 'Explore the ODDLY collection, starting with Object 001, a portable speaker concept.'],
  '/objects/object-001': ['Object 001 portable speaker concept', 'Rotate Object 001 in 360 degrees and explore its perforated aluminium grille, frosted glass and exploded V4 assembly.'],
  '/sound-lab': ['Sound Lab', 'Listen to the ODDLY signature and explore its waveform by changing the playback pitch.'],
  '/process': ['Design process', 'Follow Object 001 from the rounded shell to the V4 grille, assembly and studio renders.'],
  '/about': ['About ODDLY', 'ODDLY designs audio objects with colour, character and a shape of their own.'],
  '/contact': ['Contact ODDLY', 'Contact ODDLY about Object 001, the design process or working together.'],
  '/bag': ['Bag', 'Review the ODDLY objects saved in your browser.'],
  '/checkout': ['Launch updates', 'Request news about the availability and launch of Object 001.'],
};
const site = process.env.ODDLY_SITE_URL ? new URL(process.env.ODDLY_SITE_URL.replace(/\/?$/, '/')) : null;
const template = await readFile('dist/index.html', 'utf8');
const escape = value => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const absolute = path => new URL(path.replace(/^\//, ''), site).href;
const indexable = path => !['/bag', '/checkout', '/404'].includes(path);
for (const [path, [name, description]] of Object.entries({...pages, '/404': ['Page not found', 'Return to the ODDLY homepage or explore Object 001.']})) {
  const title = name + ' | ODDLY®';
  const product = path === '/objects/object-001';
  const canonical = site && indexable(path) ? absolute(path === '/' ? '/' : path + '/') : null;
  const head = [
    '<title>' + escape(title) + '</title>',
    '<meta name="description" content="' + escape(description) + '">',
    '<meta name="robots" content="' + (canonical ? 'index, follow' : 'noindex, follow') + '">',
    ...Object.entries({'og:title':title,'og:description':description,'og:type':'website','og:site_name':'ODDLY','og:locale':'en_US'}).map(([key,value]) => '<meta property="' + key + '" content="' + escape(value) + '">'),
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + escape(title) + '">',
    '<meta name="twitter:description" content="' + escape(description) + '">',
  ];
  if (canonical) {
    const image = absolute('images/object-001/social.jpg');
    head.push('<link rel="canonical" href="' + escape(canonical) + '">', '<meta property="og:url" content="' + escape(canonical) + '">', '<meta property="og:image" content="' + escape(image) + '">', '<meta name="twitter:image" content="' + escape(image) + '">', '<meta property="og:image:alt" content="Orange ODDLY Object 001 speaker concept">');
    const brand = {'@type':'Organization', name:'ODDLY', url:site.href, logo:absolute('favicon_512.png')};
    const schema = product ? {'@type':'Product', name:'Object 001', description, image, brand, url:canonical} : {'@type':path==='/'?'WebSite':'WebPage', name:title, description, url:canonical, publisher:brand};
    head.push('<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org',...schema}).replace(/</g,'\\u003c') + '</script>');
  }
  const folder = path === '/' || path === '/404' ? 'dist' : 'dist' + path;
  await mkdir(folder, {recursive:true});
  await writeFile(folder + (path === '/404' ? '/404.html' : '/index.html'), template.replace(/<meta\s+name="description"[\s\S]*?\/>\s*<title>[^<]*<\/title>/, head.join('\n    ')).replace('</body>', '<noscript><main><h1>' + escape(name) + '</h1><p>' + escape(description) + '</p></main></noscript></body>'));
}
if (site) {
  const urls = Object.keys(pages).filter(indexable).map(path => '<url><loc>' + escape(absolute(path === '/' ? '/' : path + '/')) + '</loc></url>');
  await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>\n');
}
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + absolute('sitemap.xml') + '\n' : ''));
