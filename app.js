// Sembunyikan tampilan cadangan sampai aplikasi mulai menggambar halaman.
{ const m = document.getElementById('app'); new MutationObserver((_, o) => { m.classList.remove('boot'); o.disconnect(); }).observe(m, { childList: true }); }
'use strict';
// ISI 3 NILAI INI (hanya anon key, JANGAN service_role)
const SB_URL = 'https://mlxwaxjkwmitpgzqshie.supabase.co', SB_KEY = 'sb_publishable_mCBzyoMNTLcXJ_9LvI-ZVQ_PzvVVtW6', TS_KEY = '0x4AAAAAAHDweI-1L81KfnoX';
const SITE = 'https://chronoxstar-dev.my.id';
const cpath = () => location.pathname.replace(/^\/index\.php/, '').replace(/(.)\/$/, '$1') || '/';
const SIGNUP = /type=signup/.test(location.hash); // dibaca sebelum Supabase membersihkan alamat
const sb = supabase.createClient(SB_URL, SB_KEY);
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const link = (x, h, c) => { const a = el('a', c, x); a.href = h; a.dataset.l = 1; return a; };
const fmt = d => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const LIC = { arr: 'Hak cipta dilindungi', 'cc-by': 'CC BY 4.0', 'cc-by-sa': 'CC BY-SA 4.0', 'cc-by-nc': 'CC BY-NC 4.0', 'cc-by-nc-sa': 'CC BY-NC-SA 4.0', 'cc-by-nd': 'CC BY-ND 4.0', 'cc-by-nc-nd': 'CC BY-NC-ND 4.0' };
const licUrl = k => k && k !== 'arr' && LIC[k] ? `https://creativecommons.org/licenses/${k.slice(3)}/4.0/` : null;
const saved = () => { try { const v = JSON.parse(localStorage.getItem('saved')); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
const okImg = u => { try { return typeof u === 'string' && new URL(u).protocol === 'https:'; } catch (e) { return false; } };
const okSeg = s => /^[a-z0-9-]{1,80}$/.test(s);
const app = $('#app');
let me = null, cats = [], conf = {};
const SKINS = [['classic', 'Klasik'], ['manga', 'Manga'], ['brutal', 'Neo-Brutal']];
const setSkin = k => {
  const h = document.documentElement; h.dataset.skin = k; h.toggleAttribute('data-bold', k !== 'classic');
  try { localStorage.setItem('skin', k); } catch (e) { }
  document.querySelectorAll('.skin .btn').forEach(b => b.classList.toggle('on', b.dataset.k === k));
};
function skinBox() {
  const d = el('div', 'skin'); d.append(el('p', 'muted', 'Tampilan situs'));
  SKINS.forEach(([k, t]) => { const b = el('button', 'btn out', t); b.dataset.k = k; b.type = 'button'; b.onclick = () => setSkin(k); d.append(b, ' '); });
  return d;
}

DOMPurify.addHook('afterSanitizeAttributes', n => {
  if (n.tagName === 'A') { n.setAttribute('rel', 'noopener noreferrer nofollow ugc'); n.setAttribute('target', '_blank'); }
});
const clean = md => DOMPurify.sanitize(marked.parse(md, { mangle: false, headerIds: false }),
  { ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'p', 'br', 'hr', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'em', 'strong', 'del', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td'], ALLOWED_ATTR: ['href', 'title', 'src', 'alt'], ALLOW_DATA_ATTR: false, ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|#|\/)/i });

let rid = 0;
const guard = fn => { let b = false; return async (...a) => { if (b) return; b = true; try { return await fn(...a); } finally { b = false; } }; };
const onSubmit = fn => { const g = guard(fn); return ev => { ev.preventDefault(); return g(ev); }; };
const embed = h => h.replace(/<p>\{\{youtube:([A-Za-z0-9_-]{11})\}\}<\/p>/g, '<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/$1" title="Video YouTube" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>');
const errTxt = e => (me && me.role === 'admin' ? (e.code ? e.code + ': ' : '') + String(e.message || '').slice(0, 120) : (e.code ? 'kode ' + e.code : ''));
const clearDrafts = () => { try { Object.keys(localStorage).filter(k => k.startsWith('draft:')).forEach(k => localStorage.removeItem(k)); } catch (e) { } };
const imgPaths = p => { const out = new Set(), re = new RegExp(SB_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/storage/v1/object/public/covers/([A-Za-z0-9_./-]+)', 'g'); for (const t of [p.image_url || '', p.body || '']) { let m; while ((m = re.exec(t))) out.add(m[1]); } return [...out]; };
const delPost = async id => { const { data } = await sb.from('posts').select('body,image_url').eq('id', id).maybeSingle(); const { error } = await sb.from('posts').delete().eq('id', id); if (!error && data) { const ps = imgPaths(data); if (ps.length) { try { await sb.storage.from('covers').remove(ps); } catch (e) { } } } return { error }; };
const vid = () => { try { let v = localStorage.getItem('vid'); if (!v) { v = crypto.randomUUID(); localStorage.setItem('vid', v); } return v; } catch (e) { return ''; } };
const go = p => { if (p === location.pathname + location.search) return; history.pushState(null, '', p); route(); };
async function loadCats() {
  let q = await sb.from('categories').select('id,slug,name,sort').order('sort').order('name');
  if (q.error) q = await sb.from('categories').select('id,slug,name').order('name');
  cats = q.data || [];
}
async function loadConf() {
  const { data } = await sb.from('site_settings').select('key,value');
  conf = Object.fromEntries((data || []).map(x => { let v = x.value; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = {}; } } return [x.key, v && typeof v === 'object' ? v : {}]; }));
  const a = $('#ann'), t = conf.announcement && conf.announcement.on && conf.announcement.text;
  a.hidden = !t; a.textContent = t || '';
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-l]');
  if (a) { e.preventDefault(); $('#menu').hidden = true; go(a.getAttribute('href')); }
});
$('#burger').onclick = () => { const m = $('#menu'); m.hidden = !m.hidden; };
addEventListener('popstate', route);

function noidx() { $('meta[name=robots]').setAttribute('content', 'noindex,nofollow'); }
function seo(t, d, img, ld) {
  document.title = t === 'Beranda' ? 'ChronoxStar Blog: esai, berita, dan gagasan' : t + ' | ChronoxStar Blog';
  $('meta[name=robots]').setAttribute('content', 'index,follow');
  const set = (s, a, v) => { const m = $(s); if (m) m.setAttribute(a, v); };
  set('meta[name=description]', 'content', d);
  set('link[rel=canonical]', 'href', SITE + cpath());
  set('meta[property="og:title"]', 'content', t);
  set('meta[property="og:description"]', 'content', d);
  set('meta[property="og:image"]', 'content', img || SITE + '/og.png');
  $('#ld').textContent = JSON.stringify(ld || { '@context': 'https://schema.org', '@type': 'WebSite', name: 'ChronoxStar Blog', url: SITE + '/' });
}

async function who() {
  const { data: { session } } = await sb.auth.getSession();
  me = null;
  if (session) {
    const rp = await sb.rpc('my_profile');
    if (!rp.error) me = (rp.data && rp.data[0]) || null;
    else { const q = await sb.from('profiles').select('id,name,role').eq('id', session.user.id).maybeSingle(); me = q.data; }
  }
  if (me) { const { count } = await sb.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', me.id).eq('status', 'rejected'); me.rej = count || 0; }
  if (me && me.role === 'admin') { const { count } = await sb.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'pending'); me.pend = count || 0; }
  const m = $('#menu'); m.replaceChildren();
  const custom = ((conf.menu && conf.menu.items) || []).filter(x => x && /^(\/(?!\/)|https:\/\/)/.test(String(x.h)));
  const base = custom.length ? custom.map(x => [String(x.t), String(x.h)]) : [['Beranda', '/'], ...cats.map(c => [c.name, '/' + c.slug])];
  [...base, ['Kirim artikel', '/kirim'], ...(me ? [['Profil & artikel saya' + (me.rej ? ` (${me.rej} ditolak)` : ''), '/saya']] : []), ['Tersimpan', '/tersimpan'], ['Tentang', '/tentang']]
    .forEach(([t, h]) => m.append(/^https:/.test(h) ? ext(t, h) : link(t, h)));
  if (me && me.role === 'admin') m.append(link('Dasbor admin' + (me.pend ? ` (${me.pend} menunggu)` : ''), '/admin'));
  m.append(skinBox()); setSkin(document.documentElement.dataset.skin || 'classic');
  if (me) {
    const b = el('button', 'btn out', 'Keluar (' + me.name + ')');
    b.onclick = guard(async () => { await sb.auth.signOut(); clearDrafts(); $('#menu').hidden = true; await who(); go('/'); });
    m.append(b);
  } else m.append(link('Masuk atau daftar', '/login', 'btn'));
}

function card(p) {
  const a = el('article', 'card');
  if (okImg(p.image_url)) { const i = el('img'); i.src = p.image_url; i.alt = p.title; i.loading = 'lazy'; a.append(i); }
  const h = el('h3'); h.append(link(p.title, `/${p.categories.slug}/${p.slug}`));
  a.append(el('span', 'tag', p.categories.name + (p.pinned ? ' · Disematkan' : '')), h, el('p', 'muted', p.profiles?.name || 'Anonim'),
    el('p', null, p.excerpt || ''), el('p', 'muted', `${p.views} dibaca · ${fmt(p.published_at)}`));
  return a;
}

async function home(cat) {
  const c = cat && cats.find(x => x.slug === cat);
  if (cat && !c) return notFound();
  seo(c ? c.name : 'Beranda', c ? `Artikel kategori ${c.name} di ChronoxStar Blog.` : 'ChronoxStar Blog: ruang esai, berita, dan gagasan dari berbagai bidang.');
  app.replaceChildren();
  let term = '', ord = 'published_at', tm, lt = 0;
  const hero = el('section', 'hero'); hero.append(el('h1', null, c ? c.name : 'ChronoxStar Blog'),
    el('p', null, c ? 'Artikel dalam kategori ini.' : 'Esai, berita, dan gagasan. Baca, diskusikan, dan kirim tulisanmu.'));
  const si = el('input', 'search'); si.type = 'search'; si.placeholder = 'Cari artikel…'; si.maxLength = 60; si.setAttribute('aria-label', 'Cari artikel');
  const chips = el('nav', 'chips');
  [['Semua', '/'], ...cats.map(x => [x.name, '/' + x.slug])].forEach(([t, h]) => { const a = link(t, h); if (h === (c ? '/' + c.slug : '/')) a.className = 'on'; chips.append(a); });
  hero.append(...(conf.home && conf.home.search === false ? [] : [si]), ...(conf.home && conf.home.chips === false ? [] : [chips]));
  si.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { term = si.value.replace(/[%_\\,()*]/g, ' ').trim(); load(ord); }, 300); };
  const tabs = el('div', 'tabs'), list = el('div', 'grid');
  app.append(hero, tabs, list);
  const more = el('button', 'btn out', 'Muat lagi'); more.hidden = true; let off = 0; more.onclick = () => load(ord, true);
  async function load(order, add) {
    const t = ++lt; more.hidden = true; if (!add) { off = 0; list.replaceChildren(el('p', 'muted', 'Memuat…')); }
    let q = sb.from('posts').select('title,slug,excerpt,image_url,views,published_at,pinned,categories!inner(slug,name),profiles!posts_author_id_fkey(name)')
      .eq('status', 'published').order('pinned', { ascending: false }).order(order, { ascending: false }).order('slug').range(off, off + 29);
    if (c) q = q.eq('categories.slug', c.slug);
    if (term) q = q.ilike('title', '%' + term + '%');
    const { data, error } = await q;
    if (t !== lt) return;
    if (!add) list.replaceChildren();
    if (error) return list.append(el('p', 'err', 'Gagal memuat artikel: ' + error.message + (SB_URL.includes('PROJECT_ID') ? ' (app.js belum diisi kunci Supabase)' : '')));
    if (!data.length && !add) return list.append(el('p', 'muted', 'Belum ada artikel. Jadilah yang pertama menulis.'));
    data.forEach((p, i) => { const k = card(p); if (!add && !i && !term && order === 'published_at') k.classList.add('feat'); list.append(k); });
    off += data.length; more.hidden = data.length < 30;
  }
  [['Terbaru', 'published_at'], ['Terpopuler', 'views']].forEach(([t, o], i) => {
    const b = el('button', i ? '' : 'on', t);
    b.onclick = () => { tabs.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); ord = o; load(o); };
    tabs.append(b);
  });
  app.append(more); load('published_at');
}

function notFound() {
  seo('Tidak ditemukan', 'Halaman tidak ditemukan.'); noidx();
  const w = el('div', 'nf'), k = el('div', 'nf-clock'); k.setAttribute('aria-hidden', 'true'); k.append(el('i'), el('b'));
  w.append(k, el('h1', null, '404: halaman tidak ditemukan'), el('p', 'muted', 'Jarum jam menunjuk 4:04, tapi tulisan yang kamu cari tidak ada di sini.'), link('Ke beranda', '/', 'btn'));
  app.replaceChildren(w);
}

async function article(cat, slug) {
  const my = rid;
  const { data: p } = await sb.from('posts').select('*,categories!inner(slug,name),profiles!posts_author_id_fkey(name,bio,avatar_url)')
    .eq('slug', slug).eq('categories.slug', cat).maybeSingle();
  if (my !== rid) return;
  if (!p) return notFound();
  if (p.status === 'published') sb.rpc('add_view', { pid: p.id, vid: vid() }).then(x => x.error ? sb.rpc('add_view', { pid: p.id }) : x).then(() => { }, () => { });
  const desc = p.meta_description || p.excerpt || p.body.slice(0, 150).replace(/[#*_>`\[\]]/g, '');
  seo(p.title, desc, okImg(p.image_url) ? p.image_url : null, {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: desc,
    image: okImg(p.image_url) ? [p.image_url] : [SITE + '/og.png'], datePublished: p.published_at, dateModified: p.updated_at || p.published_at,
    author: { '@type': 'Person', name: (p.profiles && p.profiles.name) || 'Anonim', ...(p.profiles && p.profiles.bio ? { description: p.profiles.bio } : {}) },
    publisher: { '@type': 'Organization', name: 'ChronoxStar Blog', logo: { '@type': 'ImageObject', url: SITE + '/favicon-512.png' } },
    mainEntityOfPage: SITE + cpath()
  });
  app.replaceChildren();
  const w = el('div', 'art t-' + (['koran', 'majalah', 'catatan'].includes(p.theme) ? p.theme : 'default'));
  w.append(el('span', 'tag', p.categories.name), el('h1', null, p.title),
    el('p', 'muted', `${p.profiles?.name || 'Anonim'} · ${fmt(p.published_at)} · ${p.views} dibaca · ${Math.max(1, Math.ceil(p.body.split(/\s+/).length / 200))} menit baca`));
  if (okImg(p.image_url)) { const i = el('img', 'cover'); i.src = p.image_url; i.alt = p.image_alt || p.title; w.append(i); }
  const body = el('div', 'prose'); body.innerHTML = embed(clean(p.body));
  const hh = [...body.querySelectorAll('h2,h3')];
  if (hh.length >= 3) {
    const det = el('details', 'toc'), ul = el('ul'); det.append(el('summary', null, 'Daftar isi'), ul);
    hh.forEach((h, i) => { h.id = 'bag-' + i; const li = el('li', h.tagName === 'H3' ? 'sub' : ''), a = el('a', null, h.textContent); a.href = '#bag-' + i; a.onclick = e => { e.preventDefault(); h.scrollIntoView({ behavior: 'smooth' }); }; li.append(a); ul.append(li); });
    w.append(det);
  }
  w.append(body);

  // like
  const lk = el('button', 'btn out'), msg = el('p', 'err');
  let liked = false, n = 0;
  const draw = () => { lk.textContent = (liked ? 'Disukai' : 'Suka') + ` (${n})`; lk.className = 'btn' + (liked ? ' liked' : ' out'); };
  const lc = await sb.rpc('like_count', { pid: p.id }); n = Number(lc.data) || 0;
  if (me) { const { data } = await sb.from('likes').select('post_id').eq('post_id', p.id).eq('user_id', me.id).maybeSingle(); liked = !!data; }
  draw();
  if (my !== rid) return;
  lk.onclick = async () => {
    if (!me) return go('/login');
    lk.disabled = true;
    const r = liked ? await sb.from('likes').delete().eq('post_id', p.id).eq('user_id', me.id) : await sb.from('likes').insert({ post_id: p.id });
    if (!r.error) { liked = !liked; n += liked ? 1 : -1; draw(); } else msg.textContent = 'Gagal menyimpan like.';
    lk.disabled = false;
  };
  const sh = el('button', 'btn out', 'Bagikan');
  sh.onclick = async () => { const u = SITE + cpath(); try { if (navigator.share) await navigator.share({ title: p.title, url: u }); else { await navigator.clipboard.writeText(u); sh.textContent = 'Tautan disalin'; } } catch (e) { } };
  if (p.profiles && p.profiles.bio) { const ab = el('aside', 'author'); ab.append(avatar(p.profiles.name, p.profiles.avatar_url), ' ', el('strong', null, 'Tentang penulis: ' + p.profiles.name), el('p', 'muted', p.profiles.bio)); w.append(ab); }
  const wa = el('button', 'btn out', 'WhatsApp'), pdf = el('button', 'btn out', 'Simpan PDF');
  wa.onclick = () => open('https://wa.me/?text=' + encodeURIComponent(p.title + ' ' + SITE + cpath()), '_blank', 'noopener');
  pdf.onclick = () => print();
  const tags = el('p', 'tags'); (p.tags || []).forEach(t => tags.append(link('#' + t, '/tag/' + t), ' ')); w.append(tags);
  const lu = licUrl(p.license), ll = el('p', 'muted', 'Lisensi: '); ll.append(lu ? ext(LIC[p.license], lu) : LIC.arr); w.append(ll);
  const path = cpath(), bm = el('button', 'btn out'), draw2 = () => { bm.textContent = saved().some(x => x.h === path) ? 'Tersimpan ✓' : 'Simpan dulu'; };
  bm.onclick = () => { const v = saved(), n = v.filter(x => x.h !== path); if (n.length === v.length) n.unshift({ h: path, t: p.title }); try { localStorage.setItem('saved', JSON.stringify(n.slice(0, 100))); } catch (e) { } draw2(); }; draw2();
  if (p.profiles) w.append(link('Semua tulisan ' + p.profiles.name, '/penulis/' + p.author_id));
  w.append(el('hr'), lk, ' ', sh, ' ', wa, ' ', pdf, ' ', bm, msg);

  // komentar
  const cw = el('section'); cw.append(el('h2', null, 'Komentar'));
  async function comments() {
    cw.querySelectorAll('.cm').forEach(x => x.remove());
    const { data } = await sb.from('comments').select('id,body,created_at,user_id,parent_id,profiles!comments_user_id_fkey(name,avatar_url)').eq('post_id', p.id).order('created_at');
    const all = data || [];
    all.filter(c => !c.parent_id).flatMap(c => [c, ...all.filter(r => r.parent_id === c.id)]).forEach(c => {
      const d = el('div', c.parent_id ? 'cm reply' : 'cm'); d.append(avatar(c.profiles?.name, c.profiles?.avatar_url), ' '); d.append(el('strong', null, c.profiles?.name || 'Anonim'), el('span', 'muted', ' · ' + fmt(c.created_at)), el('p', null, c.body));
      if (me && !c.parent_id) {
        const rb = el('button', 'btn out', 'Balas');
        rb.onclick = () => {
          rb.disabled = true;
          const box = el('div'), ta = el('textarea'), send = el('button', 'btn', 'Kirim balasan'), er = el('p', 'err'); ta.maxLength = 1000; ta.required = true; send.type = 'button';
          send.onclick = guard(async () => {
            if (!ta.value.trim()) return;
            const { error } = await sb.from('comments').insert({ post_id: p.id, parent_id: c.id, body: ta.value.trim() });
            if (error) er.textContent = error.message.includes('cepat') ? 'Terlalu cepat, coba lagi sebentar.' : 'Balasan gagal dikirim.'; else comments();
          });
          box.append(field('Balasan', ta), send, er); d.append(box); ta.focus();
        };
        d.append(rb);
      }
      if (me && (me.role === 'admin' || me.id === c.user_id)) {
        const x = el('button', 'btn out', 'Hapus');
        x.onclick = guard(async () => { await sb.from('comments').delete().eq('id', c.id); comments(); });
        d.append(x);
      }
      if (me && me.id !== c.user_id) {
        const rp = el('button', 'btn out', 'Laporkan');
        rp.onclick = guard(async () => {
          const why = prompt('Alasan melaporkan (singkat):', ''); if (why === null) return;
          const { error } = await sb.from('reports').insert({ comment_id: c.id, reason: why.trim().slice(0, 200) || null });
          rp.textContent = error ? (error.code === '23505' ? 'Sudah dilaporkan' : 'Gagal melapor') : 'Terima kasih'; rp.disabled = true;
        });
        d.append(' ', rp);
      }
      cw.append(d);
    });
  }
  if (conf.comments && conf.comments.on === false) cw.append(el('p', 'muted', 'Komentar sedang dinonaktifkan.'));
  else if (me) {
    const f = el('form', 'box'), t = el('textarea'), e = el('p', 'err');
    t.maxLength = 1000; t.required = true; t.placeholder = 'Tulis komentar…';
    f.append(t, el('button', 'btn', 'Kirim komentar'), e);
    f.onsubmit = onSubmit(async ev => {
      e.textContent = '';
      if (!t.value.trim()) { e.textContent = 'Komentar tidak boleh kosong.'; return; }
      const { error } = await sb.from('comments').insert({ post_id: p.id, body: t.value.trim() });
      if (error) e.textContent = error.message.includes('cepat') ? 'Terlalu cepat, coba lagi sebentar.' : error.message.includes('dibatasi') ? 'Komentarmu sedang dibatasi oleh admin.' : error.message.includes('dinonaktifkan') ? 'Komentar sedang dinonaktifkan.' : error.message.includes('diperbolehkan') ? 'Komentar mengandung kata yang tidak diperbolehkan.' : /sequence/i.test(error.message) ? (me && me.role === 'admin' ? 'Izin komentar di database belum lengkap. Jalankan upgrade6.sql.' : 'Komentar belum bisa dikirim. Hubungi admin.') : (error.code === '42501' || /row-level/i.test(error.message)) ? 'Komentar ditolak. Pastikan email sudah dikonfirmasi, akunmu tidak diblokir, dan artikel sudah terbit.' : 'Komentar gagal dikirim' + (errTxt(error) ? ' (' + errTxt(error) + ')' : '') + '.';
      else { t.value = ''; comments(); }
    });
    cw.append(f);
  } else cw.append(link('Masuk untuk berkomentar', '/login', 'btn out'));
  w.append(cw); app.append(w); comments();
  const { data: rel } = await sb.from('posts').select('title,slug,excerpt,image_url,views,published_at,categories!inner(slug,name),profiles!posts_author_id_fkey(name)')
    .eq('status', 'published').eq('categories.slug', cat).neq('id', p.id).order('published_at', { ascending: false }).limit(3);
  if (rel && rel.length) { const rs = el('section'), g = el('div', 'grid'); rs.append(el('h2', null, 'Baca juga')); rel.forEach(x => g.append(card(x))); rs.append(g); w.append(rs); }
}

function field(label, node) { const l = el('label', null, label); l.append(node); return l; }
// Verifikasi hanya dimuat di halaman masuk; kotaknya muncul hanya jika Cloudflare ragu.
function captcha(box) {
  const d = el('div'); box.append(d);
  let id, token;
  const draw = () => { if (!d.isConnected || id !== undefined) return; id = turnstile.render(d, { sitekey: TS_KEY, appearance: 'interaction-only', callback: t => { token = t; }, 'expired-callback': () => { token = undefined; } }); };
  if (window.turnstile) setTimeout(draw);
  else { const sc = el('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.onload = draw; document.head.append(sc); }
  const get = async () => {
    for (let i = 0; i < 100 && !token && d.isConnected; i++) await new Promise(r => setTimeout(r, 200));
    const t = token; token = undefined;
    if (t) setTimeout(() => { if (d.isConnected) turnstile.reset(id); }, 1500); // token sekali pakai
    return t;
  };
  get.box = d;
  return get;
}

function auth() {
  seo('Masuk', 'Masuk atau daftar ke ChronoxStar Blog.'); noidx();
  app.replaceChildren();
  const f = el('form', 'box'), msg = el('p', 'err');
  const em = el('input'); em.type = 'email'; em.required = true; em.autocomplete = 'email';
  const pw = el('input'); pw.type = 'password'; pw.required = true; pw.minLength = 8; pw.autocomplete = 'current-password';
  const nm = el('input'); nm.maxLength = 60; nm.autocomplete = 'name';
  const tok = captcha(f);
  const bi = el('button', 'btn', 'Masuk'), bu = el('button', 'btn out', 'Daftar'); bi.type = bu.type = 'button';
  [em, pw].forEach(x => x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); bi.click(); } }));
  const lupa = el('button', 'btn out', 'Lupa kata sandi?'); lupa.type = 'button';
  const WAIT = 'Memverifikasi keamanan, tunggu sebentar…', NOTOK = 'Verifikasi belum selesai. Centang kotaknya kalau muncul, lalu ketuk lagi.';
  lupa.onclick = async () => {
    if (!em.value.trim() || !em.checkValidity()) { msg.className = 'err'; msg.textContent = 'Isi emailmu dulu.'; return; }
    lupa.disabled = true; msg.className = 'muted'; msg.textContent = WAIT;
    const captchaToken = await tok();
    if (!captchaToken) { lupa.disabled = false; msg.className = 'err'; msg.textContent = NOTOK; return; }
    const { error } = await sb.auth.resetPasswordForEmail(em.value.trim(), { redirectTo: location.origin + '/sandi', captchaToken });
    lupa.disabled = false; msg.className = error ? 'err' : 'ok'; msg.textContent = !error ? 'Jika email terdaftar, tautan atur ulang sudah dikirim. Cek juga folder spam.' : error.status === 429 ? 'Batas pengiriman email tercapai. Coba lagi sekitar satu jam lagi.' : 'Gagal mengirim. Coba lagi nanti.';
  };
  f.append(el('h1', null, 'Masuk atau daftar'), field('Email', em), field('Kata sandi (min. 8 karakter)', pw), field('Nama tampilan (untuk pendaftaran)', nm), bi, bu, lupa, msg, (() => { const p = el('p', 'muted', 'Dengan masuk, kamu menyetujui '); p.append(link('Kebijakan Privasi', '/privasi')); return p; })());
  const run = guard(async fn => {
    msg.className = 'muted'; msg.textContent = WAIT;
    const captchaToken = await tok();
    msg.className = 'err'; msg.textContent = captchaToken ? '' : NOTOK;
    if (!captchaToken) return false;
    const { error } = await fn(captchaToken);
    if (error) { const m = error.message || ''; msg.textContent = (/confirm/i.test(m) ? 'Email belum dikonfirmasi. Cek kotak masuk atau folder spam.' : /invalid login/i.test(m) ? 'Email atau kata sandi salah.' : /captcha/i.test(m) ? 'Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.' : 'Gagal masuk.'); if (window.turnstile) turnstile.reset(); return false; }
    return true;
  });
  bi.onclick = async () => { if (!em.value.trim() || !pw.value) { msg.className = 'err'; msg.textContent = 'Isi email dan kata sandi.'; return; } if (await run(t => sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value, options: { captchaToken: t } }))) { await who(); if (!me) { msg.className = 'err'; msg.textContent = 'Berhasil masuk, tetapi profil akunmu belum ada di database. Jalankan skrip pembuat profil di SQL Editor.'; return; } go('/'); } };
  bu.onclick = async () => {
    if (!em.checkValidity() || !pw.checkValidity()) return em.reportValidity() && pw.reportValidity();
    if (await run(t => sb.auth.signUp({ email: em.value.trim(), password: pw.value, options: { data: { name: nm.value.trim() }, captchaToken: t, emailRedirectTo: location.origin + '/verifikasi' } })))
    { msg.className = 'ok'; msg.textContent = 'Berhasil. Kami mengirim email konfirmasi. Klik tautannya dulu, baru bisa masuk dan menulis.'; }
  };
  msg.before(tok.box); // kotak verifikasi dekat tombol agar terlihat
  app.append(f);
}

const ext = (t, h) => { const a = el('a', null, t); a.href = h; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
function about() {
  seo('Tentang', 'Tujuan ChronoxStar Blog dan cara menghubungi pembuatnya.');
  app.replaceChildren();
  const w = el('div', 'art'), ul = (items) => { const u = el('ul', 'prose'); items.forEach(x => u.append(el('li', null, x))); return u; };
  const c = el('p', 'prose');
  c.append('WhatsApp: ', ext('+62 831-8914-1345', 'https://wa.me/6283189141345'), el('br'), 'Instagram: ', ext('@chronoxstar', 'https://www.instagram.com/chronoxstar/'));
  w.append(el('h1', null, 'Tentang ChronoxStar Blog'),
    el('p', 'prose', 'ChronoxStar Blog adalah ruang terbuka untuk esai, berita, dan gagasan. Tulisan di sini dibaca, didiskusikan, dan dibagikan dengan tenang.'),
    el('h2', null, 'Tujuan'),
    ul(['Menyediakan bacaan yang rapi dan nyaman dibuka dari ponsel.', 'Memberi ruang bagi siapa pun untuk menulis. Artikel member ditinjau admin sebelum terbit.', 'Menjaga diskusi tetap santun lewat komentar yang dimoderasi.']),
    el('h2', null, 'Pedoman menulis'),
    ul(['Tulisan orisinal dan menyebut sumber bila mengutip.', 'Tidak memuat SARA, ujaran kebencian, atau spam.', 'Admin dapat menolak atau menghapus artikel dan komentar yang melanggar.']),
    el('h2', null, 'Hubungi pembuat'), c);
  app.append(w);
}

async function shrink(file) {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).');
  if (file.size > 30 * 1024 * 1024) throw new Error('Foto terlalu besar (lebih dari 30 MB).');
  let bmp;
  try { bmp = await createImageBitmap(file); } catch (e) { throw new Error('Foto tidak bisa dibaca. Coba foto JPG atau PNG lain.'); }
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  for (let q = 0.86; q > 0.4; q -= 0.12) {
    const b = await new Promise(res => c.toBlob(res, 'image/jpeg', q));
    if (b && b.size <= 1900000) return b;
  }
  throw new Error('Foto masih terlalu besar setelah diperkecil. Pilih foto lain.');
}
async function upImg(file, pre) {
  const blob = pre || await shrink(file);
  const path = `${me.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from('covers').upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw new Error(/row-level|policy|violates|not allowed/i.test(error.message) ? 'Foto ditolak. Pastikan email sudah dikonfirmasi dan akunmu tidak diblokir.' : 'Foto gagal diunggah' + (errTxt(error) ? ': ' + errTxt(error) : '. Coba lagi.'));
  return sb.storage.from('covers').getPublicUrl(path).data.publicUrl;
}

// Foto profil: hanya tautan di database; tanpa foto dipakai inisial berwarna.
function avatar(name, url) {
  if (url && url.startsWith('https://mlxwaxjkwmitpgzqshie.supabase.co/storage/v1/object/public/covers/')) { const i = el('img', 'ava'); i.src = url; i.alt = ''; i.loading = 'lazy'; i.width = i.height = 32; return i; }
  const n = String(name || '?'), s = el('span', 'ava', n.charAt(0).toUpperCase()); s.setAttribute('aria-hidden', 'true');
  s.style.background = `hsl(${[...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)},50%,38%)`; return s;
}
async function setAvatar(file) {
  const bm = await createImageBitmap(file), side = Math.min(bm.width, bm.height), cv = el('canvas'); cv.width = cv.height = 128;
  const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128);
  x.drawImage(bm, (bm.width - side) / 2, (bm.height - side) / 2, side, side, 0, 0, 128, 128);
  const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.82)), path = me.id + '/avatar.jpg', st = sb.storage.from('covers');
  await st.remove([path]); // satu file per akun
  const { error } = await st.upload(path, blob, { contentType: 'image/jpeg' }); if (error) throw error;
  const url = st.getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
  const r = await sb.from('profiles').update({ avatar_url: url }).eq('id', me.id); if (r.error) throw r.error;
  return url;
}

async function mine() {
  if (!me) return go('/login');
  seo('Artikel saya', 'Daftar artikelmu.'); noidx();
  app.replaceChildren(); app.append(el('h1', null, 'Artikel saya'), link('Tulis artikel baru', '/kirim', 'btn'));
  const pf = el('form', 'box'), pn = el('input'), pb = el('textarea'), pm = el('p', 'ok'), ps = el('button', 'btn', 'Simpan profil'); pn.maxLength = 60; pb.maxLength = 200; pn.value = me.name; ps.type = 'button';
  sb.from('profiles').select('bio').eq('id', me.id).maybeSingle().then(({ data }) => { if (data && !pb.value) pb.value = data.bio || ''; });
  ps.onclick = guard(async () => {
    const name = pn.value.trim(); if (name.length < 2) { pm.className = 'err'; pm.textContent = 'Nama minimal 2 karakter.'; return; }
    const { error } = await sb.from('profiles').update({ name, bio: pb.value.trim() || null }).eq('id', me.id);
    pm.className = error ? 'err' : 'ok'; pm.textContent = error ? 'Gagal menyimpan profil.' : 'Profil tersimpan.'; if (!error) me.name = name;
  });
  const pic = el('input'), prev = el('div'); pic.type = 'file'; pic.accept = 'image/jpeg,image/png,image/webp';
  sb.from('profiles').select('avatar_url').eq('id', me.id).maybeSingle().then(({ data }) => prev.replaceChildren(avatar(me.name, data && data.avatar_url)));
  pic.onchange = async () => {
    if (!pic.files[0]) return; pm.className = 'muted'; pm.textContent = 'Mengunggah foto…';
    try { prev.replaceChildren(avatar(me.name, await setAvatar(pic.files[0]))); pm.className = 'ok'; pm.textContent = 'Foto tersimpan.'; }
    catch (e) { pm.className = 'err'; pm.textContent = 'Gagal mengunggah foto.'; }
  };
  pf.append(el('h2', null, 'Profil penulis'), prev, field('Foto profil (dikecilkan otomatis)', pic), field('Nama tampilan', pn), field('Bio singkat (maks. 200 karakter, tampil di artikelmu)', pb), ps, pm);
  app.append(pf);
  const { data, error } = await sb.from('posts').select('id,title,slug,status,views,review_note,categories(slug)').eq('author_id', me.id).order('created_at', { ascending: false });
  if (error) return app.append(el('p', 'err', 'Gagal memuat.'));
  if (!data.length) return app.append(el('p', 'muted', 'Belum ada artikel.'));
  const lbl = { published: 'Terbit', pending: 'Menunggu tinjauan admin', draft: 'Draf', rejected: 'Ditolak admin' };
  data.forEach(p => {
    const d = el('div', 'cm'), t = el('strong');
    if (p.status === 'published') t.append(link(p.title, `/${p.categories.slug}/${p.slug}`)); else t.textContent = p.title;
    d.append(t, el('p', 'muted', `${lbl[p.status]} · ${p.views} dibaca`));
    if (p.status === 'rejected') d.append(el('p', 'err', 'Alasan penolakan: ' + (p.review_note || 'tidak dicantumkan') + '. Perbaiki lewat Edit lalu kirim ulang.'));
    if (p.status !== 'published') {
      const e = el('button', 'btn out', 'Edit'), x = el('button', 'btn out', 'Hapus');
      e.onclick = () => go('/kirim/' + p.id);
      x.onclick = guard(async () => { if (confirm('Hapus artikel ini?')) { await delPost(p.id); mine(); } });
      d.append(e, ' ', x);
    }
    app.append(d);
  });
}

async function editor(id) {
  if (!me) return go('/login');
  seo('Kirim artikel', 'Tulis dan kirim artikel ke ChronoxStar Blog.'); noidx();
  let post = null;
  if (id) { const { data } = await sb.from('posts').select('*').eq('id', id).maybeSingle(); if (!data) return notFound(); post = data; }
  const admin = me.role === 'admin';
  app.replaceChildren();
  if (post && post.status === 'published' && !admin) return app.append(el('p', 'err', 'Artikel yang sudah terbit hanya bisa diubah admin.'));
  const f = el('form', 'box'), msg = el('p', 'err');
  const ti = el('input'); ti.required = true; ti.minLength = 3; ti.maxLength = 160;
  const ct = el('select'); cats.forEach(c => { const o = el('option', null, c.name); o.value = c.id; ct.append(o); });
  const ex = el('textarea'); ex.maxLength = 300;
  const bd = el('textarea', 'big'); bd.required = true; bd.maxLength = 50000;
  // ---- editor teks: toolbar, pratinjau, simpan otomatis, seret-lepas foto
  const edBox = el('div', 'ed'), ban = el('p', 'ok'), tabs2 = el('div', 'tabs'), bar = el('div', 'tb'), pvBody = el('div', 'ed-pv'), cnt = el('p', 'muted'), auto = el('button', 'btn out', 'Isi ringkasan dan deskripsi dari paragraf awal');
  const dkey = 'draft:' + (post ? post.id : 'new'); let dirty = false;
  const getDraft = () => { try { return JSON.parse(localStorage.getItem(dkey) || 'null'); } catch (e) { return null; } };
  const putDraft = () => { try { localStorage.setItem(dkey, JSON.stringify({ t: ti.value, b: bd.value, e: ex.value, m: mdesc.value, k: kw.value, ts: Date.now() })); } catch (e) { } };
  const ins = (before, after = '', ph = '') => {
    bd.focus();
    const a = bd.selectionStart, b = bd.selectionEnd, sel = bd.value.slice(a, b) || ph, txt = before + sel + after;
    if (!document.execCommand('insertText', false, txt)) bd.setRangeText(txt, a, b, 'end');
    bd.setSelectionRange(a + before.length, a + before.length + sel.length);
    bd.dispatchEvent(new Event('input'));
  };
  const line = p => { bd.focus(); const a = bd.value.lastIndexOf('\n', bd.selectionStart - 1) + 1; bd.setSelectionRange(a, a); ins(p); };
  const delImg = () => {
    const v = bd.value, c = bd.selectionStart, a = v.lastIndexOf('\n', c - 1) + 1; let e = v.indexOf('\n', c); if (e < 0) e = v.length;
    if (!/!\[[^\]]*\]\([^)]*\)/.test(v.slice(a, e))) return alert('Letakkan kursor pada baris foto yang ingin dihapus.');
    const z = Math.min(v.length, e + 1); bd.focus(); bd.setSelectionRange(a, z);
    if (!document.execCommand('delete')) bd.setRangeText('', a, z, 'end');
    bd.dispatchEvent(new Event('input'));
  };
  const tools = [['H2', () => line('## ')], ['H3', () => line('### ')], ['B', () => ins('**', '**', 'tebal')], ['I', () => ins('*', '*', 'miring')],
    ['Tautan', () => { const u = prompt('Alamat tautan (https://…):', 'https://'); if (u && /^https?:\/\//.test(u)) ins('[', '](' + u + ')', 'teks tautan'); }],
    ['• Daftar', () => line('- ')], ['1. Daftar', () => line('1. ')], ['Kutipan', () => line('> ')], ['Garis', () => ins('\n\n---\n\n')],
    ['Video', () => { const u = prompt('Tempel link YouTube:', ''), m = u && u.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/); if (m) ins('\n\n{{youtube:' + m[1] + '}}\n\n'); else if (u) alert('Link YouTube tidak dikenali.'); }],
    ['Foto', () => bi.click()], ['Hapus foto', delImg]];
  tools.forEach(([t, fn]) => { const b = el('button', 'btn out', t); b.type = 'button'; b.onclick = fn; bar.append(b); });
  const tw = el('button', 'on', 'Tulis'), tp = el('button', '', 'Pratinjau'); tw.type = tp.type = 'button'; tabs2.append(tw, tp);
  const show = pvw => {
    tw.classList.toggle('on', !pvw); tp.classList.toggle('on', !!pvw); bd.hidden = bar.hidden = !!pvw; pvBody.hidden = !pvw;
    if (pvw) { pvBody.className = 'ed-pv art t-' + th.value; const pr = el('div', 'prose'); pr.innerHTML = embed(clean(bd.value)); pvBody.replaceChildren(el('h1', null, ti.value || 'Judul artikel'), pr); }
  };
  tw.onclick = () => show(false); tp.onclick = () => show(true); pvBody.hidden = true; bd.addEventListener('invalid', () => show(false));
  const upd = () => { const n = bd.value.trim().split(/\s+/).filter(Boolean).length; cnt.textContent = `${n} kata · ±${Math.max(1, Math.ceil(n / 200))} menit baca · ${bd.value.length}/50000 karakter`; };
  auto.type = 'button';
  auto.onclick = () => {
    const p = (bd.value.split(/\n\s*\n/).find(x => x.trim() && !/^(#|!|\{\{|>|-|\d+\.)/.test(x.trim())) || '').replace(/[*_`>#\[\]]|\(https?:[^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (!p) return; if (!ex.value) ex.value = p.slice(0, 280); if (!mdesc.value) mdesc.value = p.slice(0, 155); seoCheck();
  };
  const dropImg = async file => {
    msg.className = 'muted'; msg.textContent = 'Mengunggah foto…';
    try { const u = await upImg(file); ins('\n![Deskripsi foto](' + u + ')\n'); msg.textContent = 'Foto disisipkan. Ganti "Deskripsi foto" dengan penjelasan singkat.'; }
    catch (e) { msg.className = 'err'; msg.textContent = e.message; }
  };
  bd.addEventListener('drop', e => { const x = e.dataTransfer && e.dataTransfer.files[0]; if (x && x.type.startsWith('image/')) { e.preventDefault(); dropImg(x); } });
  bd.addEventListener('paste', e => { const x = e.clipboardData && [...e.clipboardData.files][0]; if (x && x.type.startsWith('image/')) { e.preventDefault(); dropImg(x); } });
  bd.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey)) return; const k = e.key.toLowerCase();
    if (k === 'b') { e.preventDefault(); ins('**', '**', 'tebal'); } else if (k === 'i') { e.preventDefault(); ins('*', '*', 'miring'); } else if (k === 'k') { e.preventDefault(); tools[4][1](); }
  });
  edBox.append(ban, tabs2, bar, bd, pvBody, cnt, auto, el('p', 'muted', 'Tips: tekan Ctrl+B, Ctrl+I, atau Ctrl+K. Seret foto ke kotak tulis atau tempel dari clipboard. Draf tersimpan otomatis di perangkat ini.'));
  const fi = el('input'); fi.type = 'file'; fi.accept = 'image/*';
  const bi = el('input'); bi.type = 'file'; bi.accept = 'image/*';
  const st = el('select'); [['published', 'Terbitkan'], ['draft', 'Simpan draf']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; st.append(o); });
  const kw = el('input'); kw.maxLength = 60;
  const mdesc = el('textarea'); mdesc.maxLength = 170;
  const ia = el('input'); ia.maxLength = 150;
  const lk = el('input'); lk.type = 'url'; lk.placeholder = 'https://i.ibb.co/…';
  const th = el('select'); [['default', 'Standar'], ['koran', 'Koran (serif, rapi)'], ['majalah', 'Majalah (judul besar)'], ['catatan', 'Catatan (monospace)']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; th.append(o); });
  const lic = el('select'); Object.entries(LIC).forEach(([v, t]) => { const o = el('option', null, t); o.value = v; lic.append(o); });
  if (post) { lic.value = post.license || 'arr'; lic.disabled = post.author_id !== me.id; }
  const tg = el('input'); tg.maxLength = 120; tg.value = ((post && post.tags) || []).join(', ');
  const ck = el('ul', 'ck'), sch = el('input'); sch.type = 'datetime-local';
  if (post) { ti.value = post.title; ct.value = post.category_id; ex.value = post.excerpt || ''; bd.value = post.body; if (post.status === 'pending' || post.status === 'rejected') { const o = el('option', null, post.status === 'pending' ? 'Biarkan menunggu' : 'Biarkan ditolak'); o.value = post.status; st.prepend(o); } st.value = post.status; kw.value = post.kw || ''; mdesc.value = post.meta_description || ''; ia.value = post.image_alt || ''; th.value = post.theme || 'default'; }
  if (post && post.published_at) { const d = new Date(post.published_at); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); sch.value = d.toISOString().slice(0, 16); }
  const seoCheck = () => {
    const k = kw.value.trim().toLowerCase(), t = ti.value.toLowerCase(), d = mdesc.value.toLowerCase(), b = bd.value.toLowerCase();
    const first = (b.split(/\n\s*\n/).find(x => x.trim() && !/^#/.test(x.trim())) || '').slice(0, 220);
    const sub = !!k && b.split('\n').some(l => /^#{2,3} /.test(l) && l.includes(k));
    const rows = [[!!k, 'Kata kunci utama diisi (frasa yang benar-benar dicari orang)'], [!!k && t.includes(k), 'Kata kunci ada di judul'],
      [ti.value.length >= 30 && ti.value.length <= 65, `Judul 30-65 karakter (sekarang ${ti.value.length})`], [!!k && d.includes(k), 'Kata kunci ada di deskripsi meta'],
      [mdesc.value.length >= 110 && mdesc.value.length <= 160, `Deskripsi meta 110-160 karakter (sekarang ${mdesc.value.length})`],
      [!!k && first.includes(k), 'Kata kunci ada di paragraf awal'], [sub, 'Kata kunci ada di subjudul (## ...)'], [!!ia.value.trim(), 'Teks alternatif foto diisi'], [/\]\(https?:\/\//.test(bd.value), 'Ada tautan sumber atau referensi (terutama untuk berita)']];
    ck.replaceChildren(...rows.map(([ok, x]) => el('li', ok ? 'ok' : 'muted', (ok ? '✓ ' : '○ ') + x)));
  };
  [ti, kw, mdesc, bd, ia].forEach(x => x.addEventListener('input', seoCheck)); seoCheck();
  bd.addEventListener('input', upd); upd();
  let tt; [ti, bd, ex, mdesc, kw].forEach(x => x.addEventListener('input', () => { dirty = true; window.onbeforeunload = () => 'Ada perubahan yang belum disimpan.'; clearTimeout(tt); tt = setTimeout(putDraft, 1500); }));
  const dr = getDraft();
  if (dr && (dr.b || dr.t) && (dr.b !== bd.value || dr.t !== ti.value)) {
    const yes = el('button', 'btn', 'Pulihkan'), no = el('button', 'btn out', 'Buang'); yes.type = no.type = 'button';
    ban.append('Ada draf otomatis yang belum tersimpan (' + new Date(dr.ts).toLocaleString('id-ID') + '). ', yes, ' ', no);
    yes.onclick = () => { ti.value = dr.t || ''; bd.value = dr.b || ''; ex.value = dr.e || ''; mdesc.value = dr.m || ''; kw.value = dr.k || ''; ban.hidden = true; seoCheck(); upd(); };
    no.onclick = () => { try { localStorage.removeItem(dkey); } catch (e) { } ban.hidden = true; };
  } else ban.hidden = true;
  const pv = el('img', 'cover'); pv.hidden = true; pv.alt = 'Pratinjau foto sampul';
  const rmc = el('button', 'btn out', 'Hapus foto sampul'); rmc.type = 'button'; rmc.hidden = true;
  let coverBlob = null, cleared = false;
  const setPv = src => { if (src) { pv.src = src; pv.hidden = false; } else { pv.removeAttribute('src'); pv.hidden = true; } rmc.hidden = pv.hidden; };
  if (post && okImg(post.image_url)) setPv(post.image_url);
  fi.onchange = async () => {
    const x = fi.files[0]; coverBlob = null; if (!x) return;
    msg.className = 'muted'; msg.textContent = 'Memeriksa foto…';
    try { coverBlob = await shrink(x); cleared = false; lk.value = ''; setPv(URL.createObjectURL(coverBlob)); msg.className = 'ok'; msg.textContent = `Foto siap (${Math.round(coverBlob.size / 1024)} KB).`; }
    catch (e) { fi.value = ''; msg.className = 'err'; msg.textContent = e.message + ' Foto tidak dipakai, silakan pilih foto lain.'; }
  };
  rmc.onclick = () => { fi.value = ''; lk.value = ''; coverBlob = null; cleared = true; setPv(null); msg.className = 'muted'; msg.textContent = 'Foto sampul dihapus. Simpan artikel untuk menerapkan.'; };
  bi.onchange = async () => {
    const fl = bi.files[0]; if (!fl) return;
    msg.className = 'muted'; msg.textContent = 'Mengunggah foto…';
    try { const u = await upImg(fl), pos = bd.selectionStart ?? bd.value.length; bd.value = bd.value.slice(0, pos) + `\n![Deskripsi foto](${u})\n` + bd.value.slice(pos); msg.textContent = 'Foto disisipkan ke isi artikel.'; bd.dispatchEvent(new Event('input')); }
    catch (e) { msg.className = 'err'; msg.textContent = e.message; }
    bi.value = '';
  };
  f.append(el('h1', null, post ? 'Edit artikel' : admin ? 'Tambah artikel' : 'Kirim artikel'), field('Judul', ti), field('Kategori', ct), field('Ringkasan (maks. 300 karakter)', ex),
    el('strong', null, 'Isi artikel'), edBox,
    field(post && post.image_url ? 'Ganti foto sampul (kosongkan untuk tetap memakai yang lama)' : 'Foto sampul (ukuran disesuaikan otomatis)', fi));
  lk.addEventListener('change', () => { const u = lk.value.trim(); if (okImg(u)) { coverBlob = null; fi.value = ''; cleared = false; setPv(u); } else if (!u && !coverBlob) setPv(!cleared && post && okImg(post.image_url) ? post.image_url : null); });
  f.append(pv, rmc, field('Atau tempel link foto sampul (https, mis. dari imgbb)', lk), field('Teks alternatif foto (SEO dan aksesibilitas)', ia),
    field('Kata kunci utama', kw), field('Deskripsi meta (110-160 karakter, tampil di Google)', mdesc), field('Tema tampilan artikel', th), field('Lisensi (izin CC tidak bisa ditarik kembali bagi yang sudah memakainya)', lic), field('Tag, pisahkan dengan koma (maks. 5). Berseri: awali dengan seri-, contoh seri-belajar-linux', tg), ck,
    el('p', 'muted', 'Pakai kata kunci secara alami di judul, subjudul, dan paragraf awal. Jangan diulang berlebihan.'));
  if (admin) f.append(field('Status', st), field('Jadwal terbit (opsional; kosongkan = langsung)', sch)); else f.append(el('p', 'muted', 'Artikel dari member ditinjau admin sebelum terbit.'));
  f.append(el('button', 'btn', post ? 'Simpan perubahan' : admin ? 'Simpan artikel' : 'Kirim untuk ditinjau'), msg);
  f.onsubmit = onSubmit(async ev => {
    msg.className = 'err'; msg.textContent = '';
    ti.value = ti.value.trim();
    if (ti.value.length < 3) { show(false); return msg.textContent = 'Judul minimal 3 karakter.'; }
    if (!bd.value.trim()) { show(false); return msg.textContent = 'Isi artikel tidak boleh kosong.'; }
    let url = cleared ? null : (post ? post.image_url : null);
    if (coverBlob) { try { url = await upImg(null, coverBlob); } catch (e) { return msg.textContent = e.message; } }
    else if (lk.value.trim()) { url = lk.value.trim(); if (!okImg(url)) return msg.textContent = 'Link foto harus diawali https://'; }
    const base = { category_id: +ct.value, title: ti.value.trim(), excerpt: ex.value.trim() || null, body: bd.value, image_url: url, status: admin ? st.value : 'pending', meta_description: mdesc.value.trim() || null, image_alt: ia.value.trim() || null, kw: kw.value.trim() || null, theme: th.value };
    if (!lic.disabled) base.license = lic.value;
    base.tags = [...new Set(tg.value.toLowerCase().split(',').map(x => x.trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30)).filter(x => x.length > 1))].slice(0, 5);
    if (admin && st.value === 'published' && sch.value) base.published_at = new Date(sch.value).toISOString();
    else if (admin && st.value === 'published' && post && new Date(post.published_at) > new Date()) base.published_at = new Date().toISOString(); // jadwal dikosongkan
    let error;
    if (post) ({ error } = await sb.from('posts').update(base).eq('id', post.id));
    else {
      const slug = (ti.value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'artikel') + '-' + Math.random().toString(36).slice(2, 6);
      ({ error } = await sb.from('posts').insert({ ...base, author_id: me.id, slug }));
    }
    if (error) return msg.textContent = 'Artikel gagal disimpan: ' + (error.message.includes('Batas') ? 'batas 5 artikel per hari tercapai.' : error.message.includes('posts_dup') ? 'artikel yang sama sudah ada.' : (errTxt(error) || 'coba lagi.'));
    dirty = false; window.onbeforeunload = null; try { localStorage.removeItem(dkey); } catch (e) { }
    go(admin ? '/admin' : '/saya');
  });
  app.append(f);
}

async function admin() {
  if (!me || me.role !== 'admin') return notFound();
  seo('Dasbor admin', 'Kelola situs.'); noidx();
  app.replaceChildren(); app.append(el('h1', null, 'Dasbor admin'));
  const [pr, ur, ar] = await Promise.all([
    sb.from('posts').select('id,title,slug,status,views,image_url,pinned,published_at,categories(slug),profiles!posts_author_id_fkey(name)').order('created_at', { ascending: false }).limit(200),
    sb.rpc('admin_users'),
    sb.from('activity').select('*').order('created_at', { ascending: false }).limit(100)]);
  if (pr.error || ur.error) return app.append(el('p', 'err', 'Gagal memuat. Pastikan schema.sql terbaru sudah dijalankan.'));
  const posts = pr.data.slice().sort((a, b) => (b.status === 'pending') - (a.status === 'pending')), users = ur.data, acts = ar.data || [], names = {};
  users.forEach(u => names[u.id] = u.name);
  const st = el('div', 'stats');
  [['Artikel', posts.length], ['Menunggu', posts.filter(p => p.status === 'pending').length], ['Dibaca', posts.reduce((a, p) => a + p.views, 0)], ['Pengguna', users.length]]
    .forEach(([k, v]) => { const d = el('div', 'stat'); d.append(el('strong', null, String(v)), el('span', 'muted', k)); st.append(d); });
  const tabs = el('div', 'tabs'), pane = el('div');
  app.append(st, link('Tambah artikel', '/kirim', 'btn'), tabs, pane);
  const table = (h, rows) => {
    const w = el('div', 'scroll'), t = el('table'), r = el('tr'); h.forEach(x => r.append(el('th', null, x))); t.append(r);
    rows.forEach(c => { const tr = el('tr'); c.forEach(x => { const td = el('td'); if (x instanceof Node) td.append(x); else td.textContent = x; tr.append(td); }); t.append(tr); });
    w.append(t); return w;
  };
  const btn = (t, fn) => { const b = el('button', 'btn out', t); b.onclick = guard(async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } }); return b; };
  const call = async p => { const { error } = await p; if (error) alert('Gagal: ' + (error.code === '23503' ? 'kategori masih dipakai artikel. Pindahkan artikelnya dulu.' : error.code === '23505' ? 'data dengan nama atau alamat itu sudah ada.' : error.message)); await loadCats(); await who(); admin(); };
  const lbl = { published: 'Terbit', pending: 'Menunggu', draft: 'Draf', rejected: 'Ditolak' };
  const reject = async p => {
    const why = prompt('Alasan penolakan (akan dibaca penulis):', ''); if (!why || !why.trim()) return;
    await call(sb.from('posts').update({ status: 'rejected', review_note: why.trim().slice(0, 300) }).eq('id', p.id));
  };
  const views = {
    Artikel: () => table(['Judul', 'Penulis', 'Status', 'Dibaca', 'Aksi'], posts.map(p => {
      const a = el('span');
      a.append(btn('Edit', () => go('/kirim/' + p.id)), ...(p.status === 'published' ? [btn(p.pinned ? 'Lepas sematan' : 'Sematkan', () => call(sb.from('posts').update({ pinned: !p.pinned }).eq('id', p.id)))] : []), ...(p.status === 'pending' ? [btn('Tolak', () => reject(p))] : []), btn(p.status === 'published' ? 'Tarik' : 'Terbitkan', () => call(sb.from('posts').update({ status: p.status === 'published' ? 'draft' : 'published' }).eq('id', p.id))),
        btn('Hapus', async () => {
          if (!confirm('Hapus artikel ini permanen?')) return;
          await call(delPost(p.id));
        }));
      return [link(p.title, `/${p.categories.slug}/${p.slug}`), p.profiles?.name || '-', (p.status === 'published' && p.published_at && new Date(p.published_at) > new Date() ? 'Terjadwal ' + fmt(p.published_at) : lbl[p.status]), String(p.views), a];
    })),
    Pengguna: () => {
      const w = el('div'), q = el('input'), box = el('div');
      q.type = 'search'; q.placeholder = 'Cari nama atau email…'; q.maxLength = 60;
      const draw = () => {
        const k = q.value.trim().toLowerCase();
        box.replaceChildren(table(['Nama', 'Email', 'Daftar', 'Login terakhir', 'Aktivitas', 'Status', 'Aksi'], users.filter(u => !k || (u.name + ' ' + u.email).toLowerCase().includes(k)).map(u => {
          const a = el('span'), muted = u.mute_until && new Date(u.mute_until) > new Date();
          if (u.role !== 'admin') a.append(btn(u.blocked ? 'Buka blokir' : 'Blokir', () => call(sb.rpc('admin_block', { uid: u.id, b: !u.blocked }))),
            btn(muted ? 'Buka batas komentar' : 'Batasi komentar', async () => {
              let d = 0;
              if (!muted) { d = parseInt(prompt('Batasi komentar berapa hari? (isi 9999 untuk permanen)', '7'), 10); if (!d || d < 1) return; }
              await call(sb.rpc('admin_mute', { uid: u.id, days: d }));
            }),
            btn('Hapus akun', () => { if (confirm('Hapus akun beserta semua artikel dan komentarnya?')) return call(sb.rpc('admin_delete_user', { uid: u.id })); }));
          const status = u.role === 'admin' ? 'Admin' : u.blocked ? 'Diblokir' : muted ? (new Date(u.mute_until).getFullYear() > 2100 ? 'Komentar dibatasi permanen' : 'Komentar dibatasi s/d ' + fmt(u.mute_until)) : 'Aktif';
          return [u.name, u.email, fmt(u.created_at), u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString('id-ID') : '-', `${u.posts} artikel, ${u.comments} komentar`, status, a];
        })));
      };
      q.oninput = draw; draw(); w.append(q, box); return w;
    },
    Kategori: () => {
      const w = el('div', 'box'), rows = el('div');
      cats.forEach(c => {
        const d = el('div', 'cm'), nm = el('input'), so = el('input');
        nm.value = c.name; nm.maxLength = 30; so.type = 'number'; so.value = c.sort || 0;
        d.append(el('p', 'muted', 'Alamat: /' + c.slug), field('Nama', nm), field('Urutan (kecil tampil lebih dulu)', so),
          btn('Simpan', () => call(sb.from('categories').update({ name: nm.value.trim() || c.name, sort: +so.value || 0 }).eq('id', c.id))),
          btn('Hapus', async () => { if (confirm('Hapus kategori ini? Hanya bisa jika tidak ada artikelnya.')) await call(sb.from('categories').delete().eq('id', c.id)); }));
        rows.append(d);
      });
      const nn = el('input'); nn.maxLength = 30; nn.placeholder = 'Nama kategori baru';
      const add = btn('Tambah kategori', async () => {
        const name = nn.value.trim(), slug = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!name || slug.length < 2) return alert('Isi nama kategori dengan huruf atau angka.');
        if (['login', 'kirim', 'admin', 'saya', 'tentang', 'privasi', 'kontak', 'verifikasi', 'ketentuan', 'sandi', 'penulis', 'tersimpan', 'tag', 'scripts', 'supabase', 'assets'].includes(slug)) return alert('Nama itu dipakai sistem. Pilih nama lain.');
        await call(sb.from('categories').insert({ name, slug, sort: cats.length + 1 }));
      });
      w.append(rows, el('h2', null, 'Tambah kategori'), nn, add, el('p', 'muted', 'Alamat (slug) tidak bisa diubah agar link artikel lama tetap jalan.'));
      return w;
    },
    Komentar: () => {
      const w = el('div'); w.append(el('p', 'muted', 'Memuat…'));
      sb.from('comments').select('id,body,created_at,profiles!comments_user_id_fkey(name),posts(title,slug,categories(slug))').order('created_at', { ascending: false }).limit(50)
        .then(({ data }) => w.replaceChildren(table(['Waktu', 'Penulis', 'Komentar', 'Artikel', ''], (data || []).map(c => [fmt(c.created_at), (c.profiles && c.profiles.name) || '-', c.body,
          c.posts ? link(c.posts.title, `/${c.posts.categories.slug}/${c.posts.slug}`) : '-', btn('Hapus', () => call(sb.from('comments').delete().eq('id', c.id)))]))));
      return w;
    },
    Laporan: () => {
      const w = el('div'); w.append(el('p', 'muted', 'Memuat…'));
      sb.from('reports').select('id,reason,created_at,profiles!reports_user_id_fkey(name),comments(id,body,profiles!comments_user_id_fkey(name))').order('created_at', { ascending: false }).limit(50)
        .then(({ data }) => w.replaceChildren(table(['Waktu', 'Pelapor', 'Komentar', 'Alasan', 'Aksi'], (data || []).map(x => {
          const a = el('span');
          a.append(...(x.comments ? [btn('Hapus komentar', () => call(sb.from('comments').delete().eq('id', x.comments.id)))] : []), btn('Abaikan', () => call(sb.from('reports').delete().eq('id', x.id))));
          return [fmt(x.created_at), (x.profiles && x.profiles.name) || '-', x.comments ? ((x.comments.profiles ? x.comments.profiles.name + ': ' : '') + x.comments.body) : '(sudah dihapus)', x.reason || '-', a];
        }))));
      return w;
    },
    Statistik: () => {
      const w = el('div'); w.append(el('p', 'muted', 'Memuat…'));
      const days = [...Array(14)].map((_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
      sb.from('daily_views').select('day,n').gte('day', days[0]).then(({ data }) => {
        const sum = {}; (data || []).forEach(x => { sum[x.day] = (sum[x.day] || 0) + x.n; });
        const max = Math.max(1, ...days.map(d => sum[d] || 0)), g = el('div', 'bars');
        days.forEach(d => { const b = el('div', 'bar'), f = el('span'); f.style.height = Math.round((sum[d] || 0) / max * 100) + '%'; b.title = d + ': ' + (sum[d] || 0); b.append(f, el('small', null, d.slice(8))); g.append(b); });
        w.replaceChildren(el('p', 'muted', 'Dibaca per hari, 14 hari terakhir (total ' + days.reduce((a, d) => a + (sum[d] || 0), 0) + ')'), g);
      });
      return w;
    },
    Aktivitas: () => {
      const w = el('div');
      w.append(btn('Hapus semua log', async () => { if (confirm('Hapus semua log aktivitas?')) await call(sb.from('activity').delete().gt('id', 0)); }),
        table(['Waktu', 'Pelaku', 'Aksi', 'Detail', ''], acts.map(a => [new Date(a.created_at).toLocaleString('id-ID'), names[a.user_id] || '-', a.action, a.detail || '', btn('Hapus', () => call(sb.from('activity').delete().eq('id', a.id)))])));
      return w;
    },
    Pengaturan: () => {
      const w = el('div', 'box'), an = el('textarea'), ao = el('input'), co = el('input'), cp = el('input'), mn = el('textarea'), sv = el('button', 'btn', 'Simpan pengaturan'), ms = el('p', 'ok');
      an.maxLength = 200; an.value = (conf.announcement && conf.announcement.text) || ''; ao.type = 'checkbox'; ao.checked = !!(conf.announcement && conf.announcement.on);
      co.type = 'checkbox'; co.checked = !(conf.comments && conf.comments.on === false); cp.type = 'number'; cp.min = 1; cp.max = 20; cp.value = (conf.comments && conf.comments.per_min) || 3;
      mn.value = ((conf.menu && conf.menu.items) || []).map(x => x.t + ' | ' + x.h).join('\n');
      const hs = el('input'), hc = el('input'); hs.type = hc.type = 'checkbox'; hs.checked = !(conf.home && conf.home.search === false); hc.checked = !(conf.home && conf.home.chips === false);
      const bw = el('textarea'); bw.maxLength = 1000; bw.value = ((conf.banned && conf.banned.words) || []).join(', ');
      const csv = (name, head, rows) => {
        const q = v => '"' + String(v == null ? '' : v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"';
        const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [head, ...rows].map(x => x.map(q).join(',')).join('\n')], { type: 'text/csv' })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
      };
      w.append(field('Pengumuman (tampil di atas semua halaman)', an), field('Tampilkan pengumuman', ao), field('Komentar aktif', co), field('Batas komentar per menit (per akun)', cp),
        field('Menu utama, satu baris: Label | /alamat (kosongkan untuk bawaan)', mn),
        field('Tampilkan kotak pencarian di beranda', hs), field('Tampilkan tombol kategori di beranda', hc), field('Kata terlarang di komentar (pisahkan dengan koma)', bw), sv, ms,
        el('h2', null, 'Cadangan data'),
        btn('Unduh daftar artikel (CSV)', () => csv('artikel.csv', ['Judul', 'Status', 'Dibaca', 'Penulis'], posts.map(p => [p.title, p.status, p.views, p.profiles && p.profiles.name]))),
        btn('Unduh daftar pengguna (CSV)', () => csv('pengguna.csv', ['Nama', 'Email', 'Daftar', 'Artikel', 'Komentar'], users.map(u => [u.name, u.email, u.created_at, u.posts, u.comments]))));
      sv.onclick = guard(async () => {
        const items = mn.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(([t, h]) => t && h && ((h.startsWith('/') && !h.startsWith('//')) || h.startsWith('https://'))).map(([t, h]) => ({ t: t.slice(0, 30), h: h.slice(0, 200) })).slice(0, 12);
        const { error } = await sb.from('site_settings').upsert([{ key: 'announcement', value: { on: ao.checked, text: an.value.trim() } }, { key: 'comments', value: { on: co.checked, per_min: Math.min(20, Math.max(1, +cp.value || 3)) } }, { key: 'menu', value: { items } }, { key: 'home', value: { search: hs.checked, chips: hc.checked } }, { key: 'banned', value: { words: bw.value.split(',').map(x => x.trim().toLowerCase()).filter(x => x.length >= 2).slice(0, 100) } }]);
        ms.className = error ? 'err' : 'ok'; ms.textContent = error ? 'Gagal: ' + error.message : 'Tersimpan.';
        if (!error) { await loadConf(); await who(); }
      });
      return w;
    }
  };
  Object.keys(views).forEach((k, i) => {
    const b = el('button', i ? '' : 'on', k);
    b.onclick = () => { tabs.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); pane.replaceChildren(views[k]()); };
    tabs.append(b);
  });
  pane.append(views.Artikel());
}

async function infoPage(key) {
  const my = rid; let P = null;
  try { P = (await (await fetch('/pages.json')).json())[key]; } catch (e) { }
  if (my !== rid) return; if (!P) return notFound();
  seo(P.title, P.desc);
  const w = el('div', 'art'); w.append(el('h1', null, P.title));
  P.blocks.forEach(([t, v]) => {
    if (t === 'h2') w.append(el('h2', null, v)); else if (t === 'p') w.append(el('p', 'prose', v));
    else if (t === 'ul') { const u = el('ul', 'prose'); v.forEach(x => u.append(el('li', null, x))); w.append(u); }
    else if (t === 'links') { const p = el('p', 'prose'); v.forEach(([x, h], i) => { if (i) p.append(el('br')); p.append(ext(x, h)); }); w.append(p); }
  });
  app.replaceChildren(w);
}

async function verified() {
  const my = rid; seo('Status akun', 'Status masuk dan konfirmasi akun.'); noidx();
  app.replaceChildren(el('p', 'muted', 'Memproses…'));
  await who(); if (my !== rid) return;
  const raw = location.hash + '?' + location.search, bad = /error/i.test(raw), w = el('div', 'box');
  if (me) w.append(el('h1', null, SIGNUP ? 'Emailmu telah dikonfirmasi' : 'Berhasil masuk'), el('p', 'ok', 'Selamat datang, ' + me.name + '.'), ...(/^Pengguna-\d{4}$/.test(me.name) ? [el('p', 'muted', 'Nama tampilanmu masih bawaan. Atur namamu di halaman Artikel saya agar tulisan dan komentarmu mudah dikenali.'), link('Atur nama tampilan', '/saya', 'btn out')] : []), link('Ke beranda', '/', 'btn'));
  else if (bad) w.append(el('h1', null, 'Tautan tidak berlaku'),
    el('p', 'err', 'Tautan sudah kedaluwarsa atau pernah dipakai. Coba masuk, atau daftar ulang untuk mendapat tautan baru.'), link('Kembali ke halaman masuk', '/login', 'btn'));
  else w.append(el('h1', null, 'Emailmu telah dikonfirmasi'), el('p', 'ok', 'Akunmu aktif. Silakan masuk untuk menulis dan berkomentar.'), link('Masuk sekarang', '/login', 'btn'));
  app.replaceChildren(w);
  if (me || bad) history.replaceState(null, '', '/verifikasi');
  if (me && !/^Pengguna-\d{4}$/.test(me.name)) setTimeout(() => { if (my === rid) go('/'); }, 1500);
}

function newPass() {
  seo('Kata sandi baru', 'Atur ulang kata sandi.'); noidx();
  const f = el('form', 'box'), pw = el('input'), msg = el('p', 'err'), b = el('button', 'btn', 'Simpan');
  pw.type = 'password'; pw.minLength = 8; pw.required = true; pw.autocomplete = 'new-password';
  f.onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password: pw.value });
    msg.className = error ? 'err' : 'ok'; msg.textContent = error ? 'Gagal. Buka lagi tautan dari email, lalu coba sandi yang berbeda.' : 'Kata sandi diperbarui.';
  };
  f.append(el('h1', null, 'Kata sandi baru'), field('Kata sandi (min. 8 karakter)', pw), b, msg); app.replaceChildren(f);
}

async function author(id) {
  const my = rid;
  const [{ data: u }, { data: ps }] = await Promise.all([
    sb.from('profiles').select('name,bio,avatar_url').eq('id', id).maybeSingle(),
    sb.from('posts').select('title,slug,excerpt,image_url,views,published_at,pinned,categories!inner(slug,name),profiles!posts_author_id_fkey(name)').eq('author_id', id).eq('status', 'published').order('published_at', { ascending: false }).limit(100)]);
  if (my !== rid) return; if (!u) return notFound();
  seo(u.name, u.bio || 'Tulisan ' + u.name + ' di ChronoxStar Blog.');
  const g = el('div', 'grid'); (ps || []).forEach(p => g.append(card(p)));
  app.replaceChildren(avatar(u.name, u.avatar_url), el('h1', null, u.name), el('p', 'muted', u.bio || ''), g);
}

function readLater() {
  seo('Tersimpan', 'Artikel yang kamu simpan di perangkat ini.'); noidx();
  const u = el('ul', 'prose');
  saved().filter(x => x && /^\/(?!\/)/.test(x.h)).forEach(x => { const li = el('li'); li.append(link(x.t, x.h)); u.append(li); });
  app.replaceChildren(el('h1', null, 'Tersimpan'), el('p', 'muted', u.children.length ? 'Disimpan di perangkat ini saja.' : 'Belum ada artikel tersimpan.'), u);
}

async function tagPage(t) {
  const my = rid, series = t.startsWith('seri-');
  const { data } = await sb.from('posts').select('title,slug,excerpt,image_url,views,published_at,pinned,categories!inner(slug,name),profiles!posts_author_id_fkey(name)').contains('tags', [t]).eq('status', 'published').order('published_at', { ascending: series }).limit(100);
  if (my !== rid) return; if (!data || !data.length) return notFound();
  const title = series ? 'Seri: ' + t.slice(5).replace(/-/g, ' ') : '#' + t;
  seo(title, 'Artikel ' + title + ' di ChronoxStar Blog.');
  const g = el('div', 'grid'); data.forEach((p, i) => { const c = card(p); if (series) c.prepend(el('p', 'muted', 'Bagian ' + (i + 1))); g.append(c); });
  app.replaceChildren(el('h1', null, title), g);
}

async function route() {
  rid++; window.onbeforeunload = null; scrollTo(0, 0);
  if (location.pathname.startsWith('/index.php')) history.replaceState(null, '', cpath() + location.search);
  const seg = location.pathname.replace(/^\/index\.php/, '').split('/').filter(Boolean), [a, b] = seg;
  if (!seg.length) return home();
  if (seg.length === 1 && a === 'login') return auth();
  if (seg.length === 1 && a === 'kirim') return editor();
  if (seg.length === 1 && a === 'admin') return admin();
  if (seg.length === 2 && a === 'kirim' && /^[0-9a-f-]{36}$/.test(b)) return editor(b);
  if (seg.length === 1 && a === 'saya') return mine();
  if (seg.length === 1 && a === 'tentang') return about();
  if (seg.length === 1 && (a === 'privasi' || a === 'kontak' || a === 'ketentuan')) return infoPage(a);
  if (seg.length === 1 && a === 'sandi') return newPass();
  if (seg.length === 1 && a === 'tersimpan') return readLater();
  if (seg.length === 2 && a === 'tag' && /^[a-z0-9-]{2,30}$/.test(b)) return tagPage(b);
  if (seg.length === 2 && a === 'penulis' && /^[0-9a-f-]{36}$/.test(b)) return author(b);
  if (seg.length === 1 && a === 'verifikasi') return verified();
  if (seg.length === 1 && okSeg(a)) return home(a);
  if (seg.length === 2 && okSeg(a) && okSeg(b)) return article(a, b);
  notFound();
}

(async () => {
  await Promise.all([loadCats(), loadConf()]); await who(); route();
  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') clearDrafts(); if (ev === 'SIGNED_OUT' || ev === 'SIGNED_IN') who(); });
})();

const setT = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem('t', t); } catch (e) { } };
(() => { let t; try { t = localStorage.getItem('t'); } catch (e) { } setT(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); })();
$('#theme').onclick = () => setT(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
addEventListener('scroll', () => {
  const h = document.documentElement, max = h.scrollHeight - innerHeight;
  $('#bar').style.width = $('.art') && max > 0 ? Math.min(100, scrollY / max * 100) + '%' : '0';
}, { passive: true });

(() => { let k; try { k = localStorage.getItem('skin'); } catch (e) { } setSkin(SKINS.some(x => x[0] === k) ? k : 'classic'); })();
