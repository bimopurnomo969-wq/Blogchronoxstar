// Kenyamanan membaca: ke atas, ukuran huruf, lihat sandi, salin kode.
(() => {
  const app = document.getElementById('app'); if (!app) return;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  let size = 100; try { size = Math.min(140, Math.max(90, +localStorage.getItem('fs') || 100)); } catch (e) { }
  const setSize = () => app.querySelectorAll('.art .prose').forEach(p => { p.style.fontSize = size === 100 ? '' : (1.12 * size / 100) + 'rem'; /* ikut ukuran asli tema */ });
  const step = d => { size = Math.min(140, Math.max(90, size + d)); try { localStorage.setItem('fs', size); } catch (e) { } setSize(); };
  const top = mk('button', 'totop', '↑'); top.hidden = true; top.setAttribute('aria-label', 'Kembali ke atas');
  top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.append(top);
  addEventListener('scroll', () => { top.hidden = scrollY < 600; }, { passive: true });
  const key = () => 'pos:' + location.pathname;
  let timer;
  addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(() => { if (app.querySelector('.art div.prose') && scrollY > 800) try { localStorage.setItem(key(), Math.round(scrollY)); } catch (e) { } }, 400); }, { passive: true });
  let picked = '', path = location.pathname;
  document.addEventListener('selectionchange', () => { const s = getSelection(), t = String(s).trim(); if (t && app.querySelector('.art div.prose')?.contains(s.anchorNode)) picked = t; });
  function enhance() {
    if (window.speechSynthesis && speechSynthesis.speaking && path !== location.pathname) speechSynthesis.cancel();
    if (path !== location.pathname) { path = location.pathname; picked = ''; }
    const prose = app.querySelector('.art div.prose');
    if (prose && !prose.dataset.ux) {
      prose.dataset.ux = 1;
      const bar = mk('div', 'fsbar', 'Ukuran huruf '), a = mk('button', 'btn out', 'A−'), b = mk('button', 'btn out', 'A+');
      a.onclick = () => step(-10); b.onclick = () => step(10); bar.append(a, ' ', b); prose.before(bar); setSize();
      if (window.speechSynthesis) {
        const v = mk('button', 'btn out', 'Dengarkan');
        v.onclick = () => {
          if (speechSynthesis.speaking) { speechSynthesis.cancel(); v.textContent = 'Dengarkan'; return; }
          const parts = [...prose.querySelectorAll('p,li,h2,h3,blockquote')].map(x => x.textContent.trim()).filter(Boolean);
          parts.forEach((t, i) => { const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; if (i === parts.length - 1) u.onend = () => { v.textContent = 'Dengarkan'; }; speechSynthesis.speak(u); });
          if (parts.length) v.textContent = 'Berhenti';
        };
        bar.append(' ', v);
      }
      const q = mk('button', 'btn out', 'Salin kutipan');
      q.onclick = async () => {
        const text = (picked || document.querySelector('#app h1')?.textContent || '').slice(0, 500);
        try { await navigator.clipboard.writeText('“' + text + '”\n' + location.href); q.textContent = 'Tersalin ✓'; } catch (e) { q.textContent = 'Gagal menyalin'; }
      };
      bar.append(' ', q);
      let pos = 0; try { pos = +localStorage.getItem(key()) || 0; } catch (e) { }
      if (pos > 800) { const r = mk('button', 'btn out', 'Lanjutkan membaca ↓'); r.onclick = () => { scrollTo({ top: pos, behavior: 'smooth' }); r.remove(); }; bar.prepend(r); }
      prose.querySelectorAll('pre').forEach(pre => {
        const c = mk('button', 'btn out copy', 'Salin kode'), code = pre.textContent;
        c.onclick = async () => { try { await navigator.clipboard.writeText(code); c.textContent = 'Tersalin ✓'; } catch (e) { c.textContent = 'Gagal menyalin'; } };
        pre.before(c);
      });
    }
    app.querySelectorAll('textarea[maxlength]:not([data-ux])').forEach(t => {
      t.dataset.ux = 1;
      const n = mk('small', 'count', ''), show = () => { n.textContent = t.value.length + ' / ' + t.maxLength + ' karakter'; };
      t.addEventListener('input', show); show(); (t.closest('label') || t).after(n);
    });
    app.querySelectorAll('input[type=password]:not([data-ux])').forEach(i => {
      i.dataset.ux = 1;
      const t = mk('button', 'showpw', 'Lihat sandi');
      t.onclick = () => { const show = i.type === 'password'; i.type = show ? 'text' : 'password'; t.textContent = show ? 'Sembunyikan sandi' : 'Lihat sandi'; };
      (i.closest('label') || i).after(t);
    });
  }
  new MutationObserver(enhance).observe(app, { childList: true, subtree: true }); enhance();
})();

// Bahasa antarmuka (isi artikel tetap bahasa aslinya).
(() => {
  let en = false; try { en = localStorage.getItem('lang') === 'en'; } catch (e) { }
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'showpw'; btn.textContent = en ? 'Bahasa Indonesia' : 'English';
  btn.onclick = () => { try { localStorage.setItem('lang', en ? 'id' : 'en'); } catch (e) { } location.reload(); };
  document.querySelector('footer')?.append(' · ', btn);
  if (!en) return;
  document.documentElement.lang = 'en';
  const D = { 'Semua': 'All', 'Terbaru': 'Latest', 'Terpopuler': 'Popular', 'Muat lagi': 'Load more', 'Masuk': 'Sign in', 'Daftar': 'Sign up', 'Masuk atau daftar': 'Sign in or sign up', 'Kata sandi (min. 8 karakter)': 'Password (min. 8 characters)', 'Nama tampilan (untuk pendaftaran)': 'Display name (for sign up)', 'Lupa kata sandi?': 'Forgot password?', 'Lihat sandi': 'Show password', 'Sembunyikan sandi': 'Hide password', 'Tentang': 'About', 'Privasi': 'Privacy', 'Kontak': 'Contact', 'Ketentuan': 'Terms', 'Tersimpan': 'Saved', 'Simpan dulu': 'Read later', 'Tersimpan ✓': 'Saved ✓', 'Simpan PDF': 'Save PDF', 'Bagikan': 'Share', 'Salin tautan': 'Copy link', 'Ukuran huruf ': 'Text size ', 'Dengarkan': 'Listen', 'Berhenti': 'Stop', 'Salin kutipan': 'Copy quote', 'Salin kode': 'Copy code', 'Lanjutkan membaca ↓': 'Continue reading ↓', 'Komentar': 'Comments', 'Kirim': 'Send', 'Suka': 'Like', 'Lapor': 'Report', 'Kirim tulisan': 'Write', 'Profil & artikel saya': 'My profile & articles', 'Keluar': 'Sign out', 'Ke beranda': 'Home', 'Tampilan situs': 'Site theme', 'Memuat…': 'Loading…' };
  const run = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.currentNode; n; n = w.nextNode()) {
      if (n.nodeType !== 3 || n.parentElement.closest('.prose,h1,h3,.cm p,textarea')) continue;
      const k = n.nodeValue; if (Object.hasOwn(D, k)) n.nodeValue = D[k];
    }
  };
  run(document.body);
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(x => { if (x.nodeType === 1) run(x); else if (x.nodeType === 3 && x.parentElement) run(x.parentElement); }))).observe(document.body, { childList: true, subtree: true });
})();
