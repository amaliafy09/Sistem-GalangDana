/* BantuNusa - versi statis (GitHub Pages). Data & sesi disimpan di localStorage browser. */
(function () {
  var KEY = 'bantunusa_demo_v1', S, flash = [];
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (_) {}
  if (!S) { S = JSON.parse(JSON.stringify(window.BN_DATA)); S.uid = null; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  var $app = document.getElementById('app');

  /* ---------- helper ---------- */
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rp = function (n) { return 'Rp ' + String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var pd = function (d) { return new Date(String(d).replace(' ', 'T')); };
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  var tgl = function (d, t) { if (!d) return '-'; var x = pd(d); return x.getDate() + ' ' + BLN[x.getMonth()] + ' ' + x.getFullYear() + (t ? ', ' + p2(x.getHours()) + '.' + p2(x.getMinutes()) : ''); };
  var nowStr = function () { var x = new Date(); return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()) + ' ' + p2(x.getHours()) + ':' + p2(x.getMinutes()) + ':' + p2(x.getSeconds()); };
  var dl = function (d) { var s = new Date(d + 'T23:59:59') - new Date(); return s < 0 ? 0 : Math.ceil(s / 864e5); };
  var ST = { menunggu: 'Menunggu pembayaran', menunggu_verifikasi: 'Menunggu verifikasi', berhasil: 'Berhasil', ditolak: 'Ditolak', dibatalkan: 'Dibatalkan', aktif: 'Aktif', selesai: 'Selesai', menunggu_persetujuan: 'Menunggu persetujuan' };
  var BC = { berhasil: 'ok', aktif: 'ok', selesai: 'muted', menunggu: 'warn', menunggu_verifikasi: 'warn', menunggu_persetujuan: 'warn', ditolak: 'bad', dibatalkan: 'muted' };
  var badge = function (s) { return '<span class="badge badge-' + (BC[s] || 'muted') + '">' + e(ST[s] || s) + '</span>'; };
  var IC = { heart: 'M12 20s-7-4.4-8.6-9A4.7 4.7 0 0 1 12 8a4.7 4.7 0 0 1 8.6 3C19 15.6 12 20 12 20z', book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5z M8 7.5h8', wave: 'M2 9c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0l5-1 M2 15c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0l5-1', dome: 'M5 20v-6.5a7 7 0 0 1 14 0V20 M3 20h18 M12 3.5v2.5 M9.5 20v-4a2.5 2.5 0 0 1 5 0v4', leaf: 'M5 19C5 10 10 5 20 4c0 9-5 15-15 15z M5 19l8-8', shop: 'M4 9.5 5.5 4h13L20 9.5 M4 9.5V20h16V9.5 M9.5 20v-6h5v6 M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0', arrow: 'M5 12h14 M13 6l6 6-6 6' };
  var ic = function (n, s) { s = s || 22; return '<svg class="ico" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (IC[n] || IC.heart) + '"/></svg>'; };
  var ruler = function (p) { var on = Math.round(p / 5), h = '<div class="ruler" role="img" aria-label="Terkumpul ' + p + ' persen">'; for (var i = 1; i <= 20; i++) h += '<i class="' + (i <= on ? 'on' : '') + '"></i>'; return h + '<em>' + p + '%</em></div>'; };

  /* ---------- data ---------- */
  var me = function () { return S.users.filter(function (u) { return u.id === S.uid; })[0] || null; };
  var catOf = function (c) { return S.cats.filter(function (x) { return x.id === c.category_id; })[0] || S.cats[0]; };
  var ownerOf = function (c) { return S.users.filter(function (x) { return x.id === c.user_id; })[0] || { name: '-' }; };
  var userOf = function (id) { return S.users.filter(function (x) { return x.id === id; })[0] || { name: '-' }; };
  var campOf = function (id) { return S.camps.filter(function (x) { return x.id === id; })[0]; };
  var okD = function (c) { return S.dons.filter(function (d) { return d.campaign_id === c.id && d.status === 'berhasil'; }); };
  var coll = function (c) { return okD(c).reduce(function (a, d) { return a + d.amount; }, 0); };
  var pct = function (c) { return c.target_amount > 0 ? Math.min(100, Math.floor(coll(c) / c.target_amount * 100)) : 0; };
  var sum = function (a, f) { return a.reduce(function (x, y) { return x + f(y); }, 0); };
  var byNew = function (a, b) { return a.created_at < b.created_at ? 1 : -1; };
  var firstName = function (u) { return u.name.split(' ')[0]; };

  var card = function (c) {
    var k = catOf(c), l = dl(c.deadline);
    return '<a class="ccard" href="#/campaign/' + c.id + '" style="--cc:' + e(k.color) + '"><div class="ccard-cover"><span class="ccard-ico">' + ic(k.icon, 28) + '</span><span class="ccard-cat">' + e(k.name) + '</span></div><div class="ccard-body"><h3>' + e(c.title) + '</h3><p class="muted small">oleh ' + e(ownerOf(c).name) + ' · ' + e(c.location) + '</p>' + ruler(pct(c)) + '<div class="ccard-meta"><div><b>' + rp(coll(c)) + '</b><span>terkumpul dari ' + rp(c.target_amount) + '</span></div><div class="right"><b>' + (c.status === 'selesai' ? 'Selesai' : l + ' hari') + '</b><span>' + okD(c).length + ' donatur</span></div></div></div></a>';
  };
  var sub = function (items, active) { return '<nav class="subnav" aria-label="Menu dashboard">' + items.map(function (i) { return '<a href="#/' + i[0] + '"' + (i[0] === active ? ' class="active"' : '') + '>' + i[1] + '</a>'; }).join('') + '</nav>'; };
  var uNav = function (a) { return sub([['user', 'Ringkasan'], ['user/history', 'Riwayat donasi'], ['user/campaigns', 'Kampanye saya'], ['user/profile', 'Profil']], a); };
  var aNav = function (a) { return sub([['admin', 'Ringkasan'], ['admin/campaigns', 'Kampanye'], ['admin/donations', 'Donasi'], ['admin/users', 'Pengguna'], ['admin/reports', 'Laporan']], a); };
  var opts = function (arr, sel) { return arr.map(function (o) { return '<option value="' + e(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + e(o[1]) + '</option>'; }).join(''); };
  var errs = function (a) { return a.map(function (x) { return '<div class="flash flash-error">' + e(x) + '</div>'; }).join(''); };
  var head = function (eb, t) { return '<div class="page-head" style="padding-bottom:0">' + (eb ? '<span class="eyebrow" style="color:var(--clay)">' + eb + '</span>' : '') + '<h1>' + t + '</h1></div>'; };
  var go = function (p) { location.hash = '#/' + p; };
  var toast = function (t, m) { flash.push([t, m]); };

  /* ---------- halaman ---------- */
  var P = {};
  P.home = function () {
    var act = S.camps.filter(function (c) { return c.status === 'aktif'; }), ok = S.dons.filter(function (d) { return d.status === 'berhasil'; });
    return '<section class="hero"><div class="wrap hero-in"><div><span class="eyebrow">Platform galang dana · Pekalongan</span><h1>Gotong royong, <em>dicatat</em> sampai ke rupiah terakhir.</h1><p class="lead">BantuNusa mempertemukan orang yang butuh bantuan dengan orang yang ingin membantu. Setiap kampanye diperiksa admin, setiap donasi diverifikasi, dan setiap angka bisa dilihat siapa saja.</p><div class="hero-actions"><a class="btn" href="#/campaigns">Lihat kampanye ' + ic('arrow', 18) + '</a><a class="btn btn-ghost" href="#/' + (me() ? 'user/campaigns' : 'register') + '">Mulai galang dana</a></div></div>' +
      '<aside class="ledger" aria-label="Ringkasan donasi"><h4>Buku kas gotong royong</h4><div class="ledger-row"><span>Dana terkumpul</span><b>' + rp(sum(ok, function (d) { return d.amount; })) + '</b></div><div class="ledger-row"><span>Donasi terverifikasi</span><b>' + ok.length + '</b></div><div class="ledger-row"><span>Kampanye aktif</span><b>' + act.length + '</b></div></aside></div></section>' +
      '<section class="section"><div class="wrap"><div class="section-head"><div><span class="eyebrow" style="color:var(--clay)">Sedang berjalan</span><h2>Kampanye terbaru</h2></div><a href="#/campaigns">Semua kampanye →</a></div><div class="grid3">' + act.sort(byNew).slice(0, 3).map(card).join('') + '</div></div></section>' +
      '<section class="section alt"><div class="wrap"><h2>Tiga langkah, tanpa rumit</h2><div class="steps" style="margin-top:1.6rem"><div class="step"><h3>Pilih kampanye</h3><p>Telusuri kampanye berdasarkan kategori. Baca cerita, target, dan sisa waktunya.</p></div><div class="step"><h3>Donasi &amp; konfirmasi</h3><p>Isi nominal, pilih metode pembayaran, lalu konfirmasi. Pembayaran pada versi ini adalah simulasi.</p></div><div class="step"><h3>Pantau hasilnya</h3><p>Admin memverifikasi donasi. Setelah berhasil, jumlah terkumpul bertambah dan riwayat Anda tercatat.</p></div></div></div></section>' +
      '<section class="section"><div class="wrap"><h2>Cari berdasarkan kepedulian</h2><div class="chips" style="margin-top:1rem">' + S.cats.map(function (c) { return '<a class="chip" href="#/campaigns?cat=' + c.id + '">' + ic(c.icon, 18) + ' ' + e(c.name) + '</a>'; }).join('') + '</div></div></section>';
  };

  P.about = function () {
    return '<div class="wrap" style="max-width:820px;padding-bottom:3rem"><div class="page-head"><span class="eyebrow" style="color:var(--clay)">Tentang BantuNusa</span><h1>Bantuan yang mudah ditemukan dan mudah dipercaya</h1></div><p>BantuNusa adalah aplikasi web galang dana yang dibuat sebagai tugas Ujian Akhir Semester mata kuliah Manajemen Proyek TI, Program Studi Informatika, ITS NU Pekalongan.</p><p>Aplikasi aslinya dibangun dengan <b>PHP Native</b> dan <b>MySQL</b> (XAMPP). Halaman yang Anda lihat adalah <b>versi demo statis</b> agar tampilannya bisa dibuka lewat GitHub Pages; data disimpan di browser Anda saja.</p><div class="steps" style="margin:2rem 0"><div class="step"><h3>Transparan</h3><p>Dana terkumpul hanya dihitung dari donasi yang sudah diverifikasi.</p></div><div class="step"><h3>Terkurasi</h3><p>Setiap kampanye baru ditinjau admin sebelum tampil ke publik.</p></div><div class="step"><h3>Sederhana</h3><p>Alur donasi singkat dan nyaman dipakai di laptop maupun ponsel.</p></div></div><div class="sim"><b>Penting:</b> pembayaran pada aplikasi ini adalah <b>simulasi</b>. Tidak ada uang sungguhan yang dipindahkan atau diproses.</div><h3>Pembuat</h3><p>Amalia Fitriyani (NIM 102240062), kelas IM24A. Dosen pengampu: Abdul Razak Naufal, M.Kom.</p></div>';
  };

  P.campaigns = function (q) {
    var cat = +q.cat || 0, s = (q.q || '').trim().toLowerCase(), sort = q.sort || 'baru';
    var rows = S.camps.filter(function (c) {
      return (c.status === 'aktif' || c.status === 'selesai') && (!cat || c.category_id === cat) && (!s || (c.title + c.short_desc + c.location).toLowerCase().indexOf(s) > -1);
    });
    rows.sort(function (a, b) {
      if (sort === 'terbanyak') return coll(b) - coll(a);
      if (sort === 'mendesak') return (a.status === 'selesai') - (b.status === 'selesai') || (a.deadline < b.deadline ? -1 : 1);
      return byNew(a, b);
    });
    return '<div class="wrap"><div class="page-head"><span class="eyebrow" style="color:var(--clay)">Kampanye</span><h1>Temukan yang ingin Anda bantu</h1></div><form class="filters" data-f="get" data-path="campaigns"><div class="field" style="flex:1;min-width:200px"><label for="q">Cari</label><input type="text" id="q" name="q" value="' + e(q.q || '') + '" placeholder="Judul, lokasi, atau kata kunci"></div><div class="field"><label for="cat">Kategori</label><select id="cat" name="cat"><option value="0">Semua</option>' + opts(S.cats.map(function (c) { return [c.id, c.name]; }), cat) + '</select></div><div class="field"><label for="sort">Urutkan</label><select id="sort" name="sort">' + opts([['baru', 'Terbaru'], ['mendesak', 'Paling mendesak'], ['terbanyak', 'Dana terbanyak']], sort) + '</select></div><button class="btn btn-dark" type="submit">Terapkan</button></form>' +
      (rows.length ? '<div class="grid3" style="padding-bottom:3rem">' + rows.map(card).join('') + '</div>' : '<div class="empty">Belum ada kampanye yang cocok dengan pencarian Anda.</div>') + '</div>';
  };

  P.campaign = function (q, id) {
    var c = campOf(+id), u = me();
    var can = c && (c.status === 'aktif' || c.status === 'selesai' || (u && (u.role === 'admin' || u.id === c.user_id)));
    if (!can) return '<div class="wrap empty"><h2>Kampanye tidak ditemukan</h2><a class="btn" href="#/campaigns">Kembali ke daftar</a></div>';
    var k = catOf(c), l = dl(c.deadline), open = c.status === 'aktif' && l > 0;
    var dn = okD(c).sort(byNew).slice(0, 8).map(function (d) {
      var nm = d.is_anonymous ? 'Anonim' : userOf(d.user_id).name;
      return '<div class="donor"><div class="avatar">' + e(nm.charAt(0).toUpperCase()) + '</div><div><b>' + e(nm) + '</b> berdonasi <b>' + rp(d.amount) + '</b><div class="small muted">' + tgl(d.created_at) + (d.message ? ' · “' + e(d.message) + '”' : '') + '</div></div></div>';
    }).join('');
    return '<div class="wrap"><div class="page-head" style="padding-bottom:.4rem"><a class="small" href="#/campaigns">← Semua kampanye</a></div><div class="detail" style="--cc:' + e(k.color) + '"><article><div class="cover-big"><span class="ccard-ico">' + ic(k.icon, 34) + '</span><span class="ccard-cat">' + e(k.name) + '</span></div><h1 style="font-size:2.2rem">' + e(c.title) + '</h1><p class="muted">Digalang oleh <b>' + e(ownerOf(c).name) + '</b> · ' + e(c.location) + ' · ' + badge(c.status) + '</p><p style="font-size:1.1rem">' + e(c.short_desc) + '</p><div class="prose"><h3>Cerita kampanye</h3><p>' + e(c.description).replace(/\n/g, '<br>') + '</p></div><h3 style="margin-top:2rem">Donatur terbaru</h3>' + (dn || '<p class="muted">Belum ada donasi terverifikasi. Jadilah yang pertama.</p>') + '</article>' +
      '<aside class="card sticky"><div class="big-num">' + rp(coll(c)) + '</div><div class="muted small">terkumpul dari target ' + rp(c.target_amount) + '</div>' + ruler(pct(c)) + '<div class="stat-row"><span>Donatur</span><b>' + okD(c).length + '</b></div><div class="stat-row"><span>Batas waktu</span><b>' + tgl(c.deadline) + '</b></div><div class="stat-row"><span>Sisa waktu</span><b>' + (open ? l + ' hari' : '-') + '</b></div><div style="margin-top:1.2rem">' + (open ? '<a class="btn btn-block" href="#/donate/' + c.id + '">Donasi sekarang</a>' : '<span class="badge badge-muted">Kampanye tidak menerima donasi</span>') + '</div><p class="hint" style="margin-top:.8rem">Pembayaran masih simulasi dan diverifikasi manual oleh admin.</p></aside></div></div>';
  };

  P.login = function () {
    return '<div class="auth"><div class="auth-side"><span class="eyebrow">Selamat datang kembali</span><h1 style="font-size:2.6rem">Kebaikan kecil, <em style="color:var(--saffron)">dampak besar.</em></h1><p style="opacity:.85;max-width:26em">Masuk untuk berdonasi, memantau riwayat, atau mengelola kampanye Anda.</p></div><div class="auth-main"><div class="auth-box"><h2>Masuk</h2><form data-f="login" novalidate style="margin-top:1rem"><div class="field"><label for="email">Email</label><input type="email" id="email" name="email" required autocomplete="email"></div><div class="field"><label for="password">Kata sandi</label><input type="password" id="password" name="password" required autocomplete="current-password"></div><button class="btn btn-block" type="submit">Masuk</button></form><p class="small" style="margin-top:1rem">Belum punya akun? <a href="#/register"><b>Daftar</b></a></p><div class="demo"><b>Akun demo</b><br>Admin: admin@bantunusa.test / Admin123!<br>Donatur: donatur@bantunusa.test / User12345</div></div></div></div>';
  };
  P.register = function () {
    return '<div class="auth"><div class="auth-side"><span class="eyebrow">Bergabung</span><h1 style="font-size:2.6rem">Satu akun untuk <em style="color:var(--saffron)">berdonasi</em> dan menggalang.</h1><p style="opacity:.85;max-width:26em">Gratis dan cukup beberapa menit.</p></div><div class="auth-main"><div class="auth-box"><h2>Buat akun</h2><div id="errs"></div><form data-f="register" novalidate style="margin-top:1rem"><div class="field"><label for="name">Nama lengkap</label><input type="text" id="name" name="name" required></div><div class="field"><label for="email">Email</label><input type="email" id="email" name="email" required></div><div class="field"><label for="phone">Telepon (opsional)</label><input type="tel" id="phone" name="phone"></div><div class="field"><label for="password">Kata sandi</label><input type="password" id="password" name="password" required><div class="hint">Minimal 8 karakter.</div></div><div class="field"><label for="confirm">Ulangi kata sandi</label><input type="password" id="confirm" name="confirm" required></div><button class="btn btn-block" type="submit">Daftar</button></form><p class="small" style="margin-top:1rem">Sudah punya akun? <a href="#/login"><b>Masuk</b></a></p></div></div></div>';
  };

  var METODE = { transfer_bank: 'Transfer bank (virtual account)', qris: 'QRIS', ewallet: 'Dompet digital' };
  P.donate = function (q, id) {
    var c = campOf(+id);
    if (!c || c.status !== 'aktif' || dl(c.deadline) <= 0) { toast('error', 'Kampanye tidak tersedia untuk donasi.'); return go('campaigns'); }
    return '<div class="wrap" style="max-width:760px;padding-bottom:3rem"><div class="page-head"><a class="small" href="#/campaign/' + c.id + '">← Kembali ke kampanye</a><h1 style="margin-top:.6rem">Donasi untuk “' + e(c.title) + '”</h1></div><div id="errs"></div><form class="card" data-f="donate" style="margin-top:1rem"><input type="hidden" name="id" value="' + c.id + '"><div class="field"><label>Pilih nominal</label><div class="amounts">' + [25000, 50000, 100000, 250000].map(function (a) { return '<label><input type="radio" name="preset" value="' + a + '"><span>' + rp(a) + '</span></label>'; }).join('') + '</div><input type="number" id="amount" name="amount" min="10000" step="1000" placeholder="Atau ketik nominal lain (minimal 10.000)" required></div><div class="field"><label>Metode pembayaran (simulasi)</label><div class="methods">' + Object.keys(METODE).map(function (k, i) { return '<label><input type="radio" name="method" value="' + k + '"' + (i ? '' : ' checked') + '><span>' + METODE[k] + '</span></label>'; }).join('') + '</div></div><div class="field"><label for="message">Pesan dukungan (opsional)</label><textarea id="message" name="message" maxlength="200" style="min-height:80px"></textarea></div><div class="field"><label class="check"><input type="checkbox" name="anon" value="1"> Sembunyikan nama saya (donasi anonim)</label></div><div class="sim"><b>Simulasi:</b> setelah ini Anda akan mengonfirmasi pembayaran. Tidak ada uang sungguhan yang diproses.</div><button class="btn btn-block" type="submit">Lanjutkan ke pembayaran</button></form></div>';
  };

  P.pay = function (q, inv) {
    var u = me(), d = S.dons.filter(function (x) { return x.invoice === inv; })[0];
    if (!d || (d.user_id !== u.id && u.role !== 'admin')) { toast('error', 'Donasi tidak ditemukan.'); return go('user/history'); }
    var c = campOf(d.campaign_id), va = '8808' + String(d.id).padStart(6, '0') + String(d.user_id).padStart(4, '0');
    var step = { menunggu: 1, menunggu_verifikasi: 2, berhasil: 3, ditolak: 3, dibatalkan: 1 }[d.status], own = d.user_id === u.id, info = '';
    if (d.status === 'menunggu_verifikasi') info = '<div class="flash flash-warn">Menunggu verifikasi admin. Jumlah terkumpul bertambah setelah donasi diverifikasi.</div>';
    if (d.status === 'berhasil') info = '<div class="flash flash-ok">Donasi berhasil diverifikasi. Terima kasih atas kebaikan Anda.</div>';
    if (d.status === 'ditolak') info = '<div class="flash flash-error">Donasi ditolak admin. Silakan lihat catatan di riwayat.</div>';
    return '<div class="wrap" style="max-width:760px;padding-bottom:3rem"><div class="page-head"><span class="eyebrow" style="color:var(--clay)">Faktur ' + e(d.invoice) + '</span><h1>Pembayaran donasi</h1><p class="muted">' + e(c.title) + ' · ' + badge(d.status) + '</p></div><div class="timeline"><div class="done">1. Donasi dibuat</div><div class="' + (step >= 2 ? 'done' : '') + '">2. Konfirmasi bayar</div><div class="' + (step >= 3 ? 'done' : '') + '">3. Verifikasi admin</div></div><div class="pay-box"><div class="small" style="opacity:.8">Total donasi</div><div class="va" style="font-size:2.2rem">' + rp(d.amount) + '</div><div class="small" style="margin-top:.8rem;opacity:.8">' + METODE[d.payment_method] + ' — ' + (d.payment_method === 'qris' ? 'kode QRIS simulasi' : 'nomor tujuan simulasi') + '</div><div class="va">' + (d.payment_method === 'qris' ? 'QRIS-' + e(d.invoice) : va) + '</div></div><div class="sim" style="margin-top:1rem"><b>Simulasi pembayaran.</b> Nomor di atas bukan rekening sungguhan. Tekan tombol konfirmasi untuk melanjutkan alur pengujian.</div>' +
      (d.status === 'menunggu' && own ? '<form class="card" data-f="pay"><input type="hidden" name="inv" value="' + e(d.invoice) + '"><div class="field"><label for="payer">Nama pengirim</label><input type="text" id="payer" name="payer" value="' + e(u.name) + '" required></div><div class="field"><label for="note">Catatan (opsional)</label><input type="text" id="note" name="note" maxlength="200"></div><button class="btn btn-block" type="submit" name="do" value="confirm">Saya sudah membayar (simulasi)</button></form><form data-f="pay" data-confirm="Batalkan donasi ini?" style="margin-top:.8rem;text-align:center"><input type="hidden" name="inv" value="' + e(d.invoice) + '"><button class="btn-link" name="do" value="cancel" type="submit">Batalkan donasi</button></form>' : info) +
      '<p style="margin-top:1.4rem"><a class="btn btn-ghost btn-sm" href="#/user/history">Riwayat donasi</a> <a class="btn btn-ghost btn-sm" href="#/campaign/' + c.id + '">Kembali ke kampanye</a></p></div>';
  };

  P.user = function () {
    var u = me(), mine = S.dons.filter(function (d) { return d.user_id === u.id; }), ok = mine.filter(function (d) { return d.status === 'berhasil'; });
    var pend = mine.filter(function (d) { return d.status === 'menunggu' || d.status === 'menunggu_verifikasi'; }).length;
    var camps = {}; ok.forEach(function (d) { camps[d.campaign_id] = 1; });
    var rec = mine.sort(byNew).slice(0, 5), mc = S.camps.filter(function (c) { return c.user_id === u.id; }).sort(byNew).slice(0, 4);
    return '<div class="wrap" style="padding-bottom:3rem"><div class="page-head" style="padding-bottom:0"><span class="eyebrow" style="color:var(--clay)">Dashboard</span><h1>Halo, ' + e(firstName(u)) + '</h1></div>' + uNav('user') +
      '<div class="stats"><div class="stat dark"><span>Total donasi berhasil</span><b>' + rp(sum(ok, function (d) { return d.amount; })) + '</b></div><div class="stat"><span>Donasi berhasil</span><b>' + ok.length + '</b></div><div class="stat"><span>Sedang diproses</span><b>' + pend + '</b></div><div class="stat"><span>Kampanye didukung</span><b>' + Object.keys(camps).length + '</b></div></div><div class="two">' +
      '<section><div class="section-head" style="margin-bottom:.8rem"><h3 style="margin:0">Donasi terakhir</h3><a class="small" href="#/user/history">Lihat semua</a></div>' + (rec.length ? '<div class="tablewrap"><table><tbody>' + rec.map(function (d) { return '<tr><td><a href="#/pay/' + e(d.invoice) + '"><b>' + e(campOf(d.campaign_id).title) + '</b></a><div class="small muted">' + tgl(d.created_at) + '</div></td><td class="num">' + rp(d.amount) + '<br>' + badge(d.status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="card empty">Belum ada donasi. <a href="#/campaigns"><b>Cari kampanye</b></a></div>') + '</section>' +
      '<section><div class="section-head" style="margin-bottom:.8rem"><h3 style="margin:0">Kampanye saya</h3><a class="small" href="#/user/campaigns">Kelola</a></div>' + (mc.length ? '<div class="tablewrap"><table><tbody>' + mc.map(function (m) { return '<tr><td><b>' + e(m.title) + '</b></td><td class="num">' + badge(m.status) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="card empty">Anda belum membuat kampanye.<br><a class="btn btn-sm" style="margin-top:.8rem" href="#/user/campaign/new">Ajukan kampanye</a></div>') + '</section></div></div>';
  };

  P['user/history'] = function (q) {
    var u = me(), f = q.status || '', rows = S.dons.filter(function (d) { return d.user_id === u.id && (!f || d.status === f); }).sort(byNew);
    return '<div class="wrap" style="padding-bottom:3rem"><div class="page-head" style="padding-bottom:0"><h1>Riwayat donasi</h1></div>' + uNav('user/history') + '<form class="filters" data-f="get" data-path="user/history"><div class="field"><label for="status">Status</label><select id="status" name="status" data-auto><option value="">Semua</option>' + opts(['menunggu', 'menunggu_verifikasi', 'berhasil', 'ditolak', 'dibatalkan'].map(function (s) { return [s, ST[s]]; }), f) + '</select></div></form>' +
      (rows.length ? '<div class="tablewrap"><table><thead><tr><th>Faktur</th><th>Kampanye</th><th>Tanggal</th><th class="num">Nominal</th><th>Status</th><th></th></tr></thead><tbody>' + rows.map(function (d) { return '<tr><td>' + e(d.invoice) + '</td><td><a href="#/campaign/' + d.campaign_id + '">' + e(campOf(d.campaign_id).title) + '</a></td><td>' + tgl(d.created_at, 1) + '</td><td class="num">' + rp(d.amount) + '</td><td>' + badge(d.status) + (d.status === 'ditolak' && d.admin_note ? '<div class="small muted">' + e(d.admin_note) + '</div>' : '') + '</td><td><a class="btn btn-ghost btn-sm" href="#/pay/' + e(d.invoice) + '">' + (d.status === 'menunggu' ? 'Bayar' : 'Detail') + '</a></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="card empty">Tidak ada donasi untuk ditampilkan.</div>') + '</div>';
  };

  P['user/campaigns'] = function () {
    var rows = S.camps.filter(function (c) { return c.user_id === me().id; }).sort(byNew);
    return '<div class="wrap" style="padding-bottom:3rem"><div class="page-head" style="padding-bottom:0"><h1>Kampanye saya</h1></div>' + uNav('user/campaigns') + '<p><a class="btn" href="#/user/campaign/new">+ Ajukan kampanye baru</a></p>' +
      (rows.length ? '<div class="tablewrap"><table><thead><tr><th>Kampanye</th><th>Status</th><th class="num">Terkumpul</th><th class="num">Target</th><th></th></tr></thead><tbody>' + rows.map(function (c) { return '<tr><td><a href="#/campaign/' + c.id + '"><b>' + e(c.title) + '</b></a>' + (c.status === 'ditolak' && c.admin_note ? '<div class="small muted">Catatan admin: ' + e(c.admin_note) + '</div>' : '') + '</td><td>' + badge(c.status) + '</td><td class="num">' + rp(coll(c)) + '</td><td class="num">' + rp(c.target_amount) + '</td><td>' + (c.status === 'menunggu_persetujuan' || c.status === 'ditolak' ? '<a class="btn btn-ghost btn-sm" href="#/user/campaign/' + c.id + '">Ubah</a>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="card empty">Anda belum mengajukan kampanye.</div>') + '</div>';
  };

  var fields = function (v, admin) {
    var f = function (id, lb, tp, x) { return '<div class="field"><label for="' + id + '">' + lb + '</label><input type="' + tp + '" id="' + id + '" name="' + id + '" value="' + e(v[id]) + '" ' + (x || '') + ' required></div>'; };
    return f('title', 'Judul kampanye', 'text') + '<div class="two" style="gap:1rem"><div class="field"><label for="category_id">Kategori</label><select id="category_id" name="category_id" required><option value="">Pilih…</option>' + opts(S.cats.map(function (c) { return [c.id, c.name]; }), v.category_id) + '</select></div>' + f('location', 'Lokasi', 'text') + f('target_amount', 'Target dana (Rp)', 'number', 'min="500000" step="50000"') + f('deadline', 'Batas waktu', 'date') + '</div>' + f('short_desc', 'Ringkasan singkat', 'text', 'maxlength="255"') +
      '<div class="field"><label for="description">Cerita kampanye</label><textarea id="description" name="description" required>' + e(v.description) + '</textarea><div class="hint">Jelaskan siapa penerima manfaat, kebutuhan dana, dan rencana penggunaannya.</div></div>' +
      (admin ? '<div class="field"><label for="status">Status</label><select id="status" name="status">' + opts(['aktif', 'menunggu_persetujuan', 'ditolak', 'selesai'].map(function (s) { return [s, ST[s]]; }), v.status) + '</select></div>' : '');
  };
  var campForm = function (id, admin) {
    var base = { title: '', category_id: 0, short_desc: '', description: '', location: '', target_amount: '', deadline: '', status: 'aktif' }, c = id === 'new' ? null : campOf(+id);
    if (id !== 'new' && (!c || (!admin && (c.user_id !== me().id || ['menunggu_persetujuan', 'ditolak'].indexOf(c.status) < 0)))) { toast('error', 'Kampanye tidak dapat diubah.'); return go(admin ? 'admin/campaigns' : 'user/campaigns'); }
    var v = c ? c : base, back = admin ? 'admin/campaigns' : 'user/campaigns', t = c ? 'Ubah Kampanye' : (admin ? 'Tambah Kampanye' : 'Ajukan Kampanye');
    return '<div class="wrap" style="max-width:820px;padding-bottom:3rem"><div class="page-head"><a class="small" href="#/' + back + '">← ' + (admin ? 'Kelola kampanye' : 'Kampanye saya') + '</a><h1 style="margin-top:.6rem">' + t + '</h1></div><div id="errs"></div><form class="card" data-f="campform" style="margin-top:1rem"><input type="hidden" name="id" value="' + id + '"><input type="hidden" name="admin" value="' + (admin ? 1 : 0) + '">' + fields(v, admin) + (admin ? '' : '<div class="sim">Kampanye baru akan ditinjau admin sebelum tampil di halaman publik.</div>') + '<button class="btn" type="submit">' + (admin ? 'Simpan' : 'Kirim untuk persetujuan') + '</button></form></div>';
  };
  P['user/campaign'] = function (q, id) { return campForm(id, false); };
  P['admin/campaign'] = function (q, id) { return campForm(id, true); };

  P['user/profile'] = function () {
    var u = me();
    return '<div class="wrap" style="padding-bottom:3rem"><div class="page-head" style="padding-bottom:0"><h1>Profil</h1></div>' + uNav('user/profile') + '<div id="errs"></div><div class="two" style="margin-top:1rem"><form class="card" data-f="profile"><h3>Data diri</h3><div class="field"><label for="name">Nama</label><input type="text" id="name" name="name" value="' + e(u.name) + '" required></div><div class="field"><label for="email">Email</label><input type="email" id="email" value="' + e(u.email) + '" disabled></div><div class="field"><label for="phone">Telepon</label><input type="tel" id="phone" name="phone" value="' + e(u.phone) + '"></div><button class="btn" type="submit">Simpan</button></form><form class="card" data-f="password"><h3>Ganti kata sandi</h3><div class="field"><label for="old">Kata sandi lama</label><input type="password" id="old" name="old" required></div><div class="field"><label for="new">Kata sandi baru</label><input type="password" id="new" name="new" required></div><div class="field"><label for="confirm">Ulangi kata sandi baru</label><input type="password" id="confirm" name="confirm" required></div><button class="btn btn-dark" type="submit">Ganti kata sandi</button></form></div></div>';
  };

  /* ---------- admin ---------- */
  P.admin = function () {
    var ok = S.dons.filter(function (d) { return d.status === 'berhasil'; }), pc = S.camps.filter(function (c) { return c.status === 'menunggu_persetujuan'; }), pdn = S.dons.filter(function (d) { return d.status === 'menunggu_verifikasi'; });
    var ser = [], x = new Date(), i, max = 1;
    for (i = 5; i >= 0; i--) { var m = new Date(x.getFullYear(), x.getMonth() - i, 1), k = m.getFullYear() + '-' + p2(m.getMonth() + 1); ser.push([BLN[m.getMonth()], sum(ok.filter(function (d) { return d.created_at.slice(0, 7) === k; }), function (d) { return d.amount; })]); }
    ser.forEach(function (s) { max = Math.max(max, s[1]); });
    return '<div class="wrap" style="padding-bottom:3rem">' + head('Panel admin', 'Ringkasan') + aNav('admin') + '<div class="stats"><div class="stat dark"><span>Dana terverifikasi</span><b>' + rp(sum(ok, function (d) { return d.amount; })) + '</b></div><div class="stat"><span>Kampanye aktif</span><b>' + S.camps.filter(function (c) { return c.status === 'aktif'; }).length + '</b></div><div class="stat"><span>Pengguna</span><b>' + S.users.filter(function (u) { return u.role === 'user'; }).length + '</b></div><div class="stat"><span>Perlu tindakan</span><b>' + (pc.length + pdn.length) + '</b></div></div><div class="two"><section class="card"><h3>Donasi berhasil, 6 bulan terakhir</h3><div class="bars">' +
      ser.map(function (s) { return '<div class="bar" title="' + rp(s[1]) + '"><i style="height:' + Math.round(s[1] / max * 100) + '%"></i><small>' + s[0] + '</small></div>'; }).join('') + '</div></section><section class="card"><h3>Antrean tindakan</h3><p class="small muted" style="margin-bottom:.4rem">Kampanye menunggu persetujuan (' + pc.length + ')</p>' +
      (pc.slice(0, 5).map(function (r) { return '<div class="stat-row"><span>' + e(r.title) + '</span><a href="#/admin/campaigns?status=menunggu_persetujuan">Tinjau</a></div>'; }).join('') || '<p class="small muted">Tidak ada.</p>') + '<p class="small muted" style="margin:1rem 0 .4rem">Donasi menunggu verifikasi (' + pdn.length + ')</p>' +
      (pdn.slice(0, 5).map(function (r) { return '<div class="stat-row"><span>' + e(r.invoice) + ' · ' + e(userOf(r.user_id).name) + ' · ' + rp(r.amount) + '</span><a href="#/admin/donations?status=menunggu_verifikasi">Periksa</a></div>'; }).join('') || '<p class="small muted">Tidak ada.</p>') + '</section></div></div>';
  };

  var chips = function (items, cur, path) { return '<div class="chips">' + items.map(function (i) { return '<a class="chip ' + (cur === i[0] ? 'active' : '') + '" href="#/' + path + (i[0] ? '?status=' + i[0] : '') + '">' + i[1] + '</a>'; }).join('') + '</div>'; };
  var hid = function (id, back) { return '<input type="hidden" name="id" value="' + id + '"><input type="hidden" name="back" value="' + e(back) + '">'; };

  P['admin/campaigns'] = function (q) {
    var f = q.status || '', ord = ['menunggu_persetujuan', 'aktif', 'ditolak', 'selesai'];
    var rows = S.camps.filter(function (c) { return !f || c.status === f; }).sort(function (a, b) { return ord.indexOf(a.status) - ord.indexOf(b.status) || byNew(a, b); });
    return '<div class="wrap" style="padding-bottom:3rem">' + head('', 'Kelola kampanye') + aNav('admin/campaigns') + '<div class="filters">' + chips([['', 'Semua'], ['menunggu_persetujuan', 'Menunggu'], ['aktif', 'Aktif'], ['ditolak', 'Ditolak'], ['selesai', 'Selesai']], f, 'admin/campaigns') + '<a class="btn btn-sm" style="margin-left:auto" href="#/admin/campaign/new">+ Tambah kampanye</a></div><div class="tablewrap"><table><thead><tr><th>Kampanye</th><th>Penggalang</th><th>Status</th><th class="num">Terkumpul / Target</th><th>Aksi</th></tr></thead><tbody>' +
      (rows.map(function (c) {
        var fm = function (cf, act, lbl, cls, extra) { return '<form data-f="acamp"' + (cf ? ' data-confirm="' + cf + '"' : '') + '>' + hid(c.id, f) + (extra || '') + '<button class="btn btn-sm ' + cls + '" name="act" value="' + act + '">' + lbl + '</button></form>'; };
        return '<tr><td><a href="#/campaign/' + c.id + '"><b>' + e(c.title) + '</b></a><div class="small muted">' + e(catOf(c).name) + ' · s.d. ' + tgl(c.deadline) + '</div></td><td>' + e(ownerOf(c).name) + '</td><td>' + badge(c.status) + '</td><td class="num">' + rp(coll(c)) + '<div class="small muted">dari ' + rp(c.target_amount) + '</div></td><td><div class="actions">' +
          (c.status === 'menunggu_persetujuan' ? fm('', 'approve', 'Setujui', '') + fm('Tolak kampanye ini?', 'reject', 'Tolak', 'btn-danger', '<input type="text" name="note" placeholder="Alasan penolakan" style="width:150px;padding:.35rem .6rem">') : '') + (c.status === 'aktif' ? fm('Tandai kampanye selesai?', 'finish', 'Selesai', 'btn-ghost') : '') +
          '<a class="btn btn-sm btn-ghost" href="#/admin/campaign/' + c.id + '">Ubah</a>' + fm('Hapus kampanye beserta seluruh donasinya? Tindakan ini tidak bisa dibatalkan.', 'delete', 'Hapus', 'btn-ghost" style="color:var(--clay)') + '</div></td></tr>';
      }).join('') || '<tr><td colspan="5" class="empty">Tidak ada kampanye.</td></tr>') + '</tbody></table></div></div>';
  };

  P['admin/donations'] = function (q) {
    var f = q.status || '', rows = S.dons.filter(function (d) { return !f || d.status === f; }).sort(byNew);
    return '<div class="wrap" style="padding-bottom:3rem">' + head('', 'Kelola donasi') + aNav('admin/donations') + '<div class="filters">' + chips([['', 'Semua'], ['menunggu_verifikasi', 'Perlu verifikasi'], ['menunggu', 'Belum bayar'], ['berhasil', 'Berhasil'], ['ditolak', 'Ditolak'], ['dibatalkan', 'Dibatalkan']], f, 'admin/donations') + '</div><div class="tablewrap"><table><thead><tr><th>Faktur</th><th>Donatur</th><th>Kampanye</th><th class="num">Nominal</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
      (rows.map(function (d) {
        return '<tr><td>' + e(d.invoice) + '<div class="small muted">' + tgl(d.created_at, 1) + '</div></td><td>' + e(userOf(d.user_id).name) + (d.is_anonymous ? ' <span class="badge badge-muted">anonim</span>' : '') + (d.payer ? '<div class="small muted">Pengirim: ' + e(d.payer) + '</div>' : '') + '</td><td>' + e(campOf(d.campaign_id).title) + '</td><td class="num">' + rp(d.amount) + '<div class="small muted">' + e(d.payment_method.replace('_', ' ')) + '</div></td><td>' + badge(d.status) + '</td><td>' +
          (d.status === 'menunggu_verifikasi' ? '<div class="actions"><form data-f="adon">' + hid(d.id, f) + '<button class="btn btn-sm" name="act" value="verify">Verifikasi</button></form><form data-f="adon" data-confirm="Tolak donasi ini?">' + hid(d.id, f) + '<input type="text" name="note" placeholder="Alasan" style="width:120px;padding:.35rem .6rem"><button class="btn btn-sm btn-danger" name="act" value="reject">Tolak</button></form></div>' : '<span class="muted small">—</span>') + '</td></tr>';
      }).join('') || '<tr><td colspan="6" class="empty">Tidak ada donasi.</td></tr>') + '</tbody></table></div></div>';
  };

  P['admin/users'] = function (q) {
    var s = (q.q || '').toLowerCase(), u0 = me();
    var rows = S.users.filter(function (u) { return !s || (u.name + u.email).toLowerCase().indexOf(s) > -1; }).sort(function (a, b) { return a.role < b.role ? -1 : a.role > b.role ? 1 : 0; });
    return '<div class="wrap" style="padding-bottom:3rem">' + head('', 'Kelola pengguna') + aNav('admin/users') + '<form class="filters" data-f="get" data-path="admin/users"><div class="field"><label for="q">Cari nama / email</label><input type="text" id="q" name="q" value="' + e(q.q || '') + '"></div><button class="btn btn-dark btn-sm" type="submit">Cari</button></form><div class="tablewrap"><table><thead><tr><th>Nama</th><th>Email</th><th>Terdaftar</th><th class="num">Donasi berhasil</th><th>Peran</th><th>Aksi</th></tr></thead><tbody>' +
      rows.map(function (u) {
        var ds = S.dons.filter(function (d) { return d.user_id === u.id && d.status === 'berhasil'; });
        return '<tr><td><b>' + e(u.name) + '</b></td><td>' + e(u.email) + '</td><td>' + tgl(u.created_at) + '</td><td class="num">' + ds.length + ' · ' + rp(sum(ds, function (d) { return d.amount; })) + '</td><td><span class="badge ' + (u.role === 'admin' ? 'badge-warn' : 'badge-muted') + '">' + u.role + '</span></td><td>' +
          (u.id !== u0.id ? '<div class="actions"><form data-f="auser"><input type="hidden" name="id" value="' + u.id + '"><button class="btn btn-sm btn-ghost" name="act" value="role">Jadikan ' + (u.role === 'admin' ? 'user' : 'admin') + '</button></form><form data-f="auser" data-confirm="Hapus pengguna ini beserta kampanye dan donasinya?"><input type="hidden" name="id" value="' + u.id + '"><button class="btn btn-sm btn-ghost" style="color:var(--clay)" name="act" value="delete">Hapus</button></form></div>' : '<span class="muted small">Akun Anda</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  };

  var repRows = function (q) {
    var t = new Date(), from = q.from || (new Date(t.getFullYear(), t.getMonth() - 2, 1).getFullYear() + '-' + p2(new Date(t.getFullYear(), t.getMonth() - 2, 1).getMonth() + 1) + '-01'), to = q.to || (t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()));
    var rows = S.camps.filter(function (c) { return c.status === 'aktif' || c.status === 'selesai'; }).map(function (c) {
      var ds = okD(c).filter(function (d) { var x = d.created_at.slice(0, 10); return x >= from && x <= to; });
      return { c: c, n: ds.length, total: sum(ds, function (d) { return d.amount; }) };
    }).sort(function (a, b) { return b.total - a.total; });
    return { from: from, to: to, rows: rows };
  };
  P['admin/reports'] = function (q) {
    var r = repRows(q), sT = sum(r.rows, function (x) { return x.total; }), sN = sum(r.rows, function (x) { return x.n; });
    return '<div class="wrap" style="padding-bottom:3rem">' + head('', 'Laporan donasi') + aNav('admin/reports') + '<form class="filters no-print" data-f="get" data-path="admin/reports"><div class="field"><label for="from">Dari</label><input type="date" id="from" name="from" value="' + r.from + '"></div><div class="field"><label for="to">Sampai</label><input type="date" id="to" name="to" value="' + r.to + '"></div><button class="btn btn-dark btn-sm" type="submit">Tampilkan</button><button class="btn btn-ghost btn-sm" type="button" data-csv="' + r.from + '|' + r.to + '">Unduh CSV</button><button class="btn btn-ghost btn-sm" type="button" onclick="window.print()">Cetak</button></form><p class="muted">Periode ' + tgl(r.from) + ' – ' + tgl(r.to) + '. Hanya donasi berstatus <b>berhasil</b> yang dihitung.</p><div class="stats" style="grid-template-columns:repeat(2,1fr)"><div class="stat dark"><span>Total donasi periode ini</span><b>' + rp(sT) + '</b></div><div class="stat"><span>Jumlah transaksi</span><b>' + sN + '</b></div></div><div class="tablewrap"><table><thead><tr><th>Kampanye</th><th>Kategori</th><th class="num">Target</th><th class="num">Donasi</th><th class="num">Terkumpul (periode)</th></tr></thead><tbody>' +
      r.rows.map(function (x) { return '<tr><td>' + e(x.c.title) + '</td><td>' + e(catOf(x.c).name) + '</td><td class="num">' + rp(x.c.target_amount) + '</td><td class="num">' + x.n + '</td><td class="num"><b>' + rp(x.total) + '</b></td></tr>'; }).join('') + '</tbody><tfoot><tr><td colspan="3"><b>Total</b></td><td class="num"><b>' + sN + '</b></td><td class="num"><b>' + rp(sT) + '</b></td></tr></tfoot></table></div></div>';
  };

  /* ---------- aksi form ---------- */
  var showErr = function (a) { var b = document.getElementById('errs'); if (b) b.innerHTML = errs(a); window.scrollTo(0, 0); };
  var H = {};
  H.get = function (fd, f) { var p = new URLSearchParams(); Object.keys(fd).forEach(function (k) { if (fd[k] && fd[k] !== '0') p.set(k, fd[k]); }); go(f.dataset.path + (p.toString() ? '?' + p : '')); };
  H.login = function (fd) {
    var u = S.users.filter(function (x) { return x.email === fd.email.trim(); })[0], okp = u && (u.role === 'admin' ? fd.password === 'Admin123!' : (fd.password === 'User12345' || fd.password === u.pw));
    if (!okp) { toast('error', 'Email atau kata sandi salah.'); return render(); }
    S.uid = u.id; save(); go(u.role === 'admin' ? 'admin' : 'user');
  };
  H.register = function (fd) {
    var a = [], em = fd.email.trim();
    if (fd.name.trim().length < 3) a.push('Nama minimal 3 karakter.');
    if (!/^\S+@\S+\.\S+$/.test(em)) a.push('Format email tidak valid.');
    if (fd.phone && !/^[0-9+]{8,16}$/.test(fd.phone)) a.push('Nomor telepon hanya berisi angka (8-16 digit).');
    if (fd.password.length < 8) a.push('Kata sandi minimal 8 karakter.');
    if (fd.password !== fd.confirm) a.push('Konfirmasi kata sandi tidak sama.');
    if (!a.length && S.users.some(function (u) { return u.email === em; })) a.push('Email sudah terdaftar.');
    if (a.length) return showErr(a);
    var u = { id: Math.max.apply(null, S.users.map(function (x) { return x.id; })) + 1, name: fd.name.trim(), email: em, phone: fd.phone || null, role: 'user', created_at: nowStr(), pw: fd.password };
    S.users.push(u); S.uid = u.id; save(); toast('ok', 'Pendaftaran berhasil. Selamat datang di BantuNusa!'); go('user');
  };
  H.donate = function (fd) {
    var amt = parseInt(String(fd.amount).replace(/\D/g, ''), 10) || 0, a = [];
    if (amt < 10000) a.push('Nominal donasi minimal Rp 10.000.');
    if (amt > 100000000) a.push('Nominal donasi maksimal Rp 100.000.000.');
    if (!METODE[fd.method]) a.push('Pilih metode pembayaran.');
    if ((fd.message || '').length > 200) a.push('Pesan maksimal 200 karakter.');
    if (a.length) return showErr(a);
    var id = Math.max.apply(null, S.dons.map(function (x) { return x.id; })) + 1, x = new Date();
    var inv = 'BN-' + String(x.getFullYear()).slice(2) + p2(x.getMonth() + 1) + p2(x.getDate()) + '-' + Math.random().toString(16).slice(2, 7).toUpperCase();
    S.dons.push({ id: id, invoice: inv, campaign_id: +fd.id, user_id: S.uid, amount: amt, is_anonymous: fd.anon ? 1 : 0, message: fd.message || null, payment_method: fd.method, status: 'menunggu', created_at: nowStr(), payer: null, admin_note: null });
    save(); go('pay/' + inv);
  };
  H.pay = function (fd) {
    var d = S.dons.filter(function (x) { return x.invoice === fd.inv; })[0];
    if (!d || d.status !== 'menunggu') return render();
    if (fd.do === 'cancel') { d.status = 'dibatalkan'; save(); toast('warn', 'Donasi dibatalkan.'); return go('user/history'); }
    if (!fd.payer.trim()) { toast('error', 'Nama pengirim wajib diisi.'); return render(); }
    d.status = 'menunggu_verifikasi'; d.payer = fd.payer.trim(); d.note = fd.note || null; save();
    toast('ok', 'Konfirmasi pembayaran (simulasi) terkirim. Admin akan memverifikasi donasi Anda.'); render();
  };
  H.profile = function (fd) {
    var a = [];
    if (fd.name.trim().length < 3) a.push('Nama minimal 3 karakter.');
    if (fd.phone && !/^[0-9+]{8,16}$/.test(fd.phone)) a.push('Nomor telepon tidak valid.');
    if (a.length) return showErr(a);
    var u = me(); u.name = fd.name.trim(); u.phone = fd.phone || null; save(); toast('ok', 'Profil diperbarui.'); render();
  };
  H.password = function (fd) {
    var u = me(), cur = u.pw || (u.role === 'admin' ? 'Admin123!' : 'User12345'), a = [];
    if (fd.old !== cur) a.push('Kata sandi lama salah.');
    if (fd.new.length < 8) a.push('Kata sandi baru minimal 8 karakter.');
    if (fd.new !== fd.confirm) a.push('Konfirmasi kata sandi baru tidak sama.');
    if (a.length) return showErr(a);
    u.pw = fd.new; save(); toast('ok', 'Kata sandi diganti.'); render();
  };
  H.campform = function (fd) {
    var v = { title: fd.title.trim(), category_id: +fd.category_id, short_desc: fd.short_desc.trim(), description: fd.description.trim(), location: fd.location.trim(), target_amount: parseInt(fd.target_amount, 10) || 0, deadline: fd.deadline }, a = [], adm = fd.admin === '1';
    if (v.title.length < 8 || v.title.length > 150) a.push('Judul harus 8-150 karakter.');
    if (!v.category_id) a.push('Pilih kategori.');
    if (v.short_desc.length < 20 || v.short_desc.length > 255) a.push('Ringkasan harus 20-255 karakter.');
    if (v.description.length < 50) a.push('Cerita kampanye minimal 50 karakter.');
    if (!v.location) a.push('Lokasi wajib diisi.');
    if (v.target_amount < 500000) a.push('Target dana minimal Rp 500.000.');
    var tm = new Date(); tm.setHours(24, 0, 0, 0); if (!v.deadline || new Date(v.deadline + 'T00:00:00') < tm) a.push('Batas waktu harus tanggal setelah hari ini.');
    if (a.length) return showErr(a);
    var c = fd.id === 'new' ? null : campOf(+fd.id);
    if (!c) { c = { id: Math.max.apply(null, S.camps.map(function (x) { return x.id; })) + 1, user_id: S.uid, created_at: nowStr(), admin_note: null }; S.camps.push(c); }
    Object.keys(v).forEach(function (k) { c[k] = v[k]; });
    if (adm) c.status = fd.status || 'aktif'; else { c.status = 'menunggu_persetujuan'; c.admin_note = null; }
    save(); toast('ok', adm ? 'Kampanye disimpan.' : 'Kampanye diajukan dan menunggu persetujuan admin.'); go(adm ? 'admin/campaigns' : 'user/campaigns');
  };
  H.acamp = function (fd) {
    var id = +fd.id, c = campOf(id);
    if (fd.act === 'approve') { c.status = 'aktif'; c.admin_note = null; toast('ok', 'Kampanye disetujui dan tampil di publik.'); }
    if (fd.act === 'reject') { c.status = 'ditolak'; c.admin_note = (fd.note || '').trim().slice(0, 255) || 'Tidak memenuhi ketentuan kampanye.'; toast('warn', 'Kampanye ditolak.'); }
    if (fd.act === 'finish') { c.status = 'selesai'; toast('ok', 'Kampanye ditandai selesai.'); }
    if (fd.act === 'delete') { S.camps = S.camps.filter(function (x) { return x.id !== id; }); S.dons = S.dons.filter(function (d) { return d.campaign_id !== id; }); toast('ok', 'Kampanye dihapus beserta donasinya.'); }
    save(); render();
  };
  H.adon = function (fd) {
    var d = S.dons.filter(function (x) { return x.id === +fd.id; })[0];
    if (d && d.status === 'menunggu_verifikasi') {
      if (fd.act === 'verify') { d.status = 'berhasil'; toast('ok', 'Donasi diverifikasi dan dihitung ke dana terkumpul.'); }
      else { d.status = 'ditolak'; d.admin_note = (fd.note || '').trim().slice(0, 255) || 'Pembayaran tidak dapat diverifikasi.'; toast('warn', 'Donasi ditolak.'); }
      save();
    } else toast('error', 'Donasi tidak dapat diproses (status sudah berubah).');
    render();
  };
  H.auser = function (fd) {
    var id = +fd.id, u = userOf(id);
    if (id === S.uid) toast('error', 'Anda tidak dapat mengubah atau menghapus akun sendiri.');
    else if (fd.act === 'role') { u.role = u.role === 'admin' ? 'user' : 'admin'; toast('ok', 'Peran pengguna diperbarui.'); }
    else if (fd.act === 'delete') {
      var cs = S.camps.filter(function (c) { return c.user_id === id; }).map(function (c) { return c.id; });
      S.camps = S.camps.filter(function (c) { return c.user_id !== id; }); S.dons = S.dons.filter(function (d) { return d.user_id !== id && cs.indexOf(d.campaign_id) < 0; }); S.users = S.users.filter(function (x) { return x.id !== id; });
      toast('ok', 'Pengguna dihapus beserta kampanye dan donasinya.');
    }
    save(); render();
  };

  /* ---------- kerangka & router ---------- */
  var shell = function (body) {
    var u = me(), nav = '<a href="#/">Beranda</a><a href="#/campaigns">Kampanye</a><a href="#/about">Tentang</a>' + (u ? (u.role === 'admin' ? '<a href="#/admin">Panel admin</a>' : '<a href="#/user">Dashboard</a>') + '<a class="btn btn-ghost btn-sm" href="#/logout">Keluar (' + e(firstName(u)) + ')</a>' : '<a href="#/login">Masuk</a><a class="btn btn-sm" href="#/register">Daftar</a>');
    var fl = flash.map(function (f) { return '<div class="flash flash-' + f[0] + '" role="status">' + e(f[1]) + '</div>'; }).join(''); flash = [];
    return '<header class="topbar"><div class="wrap topbar-in"><a class="brand" href="#/"><img src="assets/images/logo.svg" alt="" width="34" height="34"><span>Bantu<b>Nusa</b></span></a><button class="burger" type="button" aria-label="Buka menu" aria-expanded="false" data-burger><span></span><span></span><span></span></button><nav class="nav" data-nav>' + nav + '</nav></div></header><main><div class="wrap">' + fl + '</div>' + body + '</main>' +
      '<footer class="foot"><div class="wrap foot-in"><div><div class="brand brand-foot"><img src="assets/images/logo.svg" alt="" width="30" height="30"><span>Bantu<b>Nusa</b></span></div><p class="small">Platform galang dana untuk gotong royong yang tercatat rapi dan bisa dipantau siapa saja.</p></div><div class="small foot-note"><b>Catatan penting</b><p>Ini <b>versi demo statis</b>. Pembayaran hanya <b>simulasi</b> untuk tugas UAS Manajemen Proyek TI; data tersimpan di browser Anda. <a href="#/reset" style="text-decoration:underline">Reset data demo</a></p></div></div><div class="wrap small foot-copy">© ' + new Date().getFullYear() + ' BantuNusa · Amalia Fitriyani · IM24A · ITS NU Pekalongan</div></footer>';
  };

  function render() {
    var h = location.hash.replace(/^#\/?/, ''), qs = h.split('?'), path = qs[0].replace(/\/$/, ''), q = {};
    new URLSearchParams(qs[1] || '').forEach(function (v, k) { q[k] = v; });
    var seg = path.split('/'), key = path || 'home', arg = null, u = me();
    if (path === 'logout') { S.uid = null; save(); toast('ok', 'Anda telah keluar.'); return go(''); }
    if (path === 'reset') { S = JSON.parse(JSON.stringify(window.BN_DATA)); S.uid = null; save(); toast('ok', 'Data demo dikembalikan ke awal.'); return go(''); }
    if (['campaign', 'donate', 'pay'].indexOf(seg[0]) > -1 && seg.length === 2) { key = seg[0]; arg = seg[1]; }
    if ((seg[0] === 'user' || seg[0] === 'admin') && seg[1] === 'campaign' && seg[2]) { key = seg[0] + '/campaign'; arg = seg[2]; }
    var needLogin = /^(user|admin|donate|pay)/.test(key);
    if (needLogin && !u) { toast('warn', 'Silakan masuk terlebih dahulu.'); return go('login'); }
    if (key.indexOf('admin') === 0 && u.role !== 'admin') { toast('error', 'Halaman ini hanya untuk admin.'); return go('user'); }
    if ((key === 'login' || key === 'register') && u) return go(u.role === 'admin' ? 'admin' : 'user');
    var body = P[key] ? P[key](q, arg) : '<div class="wrap empty"><h2>Halaman tidak ditemukan</h2><a class="btn" href="#/">Ke beranda</a></div>';
    if (body === undefined) return;
    $app.innerHTML = shell(body);
    document.body.className = key === 'login' ? 'auth-page' : '';
    document.title = (key === 'home' ? 'Beranda' : key.charAt(0).toUpperCase() + key.slice(1).replace('/', ' · ')) + ' · BantuNusa';
    window.scrollTo(0, 0);
  }

  /* ---------- event ---------- */
  document.addEventListener('submit', function (ev) {
    var f = ev.target.closest('form[data-f]'); if (!f) return;
    ev.preventDefault();
    var fd = {}; new FormData(f).forEach(function (v, k) { fd[k] = v; });
    if (ev.submitter && ev.submitter.name) fd[ev.submitter.name] = ev.submitter.value;
    if (f.dataset.confirm && !confirm(f.dataset.confirm)) return;
    H[f.dataset.f](fd, f);
  });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-burger]');
    if (b) { var n = document.querySelector('[data-nav]'), o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); return; }
    var c = ev.target.closest('[data-csv]');
    if (c) {
      var r = repRows({ from: c.dataset.csv.split('|')[0], to: c.dataset.csv.split('|')[1] }), L = [['Kampanye', 'Kategori', 'Target', 'Jumlah donasi', 'Total terkumpul (periode)']];
      r.rows.forEach(function (x) { L.push([x.c.title, catOf(x.c).name, x.c.target_amount, x.n, x.total]); });
      var csv = '\ufeff' + L.map(function (l) { return l.map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'laporan-donasi-' + r.from + '_' + r.to + '.csv'; a.click();
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.name === 'preset') { var a = document.getElementById('amount'); if (a) a.value = t.value; }
    if (t.hasAttribute && t.hasAttribute('data-auto')) t.form.requestSubmit();
  });
  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'amount') document.querySelectorAll('input[name=preset]').forEach(function (r) { r.checked = r.value === ev.target.value; });
  });
  window.addEventListener('hashchange', render);
  render();
})();
