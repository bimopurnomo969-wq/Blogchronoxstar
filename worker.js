// SEO di server + 404 asli. File statis lain dilayani langsung oleh Cloudflare.
const SITE = 'https://chronoxstar-dev.my.id', NAME = 'ChronoxStar Blog';
const SB = 'https://mlxwaxjkwmitpgzqshie.supabase.co', KEY = 'sb_publishable_mCBzyoMNTLcXJ_9LvI-ZVQ_PzvVVtW6';
const HOME = { title: `${NAME}: esai, berita, dan gagasan`, desc: 'ChronoxStar Blog: ruang esai, berita, dan gagasan dari berbagai bidang. Baca, diskusikan, dan kirim tulisanmu.' };
const PRIVATE = new Set(['login', 'kirim', 'admin', 'saya', 'verifikasi', 'sandi', 'tersimpan']), INFO = new Set(['tentang', 'privasi', 'kontak', 'ketentuan']);
const ok = s => /^[a-z0-9-]{1,80}$/.test(s);
const esc = s => String(s ?? '').replace(/[<>&"']/g, c => `&#${c.charCodeAt(0)};`);
const HEAD = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "frame-ancestors 'none'",
  'Referrer-Policy': 'strict-origin-when-cross-origin', 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'Cross-Origin-Opener-Policy': 'same-origin'
};
// null = Supabase bermasalah (jangan dianggap 404)
async function get(env, q) {
  try {
    const r = await fetch(`${env.SB_URL || SB}/rest/v1/${q}`, { headers: { apikey: KEY } });
    return r.ok ? await r.json() : null;
  } catch (e) { return null; }
}
const live = () => `status=eq.published&or=(published_at.is.null,published_at.lte.${new Date().toISOString()})&order=published_at.desc`;
const LIST = 'posts?select=title,slug,excerpt,published_at,updated_at,categories!inner(slug,name)';
const href = p => `/${p.categories.slug}/${p.slug}`;
const list = ps => `<ul>${ps.map(p => `<li><a href="${esc(href(p))}">${esc(p.title)}</a><p>${esc(p.excerpt)}</p></li>`).join('')}</ul>`;
const text = md => String(md || '').replace(/!\[[^\]]*\]\([^)]*\)|\{\{youtube:[\w-]+\}\}/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`>]/g, '');
const prose = md => text(md).split(/\n{2,}/).map(b => b.trim()).filter(Boolean).map(b => /^#+\s/.test(b) ? `<h2>${esc(b.replace(/^#+\s*/, ''))}</h2>` : `<p>${esc(b.replace(/^#+\s*/gm, ''))}</p>`).join('');

async function rss(env, req) {
  const ps = await get(env, `${LIST}&${live()}&limit=30`);
  if (!ps) return env.ASSETS.fetch(req);
  const items = ps.map(p => `<item><title>${esc(p.title)}</title><link>${esc(SITE + href(p))}</link><guid>${esc(SITE + href(p))}</guid><pubDate>${new Date(p.published_at || p.updated_at || 0).toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${NAME}</title><link>${SITE}/</link><description>${esc(HOME.desc)}</description><language>id</language>${items}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}

async function sitemap(env, req) {
  const all = [];
  for (let off = 0; off < 2000; off += 100) {
    const r = await get(env, `${LIST}&${live()}&limit=100&offset=${off}`);
    if (!r) return env.ASSETS.fetch(req);
    all.push(...r); if (r.length < 100) break;
  }
  const urls = [['/'], ['/tentang'], ['/privasi'], ['/kontak'], ['/ketentuan'], ...[...new Set(all.map(p => '/' + p.categories.slug))].map(c => [c]), ...all.map(p => [href(p), (p.updated_at || p.published_at || '').slice(0, 10)])];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(([u, d]) => `<url><loc>${esc(SITE + u)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}

// Kembalikan { status, meta, main } untuk sebuah alamat
async function resolve(env, seg) {
  const [a = '', b] = seg;
  if (!seg.length) {
    const ps = await get(env, `${LIST}&${live()}&limit=30`);
    return { status: 200, meta: HOME, main: ps && `<h1>${NAME}</h1><p>${esc(HOME.desc)}</p>${list(ps)}` };
  }
  if ((seg.length === 1 && PRIVATE.has(a)) || (seg.length === 2 && a === 'kirim' && /^[0-9a-f-]{36}$/.test(b))) return { status: 200, noindex: true };
  if (seg.length === 1 && INFO.has(a)) {
    let P = { title: 'Tentang', desc: 'Tujuan ChronoxStar Blog dan cara menghubungi pembuatnya.', blocks: [['p', 'ChronoxStar Blog adalah ruang terbuka untuk esai, berita, dan gagasan. Artikel member ditinjau admin sebelum terbit.']] };
    if (a !== 'tentang') P = (await (await env.ASSETS.fetch(SITE + '/pages.json')).json())[a];
    const main = `<h1>${esc(P.title)}</h1>` + P.blocks.map(([t, v]) => t === 'h2' ? `<h2>${esc(v)}</h2>` : t === 'p' ? `<p>${esc(v)}</p>` : t === 'ul' ? `<ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '').join('');
    return { status: 200, meta: { title: `${P.title} | ${NAME}`, desc: P.desc }, main };
  }
  if (seg.length === 2 && a === 'penulis' && /^[0-9a-f-]{36}$/.test(b)) {
    const u = await get(env, `profiles?select=name,bio&id=eq.${b}`);
    if (!u) return { status: 200 };
    return u.length ? { status: 200, meta: { title: `${u[0].name} | ${NAME}`, desc: u[0].bio || `Tulisan ${u[0].name} di ${NAME}.` } } : { status: 404 };
  }
  if (seg.length === 2 && a === 'tag' && ok(b)) {
    const r = await get(env, `posts?select=slug&tags=cs.{${b}}&${live()}&limit=1`);
    if (!r) return { status: 200 };
    return r.length ? { status: 200, meta: { title: `#${b} | ${NAME}`, desc: `Artikel bertag ${b} di ${NAME}.` } } : { status: 404 };
  }
  if (seg.length === 1 && ok(a)) {
    const c = await get(env, `categories?select=name&slug=eq.${a}&limit=1`);
    if (!c) return { status: 200 };
    if (!c.length) return { status: 404 };
    const ps = await get(env, `${LIST}&${live()}&categories.slug=eq.${a}&limit=30`) || [];
    return { status: 200, noindex: !ps.length, meta: { title: `${c[0].name} | ${NAME}`, desc: `Artikel kategori ${c[0].name} di ${NAME}.` }, main: `<h1>${esc(c[0].name)}</h1>${list(ps)}` };
  }
  if (seg.length === 2 && ok(a) && ok(b)) {
    const r = await get(env, `posts?select=title,excerpt,body,image_url,meta_description,license,published_at,updated_at,categories!inner(slug,name),profiles!posts_author_id_fkey(name)&${live()}&slug=eq.${b}&categories.slug=eq.${a}&limit=1`);
    if (!r) return { status: 200 };
    const p = r[0];
    if (!p) return { status: 404 }; // aplikasi tetap dimuat agar penulis bisa pratinjau draf
    const desc = (p.meta_description || p.excerpt || text(p.body).replace(/[#\s]+/g, ' ')).slice(0, 160);
    const image = /^https:\/\//.test(p.image_url || '') ? p.image_url : SITE + '/og.png';
    const author = p.profiles?.name || 'Anonim';
    return {
      status: 200, meta: { title: `${p.title} | ${NAME}`, desc, image, type: 'article' },
      ld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: desc, image: [image], datePublished: p.published_at, dateModified: p.updated_at || p.published_at, inLanguage: 'id', ...(/^cc-/.test(p.license) ? { license: `https://creativecommons.org/licenses/${p.license.slice(3)}/4.0/` } : {}), mainEntityOfPage: SITE + `/${a}/${b}`, author: { '@type': 'Person', name: author }, publisher: { '@type': 'Organization', name: NAME, logo: SITE + '/favicon-512.png' } },
      main: `<article class="art"><h1>${esc(p.title)}</h1><p>${esc(author)}</p><div class="prose">${prose(p.body)}</div></article>`
    };
  }
  return { status: 404, file: '/404' };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/sitemap.xml') return sitemap(env, req);
    if (url.pathname === '/rss.xml') return rss(env, req);
    const seg = url.pathname.replace(/^\/index\.php/, '').split('/').filter(Boolean);
    const clean = '/' + seg.join('/');
    if (clean !== url.pathname) return Response.redirect(url.origin + clean + url.search, 301);
    const d = await resolve(env, seg);
    const res = await env.ASSETS.fetch(new Request(new URL(d.file || '/', url), { method: req.method }));
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(HEAD)) h.set(k, v);
    h.delete('ETag');
    if (d.noindex || d.status === 404) h.set('X-Robots-Tag', 'noindex');
    const out = new Response(res.body, { status: d.status, headers: h });
    if (d.file || d.status !== 200) return out;
    const canon = SITE + clean, attr = (n, v) => ({ element: e => { e.setAttribute(n, v); } });
    const rw = new HTMLRewriter()
      .on('link[rel="canonical"]', attr('href', canon))
      .on('head', { element: e => { e.append(`<meta property="og:url" content="${esc(canon)}">`, { html: true }); } });
    const m = d.meta;
    if (m) {
      rw.on('title', { element: e => { e.setInnerContent(m.title); } })
        .on('meta[name="description"]', attr('content', m.desc))
        .on('meta[property="og:title"]', attr('content', m.title))
        .on('meta[property="og:description"]', attr('content', m.desc))
        .on('meta[property="og:image"]', attr('content', m.image || SITE + '/og.png'))
        .on('meta[property="og:type"]', attr('content', m.type || 'website'));
    }
    if (d.main) rw.on('main#app', { element: e => { e.setInnerContent(d.main, { html: true }); } });
    if (d.ld) rw.on('script#ld', { element: e => { e.setInnerContent(JSON.stringify(d.ld).replace(/</g, '\\u003c'), { html: true }); } });
    return rw.transform(out);
  }
};
