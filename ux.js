// Kenyamanan membaca: ke atas, ukuran huruf, lihat sandi, salin kode.
(() => {
  const app = document.getElementById('app'); if (!app) return;
  const mk = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  let size = 100; try { size = Math.min(140, Math.max(90, +localStorage.getItem('fs') || 100)); } catch (e) { }
  const setSize = () => app.querySelectorAll('.art .prose').forEach(p => { p.style.fontSize = size + '%'; });
  const step = d => { size = Math.min(140, Math.max(90, size + d)); try { localStorage.setItem('fs', size); } catch (e) { } setSize(); };
  const top = mk('button', 'totop', '↑'); top.hidden = true; top.setAttribute('aria-label', 'Kembali ke atas');
  top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.append(top);
  addEventListener('scroll', () => { top.hidden = scrollY < 600; }, { passive: true });
  function enhance() {
    const prose = app.querySelector('.art div.prose');
    if (prose && !prose.dataset.ux) {
      prose.dataset.ux = 1;
      const bar = mk('div', 'fsbar', 'Ukuran huruf '), a = mk('button', 'btn out', 'A−'), b = mk('button', 'btn out', 'A+');
      a.onclick = () => step(-10); b.onclick = () => step(10); bar.append(a, ' ', b); prose.before(bar); setSize();
      prose.querySelectorAll('pre').forEach(pre => {
        const c = mk('button', 'btn out copy', 'Salin kode'), code = pre.textContent;
        c.onclick = async () => { try { await navigator.clipboard.writeText(code); c.textContent = 'Tersalin ✓'; } catch (e) { c.textContent = 'Gagal menyalin'; } };
        pre.before(c);
      });
    }
    app.querySelectorAll('input[type=password]:not([data-ux])').forEach(i => {
      i.dataset.ux = 1;
      const t = mk('button', 'showpw', 'Lihat sandi');
      t.onclick = () => { const show = i.type === 'password'; i.type = show ? 'text' : 'password'; t.textContent = show ? 'Sembunyikan sandi' : 'Lihat sandi'; };
      (i.closest('label') || i).after(t);
    });
  }
  new MutationObserver(enhance).observe(app, { childList: true, subtree: true }); enhance();
})();
