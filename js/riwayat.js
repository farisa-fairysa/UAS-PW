/* =====================================================================
   riwayat.js — LOGIKA HALAMAN RIWAYAT (riwayat.html)
   ---------------------------------------------------------------------
   Fitur:
     1. Menampilkan daftar booking dari localStorage   (DOM + LOOPING)
     2. Pencarian (nama, WA, kode, barber)             (EVENT input)
     3. Filter status & urutkan data                   (SELECTION)
     4. Statistik ringkas (jumlah & pendapatan)        (LOOPING)
     5. Ubah status pesanan                            (STORAGE)
     6. Cetak struk & hapus pesanan                    (JQUERY animasi)
     7. Isi data contoh untuk demo                     (OBJECT)
   ===================================================================== */

/* [FUNCTION] [SELECTION] Menentukan class warna badge sesuai status */
function kelasStatus(status) {
  switch (status) {
    case "Menunggu":     return "badge-menunggu";
    case "Dikonfirmasi": return "badge-konfirmasi";
    case "Selesai":      return "badge-selesai";
    case "Dibatalkan":   return "badge-batal";
    default:             return "";
  }
}

/* [FUNCTION] Mengubah nomor 08xx menjadi link wa.me/628xx */
function linkWhatsApp(nomor) {
  const internasional = nomor.startsWith("0") ? "62" + nomor.slice(1) : nomor;
  return "https://wa.me/" + internasional;
}

/* ---------------------------------------------------------------------
   2 & 3. CARI, FILTER, URUTKAN
   --------------------------------------------------------------------- */

/* [FUNCTION] [LOOPING] [SELECTION] Mengambil data lalu menyaring dan mengurutkan */
function ambilDataTersaring() {
  const kataKunci = document.getElementById("input-cari").value.trim().toLowerCase();
  const status = document.getElementById("filter-status").value;
  const urutan = document.getElementById("urutan").value;

  // filter(): hanya ambil booking yang cocok dengan kata kunci & status
  const hasil = ambilSemuaBooking().filter(function (b) {
    const teksGabungan = (b.nama + " " + b.whatsapp + " " + b.kode + " " + b.barberNama).toLowerCase();
    const cocokCari = kataKunci === "" || teksGabungan.includes(kataKunci);
    const cocokStatus = status === "semua" || b.status === status;
    return cocokCari && cocokStatus;
  });

  // sort(): urutkan sesuai pilihan
  hasil.sort(function (a, z) {
    if (urutan === "jadwal") {
      return (a.tanggal + a.jam).localeCompare(z.tanggal + z.jam);
    } else if (urutan === "total-tinggi") {
      return z.total - a.total;
    } else if (urutan === "nama") {
      return a.nama.localeCompare(z.nama);
    } else {
      return z.dibuat.localeCompare(a.dibuat);   // terbaru di atas
    }
  });
  return hasil;
}

/* ---------------------------------------------------------------------
   1. MENAMPILKAN DAFTAR BOOKING
   --------------------------------------------------------------------- */

/* [FUNCTION] [DOM] [LOOPING] Membuat kartu untuk setiap booking */
function tampilkanRiwayat() {
  const wadah = document.getElementById("daftar-riwayat");
  const kosong = document.getElementById("riwayat-kosong");
  const semua = ambilSemuaBooking();
  const data = ambilDataTersaring();

  wadah.innerHTML = "";
  kosong.hidden = semua.length > 0;
  document.getElementById("info-hasil").textContent =
    `Menampilkan ${data.length} dari ${semua.length} pesanan`;

  // [SELECTION] ada data tapi tidak cocok dengan pencarian
  if (semua.length > 0 && data.length === 0) {
    wadah.innerHTML = `<p class="tidak-ditemukan">Tidak ada pesanan yang cocok dengan pencarian.</p>`;
  }

  // [LOOPING] buat kartu untuk tiap booking
  data.forEach(function (b) {
    // opsi status untuk dropdown (looping di dalam looping)
    let opsiStatus = "";
    for (let i = 0; i < daftarStatus.length; i++) {
      const terpilih = daftarStatus[i] === b.status ? "selected" : "";
      opsiStatus += `<option value="${daftarStatus[i]}" ${terpilih}>${daftarStatus[i]}</option>`;
    }

    const namaLayanan = b.layanan.map(function (l) { return amankanTeks(l.nama); }).join(", ");
    const catatan = b.catatan ? `<p class="riwayat-catatan">“${amankanTeks(b.catatan)}”</p>` : "";
    const promo = b.diskon > 0 ? `<small>hemat ${formatRupiah(b.diskon)} (${amankanTeks(b.kodePromo)})</small>` : "";

    const kartu = document.createElement("article");
    kartu.className = "kartu-riwayat";
    kartu.dataset.kode = b.kode;
    kartu.innerHTML = `
      <header class="riwayat-kepala">
        <div>
          <p class="riwayat-kode">${amankanTeks(b.kode)}</p>
          <h3>${amankanTeks(b.nama)}</h3>
          <a href="${linkWhatsApp(b.whatsapp)}" target="_blank" rel="noopener" class="link-wa">WA ${amankanTeks(b.whatsapp)}</a>
        </div>
        <span class="badge ${kelasStatus(b.status)}">${amankanTeks(b.status)}</span>
      </header>
      <dl class="riwayat-info">
        <dt>Jadwal</dt><dd>${formatTanggal(b.tanggal)}, ${b.jam}</dd>
        <dt>Barber</dt><dd>${amankanTeks(b.barberNama)}</dd>
        <dt>Layanan</dt><dd>${namaLayanan}</dd>
        <dt>Durasi</dt><dd>± ${b.durasi} menit</dd>
      </dl>
      ${catatan}
      <footer class="riwayat-kaki">
        <p class="riwayat-total">${formatRupiah(b.total)} ${promo}</p>
        <div class="riwayat-aksi">
          <label class="sr-only" for="st-${b.kode}">Ubah status</label>
          <select class="ubah-status" id="st-${b.kode}" data-kode="${b.kode}">${opsiStatus}</select>
          <button type="button" class="ikon-tombol tombol-cetak" data-kode="${b.kode}" title="Cetak struk">⎙</button>
          <button type="button" class="ikon-tombol tombol-hapus" data-kode="${b.kode}" title="Hapus pesanan">🗑</button>
        </div>
      </footer>`;
    wadah.appendChild(kartu);
  });

  tampilkanStatistik(semua);
}

/* ---------------------------------------------------------------------
   4. STATISTIK
   --------------------------------------------------------------------- */

/* [FUNCTION] [LOOPING] [OBJECT] Menghitung jumlah per status + pendapatan */
function tampilkanStatistik(semua) {
  // object penghitung
  const hitung = { Menunggu: 0, Dikonfirmasi: 0, Selesai: 0, Dibatalkan: 0 };
  let pendapatan = 0;

  for (const b of semua) {
    hitung[b.status]++;
    if (b.status === "Selesai") pendapatan += b.total;   // hanya pesanan selesai
  }

  document.getElementById("st-total").textContent = semua.length;
  document.getElementById("st-menunggu").textContent = hitung.Menunggu;
  document.getElementById("st-selesai").textContent = hitung.Selesai;
  document.getElementById("st-pendapatan").textContent = formatRupiah(pendapatan);
}

/* ---------------------------------------------------------------------
   5 & 6. UBAH STATUS, HAPUS, CETAK
   --------------------------------------------------------------------- */

/* [FUNCTION] [STORAGE] Mengubah status satu booking lalu menyimpan ulang */
function ubahStatus(kode, statusBaru) {
  const semua = ambilSemuaBooking();
  const booking = semua.find(function (b) { return b.kode === kode; });
  if (!booking) return;
  booking.status = statusBaru;
  simpanSemuaBooking(semua);
  tampilkanToast(`Status ${kode} → ${statusBaru}`);
  tampilkanRiwayat();
}

/* [FUNCTION] [STORAGE] Menghapus satu booking dari array */
function hapusBooking(kode) {
  const sisa = ambilSemuaBooking().filter(function (b) { return b.kode !== kode; });
  simpanSemuaBooking(sisa);
}

/* ---------------------------------------------------------------------
   7. DATA CONTOH (untuk demo presentasi)
   --------------------------------------------------------------------- */

/* [FUNCTION] [OBJECT] [LOOPING] Membuat beberapa booking contoh */
function isiDataContoh() {
  // [OBJECT] array of object sebagai bahan contoh
  const contoh = [
    { nama: "Andi Saputra",   wa: "081234567801", layanan: ["L02", "L05"], barber: "B02", hari: 1, jam: "13:00", status: "Dikonfirmasi", promo: "" },
    { nama: "Budi Santoso",   wa: "081398765402", layanan: ["L09"],        barber: "B01", hari: 2, jam: "15:00", status: "Menunggu",     promo: "GANTENG20" },
    { nama: "Fajar Nugroho",  wa: "085711223303", layanan: ["L01"],        barber: "B04", hari: -1, jam: "11:00", status: "Selesai",     promo: "" },
    { nama: "Rizky Maulana",  wa: "087855667704", layanan: ["L06", "L07"], barber: "B03", hari: -2, jam: "16:00", status: "Selesai",     promo: "AURUM10" },
    { nama: "Hendra Wijaya",  wa: "082144556605", layanan: ["L03"],        barber: "B01", hari: 3, jam: "10:00", status: "Dibatalkan",  promo: "" }
  ];

  const semua = ambilSemuaBooking();
  contoh.forEach(function (c, i) {
    const barber = cariBarber(c.barber);
    const layanan = c.layanan.map(function (id) {
      const l = cariLayanan(id);
      return { id: l.id, nama: l.nama, harga: l.harga };
    });
    let subtotal = 0, durasi = 0;
    c.layanan.forEach(function (id) { subtotal += cariLayanan(id).harga; durasi += cariLayanan(id).durasi; });

    let diskon = 0;
    const p = dataPromo[c.promo];
    if (p && subtotal >= p.minBelanja) {
      diskon = p.tipe === "persen" ? Math.round(subtotal * p.nilai / 100) : p.nilai;
    }

    semua.push({
      kode: "AUR-DEMO-" + String(Date.now() + i).slice(-4),
      nama: c.nama, whatsapp: c.wa, catatan: i === 0 ? "Samping tipis, atas dibiarkan agak panjang" : "",
      layanan: layanan, barberId: barber.id, barberNama: barber.nama, barberLevel: barber.level,
      tanggal: tanggalHariIni(c.hari), jam: c.jam, durasi: durasi,
      subtotal: subtotal, biayaBarber: barber.biayaTambahan, diskon: diskon,
      kodePromo: diskon > 0 ? c.promo : "",
      total: subtotal + barber.biayaTambahan - diskon,
      status: c.status,
      dibuat: new Date(Date.now() - i * 3600000).toISOString()
    });
  });
  simpanSemuaBooking(semua);
  tampilkanToast("5 data contoh ditambahkan");
  tampilkanRiwayat();
}

/* =====================================================================
   EVENT LISTENER
   ===================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  tampilkanRiwayat();

  /* [EVENT] input: pencarian langsung saat mengetik */
  document.getElementById("input-cari").addEventListener("input", tampilkanRiwayat);
  /* [EVENT] change: filter status & urutan */
  document.getElementById("filter-status").addEventListener("change", tampilkanRiwayat);
  document.getElementById("urutan").addEventListener("change", tampilkanRiwayat);

  /* [EVENT] change: ubah status (event delegation) */
  document.getElementById("daftar-riwayat").addEventListener("change", function (e) {
    if (e.target.classList.contains("ubah-status")) {
      ubahStatus(e.target.dataset.kode, e.target.value);
    }
  });

  /* [EVENT] click: tombol cetak struk */
  document.getElementById("daftar-riwayat").addEventListener("click", function (e) {
    const tombol = e.target.closest(".tombol-cetak");
    if (!tombol) return;
    const booking = ambilSemuaBooking().find(function (b) { return b.kode === tombol.dataset.kode; });
    if (booking) cetakStruk(booking);
  });

  /* [EVENT] tombol data contoh & hapus semua */
  document.getElementById("tombol-contoh").addEventListener("click", isiDataContoh);
  document.getElementById("tombol-hapus-semua").addEventListener("click", function () {
    if (ambilSemuaBooking().length === 0) {
      tampilkanToast("Tidak ada data untuk dihapus", "peringatan");
      return;
    }
    if (confirm("Hapus SEMUA riwayat pesanan? Tindakan ini tidak bisa dibatalkan.")) {
      simpanSemuaBooking([]);
      tampilkanRiwayat();
      tampilkanToast("Semua pesanan dihapus", "peringatan");
    }
  });
});

/* [JQUERY] Hapus satu pesanan dengan animasi fadeOut + slideUp */
$(function () {
  $("#daftar-riwayat").on("click", ".tombol-hapus", function () {
    const kode = $(this).data("kode");
    if (!confirm("Hapus pesanan " + kode + "?")) return;

    const $kartu = $(this).closest(".kartu-riwayat");
    $kartu.fadeTo(200, 0).slideUp(250, function () {   // animasi berantai
      hapusBooking(kode);
      tampilkanRiwayat();
      tampilkanToast("Pesanan " + kode + " dihapus", "peringatan");
    });
  });

  // [JQUERY] efek sorot kartu saat kursor diarahkan
  $("#daftar-riwayat").on("mouseenter", ".kartu-riwayat", function () {
    $(this).addClass("disorot");
  }).on("mouseleave", ".kartu-riwayat", function () {
    $(this).removeClass("disorot");
  });
});
