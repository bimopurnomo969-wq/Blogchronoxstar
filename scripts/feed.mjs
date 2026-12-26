// Membuat sitemap.xml, rss.xml, llms.txt, index.html (beranda) dan halaman artikel statis /kategori/slug.html
// Jalankan: SB_URL=... SB_KEY=<anon key> node scripts/feed.mjs   (butuh: npm i marked@12.0.2 sanitize-html@2.13.0)
import { writeFileSync, readFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
const SITE = 'https://chronoxstarblog.my.id', U = process.env.SB_URL, K = process.env.SB_KEY;
const RESERVED = new Set(['login', 'kirim', 'admin', 'saya', 'tentang', 'scripts', 'supabase', 'assets', 'node_modules', 'privasi', 'kontak', 'verifikasi']);
const esc = s => String(s ?? '').replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
const ok = s => /^[a-z0-9-]{1,80}$/.test(s) && !RESERVED.has(s);
const get = async q => {
  const r = await fetch(`${U}/rest/v1/${q}`, { headers: { apikey: K, Authorization: `Bearer ${K}` } });
  const j = await r.json(); if (!Array.isArray(j)) throw new Error('Gagal mengambil data: ' + q.split('?')[0]); return j;
};
const [rows, allCats] = await Promise.all([
  get('posts?select=title,slug,excerpt,body,image_url,image_alt,meta_description,theme,updated_at,published_at,categories(slug,name),profiles!posts_author_id_fkey(name,bio)&status=eq.published&order=published_at.desc&limit=500'),
  get('categories?select=slug,name')]);
const cats = allCats.filter(c => ok(c.slug));
const posts = rows.filter(p => p.categories && ok(p.categories.slug) && /^[a-z0-9-]{3,80}$/.test(p.slug));
const url = p => `${SITE}/${p.categories.slug}/${p.slug}`;
const cover = p => (/^https:\/\/[^\s"'<>]+$/.test(p.image_url || '') ? p.image_url : null);
const fmt = d => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const jsonld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const clean = md => sanitizeHtml(marked.parse(md), {
  allowedTags: ['h1', 'h2', 'h3', 'h4', 'p', 'br', 'hr', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'em', 'strong', 'del', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
  allowedAttributes: { a: ['href', 'title', 'rel'], img: ['src', 'alt'] }, allowedSchemes: ['https', 'mailto'],
  transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer nofollow ugc' }) },
  exclusiveFilter: f => f.tag === 'img' && !(f.attribs.src || '').startsWith('https://')
});

const ytLink = h => h.replace(/<p>\{\{youtube:([A-Za-z0-9_-]{11})\}\}<\/p>/g, '<p><a href="https://www.youtube.com/watch?v=$1" rel="noopener noreferrer">Tonton video di YouTube</a></p>');
const tpl = readFileSync('index.html', 'utf8');
const meta = (n, v) => [new RegExp(`<meta ${n} content="[^"]*">`), () => `<meta ${n} content="${esc(v)}">`];
const page = t => [
  [/<title>[^<]*<\/title>/, () => `<title>${esc(t.title)}</title>`],
  meta('name="description"', t.desc), meta('property="og:title"', t.title), meta('property="og:description"', t.desc),
  meta('property="og:image"', t.image || SITE + '/og.png'), meta('property="og:type"', t.type || 'website'),
  [/<link rel="canonical" href="[^"]*">/, () => `<link rel="canonical" href="${t.canon}">`],
  ...(t.ld ? [[/(<script type="application\/ld\+json" id="ld">)[\s\S]*?(<\/script>)/, (m, a, b) => a + t.ld + b]] : []),
  [/(<main id="app">)[\s\S]*?(<\/main>)/, (m, a, b) => a + t.main + b]
].reduce((h, [re, fn]) => { if (!re.test(h)) throw new Error('Template tidak cocok: ' + re); return h.replace(re, fn); }, tpl);

// beranda
const homeMain = `<h1>ChronoxStar Blog</h1><p>Esai, berita, dan gagasan. Baca, diskusikan, dan kirim tulisanmu.</p><nav>${cats.map(c => `<a href="/${c.slug}">${esc(c.name)}</a>`).join(' ')}</nav><ul>${posts.slice(0, 30).map(p => `<li><a href="/${p.categories.slug}/${p.slug}">${esc(p.title)}</a><p>${esc(p.excerpt)}</p></li>`).join('')}</ul>`;
writeFileSync('index.html', page({ title: 'ChronoxStar Blog', desc: 'ChronoxStar Blog: ruang esai, berita, dan gagasan dari berbagai bidang. Baca, diskusikan, dan kirim tulisanmu.', canon: SITE + '/', main: homeMain }));

// tentang
writeFileSync('tentang.html', page({ title: 'Tentang | ChronoxStar Blog', desc: 'Tujuan ChronoxStar Blog dan cara menghubungi pembuatnya.', canon: SITE + '/tentang',
  main: '<h1>Tentang ChronoxStar Blog</h1><p>ChronoxStar Blog adalah ruang terbuka untuk esai, berita, dan gagasan. Artikel member ditinjau admin sebelum terbit.</p><p>Kontak pembuat: WhatsApp +62 831-8914-1345, Instagram @chronoxstar.</p>' }));

// halaman info (Privasi, Kontak) dari pages.json
const PAGES = JSON.parse(readFileSync('pages.json', 'utf8'));
const blocksHtml = bl => bl.map(([t, v]) => t === 'h2' ? `<h2>${esc(v)}</h2>` : t === 'p' ? `<p>${esc(v)}</p>` : t === 'ul' ? `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : t === 'links' ? `<p>${v.map(([x, h]) => `<a href="${esc(h)}" rel="noopener noreferrer">${esc(x)}</a>`).join('<br>')}</p>` : '').join('');
for (const [k, P] of Object.entries(PAGES)) writeFileSync(`${k}.html`, page({ title: `${P.title} | ChronoxStar Blog`, desc: P.desc, canon: `${SITE}/${k}`, main: `<h1>${esc(P.title)}</h1>${blocksHtml(P.blocks)}` }));

// artikel
const keep = new Set();
for (const p of posts) {
  mkdirSync(p.categories.slug, { recursive: true });
  const f = `${p.categories.slug}/${p.slug}.html`; keep.add(f);
  const desc = (p.meta_description || p.excerpt || p.body.replace(/[#*_>`\[\]!()]/g, '').replace(/\s+/g, ' ')).slice(0, 160), img = cover(p);
  const bioBox = p.profiles?.bio ? `<aside class="author"><strong>Tentang penulis: ${esc(p.profiles.name)}</strong><p>${esc(p.profiles.bio)}</p></aside>` : '';
  const main = `<article class="art t-${['koran', 'majalah', 'catatan'].includes(p.theme) ? p.theme : 'default'}"><p>${esc(p.categories.name)}</p><h1>${esc(p.title)}</h1><p>${esc(p.profiles?.name || 'Anonim')} · <time datetime="${(p.published_at || '').slice(0, 10)}">${fmt(p.published_at)}</time></p>${img ? `<img class="cover" src="${esc(img)}" alt="${esc(p.image_alt || p.title)}" width="1200" height="675">` : ''}<div class="prose">${ytLink(clean(p.body))}</div>${bioBox}</article>`;
  writeFileSync(f, page({ title: `${p.title} | ChronoxStar Blog`, desc, canon: url(p), image: img, type: 'article', main,
    ld: jsonld({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', headline: p.title, description: desc, image: [img || SITE + '/og.png'], datePublished: p.published_at, dateModified: p.updated_at || p.published_at, inLanguage: 'id', mainEntityOfPage: url(p),
        author: { '@type': 'Person', name: p.profiles?.name || 'Anonim', ...(p.profiles?.bio ? { description: p.profiles.bio } : {}) }, publisher: { '@id': SITE + '/#org' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Beranda', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: p.categories.name, item: `${SITE}/${p.categories.slug}` }, { '@type': 'ListItem', position: 3, name: p.title, item: url(p) }] },
      { '@type': 'Organization', '@id': SITE + '/#org', name: 'ChronoxStar Blog', url: SITE + '/', logo: SITE + '/favicon-512.png' }] }) }));
}
for (const c of cats) if (existsSync(c.slug)) for (const f of readdirSync(c.slug)) if (f.endsWith('.html') && !keep.has(`${c.slug}/${f}`)) unlinkSync(`${c.slug}/${f}`);

// sitemap, RSS, llms.txt
const today = new Date().toISOString().slice(0, 10);
const urls = [[SITE + '/', today], [SITE + '/tentang', ''], [SITE + '/privasi', ''], [SITE + '/kontak', ''], ...cats.map(c => [`${SITE}/${c.slug}`, '']), ...posts.map(p => [url(p), (p.updated_at || p.published_at || '').slice(0, 10)])];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([l, d]) => `<url><loc>${esc(l)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
const items = posts.slice(0, 30).map(p => `<item><title>${esc(p.title)}</title><link>${esc(url(p))}</link><guid>${esc(url(p))}</guid><pubDate>${new Date(p.published_at).toUTCString()}</pubDate><category>${esc(p.categories.name)}</category><description>${esc(p.excerpt)}</description></item>`).join('');
writeFileSync('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>ChronoxStar Blog</title><link>${SITE}/</link><description>Esai, berita, dan gagasan.</description><language>id</language>${items}</channel></rss>\n`);
writeFileSync('llms.txt', `# ChronoxStar Blog\n\n> Ruang terbuka untuk esai, berita, dan gagasan (bahasa Indonesia). Artikel member ditinjau admin sebelum terbit.\n\n## Halaman\n- [Beranda](${SITE}/)\n- [Tentang](${SITE}/tentang)\n- [RSS](${SITE}/rss.xml)\n\n## Artikel terbaru\n${posts.slice(0, 50).map(p => `- [${p.title.replace(/[\[\]\n]/g, ' ')}](${url(p)}): ${(p.excerpt || '').replace(/\s+/g, ' ')}`).join('\n')}\n`);
console.log(posts.length, 'artikel statis,', urls.length, 'URL sitemap');
