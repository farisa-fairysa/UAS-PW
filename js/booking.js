/* =====================================================================
   booking.js — LOGIKA HALAMAN BOOKING (booking.html)
   ---------------------------------------------------------------------
   Fitur:
     1. Menampilkan pilihan layanan (checkbox) & barber (radio)  (DOM + LOOPING)
     2. Mengecek ketersediaan jam (barber libur, slot terisi, jam lewat)
     3. Kalkulasi estimasi harga otomatis (subtotal, biaya barber, diskon)
     4. Kode promo / diskon
     5. Validasi form sebelum disimpan
     6. Menyimpan booking ke localStorage + tampil struk
     7. Progress bar & transisi form                           (JQUERY)
   ===================================================================== */

/* [OBJECT] State (keadaan) form saat ini — satu object yang menampung
   semua pilihan pengguna, sehingga mudah dihitung dan disimpan. */
const pesanan = {
  layanan: [],      // array id layanan yang dicentang, contoh ["L01","L05"]
  barberId: "",
  tanggal: "",
  jam: "",
  promo: null       // berisi { kode, ...dataPromo[kode] } jika promo dipakai
};

/* Booking terakhir yang berhasil disimpan (untuk tombol cetak) */
let bookingTerakhir = null;

/* ---------------------------------------------------------------------
   1. MEMBUAT PILIHAN LAYANAN & BARBER
   --------------------------------------------------------------------- */

/* [FUNCTION] [DOM] [LOOPING] Membuat checkbox layanan */
function tampilkanPilihanLayanan() {
  const wadah = document.getElementById("pilihan-layanan");
  let html = "";
  // [LOOPING] for...of
  for (const l of dataLayanan) {
    html += `
      <label class="opsi-layanan">
        <input type="checkbox" name="layanan" value="${l.id}">
        <span class="opsi-kotak">
          <img src="${l.gambar}" alt="" loading="lazy">
          <span class="opsi-teks">
            <strong>${l.nama}</strong>
            <small>${l.durasi} menit</small>
          </span>
          <span class="opsi-harga">${formatRupiah(l.harga)}</span>
        </span>
      </label>`;
  }
  wadah.innerHTML = html;
}

/* [FUNCTION] [DOM] [LOOPING] Membuat radio pilihan barber */
function tampilkanPilihanBarber() {
  const wadah = document.getElementById("pilihan-barber");
  wadah.innerHTML = "";
  dataBarber.forEach(function (b) {
    const label = document.createElement("label");
    label.className = "opsi-barber";
    // [SELECTION] tampilkan biaya tambahan hanya jika > 0
    const biaya = b.biayaTambahan > 0 ? "+" + formatRupiah(b.biayaTambahan) : "Tanpa biaya tambahan";
    label.innerHTML = `
      <input type="radio" name="barber" value="${b.id}">
      <span class="opsi-kotak">
        <img src="${b.gambar}" alt="Foto ${b.nama}" loading="lazy">
        <strong>${b.nama}</strong>
        <small class="barber-level">${b.level}</small>
        <small>${b.spesialisasi}</small>
        <span class="rating"><span class="bintang">${buatBintang(b.rating)}</span> ${b.rating.toFixed(1)}</span>
        <small class="opsi-biaya">${biaya}</small>
      </span>`;
    wadah.appendChild(label);
  });
}

/* ---------------------------------------------------------------------
   2. CEK KETERSEDIAAN JADWAL
   --------------------------------------------------------------------- */

/* [FUNCTION] Mengubah "14:00" menjadi angka 14 */
function jamKeAngka(teksJam) {
  return parseInt(teksJam.split(":")[0], 10);
}

/* [FUNCTION] Berapa slot (jam) yang dipakai sesuai durasi.
   Contoh: 90 menit -> 2 slot, 30 menit -> 1 slot */
function jumlahSlot(durasiMenit) {
  return Math.max(1, Math.ceil(durasiMenit / 60));
}

/* [FUNCTION] [LOOPING] Menjumlahkan durasi semua layanan yang dipilih */
function hitungDurasi() {
  let total = 0;
  pesanan.layanan.forEach(function (id) {
    const l = cariLayanan(id);
    if (l) total += l.durasi;
  });
  return total;
}

/* [FUNCTION] Mengecek apakah barber sedang libur di tanggal tersebut */
function barberLibur(barber, tanggal) {
  const hari = new Date(tanggal + "T00:00:00").getDay(); // 0=Minggu ... 6=Sabtu
  return barber.hariLibur.includes(hari);
}

/* [FUNCTION] [SELECTION] [LOOPING] Mengecek status satu slot jam.
   Mengembalikan: "tersedia" | "terisi" | "lewat" | "melebihi" */
function cekStatusSlot(jam, barberId, tanggal, durasi) {
  const mulai = jamKeAngka(jam);
  const selesai = mulai + jumlahSlot(durasi);   // jam selesai (eksklusif)

  // a) slot sudah lewat (hanya berlaku jika tanggal = hari ini)
  if (tanggal === tanggalHariIni() && mulai <= new Date().getHours()) {
    return "lewat";
  }
  // b) layanan akan selesai melewati jam tutup
  if (selesai > infoToko.jamTutup) {
    return "melebihi";
  }
  // c) bentrok dengan booking lain milik barber yang sama
  const semua = ambilSemuaBooking();
  for (let i = 0; i < semua.length; i++) {
    const bk = semua[i];
    // abaikan booking lain barber / tanggal / yang dibatalkan
    if (bk.barberId !== barberId || bk.tanggal !== tanggal || bk.status === "Dibatalkan") {
      continue;
    }
    const bkMulai = jamKeAngka(bk.jam);
    const bkSelesai = bkMulai + jumlahSlot(bk.durasi);
    // dua rentang waktu bentrok jika saling tumpang tindih
    if (mulai < bkSelesai && bkMulai < selesai) {
      return "terisi";
    }
  }
  return "tersedia";
}

/* [FUNCTION] [DOM] [LOOPING] Menampilkan tombol-tombol jam */
function tampilkanSlotJam() {
  const wadah = document.getElementById("pilihan-jam");
  const info = document.getElementById("info-slot");
  wadah.innerHTML = "";

  // [SELECTION] slot hanya bisa dicek jika barber & tanggal sudah dipilih
  if (!pesanan.barberId || !pesanan.tanggal) {
    info.textContent = "Pilih barber dan tanggal terlebih dahulu untuk melihat jam yang tersedia.";
    return;
  }

  const barber = cariBarber(pesanan.barberId);
  if (barberLibur(barber, pesanan.tanggal)) {
    info.innerHTML = `<strong>${barber.nama}</strong> libur pada ${formatTanggal(pesanan.tanggal)}. Silakan pilih tanggal atau barber lain.`;
    info.classList.add("peringatan");
    pesanan.jam = "";
    return;
  }

  info.classList.remove("peringatan");
  const durasi = hitungDurasi() || 30;
  let jumlahTersedia = 0;

  // [LOOPING] buat tombol untuk setiap jam di jamSlot
  jamSlot.forEach(function (jam) {
    const status = cekStatusSlot(jam, pesanan.barberId, pesanan.tanggal, durasi);
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "slot";
    tombol.dataset.jam = jam;
    tombol.textContent = jam;

    // [SELECTION] switch untuk mengatur tampilan tombol sesuai status
    switch (status) {
      case "tersedia":
        jumlahTersedia++;
        break;
      case "terisi":
        tombol.disabled = true;
        tombol.title = "Sudah dibooking pelanggan lain";
        break;
      case "lewat":
        tombol.disabled = true;
        tombol.title = "Jam sudah lewat";
        break;
      case "melebihi":
        tombol.disabled = true;
        tombol.title = "Durasi layanan melewati jam tutup";
        break;
    }
    if (status !== "tersedia") tombol.classList.add("slot-mati");
    if (jam === pesanan.jam && status === "tersedia") tombol.classList.add("dipilih");
    wadah.appendChild(tombol);
  });

  // jika jam yang tadi dipilih sekarang tidak tersedia, batalkan pilihannya
  if (pesanan.jam && cekStatusSlot(pesanan.jam, pesanan.barberId, pesanan.tanggal, durasi) !== "tersedia") {
    pesanan.jam = "";
  }

  info.textContent = jumlahTersedia > 0
    ? `${jumlahTersedia} slot tersedia untuk ${barber.nama} · estimasi durasi ${durasi} menit.`
    : "Semua slot sudah penuh pada tanggal ini. Silakan pilih tanggal lain.";
}

/* ---------------------------------------------------------------------
   3 & 4. KALKULASI HARGA + PROMO
   --------------------------------------------------------------------- */

/* [FUNCTION] [SELECTION] Menghitung besar diskon dari promo */
function hitungDiskon(subtotal, promo) {
  if (!promo) return 0;
  if (subtotal < promo.minBelanja) return 0;     // belum memenuhi syarat
  if (promo.tipe === "persen") {
    return Math.round(subtotal * promo.nilai / 100);
  } else if (promo.tipe === "nominal") {
    return Math.min(promo.nilai, subtotal);
  }
  return 0;
}

/* [FUNCTION] [LOOPING] Menghitung semua angka harga, mengembalikan OBJECT */
function hitungHarga() {
  let subtotal = 0;
  for (let i = 0; i < pesanan.layanan.length; i++) {
    subtotal += cariLayanan(pesanan.layanan[i]).harga;
  }
  const barber = cariBarber(pesanan.barberId);
  // biaya level barber hanya dihitung jika ada layanan yang dipilih
  const biayaBarber = barber && subtotal > 0 ? barber.biayaTambahan : 0;
  const diskon = hitungDiskon(subtotal, pesanan.promo);
  const total = subtotal + biayaBarber - diskon;
  return { subtotal: subtotal, biayaBarber: biayaBarber, diskon: diskon, total: total };
}

/* [FUNCTION] [DOM] Memperbarui seluruh isi ringkasan di sidebar */
function perbaruiRingkasan() {
  const harga = hitungHarga();
  const barber = cariBarber(pesanan.barberId);
  const durasi = hitungDurasi();

  // daftar layanan
  const ul = document.getElementById("ring-layanan");
  if (pesanan.layanan.length === 0) {
    ul.innerHTML = `<li class="kosong">Belum ada layanan dipilih</li>`;
  } else {
    ul.innerHTML = pesanan.layanan.map(function (id) {
      const l = cariLayanan(id);
      return `<li><span>${l.nama}</span><span>${formatRupiah(l.harga)}</span></li>`;
    }).join("");
  }

  document.getElementById("ring-barber").textContent = barber ? barber.nama : "-";
  document.getElementById("ring-jadwal").textContent =
    pesanan.tanggal ? formatTanggal(pesanan.tanggal) + (pesanan.jam ? ", " + pesanan.jam : "") : "-";
  document.getElementById("ring-durasi").textContent = durasi ? "± " + durasi + " menit" : "-";
  document.getElementById("ring-subtotal").textContent = formatRupiah(harga.subtotal);
  document.getElementById("ring-biaya-barber").textContent = formatRupiah(harga.biayaBarber);
  document.getElementById("ring-diskon").textContent = "-" + formatRupiah(harga.diskon);
  document.getElementById("ring-total").textContent = formatRupiah(harga.total);

  // pesan promo jika syarat minimal belanja belum terpenuhi
  if (pesanan.promo) {
    const pesan = document.getElementById("pesan-promo");
    if (harga.subtotal < pesanan.promo.minBelanja) {
      pesan.className = "pesan-promo peringatan";
      pesan.textContent = `Kode ${pesanan.promo.kode} butuh minimal belanja ${formatRupiah(pesanan.promo.minBelanja)}.`;
    } else {
      pesan.className = "pesan-promo sukses";
      pesan.textContent = `✓ ${pesanan.promo.kode}: ${pesanan.promo.keterangan}`;
    }
  }

  perbaruiProgres();
}

/* [FUNCTION] [SELECTION] Memasang kode promo */
function pakaiPromo() {
  const input = document.getElementById("kode-promo");
  const pesan = document.getElementById("pesan-promo");
  const kode = input.value.trim().toUpperCase();

  if (kode === "") {
    pesanan.promo = null;
    pesan.className = "pesan-promo";
    pesan.textContent = "";
  } else if (dataPromo[kode]) {
    // gabungkan kode + data promo menjadi satu object (spread operator)
    pesanan.promo = { kode: kode, ...dataPromo[kode] };
    input.value = kode;
    tampilkanToast("Kode promo " + kode + " dipakai");
  } else {
    pesanan.promo = null;
    pesan.className = "pesan-promo error";
    pesan.textContent = "✕ Kode promo tidak ditemukan.";
  }
  perbaruiRingkasan();
}

/* ---------------------------------------------------------------------
   5. VALIDASI FORM
   --------------------------------------------------------------------- */

/* [FUNCTION] [DOM] Menampilkan / menghapus pesan error pada satu field */
function setError(namaField, pesan) {
  const elError = document.getElementById("error-" + namaField);
  const input = document.getElementById(namaField);
  if (elError) {
    elError.textContent = pesan;                    // [DOM] ubah teks
    // [JQUERY] pesan error muncul (slideDown) / hilang (slideUp) dengan animasi
    if (pesan !== "") { $(elError).stop(true, true).slideDown(200); }
    else { $(elError).stop(true, true).slideUp(150); }
  }
  if (input) input.classList.toggle("input-error", pesan !== "");
  return pesan === "";   // true = valid
}

/* [FUNCTION] Merapikan nomor WA: hapus spasi, strip, dan ubah +62 -> 62 */
function rapikanWA(nomor) {
  return nomor.replace(/[\s-]/g, "").replace(/^\+/, "");
}

/* [FUNCTION] [SELECTION] Validasi setiap field. Mengembalikan true jika semua valid */
function validasiForm() {
  const nama = document.getElementById("nama").value.trim();
  const wa = rapikanWA(document.getElementById("whatsapp").value);
  const tanggal = document.getElementById("tanggal").value;
  let semuaValid = true;

  // --- Nama: wajib, minimal 3 huruf, hanya huruf/spasi/titik/petik
  if (nama === "") {
    semuaValid = setError("nama", "Nama wajib diisi.") && semuaValid;
  } else if (nama.length < 3) {
    semuaValid = setError("nama", "Nama minimal 3 karakter.") && semuaValid;
  } else if (!/^[A-Za-z\s.'-]+$/.test(nama)) {
    semuaValid = setError("nama", "Nama hanya boleh berisi huruf.") && semuaValid;
  } else {
    setError("nama", "");
  }

  // --- WhatsApp: wajib, diawali 08 atau 628, total 10-14 digit
  if (wa === "") {
    semuaValid = setError("whatsapp", "Nomor WhatsApp wajib diisi.") && semuaValid;
  } else if (!/^(08|628)\d{8,11}$/.test(wa)) {
    semuaValid = setError("whatsapp", "Format salah. Gunakan 08xxxxxxxxxx atau 628xxxxxxxxxx (10-14 digit).") && semuaValid;
  } else {
    setError("whatsapp", "");
  }

  // --- Layanan: minimal 1
  if (pesanan.layanan.length === 0) {
    semuaValid = setError("layanan", "Pilih minimal satu layanan.") && semuaValid;
  } else {
    setError("layanan", "");
  }

  // --- Barber: wajib dipilih
  if (!pesanan.barberId) {
    semuaValid = setError("barber", "Silakan pilih barber.") && semuaValid;
  } else {
    setError("barber", "");
  }

  // --- Tanggal: wajib, tidak boleh lampau, maksimal 30 hari ke depan, barber tidak libur
  if (tanggal === "") {
    semuaValid = setError("tanggal", "Tanggal wajib diisi.") && semuaValid;
  } else if (tanggal < tanggalHariIni()) {
    semuaValid = setError("tanggal", "Tanggal tidak boleh di masa lalu.") && semuaValid;
  } else if (tanggal > tanggalHariIni(30)) {
    semuaValid = setError("tanggal", "Booking maksimal 30 hari ke depan.") && semuaValid;
  } else if (pesanan.barberId && barberLibur(cariBarber(pesanan.barberId), tanggal)) {
    semuaValid = setError("tanggal", "Barber yang dipilih libur pada tanggal ini.") && semuaValid;
  } else {
    setError("tanggal", "");
  }

  // --- Jam: wajib dan masih tersedia (dicek ulang agar tidak bentrok)
  if (!pesanan.jam) {
    semuaValid = setError("jam", "Pilih jam kedatangan.") && semuaValid;
  } else if (cekStatusSlot(pesanan.jam, pesanan.barberId, tanggal, hitungDurasi()) !== "tersedia") {
    semuaValid = setError("jam", "Jam ini sudah tidak tersedia, pilih jam lain.") && semuaValid;
  } else {
    setError("jam", "");
  }

  return semuaValid;
}

/* ---------------------------------------------------------------------
   6. SIMPAN BOOKING
   --------------------------------------------------------------------- */

/* [FUNCTION] Membuat kode booking unik, contoh: AUR-261211-4821 */
function buatKodeBooking() {
  const tgl = tanggalHariIni().replace(/-/g, "").slice(2); // "261211"
  const semua = ambilSemuaBooking();
  let kode;
  // [LOOPING] do...while: ulangi sampai kode benar-benar unik
  do {
    kode = "AUR-" + tgl + "-" + Math.floor(1000 + Math.random() * 9000);
  } while (semua.some(function (b) { return b.kode === kode; }));
  return kode;
}

/* [FUNCTION] [OBJECT] [STORAGE] Membuat object booking lalu menyimpannya */
function simpanBooking() {
  const harga = hitungHarga();
  const barber = cariBarber(pesanan.barberId);

  // [OBJECT] satu data booking
  const booking = {
    kode: buatKodeBooking(),
    nama: document.getElementById("nama").value.trim(),
    whatsapp: rapikanWA(document.getElementById("whatsapp").value),
    catatan: document.getElementById("catatan").value.trim(),
    layanan: pesanan.layanan.map(function (id) {
      const l = cariLayanan(id);
      return { id: l.id, nama: l.nama, harga: l.harga };
    }),
    barberId: barber.id,
    barberNama: barber.nama,
    barberLevel: barber.level,
    tanggal: pesanan.tanggal,
    jam: pesanan.jam,
    durasi: hitungDurasi(),
    subtotal: harga.subtotal,
    biayaBarber: harga.biayaBarber,
    diskon: harga.diskon,
    kodePromo: harga.diskon > 0 ? pesanan.promo.kode : "",
    total: harga.total,
    status: "Menunggu",
    dibuat: new Date().toISOString()
  };

  const semua = ambilSemuaBooking();
  semua.push(booking);                // tambah ke array
  if (!simpanSemuaBooking(semua)) {   // simpan ke localStorage
    tampilkanToast("Gagal menyimpan. Penyimpanan browser tidak tersedia.", "error");
    return null;
  }
  return booking;
}

/* [FUNCTION] Mengosongkan form dan state */
function resetForm() {
  document.getElementById("form-booking").reset();
  pesanan.layanan = [];
  pesanan.barberId = "";
  pesanan.tanggal = "";
  pesanan.jam = "";
  pesanan.promo = null;
  document.getElementById("pesan-promo").textContent = "";
  document.querySelectorAll(".pesan-error").forEach(function (el) { el.textContent = ""; });
  $(".pesan-error").hide();
  document.querySelectorAll(".input-error").forEach(function (el) { el.classList.remove("input-error"); });
  tampilkanSlotJam();
  perbaruiRingkasan();
}

/* ---------------------------------------------------------------------
   7. PROGRESS BAR (jQuery)
   --------------------------------------------------------------------- */

/* [FUNCTION] [JQUERY] Menghitung persentase kelengkapan form lalu
   menganimasikan lebar progress bar dengan .animate() */
function perbaruiProgres() {
  // [OBJECT] daftar syarat yang harus terpenuhi
  const syarat = [
    $("#nama").val().trim().length >= 3,
    rapikanWA($("#whatsapp").val()).length >= 10,
    pesanan.layanan.length > 0,
    pesanan.barberId !== "",
    pesanan.tanggal !== "",
    pesanan.jam !== ""
  ];
  // [LOOPING] hitung berapa syarat yang sudah true
  let terpenuhi = 0;
  syarat.forEach(function (s) { if (s) terpenuhi++; });
  const persen = Math.round(terpenuhi / syarat.length * 100);

  $("#progres-isi").stop().animate({ width: persen + "%" }, 400);
  $("#progres-teks").text(persen);
}

/* =====================================================================
   EVENT LISTENER — dijalankan saat halaman siap
   ===================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  tampilkanPilihanLayanan();
  tampilkanPilihanBarber();

  /* Batas tanggal: hari ini s/d 30 hari ke depan */
  const inputTanggal = document.getElementById("tanggal");
  inputTanggal.min = tanggalHariIni();
  inputTanggal.max = tanggalHariIni(30);

  /* Ambil parameter URL dari halaman beranda (?layanan=L02 atau ?barber=B01) */
  const params = new URLSearchParams(window.location.search);
  const layananDariURL = params.get("layanan");
  const barberDariURL = params.get("barber");
  if (layananDariURL && cariLayanan(layananDariURL)) {
    const cb = document.querySelector(`input[name="layanan"][value="${layananDariURL}"]`);
    cb.checked = true;
    pesanan.layanan.push(layananDariURL);
  }
  if (barberDariURL && cariBarber(barberDariURL)) {
    document.querySelector(`input[name="barber"][value="${barberDariURL}"]`).checked = true;
    pesanan.barberId = barberDariURL;
  }

  /* [EVENT] change: centang / hapus centang layanan */
  document.getElementById("pilihan-layanan").addEventListener("change", function () {
    pesanan.layanan = [];
    // [LOOPING] kumpulkan semua checkbox yang dicentang
    document.querySelectorAll('input[name="layanan"]:checked').forEach(function (cb) {
      pesanan.layanan.push(cb.value);
    });
    if (pesanan.layanan.length) setError("layanan", "");
    tampilkanSlotJam();   // durasi berubah -> ketersediaan bisa berubah
    perbaruiRingkasan();
  });

  /* [EVENT] change: pilih barber */
  document.getElementById("pilihan-barber").addEventListener("change", function (e) {
    pesanan.barberId = e.target.value;
    setError("barber", "");
    tampilkanSlotJam();
    perbaruiRingkasan();
  });

  /* [EVENT] change: pilih tanggal */
  inputTanggal.addEventListener("change", function () {
    pesanan.tanggal = this.value;
    setError("tanggal", "");
    tampilkanSlotJam();
    perbaruiRingkasan();
  });

  /* [EVENT] click: pilih jam (event delegation pada wadah slot) */
  document.getElementById("pilihan-jam").addEventListener("click", function (e) {
    const tombol = e.target.closest(".slot");
    if (!tombol || tombol.disabled) return;
    pesanan.jam = tombol.dataset.jam;
    // [LOOPING] hapus class "dipilih" dari semua tombol, lalu beri ke tombol yang diklik
    this.querySelectorAll(".slot").forEach(function (s) { s.classList.remove("dipilih"); });
    tombol.classList.add("dipilih");
    setError("jam", "");
    perbaruiRingkasan();
  });

  /* [EVENT] input: nama & WA -> perbarui progres + hapus error saat mengetik */
  ["nama", "whatsapp"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      if (this.classList.contains("input-error")) setError(id, "");
      perbaruiProgres();
    });
  });

  /* [EVENT] input WA: hanya izinkan angka, +, spasi, dan strip */
  document.getElementById("whatsapp").addEventListener("input", function () {
    this.value = this.value.replace(/[^\d+\s-]/g, "");
  });

  /* [EVENT] tombol Pakai promo & tekan Enter di kolom promo */
  document.getElementById("tombol-promo").addEventListener("click", pakaiPromo);
  document.getElementById("kode-promo").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); pakaiPromo(); }
  });

  /* [EVENT] tombol reset */
  document.getElementById("tombol-reset").addEventListener("click", function () {
    if (confirm("Kosongkan semua isian form?")) resetForm();
  });

  /* [EVENT] SUBMIT FORM — inti proses booking */
  document.getElementById("form-booking").addEventListener("submit", function (e) {
    e.preventDefault();          // cegah halaman reload

    // [SELECTION] jika tidak valid -> tampilkan error & scroll ke error pertama
    if (!validasiForm()) {
      tampilkanToast("Masih ada data yang belum benar. Periksa tanda merah.", "error");
      const errorPertama = document.querySelector(".pesan-error:not(:empty)");
      if (errorPertama) {
        // [JQUERY] scroll halus ke field yang error
        $("html, body").animate({ scrollTop: $(errorPertama).closest("fieldset").offset().top - 100 }, 500);
      }
      return;
    }

    const booking = simpanBooking();
    if (!booking) return;
    bookingTerakhir = booking;

    // tampilkan struk di modal sukses (jQuery fadeIn)
    document.getElementById("isi-struk").innerHTML = buatHTMLStruk(booking);
    $("#modal-sukses").css("display", "flex").hide().fadeIn(300);
    $("body").addClass("modal-terbuka");
    tampilkanToast("Booking " + booking.kode + " tersimpan!");
    resetForm();
  });

  /* [EVENT] tombol cetak struk */
  document.getElementById("tombol-cetak").addEventListener("click", function () {
    if (bookingTerakhir) cetakStruk(bookingTerakhir);
  });

  tampilkanSlotJam();
  perbaruiRingkasan();
});

/* [JQUERY] Animasi transisi form & tutup modal */
$(function () {
  // Setiap fieldset muncul bergantian (efek transisi form)
  $(".langkah-form").each(function (i) {
    $(this).css({ opacity: 0, position: "relative", top: 20 })
           .delay(120 * i)
           .animate({ opacity: 1, top: 0 }, 450);
  });

  // Pesan error disembunyikan dulu; akan muncul lewat slideDown di setError()
  $(".pesan-error").hide();

  // Tutup modal sukses
  $("#modal-sukses").on("click", function (e) {
    if ($(e.target).is(".modal-latar, .modal-tutup")) {
      $(this).fadeOut(250);
      $("body").removeClass("modal-terbuka");
    }
  });
});
