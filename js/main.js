/* =====================================================================
   main.js — FUNGSI BERSAMA (dipakai di SEMUA halaman)
   ---------------------------------------------------------------------
   Isi file:
     1. Fungsi bantu (helper): format Rupiah, format tanggal, cari data
     2. Fungsi localStorage: ambil & simpan data booking
     3. Notifikasi toast
     4. Navbar responsif (menu hamburger) + menandai menu aktif
     5. Status toko "Buka / Tutup" otomatis
     6. Tombol "kembali ke atas" (jQuery)
   Penanda di komentar:
     [FUNCTION] [SELECTION] [LOOPING] [OBJECT] [DOM] [EVENT] [JQUERY] [STORAGE]
   ===================================================================== */

/* Nama "kunci" penyimpanan di localStorage browser */
const KUNCI_STORAGE = "aurumBookings";

/* ---------------------------------------------------------------------
   1. FUNGSI BANTU
   --------------------------------------------------------------------- */

/* [FUNCTION] Mengubah angka menjadi format Rupiah, contoh 65000 -> "Rp65.000" */
function formatRupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

/* [FUNCTION] Mengubah "2026-12-11" menjadi "Jumat, 11 Desember 2026" */
function formatTanggal(teksTanggal) {
  if (!teksTanggal) return "-";
  const tgl = new Date(teksTanggal + "T00:00:00");
  return tgl.toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
}

/* [FUNCTION] Menghasilkan tanggal hari ini dalam format "YYYY-MM-DD"
   (format yang dipakai oleh <input type="date">) */
function tanggalHariIni(tambahHari = 0) {
  const d = new Date();
  d.setDate(d.getDate() + tambahHari);
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const hari = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${bulan}-${hari}`;
}

/* [FUNCTION] + [LOOPING] Mencari satu layanan berdasarkan id.
   Memakai perulangan for biasa agar konsep looping terlihat jelas. */
function cariLayanan(id) {
  for (let i = 0; i < dataLayanan.length; i++) {
    if (dataLayanan[i].id === id) {   // [SELECTION]
      return dataLayanan[i];
    }
  }
  return null; // tidak ditemukan
}

/* [FUNCTION] Mencari barber berdasarkan id (memakai method find) */
function cariBarber(id) {
  return dataBarber.find(function (barber) {
    return barber.id === id;
  }) || null;
}

/* [FUNCTION] Membuat tampilan bintang rating, contoh 4.8 -> "★★★★★ 4.8" */
function buatBintang(rating) {
  let bintang = "";
  const penuh = Math.round(rating);
  // [LOOPING] ulangi 5 kali untuk 5 bintang
  for (let i = 1; i <= 5; i++) {
    bintang += i <= penuh ? "★" : "☆"; // [SELECTION] operator ternary
  }
  return bintang;
}

/* ---------------------------------------------------------------------
   2. LOCALSTORAGE — penyimpanan data booking di browser
   --------------------------------------------------------------------- */

/* [FUNCTION] [STORAGE] Mengambil semua data booking dari localStorage.
   localStorage hanya menyimpan teks, jadi data diubah dengan JSON.parse */
function ambilSemuaBooking() {
  try {
    const teks = localStorage.getItem(KUNCI_STORAGE);
    return teks ? JSON.parse(teks) : [];
  } catch (error) {
    console.warn("Gagal membaca localStorage:", error);
    return [];
  }
}

/* [FUNCTION] [STORAGE] Menyimpan array booking ke localStorage
   (diubah ke teks dengan JSON.stringify) */
function simpanSemuaBooking(daftarBooking) {
  try {
    localStorage.setItem(KUNCI_STORAGE, JSON.stringify(daftarBooking));
    return true;
  } catch (error) {
    console.warn("Gagal menyimpan ke localStorage:", error);
    return false;
  }
}

/* ---------------------------------------------------------------------
   3. NOTIFIKASI TOAST (pesan kecil di pojok layar)
   --------------------------------------------------------------------- */

/* [FUNCTION] [DOM] Membuat elemen notifikasi lalu menghapusnya otomatis */
function tampilkanToast(pesan, tipe = "sukses") {
  let wadah = document.getElementById("toast-wadah");
  if (!wadah) {
    wadah = document.createElement("div");      // [DOM] buat elemen baru
    wadah.id = "toast-wadah";
    wadah.setAttribute("aria-live", "polite");
    document.body.appendChild(wadah);           // [DOM] tempel ke body
  }

  // [SELECTION] switch untuk memilih ikon sesuai tipe pesan
  let ikon;
  switch (tipe) {
    case "sukses":    ikon = "✓"; break;
    case "error":     ikon = "✕"; break;
    case "peringatan":ikon = "!"; break;
    default:          ikon = "i";
  }

  const toast = document.createElement("div");
  toast.className = "toast toast-" + tipe;
  toast.innerHTML = `<span class="toast-ikon">${ikon}</span><span>${pesan}</span>`;
  wadah.appendChild(toast);

  // hilangkan setelah 3,2 detik
  setTimeout(function () {
    toast.classList.add("toast-keluar");
    setTimeout(function () { toast.remove(); }, 400);
  }, 3200);
}

/* [FUNCTION] Mencegah teks input berisi kode HTML berbahaya saat ditampilkan */
function amankanTeks(teks) {
  const div = document.createElement("div");
  div.textContent = teks == null ? "" : String(teks);
  return div.innerHTML;
}

/* ---------------------------------------------------------------------
   STRUK BOOKING (dipakai di booking.html dan riwayat.html)
   --------------------------------------------------------------------- */

/* [FUNCTION] [LOOPING] Membuat HTML struk dari sebuah object booking */
function buatHTMLStruk(b) {
  let barisLayanan = "";
  // [LOOPING] setiap layanan yang dipesan menjadi satu baris
  for (let i = 0; i < b.layanan.length; i++) {
    barisLayanan += `<tr><td>${amankanTeks(b.layanan[i].nama)}</td><td>${formatRupiah(b.layanan[i].harga)}</td></tr>`;
  }
  // [SELECTION] baris biaya barber & diskon hanya muncul jika ada nilainya
  const barisBarber = b.biayaBarber > 0
    ? `<tr><td>Biaya ${amankanTeks(b.barberLevel)}</td><td>${formatRupiah(b.biayaBarber)}</td></tr>` : "";
  const barisDiskon = b.diskon > 0
    ? `<tr><td>Diskon (${amankanTeks(b.kodePromo)})</td><td>-${formatRupiah(b.diskon)}</td></tr>` : "";

  return `
    <div class="struk">
      <header class="struk-kepala">
        <h3>${infoToko.nama}</h3>
        <p>${infoToko.alamat}<br>WA ${infoToko.whatsapp}</p>
      </header>
      <p class="struk-kode">Kode Booking<strong>${amankanTeks(b.kode)}</strong></p>
      <dl class="struk-info">
        <dt>Pelanggan</dt><dd>${amankanTeks(b.nama)}</dd>
        <dt>WhatsApp</dt><dd>${amankanTeks(b.whatsapp)}</dd>
        <dt>Barber</dt><dd>${amankanTeks(b.barberNama)}</dd>
        <dt>Jadwal</dt><dd>${formatTanggal(b.tanggal)}, ${b.jam} WIB</dd>
        <dt>Durasi</dt><dd>± ${b.durasi} menit</dd>
        <dt>Status</dt><dd>${amankanTeks(b.status)}</dd>
      </dl>
      <table class="struk-tabel">
        <tbody>${barisLayanan}${barisBarber}${barisDiskon}</tbody>
        <tfoot><tr><td>TOTAL</td><td>${formatRupiah(b.total)}</td></tr></tfoot>
      </table>
      <p class="struk-catatan">Mohon datang 10 menit sebelum jadwal.<br>Terima kasih telah memilih ${infoToko.nama}.</p>
    </div>`;
}

/* [FUNCTION] [DOM] Mencetak struk: isi area cetak, lalu panggil window.print() */
function cetakStruk(booking) {
  let area = document.getElementById("area-cetak");
  if (!area) {
    area = document.createElement("div");
    area.id = "area-cetak";
    document.body.appendChild(area);
  }
  area.innerHTML = buatHTMLStruk(booking);
  document.body.classList.add("mode-cetak");      // CSS @media print memakai class ini
  window.print();
  // [EVENT] setelah dialog print ditutup, kembalikan tampilan normal
  setTimeout(function () { document.body.classList.remove("mode-cetak"); }, 500);
}

/* ---------------------------------------------------------------------
   4-6. DIJALANKAN SETELAH HALAMAN SELESAI DIMUAT
   --------------------------------------------------------------------- */

/* [EVENT] DOMContentLoaded = event saat struktur HTML siap dipakai */
document.addEventListener("DOMContentLoaded", function () {

  /* ----- 4a. Menu hamburger untuk tampilan mobile ----- */
  const tombolMenu = document.querySelector(".tombol-menu");   // [DOM]
  const menuNav = document.querySelector(".nav-menu");

  if (tombolMenu && menuNav) {
    // [EVENT] klik tombol hamburger -> buka/tutup menu
    tombolMenu.addEventListener("click", function () {
      const terbuka = menuNav.classList.toggle("terbuka");      // [DOM] toggle class
      tombolMenu.classList.toggle("aktif", terbuka);
      tombolMenu.setAttribute("aria-expanded", terbuka);
    });

    // [LOOPING] + [EVENT] tutup menu saat salah satu link diklik
    menuNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menuNav.classList.remove("terbuka");
        tombolMenu.classList.remove("aktif");
        tombolMenu.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----- 4b. Tandai menu sesuai halaman yang sedang dibuka ----- */
  const halamanAktif = document.body.dataset.halaman; // dari <body data-halaman="...">
  document.querySelectorAll(".nav-menu a[data-nav]").forEach(function (link) {
    if (link.dataset.nav === halamanAktif) {           // [SELECTION]
      link.classList.add("aktif");
      link.setAttribute("aria-current", "page");
    }
  });

  /* ----- 4c. Header berubah gaya ketika halaman di-scroll ----- */
  const header = document.querySelector(".header-situs");
  // [EVENT] scroll
  window.addEventListener("scroll", function () {
    if (header) header.classList.toggle("tergulir", window.scrollY > 20);
  });

  /* ----- 5. Status toko Buka/Tutup berdasarkan jam sekarang ----- */
  const elStatus = document.querySelectorAll(".status-toko");
  const jamSekarang = new Date().getHours();
  elStatus.forEach(function (el) {
    // [SELECTION] if/else menentukan toko buka atau tutup
    if (jamSekarang >= infoToko.jamBuka && jamSekarang < infoToko.jamTutup) {
      el.textContent = "● Buka sekarang · tutup pukul " + infoToko.jamTutup + ".00";
      el.classList.add("buka");
    } else {
      el.textContent = "● Sedang tutup · buka pukul " + infoToko.jamBuka + ".00";
      el.classList.add("tutup");
    }
  });

  /* ----- Isi otomatis teks identitas toko & tahun di footer ----- */
  document.querySelectorAll("[data-info]").forEach(function (el) {
    const kunci = el.dataset.info;                 // contoh: data-info="alamat"
    if (infoToko[kunci]) el.textContent = infoToko[kunci];
  });
  const elTahun = document.getElementById("tahun");
  if (elTahun) elTahun.textContent = new Date().getFullYear();
});

/* ----- 6. [JQUERY] Tombol kembali ke atas dengan animasi ----- */
$(function () {
  const $tombolAtas = $("#tombol-atas");

  // [JQUERY] [EVENT] tampilkan tombol dengan fadeIn/fadeOut saat scroll
  $(window).on("scroll", function () {
    if ($(this).scrollTop() > 400) {
      $tombolAtas.fadeIn(250);
    } else {
      $tombolAtas.fadeOut(250);
    }
  });

  // [JQUERY] animasi scroll halus ke atas
  $tombolAtas.on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 600);
  });
});
