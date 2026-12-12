# Aurum Barber Lounge — Service Booking Management

Proyek UAS **Pemrograman Web 1** · Paket D · No. Absen 6
**Tema:** Service Booking Management · **Studi kasus:** Barbershop

Aplikasi pemesanan layanan barbershop untuk memilih jenis potongan rambut, menentukan jadwal, memilih barber, dan mencatat pemesanan pelanggan. Dibuat dengan **HTML5, CSS3, JavaScript, dan jQuery**, tanpa backend. Data disimpan di **localStorage** browser.

> Nama / NIM: _isi di sini_  ·  Link website: _isi setelah publish_  ·  Link video: _isi di sini_

---

## 1. Cara Menjalankan

1. Ekstrak folder `barbershop-booking`.
2. Buka `index.html` dengan browser (klik dua kali), **atau** pakai ekstensi **Live Server** di VS Code (klik kanan `index.html` → *Open with Live Server*).
3. Tidak perlu internet kecuali untuk font Google (jQuery sudah disertakan di `js/vendor/`).

**Publish gratis (GitHub Pages):** upload semua isi folder ke repository GitHub → *Settings* → *Pages* → *Source: Deploy from a branch* → pilih `main` / `root` → Save. Link akan berbentuk `https://username.github.io/nama-repo/`.

---

## 2. Struktur Folder

```
barbershop-booking/
├── index.html          → Beranda, katalog layanan, daftar barber, promo
├── booking.html        → Form pemesanan (pilih layanan, barber, tanggal & jam)
├── riwayat.html        → Riwayat / daftar pemesanan pelanggan
├── css/
│   └── style.css       → Seluruh tampilan + responsif
├── js/
│   ├── vendor/jquery.min.js  → library jQuery 3.7.1
│   ├── data.js         → DATA (object): toko, layanan, barber, jam, promo
│   ├── main.js         → Fungsi bersama semua halaman (format, localStorage, navbar, struk)
│   ├── index.js        → Logika beranda (katalog, filter jQuery, modal barber jQuery)
│   ├── booking.js      → Logika form booking (cek jadwal, harga, promo, validasi, simpan)
│   └── riwayat.js      → Logika riwayat (cari, filter, ubah status, hapus, cetak)
└── images/
    ├── logo.png, hero.jpg
    ├── layanan/  (9 foto layanan)
    └── barber/   (4 foto barber)
```

Urutan `<script>` di setiap HTML **penting**: `jquery → data.js → main.js → script halaman`. Data harus ada lebih dulu sebelum dipakai.

---

## 3. Daftar Fitur (lebih dari 5)

| No | Fitur | Halaman | Kegunaan |
|---|---|---|---|
| 1 | **Katalog layanan + filter kategori** | Beranda | Menampilkan 9 layanan (potong, jenggot, perawatan, paket) lengkap harga & durasi. Filter dengan animasi jQuery. Tombol *Pesan* langsung mengisi layanan di form booking. |
| 2 | **Pemilihan barber (spesialisasi & rating)** | Beranda & Booking | Kartu barber menampilkan level, spesialisasi, rating bintang. Klik kartu → modal profil (jQuery) berisi pengalaman, biaya level, hari libur. |
| 3 | **Penentuan tanggal & jam + cek ketersediaan** | Booking | Slot jam otomatis **dimatikan** jika: sudah dibooking orang lain dengan barber yang sama, jamnya sudah lewat (hari ini), durasi melewati jam tutup, atau barber sedang libur. |
| 4 | **Kalkulasi estimasi harga otomatis** | Booking | Subtotal layanan + biaya level barber − diskon = total. Diperbarui setiap ada perubahan pilihan. Durasi total juga dihitung. |
| 5 | **Pencatatan & pencarian riwayat** | Riwayat | Semua booking tersimpan di localStorage. Bisa dicari (nama/WA/kode/barber), difilter per status, dan diurutkan. |
| 6 | **Kode promo / diskon** | Booking | Kode `AURUM10`, `GANTENG20`, `HEMAT25K` (persen atau nominal, dengan minimal belanja). |
| 7 | **Ubah status pesanan** | Riwayat | Menunggu → Dikonfirmasi → Selesai / Dibatalkan. Booking yang dibatalkan otomatis **membebaskan** slot jamnya lagi. |
| 8 | **Cetak struk booking** | Booking & Riwayat | Struk berisi kode booking, rincian, dan total; dicetak lewat `window.print()` (bisa *Save as PDF*). |
| 9 | **Statistik pesanan** | Riwayat | Jumlah total, menunggu, selesai, dan pendapatan dari pesanan selesai. |
| 10 | **Validasi form** | Booking | Pesan error merah per field + scroll otomatis ke field yang salah. |
| 11 | Pendukung | Semua | Progress bar kelengkapan form, status toko buka/tutup otomatis, notifikasi toast, menu hamburger mobile, tombol kembali ke atas, salin kode promo, link WhatsApp pelanggan, tombol *Isi Data Contoh* untuk demo. |

---

## 4. Penjelasan Konsep JavaScript (untuk Video)

Di dalam kode, setiap konsep diberi **penanda komentar** agar mudah dicari dengan `Ctrl+F`:
`[FUNCTION]` `[SELECTION]` `[LOOPING]` `[OBJECT]` `[DOM]` `[EVENT]` `[JQUERY]` `[STORAGE]`

### 4.1 Object — `js/data.js`

| Data | Baris | Isi |
|---|---|---|
| `infoToko` | 18 | Object tunggal: nama, alamat, WA, jam buka/tutup |
| `dataLayanan` | 40 | **Array of object**, tiap layanan punya `id, nama, kategori, harga, durasi, deskripsi, gambar, populer` |
| `dataBarber` | 146 | Array of object: `nama, level, spesialisasi, rating, pengalaman, biayaTambahan, hariLibur, bio, gambar` |
| `jamSlot` | 199 | Array jam yang bisa dipesan |
| `dataPromo` | 211 | Object dengan **kunci = kode promo** → akses cepat `dataPromo["AURUM10"]` |

Object juga dipakai sebagai **state form** (`const pesanan = {...}` di `booking.js` baris 16) dan sebagai **satu data booking** yang disimpan (`simpanBooking()`, baris 405).

### 4.2 Function — contoh penting

| Fungsi | File : baris | Kegunaan |
|---|---|---|
| `formatRupiah()` | main.js : 23 | 65000 → `Rp65.000` |
| `ambilSemuaBooking()` / `simpanSemuaBooking()` | main.js : 81 / 93 | Baca/tulis localStorage dengan `JSON.parse` / `JSON.stringify` |
| `tampilkanToast()` | main.js : 108 | Membuat notifikasi dengan DOM |
| `buatHTMLStruk()` / `cetakStruk()` | main.js : 150 / 186 | Struk booking & print |
| `tampilkanKatalog()` | index.js : 30 | Membuat kartu layanan dari data |
| `cekStatusSlot()` | booking.js : 109 | **Inti cek ketersediaan jadwal** |
| `hitungHarga()` | booking.js : 222 | Kalkulasi harga, mengembalikan object `{subtotal, biayaBarber, diskon, total}` |
| `validasiForm()` | booking.js : 323 | Validasi semua field |
| `ambilDataTersaring()` | riwayat.js : 36 | Cari + filter + urutkan riwayat |

### 4.3 Selection (if/else & switch)

- **if / else if / else**: `validasiForm()` (booking.js 323) — tiap field dicek bertingkat, contoh nama kosong → terlalu pendek → mengandung angka → valid.
- **if/else** status toko buka/tutup: main.js (bagian “5. Status toko”).
- **switch**: `labelKategori()` index.js 20, `tampilkanToast()` main.js 119, status slot di booking.js 173, warna badge status `kelasStatus()` riwayat.js 16.
- **Operator ternary** `kondisi ? a : b`: label “Favorit”, teks biaya barber, dll.

### 4.4 Looping

| Jenis | Contoh |
|---|---|
| `for` klasik | `cariLayanan()` main.js 48, `tampilkanBarber()` index.js 67, `buatBintang()` (5 bintang) |
| `forEach` | `tampilkanKatalog()`, `tampilkanSlotJam()` (setiap jam) |
| `for...of` | `tampilkanPilihanLayanan()` booking.js 32, statistik riwayat |
| `for...in` | `tampilkanPromo()` index.js 99 (membaca setiap kunci object) |
| `do...while` | `buatKodeBooking()` booking.js 393 (ulang sampai kode unik) |
| `.each()` jQuery | filter kategori index.js 180 |

### 4.5 DOM Manipulation

- **Mengambil elemen**: `document.getElementById()`, `querySelector()`, `querySelectorAll()`
- **Membuat & menempel elemen**: `document.createElement("article")` → `appendChild()` (katalog, promo, toast, kartu riwayat)
- **Mengubah isi**: `innerHTML`, `textContent` (ringkasan harga, statistik)
- **Mengubah class/atribut**: `classList.add/remove/toggle`, `disabled`, `dataset`, `setAttribute`

### 4.6 EventListener

| Event | Lokasi | Aksi |
|---|---|---|
| `DOMContentLoaded` | semua file JS | Jalankan kode saat HTML siap |
| `click` | menu hamburger, slot jam, kode promo, cetak | — |
| `change` | checkbox layanan, radio barber, tanggal, dropdown status | Hitung ulang harga & slot |
| `input` | nama/WA (progress), kolom pencarian riwayat (cari langsung) | — |
| `submit` | booking.js **575** | Validasi → simpan → tampilkan struk |
| `keydown` | Enter pada promo, Escape menutup modal | — |
| `scroll` | header & tombol ke atas | — |

**Event delegation**: listener dipasang di wadah (`#pilihan-jam`, `#daftar-riwayat`), lalu `e.target.closest(...)` dipakai untuk elemen yang dibuat dinamis.

### 4.7 jQuery (dipakai di beberapa fitur)

| Fitur | Lokasi | Method jQuery |
|---|---|---|
| **Filter kategori layanan** | index.js 180 | `.on("click")`, `.data()`, `.addClass()`, `.each()`, `.fadeIn()`, `.fadeOut()` |
| **Modal detail barber** | index.js 202 | `.html()`, `.fadeIn()`, `.animate()`, `.on()` delegation, `.is(":visible")` |
| **Transisi form** (fieldset muncul bergantian) | booking.js 610 | `.each()`, `.delay()`, `.animate()` |
| **Progress bar** | booking.js 465 | `.val()`, `.animate({width})`, `.text()` |
| Pesan error slide | booking.js 309 | `.slideDown()`, `.slideUp()` |
| Hapus pesanan beranimasi | riwayat.js 264 | `.fadeTo()`, `.slideUp()` dengan callback |
| Tombol kembali ke atas | main.js 268 | `$(window).on("scroll")`, `.scrollTop()`, `.animate()` |

### 4.8 localStorage

- Kunci penyimpanan: `aurumBookings` (main.js baris 16).
- Simpan: `localStorage.setItem(kunci, JSON.stringify(array))`
- Ambil: `JSON.parse(localStorage.getItem(kunci))`
- Cara menunjukkan di video: tekan **F12 → Application → Local Storage → file:// atau alamat situs** → lihat data `aurumBookings`.

### 4.9 Alur cek ketersediaan jadwal (bagian paling menarik untuk dijelaskan)

`cekStatusSlot(jam, barberId, tanggal, durasi)` di booking.js 109:
1. Jika tanggal = hari ini dan jam ≤ jam sekarang → **lewat**
2. Hitung jam selesai = jam mulai + jumlah slot (durasi 65 menit = 2 slot). Jika melewati jam tutup → **melebihi**
3. Loop semua booking di localStorage: barber sama, tanggal sama, status bukan *Dibatalkan*, dan rentang waktunya **tumpang tindih** (`mulai < bkSelesai && bkMulai < selesai`) → **terisi**
4. Selain itu → **tersedia**

Hari libur barber dicek terpisah oleh `barberLibur()` (baris 102) memakai `getDay()`.

---

## 5. Validasi Form (booking.js 323)

| Field | Aturan |
|---|---|
| Nama | Wajib, minimal 3 karakter, hanya huruf/spasi/titik/petik |
| WhatsApp | Wajib, diawali `08` atau `628`, total 10–14 digit (spasi & strip dibersihkan otomatis) |
| Layanan | Minimal 1 dicentang |
| Barber | Wajib dipilih |
| Tanggal | Wajib, tidak boleh lampau, maksimal 30 hari ke depan, barber tidak sedang libur |
| Jam | Wajib & dicek ulang ketersediaannya saat submit |

Atribut `novalidate` pada `<form>` mematikan validasi bawaan browser agar validasi JavaScript yang berjalan.

---

## 6. PANDUAN KUSTOMISASI

### 6.1 Foto (cara termudah: timpa file dengan nama yang sama)

Simpan foto Anda dengan **nama file persis sama** di folder yang sama, maka otomatis terganti tanpa mengubah kode. Gunakan format `.jpg` (logo `.png`).

| Foto | File yang ditimpa | Ukuran disarankan | Diatur di |
|---|---|---|---|
| Logo | `images/logo.png` | persegi, 240×240, latar transparan | semua HTML: favicon di `<head>` + `<img src="images/logo.png">` di header |
| Foto hero beranda | `images/hero.jpg` | potret 4:5, mis. 1000×1250 | index.html baris **81** |
| Classic Gentleman Cut | `images/layanan/classic-cut.jpg` | 3:2, mis. 800×530 | data.js baris **48** |
| Modern Fade & Taper | `images/layanan/modern-fade.jpg` | 3:2 | data.js **58** |
| Pompadour | `images/layanan/pompadour.jpg` | 3:2 | data.js **68** |
| Kids Cut | `images/layanan/kids-cut.jpg` | 3:2 | data.js **78** |
| Beard Trim | `images/layanan/beard-trim.jpg` | 3:2 | data.js **88** |
| Hot Towel Shave | `images/layanan/hot-towel-shave.jpg` | 3:2 | data.js **98** |
| Hair Spa | `images/layanan/hair-spa.jpg` | 3:2 | data.js **108** |
| Hair Coloring | `images/layanan/hair-coloring.jpg` | 3:2 | data.js **118** |
| Royal Grooming | `images/layanan/royal-package.jpg` | 3:2 | data.js **128** |
| Barber Raka | `images/barber/raka.jpg` | persegi 1:1, mis. 600×600 | data.js **157** |
| Barber Dimas | `images/barber/dimas.jpg` | 1:1 | data.js **169** |
| Barber Yoga | `images/barber/yoga.jpg` | 1:1 | data.js **181** |
| Barber Bima | `images/barber/bima.jpg` | 1:1 | data.js **193** |

Jika nama file foto Anda berbeda (mis. `fade.png`), ubah properti `gambar:` di baris data.js di atas, contoh: `gambar: "images/layanan/fade.png",`.
Foto bisa dicari gratis di Unsplash/Pexels (kata kunci: *barbershop haircut*, *fade haircut*, *barber portrait*).

### 6.2 Teks yang bisa diubah

| Yang diubah | Lokasi |
|---|---|
| Nama toko, slogan, alamat, WA, Instagram, jam buka/tutup | `js/data.js` baris 18–26 (otomatis tampil di footer & struk) |
| Nama, kategori, harga, durasi, deskripsi layanan | `js/data.js` baris 40–131 |
| Nama barber, level, spesialisasi, rating, biaya, hari libur, bio | `js/data.js` baris 146–195 (`hariLibur`: 0=Minggu, 1=Senin, … 6=Sabtu) |
| Jam slot booking | `js/data.js` baris 199 |
| Kode promo | `js/data.js` baris 211–215 |
| Judul tab browser | `<title>`: index.html baris 13, booking.html & riwayat.html baris 12 |
| Judul & kalimat hero | `index.html` baris 63–67 |
| Teks keunggulan, cara booking | `index.html` bagian `class="keunggulan"` & `id="cara-booking"` |
| Nama di logo header | `<span class="logo-teks">`: index.html baris 36, booking.html & riwayat.html baris 27 |
| Teks jam operasional footer | bagian `<h4>Jam Operasional</h4>` di setiap HTML |
| **Nama & NIM Anda** | baris paling bawah footer: index.html **215**, booking.html **205**, riwayat.html **139** (ganti `Nama Mahasiswa – NIM`) |
| Warna tema | `css/style.css` baris 22–35 (variabel `--emas`, `--krem`, `--charcoal`, dst.) |
| Font | `css/style.css` baris 37–38 + link Google Fonts di `<head>` |

**Menambah layanan baru:** salin satu blok `{ ... }` di `dataLayanan`, beri `id` baru (mis. `"L10"`), lalu isi propertinya. Kartu katalog & pilihan di form booking otomatis bertambah (karena dibuat dengan looping).

**Menambah barber baru:** sama, salin satu blok di `dataBarber` dengan `id` baru (mis. `"B05"`).

---

## 7. Saran Alur Video (± 25–30 menit)

| Menit | Isi |
|---|---|
| 0–2 | Perkenalan, tema & studi kasus, struktur folder |
| 2–7 | **Demo aplikasi**: beranda → filter → modal barber → klik *Pesan* → isi booking (coba submit kosong agar error muncul) → promo → simpan → struk → riwayat (cari, filter, ubah status, cetak, hapus). Tunjukkan slot jam jadi *terisi* setelah dibooking. Tunjukkan tampilan mobile (F12 → toggle device) |
| 7–10 | HTML: semantic tag (`header, nav, main, section, article, aside, footer, figure, fieldset`), 3 halaman saling terhubung |
| 10–13 | CSS: variabel warna, grid/flex, hover, `@media` responsif, `@media print` |
| 13–17 | JS: object di data.js, function, selection, looping (tunjukkan contoh tiap jenis) |
| 17–21 | `cekStatusSlot()`, `hitungHarga()`, `validasiForm()`, submit + localStorage (tunjukkan di DevTools → Application) |
| 21–25 | DOM & EventListener, lalu jQuery (filter, modal, progress bar, hapus beranimasi) |
| 25–28 | Fitur tambahan & penutup |

Tips: di halaman Riwayat ada tombol **+ Isi Data Contoh** untuk mengisi 5 pesanan contoh agar demo lebih menarik.
