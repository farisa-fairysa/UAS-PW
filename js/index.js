/* =====================================================================
   index.js — LOGIKA HALAMAN BERANDA (index.html)
   ---------------------------------------------------------------------
   Fitur:
     1. Menampilkan katalog layanan dari dataLayanan       (DOM + looping)
     2. Filter kategori layanan dengan animasi               (JQUERY)
     3. Menampilkan kartu barber dari dataBarber            (DOM + looping)
     4. Modal detail barber dengan animasi fade              (JQUERY)
     5. Kartu kode promo + salin kode                        (DOM + EVENT)
     6. Statistik hero dengan animasi hitung naik            (FUNCTION)
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. KATALOG LAYANAN
   --------------------------------------------------------------------- */

/* [FUNCTION] Mengubah kode kategori menjadi label yang rapi */
function labelKategori(kategori) {
  // [SELECTION] switch-case
  switch (kategori) {
    case "potong":    return "Potong Rambut";
    case "jenggot":   return "Jenggot & Cukur";
    case "perawatan": return "Perawatan";
    case "paket":     return "Paket";
    default:          return "Lainnya";
  }
}

/* [FUNCTION] [DOM] [LOOPING] Membuat kartu layanan untuk setiap data */
function tampilkanKatalog() {
  const grid = document.getElementById("grid-layanan");   // [DOM] ambil elemen
  if (!grid) return;
  grid.innerHTML = ""; // kosongkan dulu

  // [LOOPING] forEach: ulangi untuk setiap objek layanan
  dataLayanan.forEach(function (layanan) {
    const kartu = document.createElement("article");       // [DOM] buat elemen
    kartu.className = "kartu-layanan";
    kartu.dataset.kategori = layanan.kategori;            // dipakai filter jQuery

    // [SELECTION] tampilkan label "Favorit" hanya jika populer = true
    const labelPopuler = layanan.populer ? `<span class="lencana-populer">Favorit</span>` : "";

    kartu.innerHTML = `
      <figure class="kartu-gambar">
        <img src="${layanan.gambar}" alt="${layanan.nama}" loading="lazy">
        ${labelPopuler}
      </figure>
      <div class="kartu-badan">
        <p class="kartu-kategori">${labelKategori(layanan.kategori)} · ${layanan.durasi} menit</p>
        <h3>${layanan.nama}</h3>
        <p class="kartu-deskripsi">${layanan.deskripsi}</p>
        <div class="kartu-kaki">
          <strong class="harga">${formatRupiah(layanan.harga)}</strong>
          <a href="booking.html?layanan=${layanan.id}" class="tombol tombol-emas tombol-kecil">Pesan</a>
        </div>
      </div>`;
    grid.appendChild(kartu);                               // [DOM] tempel ke halaman
  });
}

/* ---------------------------------------------------------------------
   3. KARTU BARBER
   --------------------------------------------------------------------- */

/* [FUNCTION] [DOM] [LOOPING] Menampilkan semua barber */
function tampilkanBarber() {
  const grid = document.getElementById("grid-barber");
  if (!grid) return;
  let html = "";

  // [LOOPING] for klasik dengan indeks
  for (let i = 0; i < dataBarber.length; i++) {
    const b = dataBarber[i];
    html += `
      <article class="kartu-barber" data-id="${b.id}" tabindex="0" role="button" aria-label="Lihat detail ${b.nama}">
        <figure><img src="${b.gambar}" alt="Foto ${b.nama}" loading="lazy"></figure>
        <p class="barber-level">${b.level}</p>
        <h3>${b.nama}</h3>
        <p class="barber-spesialis">${b.spesialisasi}</p>
        <p class="rating"><span class="bintang">${buatBintang(b.rating)}</span> ${b.rating.toFixed(1)}</p>
        <span class="lihat-detail">Lihat profil →</span>
      </article>`;
  }
  grid.innerHTML = html;
}

/* [FUNCTION] Mengubah array angka hari libur menjadi nama hari */
function namaHariLibur(arrHari) {
  const namaHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  return arrHari.map(function (n) { return namaHari[n]; }).join(", ");
}

/* ---------------------------------------------------------------------
   5. KARTU PROMO
   --------------------------------------------------------------------- */

/* [FUNCTION] [LOOPING] for...in untuk membaca setiap kunci di object dataPromo */
function tampilkanPromo() {
  const grid = document.getElementById("grid-promo");
  if (!grid) return;
  grid.innerHTML = "";

  for (const kode in dataPromo) {
    const promo = dataPromo[kode];
    // [SELECTION] teks besar diskon berbeda untuk tipe persen / nominal
    let teksDiskon;
    if (promo.tipe === "persen") {
      teksDiskon = promo.nilai + "%";
    } else {
      teksDiskon = formatRupiah(promo.nilai);
    }

    const kartu = document.createElement("article");
    kartu.className = "kartu-promo";
    kartu.innerHTML = `
      <p class="promo-nilai">${teksDiskon}<small>OFF</small></p>
      <p class="promo-ket">${promo.keterangan}</p>
      <button class="promo-kode" data-kode="${kode}" title="Klik untuk menyalin">${kode}</button>`;
    grid.appendChild(kartu);
  }

  // [EVENT] klik kode promo -> salin ke clipboard
  grid.addEventListener("click", function (e) {
    const tombol = e.target.closest(".promo-kode");
    if (!tombol) return;
    const kode = tombol.dataset.kode;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(kode)
        .then(function () { tampilkanToast("Kode " + kode + " disalin!"); })
        .catch(function () { tampilkanToast("Gunakan kode: " + kode, "info"); });
    } else {
      tampilkanToast("Gunakan kode: " + kode, "info");
    }
  });
}

/* ---------------------------------------------------------------------
   6. STATISTIK HERO (animasi angka naik)
   --------------------------------------------------------------------- */

/* [FUNCTION] Menghitung naik dari 0 ke nilai target */
function animasiAngka(idElemen, target, desimal = 0) {
  const el = document.getElementById(idElemen);
  if (!el) return;
  let langkah = 0;
  const totalLangkah = 40;
  const timer = setInterval(function () {
    langkah++;
    el.textContent = (target * langkah / totalLangkah).toFixed(desimal);
    if (langkah >= totalLangkah) clearInterval(timer);   // [SELECTION]
  }, 30);
}

/* [FUNCTION] [LOOPING] Menghitung rata-rata rating semua barber */
function hitungRataRating() {
  let total = 0;
  dataBarber.forEach(function (b) { total += b.rating; });
  return total / dataBarber.length;
}

/* =====================================================================
   JALANKAN SAAT HALAMAN SIAP
   ===================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  tampilkanKatalog();
  tampilkanBarber();
  tampilkanPromo();
  animasiAngka("stat-layanan", dataLayanan.length);
  animasiAngka("stat-barber", dataBarber.length);
  animasiAngka("stat-rating", hitungRataRating(), 1);
});

/* =====================================================================
   FITUR jQuery: FILTER KATEGORI & MODAL BARBER
   $(function(){...}) = versi jQuery dari "jalankan saat halaman siap"
   ===================================================================== */
$(function () {

  /* ----- 2. [JQUERY] FILTER KATEGORI LAYANAN ----- */
  $(".tombol-filter").on("click", function () {
    const filter = $(this).data("filter");          // baca atribut data-filter

    // ubah tombol aktif
    $(".tombol-filter").removeClass("aktif");
    $(this).addClass("aktif");

    // [SELECTION] tampilkan semua, atau hanya kategori yang cocok
    if (filter === "semua") {
      $(".kartu-layanan").stop(true, true).fadeIn(350);
    } else {
      $(".kartu-layanan").each(function () {         // [LOOPING] versi jQuery
        if ($(this).data("kategori") === filter) {
          $(this).stop(true, true).fadeIn(350);
        } else {
          $(this).stop(true, true).fadeOut(200);
        }
      });
    }
  });

  /* ----- 4. [JQUERY] MODAL DETAIL BARBER ----- */
  const $modal = $("#modal-barber");

  // [FUNCTION] isi modal dengan data barber lalu tampilkan (fadeIn)
  function bukaModalBarber(idBarber) {
    const b = cariBarber(idBarber);
    if (!b) return;

    // [SELECTION] teks biaya tambahan
    const teksBiaya = b.biayaTambahan > 0
      ? "+" + formatRupiah(b.biayaTambahan) + " per booking"
      : "Tanpa biaya tambahan";

    $("#modal-isi-barber").html(`
      <figure class="modal-foto"><img src="${b.gambar}" alt="Foto ${b.nama}"></figure>
      <div>
        <p class="barber-level">${b.level}</p>
        <h3 id="modal-nama">${b.nama}</h3>
        <p class="rating"><span class="bintang">${buatBintang(b.rating)}</span> ${b.rating.toFixed(1)} / 5.0</p>
        <p>${b.bio}</p>
        <dl class="daftar-info">
          <dt>Spesialisasi</dt><dd>${b.spesialisasi}</dd>
          <dt>Pengalaman</dt><dd>${b.pengalaman} tahun</dd>
          <dt>Biaya level</dt><dd>${teksBiaya}</dd>
          <dt>Hari libur</dt><dd>${namaHariLibur(b.hariLibur)}</dd>
        </dl>
        <a href="booking.html?barber=${b.id}" class="tombol tombol-emas">Booking dengan ${b.nama.split(" ")[0]}</a>
      </div>`);

    $modal.css("display", "flex").hide().fadeIn(300);       // animasi muncul
    $modal.find(".modal-kotak").css({ top: 30, opacity: 0 })
          .animate({ top: 0, opacity: 1 }, 350);              // animasi slide
    $("body").addClass("modal-terbuka");
  }

  // [FUNCTION] tutup modal (fadeOut)
  function tutupModal() {
    $modal.fadeOut(250);
    $("body").removeClass("modal-terbuka");
  }

  // [EVENT] klik kartu barber (event delegation karena kartu dibuat dinamis)
  $("#grid-barber").on("click", ".kartu-barber", function () {
    bukaModalBarber($(this).data("id"));
  });
  // [EVENT] keyboard Enter pada kartu (aksesibilitas)
  $("#grid-barber").on("keydown", ".kartu-barber", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      bukaModalBarber($(this).data("id"));
    }
  });

  // [EVENT] tombol × atau klik area gelap di luar kotak -> tutup
  $modal.on("click", function (e) {
    if ($(e.target).is(".modal-latar, .modal-tutup")) tutupModal();
  });
  // [EVENT] tombol Escape -> tutup
  $(document).on("keydown", function (e) {
    if (e.key === "Escape" && $modal.is(":visible")) tutupModal();
  });
});
