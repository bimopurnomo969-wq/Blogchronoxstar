'use strict';
// ISI 3 NILAI INI (hanya anon key, JANGAN service_role)
const SB_URL = 'https://mlxwaxjkwmitpgzqshie.supabase.co', SB_KEY = 'sb_publishable_mCBzyoMNTLcXJ_9LvI-ZVQ_PzvVVtW6', TS_KEY = 'TURNSTILE_SITE_KEY'; // SB_KEY = publishable key (sb_publishable_...)
const SITE = 'https://chronoxstar-dev.my.id';
const cpath = () => location.pathname.replace(/^\/index\.php/, '').replace(/(.)\/$/, '$1') || '/';
const sb = supabase.createClient(SB_URL, SB_KEY);
const $ = s => document.querySelector(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const link = (x, h, c) => { const a = el('a', c, x); a.href = h; a.dataset.l = 1; return a; };
const fmt = d => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const okImg = u => typeof u === 'string' && u.startsWith(SB_URL + '/storage/v1/object/public/covers/');
const okSeg = s => /^[a-z0-9-]{1,80}$/.test(s);
const app = $('#app');
let me = null, cats = [], nav = 0;
const saved = () => { try { const x = JSON.parse(localStorage.getItem('s')); return Array.isArray(x) ? x : []; } catch (e) { return []; } };

DOMPurify.addHook('afterSanitizeAttributes', n => {
  if (n.tagName === 'A') { n.setAttribute('rel', 'noopener noreferrer nofollow ugc'); n.setAttribute('target', '_blank'); }
});
const clean = md => DOMPurify.sanitize(marked.parse(md),
  { FORBID_TAGS: ['style', 'form', 'input', 'iframe', 'button', 'select', 'textarea'], FORBID_ATTR: ['style', 'class', 'id', 'name'] });

const go = p => { history.pushState(null, '', p); route(); };
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-l]');
  if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button) { e.preventDefault(); setMenu(false); go(a.getAttribute('href')); }
});
const setMenu = open => { $('#menu').hidden = !open; const b = $('#burger'); b.textContent = open ? '✕' : '☰'; b.setAttribute('aria-expanded', open); };
$('#burger').onclick = () => setMenu($('#menu').hidden);
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
addEventListener('popstate', route);

function noidx() { $('meta[name=robots]').setAttribute('content', 'noindex,nofollow'); }
function seo(t, d, img, ld) {
  document.title = t + ' | ChronoxStar Blog';
  $('meta[name=robots]').setAttribute('content', 'index,follow');
  const set = (s, a, v) => { const m = $(s); if (m) m.setAttribute(a, v); };
  set('meta[name=description]', 'content', d);
  set('link[rel=canonical]', 'href', SITE + cpath());
  set('meta[property="og:title"]', 'content', t);
  set('meta[property="og:description"]', 'content', d);
  set('meta[property="og:image"]', 'content', img || SITE + '/og.png');
  $('#ld').textContent = JSON.stringify(ld || { '@context': 'https://schema.org', '@type': 'WebSite', name: 'ChronoxStar Blog', url: SITE + '/' });
}

function mark() {
  const here = '/' + (cpath().split('/')[1] || '');
  document.querySelectorAll('#rubrik a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === here));
}

async function who() {
  const { data: { session } } = await sb.auth.getSession();
  me = null;
  if (session) { const { data } = await sb.from('profiles').select('id,name,role').eq('id', session.user.id).maybeSingle(); me = data; }
  const m = $('#menu'); m.replaceChildren();
  let rub = $('#rubrik');
  if (!rub) { rub = el('nav'); rub.id = 'rubrik'; rub.setAttribute('aria-label', 'Rubrik'); m.before(rub); }
  const list = [['Beranda', '/'], ...cats.map(c => [c.name, '/' + c.slug])];
  rub.replaceChildren(...list.map(([t, h]) => link(t, h))); mark();
  const group = (title, cls, items) => { const d = el('div', 'sec ' + cls); items.forEach(([t, h]) => d.append(link(t, h))); m.append(el('h2', null, title), d); };
  group('Rubrik', 'rub', list);
  group('Menu', '', [['Kirim artikel', '/kirim'], ...(me ? [['Artikel saya', '/saya']] : []), ['Tersimpan', '/tersimpan'], ['Tentang', '/tentang'], ...(me && me.role === 'admin' ? [['Dasbor admin', '/admin']] : [])]);
  if (me) {
    const b = el('button', 'btn out', 'Keluar (' + me.name + ')');
    b.onclick = async () => { await sb.auth.signOut(); setMenu(false); await who(); go('/'); };
    m.append(b);
  } else m.append(link('Masuk atau daftar', '/login', 'btn'));
}

function card(p) {
  const a = el('article', 'card');
  if (okImg(p.image_url)) { const i = el('img'); i.src = p.image_url; i.alt = p.title; i.loading = 'lazy'; a.append(i); }
  const h = el('h3'); h.append(link(p.title, `/${p.categories.slug}/${p.slug}`));
  a.append(el('span', 'tag', p.categories.name), h);
  if (p.excerpt) a.append(el('p', 'ringkas', p.excerpt));
  a.append(el('p', 'muted', [p.profiles?.name || 'Anonim', fmt(p.published_at), p.views ? p.views + ' dibaca' : ''].filter(Boolean).join(' · ')));
  return a;
}

async function home(cat) {
  const c = cat && cats.find(x => x.slug === cat);
  if (cat && !c) return notFound();
  seo(c ? c.name : 'Beranda', c ? `Artikel kategori ${c.name} di ChronoxStar Blog.` : 'ChronoxStar Blog: ruang esai, berita, dan gagasan dari berbagai bidang.');
  app.replaceChildren();
  let term = '', ord = 'published_at', tm;
  const hero = el('section', 'hero'); hero.append(el('h1', null, c ? c.name : 'ChronoxStar Blog'),
    el('p', null, c ? 'Artikel dalam kategori ini.' : 'Esai, berita, dan gagasan. Baca, diskusikan, dan kirim tulisanmu.'));
  const si = el('input', 'search'); si.type = 'search'; si.placeholder = 'Cari artikel…'; si.maxLength = 60; si.setAttribute('aria-label', 'Cari artikel');
  hero.append(si);
  si.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { term = si.value.replace(/[%_\\,()*]/g, ' ').trim(); load(ord); }, 300); };
  const front = el('div', 'front'), col = el('div'), list = el('div', 'news'), pop = el('aside', 'populer');
  const judul = el('h2', null, 'Terbaru'); col.append(judul, list); front.append(col, pop); pop.hidden = true;
  app.append(hero, front);
  let top = sb.from('posts').select('title,slug,categories!inner(slug,name)').eq('status', 'published').order('views', { ascending: false }).limit(5);
  if (c) top = top.eq('categories.slug', c.slug);
  top.then(({ data }) => {
    if (!data?.length) return;
    const ol = el('ol'); data.forEach(p => { const li = el('li'); li.append(link(p.title, `/${p.categories.slug}/${p.slug}`)); ol.append(li); });
    pop.append(el('h2', null, 'Terpopuler'), ol); pop.hidden = !!term;
  });
  if (!c) sb.from('settings').select('value').eq('key', 'pengumuman').maybeSingle().then(({ data }) => { if (data?.value && hero.isConnected) hero.before(el('p', 'card', data.value)); });
  let seq = 0, from = 0;
  const more = el('button', 'btn out more', 'Muat lebih banyak'); more.onclick = () => load(ord, true);
  async function load(order, add) {
    const my = ++seq; more.remove(); more.disabled = false; pop.hidden = !!term || !pop.firstChild;
    judul.textContent = term ? `Hasil pencarian “${term}”` : 'Terbaru';
    if (!add) { from = 0; list.replaceChildren(el('p', 'muted', 'Memuat…')); }
    let q = sb.from('posts').select('title,slug,excerpt,image_url,views,published_at,categories!inner(slug,name),profiles(name)')
      .eq('status', 'published').order(order, { ascending: false }).order('id').range(from, from + 11);
    if (c) q = q.eq('categories.slug', c.slug);
    if (term) { const t = term.replace(/"/g, ' '); q = q.or(`title.ilike."%${t}%",excerpt.ilike."%${t}%",body.ilike."%${t}%"`); }
    const { data, error } = await q;
    if (my !== seq) return;
    if (!add) list.replaceChildren();
    if (error) return list.append(el('p', 'err', 'Gagal memuat artikel. Muat ulang halaman.'));
    if (!data.length && !add) return list.append(el('p', 'muted', term ? 'Tidak ada artikel yang cocok. Coba kata lain.' : 'Belum ada artikel. Jadilah yang pertama menulis.'));
    data.forEach((p, i) => { const k = card(p); if (!add && !i && !term && order === 'published_at') k.classList.add('feat'); list.append(k); });
    from += data.length; if (data.length === 12) col.append(more);
  }
  load('published_at');
}

function notFound() {
  seo('Tidak ditemukan', 'Halaman tidak ditemukan.'); noidx();
  app.replaceChildren(el('h1', null, 'Halaman tidak ditemukan'), link('Kembali ke beranda', '/', 'btn'));
}

async function article(cat, slug) {
  const my = nav;
  const { data: p } = await sb.from('posts').select('*,categories!inner(slug,name),profiles(name)')
    .eq('slug', slug).eq('categories.slug', cat).maybeSingle();
  if (my !== nav) return;
  if (!p) return notFound();
  if (p.status === 'published') sb.rpc('add_view', { pid: p.id });
  const desc = p.excerpt || p.body.slice(0, 150).replace(/[#*_>`\[\]]/g, '');
  seo(p.title, desc, okImg(p.image_url) ? p.image_url : null, {
    '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: desc,
    image: okImg(p.image_url) ? [p.image_url] : [SITE + '/og.png'], datePublished: p.published_at,
    author: { '@type': 'Person', name: p.profiles?.name || 'Anonim' },
    publisher: { '@type': 'Organization', name: 'ChronoxStar Blog', logo: { '@type': 'ImageObject', url: SITE + '/favicon-512.png' } },
    mainEntityOfPage: SITE + cpath()
  });
  app.replaceChildren();
  const w = el('div', 'art');
  w.append(el('span', 'tag', p.categories.name), el('h1', null, p.title),
    el('p', 'muted', `${p.profiles?.name || 'Anonim'} · ${fmt(p.published_at)} · ${p.views} dibaca · ${Math.max(1, Math.ceil(p.body.split(/\s+/).length / 200))} menit baca`));
  if (okImg(p.image_url)) { const i = el('img', 'cover'); i.src = p.image_url; i.alt = p.title; w.append(i); }
  const body = el('div', 'prose'); body.innerHTML = clean(p.body); w.append(body);
  const wa = el('a', 'btn out', 'Bagikan ke WhatsApp'); wa.target = '_blank'; wa.rel = 'noopener';
  wa.href = 'https://wa.me/?text=' + encodeURIComponent(p.title + ' ' + SITE + cpath()); w.append(wa);

  // like
  const lk = el('button', 'btn out'), msg = el('p', 'err');
  let liked = false, n = 0;
  const draw = () => { lk.textContent = (liked ? 'Disukai' : 'Suka') + ` (${n})`; lk.className = 'btn' + (liked ? ' liked' : ' out'); };
  const { count } = await sb.from('likes').select('*', { count: 'exact', head: true }).eq('post_id', p.id); n = count || 0;
  if (me) { const { data } = await sb.from('likes').select('post_id').eq('post_id', p.id).eq('user_id', me.id).maybeSingle(); liked = !!data; }
  if (my !== nav) return;
  draw();
  lk.onclick = async () => {
    if (!me) return go('/login');
    lk.disabled = true;
    const r = liked ? await sb.from('likes').delete().eq('post_id', p.id).eq('user_id', me.id) : await sb.from('likes').insert({ post_id: p.id });
    if (!r.error) { liked = !liked; n += liked ? 1 : -1; draw(); } else msg.textContent = 'Gagal menyimpan like.';
    lk.disabled = false;
  };
  const sh = el('button', 'btn out', 'Bagikan');
  sh.onclick = async () => { const u = SITE + cpath(); try { if (navigator.share) await navigator.share({ title: p.title, url: u }); else { await navigator.clipboard.writeText(u); sh.textContent = 'Tautan disalin'; } } catch (e) { } };
  const sv = el('button', 'btn out'), here = cpath();
  const mark = () => sv.textContent = saved().some(x => x.h === here) ? 'Tersimpan ✓' : 'Simpan';
  sv.onclick = () => { const s = saved(), rest = s.filter(x => x.h !== here); if (rest.length === s.length) rest.unshift({ h: here, t: p.title }); try { localStorage.setItem('s', JSON.stringify(rest.slice(0, 100))); } catch (e) { } mark(); };
  mark();
  w.append(el('hr'), lk, ' ', sh, ' ', sv, msg);

  // komentar
  const cw = el('section'); cw.append(el('h2', null, 'Komentar'));
  async function comments() {
    cw.querySelectorAll('.cm').forEach(x => x.remove());
    const { data } = await sb.from('comments').select('id,body,created_at,user_id,profiles(name)').eq('post_id', p.id).order('created_at');
    (data || []).forEach(c => {
      const d = el('div', 'cm'); d.append(el('strong', null, c.profiles?.name || 'Anonim'), el('span', 'muted', ' · ' + fmt(c.created_at)), el('p', null, c.body));
      if (me && (me.role === 'admin' || me.id === c.user_id)) {
        const x = el('button', 'btn out', 'Hapus');
        x.onclick = async () => { if (!confirm('Hapus komentar ini?')) return; await sb.from('comments').delete().eq('id', c.id); comments(); };
        d.append(x);
      }
      cw.append(d);
    });
  }
  if (me) {
    const f = el('form', 'box'), t = el('textarea'), e = el('p', 'err');
    t.maxLength = 1000; t.required = true; t.placeholder = 'Tulis komentar…';
    f.append(t, el('button', 'btn', 'Kirim komentar'), e);
    f.onsubmit = async ev => {
      ev.preventDefault(); e.textContent = '';
      if (!t.value.trim()) return;
      const { error } = await sb.from('comments').insert({ post_id: p.id, body: t.value.trim() });
      if (error) e.textContent = error.message.includes('cepat') ? 'Terlalu cepat, coba lagi sebentar.' : 'Komentar gagal dikirim.';
      else { t.value = ''; comments(); }
    };
    cw.append(f);
  } else cw.append(link('Masuk untuk berkomentar', '/login', 'btn out'));
  w.append(cw); app.append(w); comments();
  const { data: rel } = await sb.from('posts').select('title,slug,excerpt,image_url,views,published_at,categories!inner(slug,name),profiles(name)')
    .eq('status', 'published').eq('categories.slug', cat).neq('id', p.id).order('published_at', { ascending: false }).limit(3);
  if (rel && rel.length) { const rs = el('section'), g = el('div', 'news'); rs.className = 'baca'; rs.append(el('h2', null, 'Baca juga')); rel.forEach(x => g.append(card(x))); rs.append(g); w.append(rs); }
}

function field(label, node) { const l = el('label', null, label); l.append(node); return l; }
function captcha(box) {
  if (TS_KEY.startsWith('TURNSTILE')) return () => undefined;
  const d = el('div'); box.append(d); let id;
  const draw = () => { if (d.isConnected) id = turnstile.render(d, { sitekey: TS_KEY }); };
  if (window.turnstile) setTimeout(draw);
  else { const sc = el('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.onload = draw; document.head.append(sc); }
  return () => window.turnstile && id !== undefined ? turnstile.getResponse(id) : undefined;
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
  const fg = el('button', 'btn out', 'Lupa kata sandi?'); fg.type = 'button';
  f.append(el('h1', null, 'Masuk atau daftar'), field('Email', em), field('Kata sandi (min. 8 karakter)', pw), field('Nama tampilan (untuk pendaftaran)', nm), bi, bu, fg, msg);
  const run = async fn => {
    msg.className = 'err'; msg.textContent = '';
    const captchaToken = tok();
    const { error } = await fn(captchaToken);
    if (error) { msg.textContent = /confirm/i.test(error.message) ? 'Email belum dikonfirmasi. Cek kotak masuk atau folder spam.' : 'Gagal: periksa email, kata sandi, dan verifikasi.'; if (window.turnstile) turnstile.reset(); return false; }
    return true;
  };
  bi.onclick = async () => { if (await run(t => sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value, options: { captchaToken: t } }))) { await who(); go('/'); } };
  fg.onclick = async () => {
    if (!em.value || !em.checkValidity()) { msg.textContent = 'Isi email yang benar dulu.'; return; }
    if (await run(t => sb.auth.resetPasswordForEmail(em.value.trim(), { captchaToken: t, redirectTo: SITE + '/reset' }))) { msg.className = 'ok'; msg.textContent = 'Jika email terdaftar, tautan reset sudah dikirim.'; }
  };
  bu.onclick = async () => {
    if (!nm.value.trim()) { msg.textContent = 'Nama tampilan wajib diisi.'; return; }
    if (!em.checkValidity() || !pw.checkValidity()) return em.reportValidity() && pw.reportValidity();
    if (await run(t => sb.auth.signUp({ email: em.value.trim(), password: pw.value, options: { data: { name: nm.value.trim() }, captchaToken: t, emailRedirectTo: SITE + '/' } })))
    { msg.className = 'ok'; msg.textContent = 'Berhasil. Kami mengirim email konfirmasi. Klik tautannya dulu, baru bisa masuk dan menulis.'; }
  };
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

function reset() {
  seo('Atur ulang kata sandi', 'Buat kata sandi baru.'); noidx();
  const f = el('form', 'box'), pw = el('input'), msg = el('p', 'err');
  pw.type = 'password'; pw.required = true; pw.minLength = 8; pw.autocomplete = 'new-password';
  f.append(el('h1', null, 'Kata sandi baru'), field('Minimal 8 karakter', pw), el('button', 'btn', 'Simpan'), msg);
  f.onsubmit = async ev => { ev.preventDefault(); const { error } = await sb.auth.updateUser({ password: pw.value }); msg.className = error ? 'err' : 'ok'; msg.textContent = error ? 'Gagal. Buka lagi tautan dari email.' : 'Kata sandi diperbarui.'; };
  app.replaceChildren(f);
}

function bookmarks() {
  seo('Tersimpan', 'Artikel yang kamu simpan.'); noidx();
  const s = saved();
  app.replaceChildren(el('h1', null, 'Tersimpan'), el('p', 'muted', s.length ? 'Disimpan di perangkat ini.' : 'Belum ada artikel tersimpan.'));
  s.forEach(x => { if (/^\/[a-z0-9-]+\/[a-z0-9-]+$/.test(x.h)) { const d = el('div', 'cm'); d.append(link(x.t, x.h)); app.append(d); } });
}

const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
async function shrink(file, ratio) {
  if (!IMG_TYPES.includes(file.type) || file.size > 10485760) throw new Error('Foto harus JPG, PNG, atau WebP, maksimal 10 MB.');
  const img = await createImageBitmap(file);
  let w = img.width, h = img.height, x = 0, y = 0;
  if (ratio && w / h > ratio) { x = (w - h * ratio) / 2; w = h * ratio; }
  else if (ratio) { y = (h - w / ratio) / 2; h = w / ratio; }
  const k = Math.min(1, 1600 / Math.max(w, h)), c = el('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
  return c;
}

async function upImg(file, ratio) {
  const c = await shrink(file, ratio), make = t => new Promise(r => c.toBlob(r, t, 0.84));
  let blob = await make('image/webp');
  if (blob.type !== 'image/webp') blob = await make('image/jpeg');
  if (blob.size > 2097152) throw new Error('Foto masih terlalu besar. Pilih foto lain.');
  const path = `${me.id}/${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
  const { error } = await sb.storage.from('covers').upload(path, blob, { contentType: blob.type });
  if (error) throw new Error('Foto gagal diunggah. Pastikan email sudah dikonfirmasi.');
  return sb.storage.from('covers').getPublicUrl(path).data.publicUrl;
}

async function mine() {
  const my = nav;
  if (!me) return go('/login');
  seo('Artikel saya', 'Daftar artikelmu.'); noidx();
  app.replaceChildren(); app.append(el('h1', null, 'Artikel saya'), link('Tulis artikel baru', '/kirim', 'btn'));
  const { data, error } = await sb.from('posts').select('id,title,slug,status,views,categories(slug)').eq('author_id', me.id).order('created_at', { ascending: false });
  if (my !== nav) return;
  if (error) return app.append(el('p', 'err', 'Gagal memuat.'));
  if (!data.length) return app.append(el('p', 'muted', 'Belum ada artikel.'));
  const lbl = { published: 'Terbit', pending: 'Menunggu tinjauan admin', draft: 'Draf' };
  data.forEach(p => {
    const d = el('div', 'cm'), t = el('strong');
    if (p.status === 'published') t.append(link(p.title, `/${p.categories.slug}/${p.slug}`)); else t.textContent = p.title;
    d.append(t, el('p', 'muted', `${lbl[p.status]} · ${p.views} dibaca`));
    if (p.status !== 'published') {
      const e = el('button', 'btn out', 'Edit'), x = el('button', 'btn out', 'Hapus');
      e.onclick = () => go('/kirim/' + p.id);
      x.onclick = async () => { if (confirm('Hapus artikel ini?')) { await sb.from('posts').delete().eq('id', p.id); mine(); } };
      d.append(e, ' ', x);
    }
    app.append(d);
  });
}

async function editor(id) {
  if (!me) return go('/login');
  seo('Kirim artikel', 'Tulis dan kirim artikel ke ChronoxStar Blog.'); noidx();
  let post = null;
  const my = nav;
  if (id) { const { data } = await sb.from('posts').select('*').eq('id', id).maybeSingle(); if (!data) return notFound(); post = data; }
  if (my !== nav) return;
  const admin = me.role === 'admin';
  app.replaceChildren();
  if (post && post.status === 'published' && !admin) return app.append(el('p', 'err', 'Artikel yang sudah terbit hanya bisa diubah admin.'));
  const f = el('form', 'box'), msg = el('p', 'err');
  const ti = el('input'); ti.required = true; ti.minLength = 3; ti.maxLength = 160;
  const ct = el('select'); cats.forEach(c => { const o = el('option', null, c.name); o.value = c.id; ct.append(o); });
  const ex = el('textarea'); ex.maxLength = 300;
  const bd = el('textarea', 'big'); bd.required = true; bd.maxLength = 50000;
  const fi = el('input'); fi.type = 'file'; fi.accept = 'image/jpeg,image/png,image/webp';
  const bi = el('input'); bi.type = 'file'; bi.accept = 'image/jpeg,image/png,image/webp';
  const st = el('select'); [['published', 'Terbitkan'], ['pending', 'Menunggu tinjauan'], ['draft', 'Simpan draf']].forEach(([v, t]) => { const o = el('option', null, t); o.value = v; st.append(o); });
  const pick = list => { const x = el('select'); list.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; x.append(o); }); return x; };
  const shape = pick([['0', 'Asli (tanpa dipotong)'], [String(16 / 9), 'Lebar 16:9'], [String(3 / 2), 'Foto 3:2'], ['1', 'Kotak 1:1']]);
  const size = pick([['', 'Penuh'], ['#sedang', 'Sedang'], ['#kecil', 'Kecil']]);
  const view = el('div', 'preview');
  const preview = async () => {
    view.replaceChildren(); if (!fi.files[0]) return;
    try { view.append(await shrink(fi.files[0], Number(shape.value))); } catch (e) { view.textContent = e.message; }
  };
  fi.onchange = shape.onchange = preview;
  if (post) { ti.value = post.title; ct.value = post.category_id; ex.value = post.excerpt || ''; bd.value = post.body; st.value = post.status; }
  bi.onchange = async () => {
    const fl = bi.files[0]; if (!fl) return;
    msg.className = 'muted'; msg.textContent = 'Mengunggah foto…';
    try { const u = await upImg(fl), pos = bd.selectionStart ?? bd.value.length; bd.value = bd.value.slice(0, pos) + `\n![Deskripsi foto](${u}${size.value})\n` + bd.value.slice(pos); msg.textContent = 'Foto disisipkan ke isi artikel.'; }
    catch (e) { msg.className = 'err'; msg.textContent = e.message; }
    bi.value = '';
  };
  f.append(el('h1', null, post ? 'Edit artikel' : admin ? 'Tambah artikel' : 'Kirim artikel'), field('Judul', ti), field('Kategori', ct), field('Ringkasan (maks. 300 karakter)', ex),
    field('Isi artikel (Markdown: # judul, **tebal**, [teks](url))', bd), field('Ukuran foto di isi artikel', size), field('Sisipkan foto ke isi artikel', bi),
    field(post && post.image_url ? 'Ganti foto sampul (kosongkan untuk tetap memakai yang lama)' : 'Foto sampul', fi), field('Bentuk foto sampul', shape), view);
  if (admin) f.append(field('Status', st)); else f.append(el('p', 'muted', 'Artikel dari member ditinjau admin sebelum terbit.'));
  f.append(el('button', 'btn', post ? 'Simpan perubahan' : admin ? 'Simpan artikel' : 'Kirim untuk ditinjau'), msg);
  f.onsubmit = async ev => {
    ev.preventDefault(); msg.className = 'err'; msg.textContent = '';
    let url = post ? post.image_url : null;
    if (fi.files[0]) { try { url = await upImg(fi.files[0], Number(shape.value)); } catch (e) { return msg.textContent = e.message; } }
    const base = { category_id: +ct.value, title: ti.value.trim(), excerpt: ex.value.trim() || null, body: bd.value, image_url: url, status: admin ? st.value : 'pending' };
    let error;
    if (post) ({ error } = await sb.from('posts').update(base).eq('id', post.id));
    else {
      const slug = (ti.value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'artikel') + '-' + Math.random().toString(36).slice(2, 6);
      ({ error } = await sb.from('posts').insert({ ...base, author_id: me.id, slug }));
    }
    if (error) return msg.textContent = 'Artikel gagal disimpan: ' + (error.message.includes('Batas') ? 'batas 5 artikel per hari tercapai.' : 'pastikan email sudah dikonfirmasi.');
    go(admin ? '/admin' : '/saya');
  };
  app.append(f);
}

let adminTab = 'Artikel';
async function admin() {
  const my = nav;
  if (!me || me.role !== 'admin') return notFound();
  seo('Dasbor admin', 'Kelola situs.'); noidx();
  app.replaceChildren(); app.append(el('h1', null, 'Dasbor admin'));
  const [pr, ur, ar] = await Promise.all([
    sb.from('posts').select('id,title,slug,status,views,image_url,categories(slug),profiles(name)').order('created_at', { ascending: false }).limit(200),
    sb.rpc('admin_users'),
    sb.from('activity').select('*').order('created_at', { ascending: false }).limit(100)]);
  if (my !== nav) return;
  if (pr.error || ur.error) return app.append(el('p', 'err', 'Gagal memuat. Pastikan schema.sql terbaru sudah dijalankan.'));
  const posts = pr.data, users = ur.data, acts = ar.data || [], names = {};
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
  const btn = (t, fn) => { const b = el('button', 'btn out', t); b.onclick = fn; return b; };
  const call = async p => { const { error } = await p; if (error) alert('Gagal: ' + error.message); admin(); };
  const lbl = { published: 'Terbit', pending: 'Menunggu', draft: 'Draf' };
  const views = {
    Artikel: () => table(['Judul', 'Penulis', 'Status', 'Dibaca', 'Aksi'], posts.map(p => {
      const a = el('span');
      a.append(btn('Edit', () => go('/kirim/' + p.id)), btn(p.status === 'published' ? 'Tarik' : 'Terbitkan', () => call(sb.from('posts').update({ status: p.status === 'published' ? 'draft' : 'published' }).eq('id', p.id))),
        ...(p.status === 'pending' ? [btn('Tolak', () => call(sb.from('posts').update({ status: 'draft' }).eq('id', p.id)))] : []),
        btn('Hapus', async () => {
          if (!confirm('Hapus artikel ini permanen?')) return;
          if (okImg(p.image_url)) await sb.storage.from('covers').remove([p.image_url.split('/covers/')[1]]);
          call(sb.from('posts').delete().eq('id', p.id));
        }));
      return [link(p.title, `/${p.categories.slug}/${p.slug}`), p.profiles?.name || '-', lbl[p.status], String(p.views), a];
    })),
    Pengguna: () => table(['Nama', 'Email', 'Daftar', 'Login terakhir', 'Aktivitas', 'Status', 'Aksi'], users.map(u => {
      const a = el('span');
      if (u.role !== 'admin') a.append(btn(u.blocked ? 'Buka blokir' : 'Blokir', () => call(sb.rpc('admin_block', { uid: u.id, b: !u.blocked }))),
        btn('Hapus akun', () => { if (confirm('Hapus akun beserta semua artikel dan komentarnya?')) call(sb.rpc('admin_delete_user', { uid: u.id })); }));
      return [u.name, u.email, fmt(u.created_at), u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString('id-ID') : '-', `${u.posts} artikel, ${u.comments} komentar`, u.role === 'admin' ? 'Admin' : u.blocked ? 'Diblokir' : 'Aktif', a];
    })),
    Aktivitas: () => {
      const box = el('div');
      const t = table(['Aksi hapus', 'Waktu', 'Pelaku', 'Aksi', 'Detail'], acts.map(x => {
        const b = btn('Hapus', async () => {
          if (!confirm('Hapus catatan ini?')) return;
          const { error } = await sb.from('activity').delete().eq('id', x.id);
          if (error) return alert('Gagal: ' + error.message);
          acts.splice(acts.indexOf(x), 1); b.closest('tr').remove();
        });
        return [b, new Date(x.created_at).toLocaleString('id-ID'), names[x.user_id] || '-', x.action, x.detail || ''];
      }));
      box.append(btn('Hapus semua', () => { if (confirm('Hapus SEMUA catatan aktivitas?')) call(sb.from('activity').delete().gt('id', 0)); }), t);
      return box;
    },
    Komentar: () => {
      const box = el('div', null, 'Memuat…');
      sb.from('comments').select('id,body,created_at,profiles(name),posts(title,slug,categories(slug))').order('created_at', { ascending: false }).limit(100).then(({ data, error }) => {
        if (error) return box.textContent = 'Gagal memuat komentar.';
        box.replaceChildren(table(['Aksi', 'Penulis', 'Komentar', 'Artikel'], data.map(k => [
          btn('Hapus', () => { if (confirm('Hapus komentar ini?')) call(sb.from('comments').delete().eq('id', k.id)); }),
          k.profiles?.name || '-', k.body, k.posts ? link(k.posts.title, `/${k.posts.categories.slug}/${k.posts.slug}`) : '-'])));
      });
      return box;
    },
    Kategori: () => {
      const refresh = async p => {
        const { error } = await p;
        if (error) return alert(error.code === '23503' ? 'Kategori masih berisi artikel.' : 'Gagal: ' + error.message);
        const { data } = await sb.from('categories').select('id,slug,name').order('name'); cats = data || [];
        await who(); admin();
      };
      const box = el('div');
      box.append(btn('Tambah kategori', () => {
        const name = (prompt('Nama kategori baru:') || '').trim().slice(0, 40);
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (slug) refresh(sb.from('categories').insert({ name, slug }));
      }), table(['Nama', 'Alamat', 'Aksi'], cats.map(c => {
        const a = el('span');
        a.append(btn('Ubah nama', () => { const name = (prompt('Nama baru:', c.name) || '').trim().slice(0, 40); if (name) refresh(sb.from('categories').update({ name }).eq('id', c.id)); }),
          btn('Hapus', () => { if (confirm('Hapus kategori ' + c.name + '?')) refresh(sb.from('categories').delete().eq('id', c.id)); }));
        return [c.name, '/' + c.slug, a];
      })));
      return box;
    },
    Situs: () => {
      const box = el('div', 'box'), ta = el('textarea'), msg = el('p', 'muted');
      ta.maxLength = 300;
      sb.from('settings').select('value').eq('key', 'pengumuman').maybeSingle().then(({ data }) => ta.value = data?.value || '');
      box.append(field('Pengumuman di beranda (kosongkan untuk menyembunyikan)', ta),
        btn('Simpan pengumuman', async () => { const { error } = await sb.from('settings').upsert({ key: 'pengumuman', value: ta.value.trim() }); msg.textContent = error ? 'Gagal. Jalankan SQL fitur admin.' : 'Tersimpan.'; }),
        btn('Unduh cadangan artikel', async () => {
          const { data, error } = await sb.from('posts').select('title,slug,excerpt,body,image_url,status,views,created_at,published_at,categories(slug)').limit(1000);
          if (error) return msg.textContent = 'Gagal membuat cadangan.';
          const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
          a.download = 'cadangan-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          msg.textContent = data.length + ' artikel diunduh.';
        }), msg);
      return box;
    }
  };
  const find = el('input', 'search'); find.type = 'search'; find.placeholder = 'Cari di tabel…'; find.setAttribute('aria-label', 'Cari di tabel');
  find.oninput = () => pane.querySelectorAll('tr').forEach((r, i) => { if (i) r.hidden = !r.textContent.toLowerCase().includes(find.value.toLowerCase()); });
  const show = (k, b) => { adminTab = k; find.value = ''; find.hidden = k === 'Situs'; tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); pane.replaceChildren(views[k]()); };
  tabs.classList.add('scroll'); pane.before(find);
  Object.keys(views).forEach(k => { const b = el('button', '', k); b.onclick = () => show(k, b); tabs.append(b); if (k === adminTab) show(k, b); });
}

async function route() {
  nav++; mark(); scrollTo(0, 0); setMenu(false);
  if (location.pathname.startsWith('/index.php')) history.replaceState(null, '', cpath() + location.search);
  const seg = location.pathname.replace(/^\/index\.php/, '').split('/').filter(Boolean), [a, b] = seg;
  if (!seg.length) return home();
  if (seg.length === 1 && a === 'login') return auth();
  if (seg.length === 1 && a === 'kirim') return editor();
  if (seg.length === 1 && a === 'admin') return admin();
  if (seg.length === 2 && a === 'kirim' && /^[0-9a-f-]{36}$/.test(b)) return editor(b);
  if (seg.length === 1 && a === 'saya') return mine();
  if (seg.length === 1 && a === 'reset') return reset();
  if (seg.length === 1 && a === 'tersimpan') return bookmarks();
  if (seg.length === 1 && a === 'tentang') return about();
  if (seg.length === 1 && okSeg(a)) return home(a);
  if (seg.length === 2 && okSeg(a) && okSeg(b)) return article(a, b);
  notFound();
}

(async () => {
  const { data } = await sb.from('categories').select('id,slug,name').order('name'); cats = data || [];
  await who(); route();
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(() => go('/reset'));
    else if (ev === 'SIGNED_OUT' || ev === 'SIGNED_IN') setTimeout(who); });
})();

const setT = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem('t', t); } catch (e) { } };
(() => { let t; try { t = localStorage.getItem('t'); } catch (e) { } setT(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); })();
$('#theme').onclick = () => setT(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
addEventListener('scroll', () => {
  const h = document.documentElement, max = h.scrollHeight - innerHeight;
  $('#bar').style.width = $('.art') && max > 0 ? Math.min(100, scrollY / max * 100) + '%' : '0';
}, { passive: true });
