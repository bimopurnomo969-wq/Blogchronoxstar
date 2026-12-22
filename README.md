# ChronoxStar Blog
Situs statis (tanpa build) + Supabase. Link: `/bhineka/judul`; link gaya `/index.php/bhineka/judul` otomatis ikut jalan.

## Pasang
1. **Supabase**: buat project, jalankan `supabase/schema.sql` di SQL Editor.
   Auth: **wajib** aktifkan *Confirm email* (Authentication > Providers > Email; database juga menolak aksi dari email yang belum terkonfirmasi), isi Site URL + Redirect URL dengan domainmu, aktifkan CAPTCHA (Turnstile) di Attack Protection. API settings: Max rows 100.
2. Edit 3 konstanta di atas `app.js` (URL, **anon key**, sitekey Turnstile). Jangan pernah memakai `service_role` di repo.
3. Daftar akun di situs SEGERA setelah skema dijalankan: **akun pertama otomatis menjadi admin** (admin tidak bisa diblokir/dihapus lewat dasbor). Admin bisa memblokir/menghapus akun, melihat aktivitas, dan mengelola artikel.
4. **GitHub + Cloudflare Pages**: push repo, Workers & Pages > Create > Pages > Connect to Git (build command kosong, output directory `/`), lalu Custom domains > `chronoxstarblog.my.id`. Domain harus memakai nameserver Cloudflare. Jangan menambah `_redirects`. Aktifkan SSL Full (strict), Always HTTPS, dan Bot Fight Mode.
5. **Halaman statis + sitemap + RSS + llms.txt otomatis**: di GitHub tambahkan secret `SB_URL` dan `SB_KEY` (anon key). Workflow `feed.yml` (tiap 6 jam, atau manual di tab Actions) membuat HTML statis tiap artikel agar terbaca Google dan AI tanpa JavaScript. Pakai Vercel atau Cloudflare Pages (butuh `cleanUrls`/rewrite).
   Di Supabase: Authentication > Password, set panjang minimal 8+ dan aktifkan leaked-password protection bila tersedia. Jangan pasang Turnstile atau mode "Under Attack" di halaman publik, hanya di login/daftar.
6. **Google Search Console**: verifikasi domain, lalu kirim `https://chronoxstarblog.my.id/sitemap.xml` di menu Sitemap. Ikon favicon 48/192/512 px sudah ada.

## Keamanan
RLS di semua tabel, hak kolom dibatasi (views/role tak bisa diubah klien), konten disanitasi DOMPurify, CSP ketat, upload dibatasi tipe/ukuran/folder per user, komentar dibatasi 3/menit, view anti-spam per pengunjung per hari. Tetap uji dengan OWASP ZAP sebelum rilis.
