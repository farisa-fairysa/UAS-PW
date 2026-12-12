/* =====================================================================
   data.js — SEMUA DATA APLIKASI (OBJECT)
   ---------------------------------------------------------------------
   File ini berisi data dalam bentuk OBJECT dan ARRAY OF OBJECT:
     1. infoToko         -> identitas barbershop (nama, alamat, jam buka)
     2. dataLayanan      -> katalog layanan / jenis potongan rambut
     3. dataBarber       -> daftar barber + spesialisasi + rating
     4. jamSlot          -> daftar jam yang bisa dipesan
     5. dataPromo        -> kode promo / diskon
   File ini dimuat PALING AWAL di setiap halaman, sehingga variabel di
   bawah bisa dipakai oleh main.js, index.js, booking.js, dan riwayat.js.

   >>> KUSTOMISASI: Ubah teks, harga, nama barber, dan path foto di sini.
   ===================================================================== */

/* [OBJECT] Identitas toko -------------------------------------------- */
/* >>> KUSTOMISASI: ganti nama, alamat, WA, dan jam operasional toko */
const infoToko = {
  nama: "Feyy Barber Lounge",
  slogan: "Crafted Cuts for the Modern Gentleman",
  alamat: "Jl. Raya Serang-Jakarta No. 88, Serang, Banten",
  whatsapp: "0812-3456-7890",
  instagram: "@feyybarber",
  jamBuka: 10,   // jam buka (format 24 jam)
  jamTutup: 21   // jam tutup (format 24 jam)
};

/* [OBJECT] Katalog layanan (array of object) ------------------------- */
/* Setiap layanan punya properti:
     id        -> kode unik (dipakai di URL & localStorage)
     nama      -> nama layanan
     kategori  -> "potong" | "jenggot" | "perawatan" | "paket" (untuk filter)
     harga     -> harga dalam Rupiah (angka, tanpa titik)
     durasi    -> lama pengerjaan (menit)
     deskripsi -> penjelasan singkat
     gambar    -> path foto
     populer   -> true jika ingin diberi label "Favorit"
   >>> KUSTOMISASI FOTO: timpa file di folder images/layanan/ dengan
       foto Anda (nama file sama), ATAU ubah properti "gambar". */
const dataLayanan = [
  {
    id: "L01",
    nama: "Classic Gentleman Cut",
    kategori: "potong",
    harga: 50000,
    durasi: 30,
    deskripsi: "Potongan klasik rapi ala gentleman, termasuk keramas dan styling pomade.",
    gambar: "images/layanan/classic-cut1.jpg",
    populer: false
  },
  {
    id: "L02",
    nama: "Modern Fade & Taper",
    kategori: "potong",
    harga: 65000,
    durasi: 45,
    deskripsi: "Skin fade, mid fade, atau taper dengan gradasi halus dan presisi tinggi.",
    gambar: "images/layanan/modern-fade1.jpg",
    populer: true
  },
  {
    id: "L03",
    nama: "Pompadour Styling",
    kategori: "potong",
    harga: 75000,
    durasi: 45,
    deskripsi: "Potongan pompadour bervolume dengan blow dry dan finishing pomade premium.",
    gambar: "images/layanan/pompadour1.jpg",
    populer: false
  },
  {
    id: "L04",
    nama: "Kids Cut (≤ 12 thn)",
    kategori: "potong",
    harga: 35000,
    durasi: 30,
    deskripsi: "Potongan rambut anak yang cepat, nyaman, dan sabar menghadapi si kecil.",
    gambar: "images/layanan/kids-cut1.jpg",
    populer: false
  },
  {
    id: "L05",
    nama: "Beard Trim & Shape",
    kategori: "jenggot",
    harga: 35000,
    durasi: 20,
    deskripsi: "Merapikan dan membentuk jenggot/kumis sesuai bentuk wajah, plus beard oil.",
    gambar: "images/layanan/beard-trim1.jpg",
    populer: false
  },
  {
    id: "L06",
    nama: "Hot Towel Shave",
    kategori: "jenggot",
    harga: 55000,
    durasi: 30,
    deskripsi: "Cukur basah tradisional dengan handuk hangat dan pisau cukur straight razor.",
    gambar: "images/layanan/hot-towel-shave1.jpg",
    populer: true
  },
  {
    id: "L07",
    nama: "Hair Spa & Scalp Treatment",
    kategori: "perawatan",
    harga: 85000,
    durasi: 40,
    deskripsi: "Creambath, pijat kepala, dan perawatan kulit kepala untuk rambut sehat.",
    gambar: "images/layanan/hair-spa1.jpg",
    populer: false
  },
  {
    id: "L08",
    nama: "Hair Coloring",
    kategori: "perawatan",
    harga: 150000,
    durasi: 90,
    deskripsi: "Pewarnaan rambut full color atau highlight dengan produk aman & tahan lama.",
    gambar: "images/layanan/hair-coloring1.jpg",
    populer: false
  },
  {
    id: "L09",
    nama: "Royal Grooming Package",
    kategori: "paket",
    harga: 175000,
    durasi: 90,
    deskripsi: "Paket lengkap: haircut premium + hot towel shave + hair spa + masker wajah.",
    gambar: "images/layanan/royal-package1.jpg",
    populer: true
  }
];

/* [OBJECT] Daftar barber (array of object) --------------------------- */
/* Properti:
     id            -> kode unik barber
     nama          -> nama barber
     level         -> "Master Barber" | "Senior Barber" | "Barber"
     spesialisasi  -> keahlian utama
     rating        -> nilai 1.0 - 5.0
     pengalaman    -> lama pengalaman (tahun)
     biayaTambahan -> biaya tambahan sesuai level (Rupiah)
     hariLibur     -> array angka hari libur (0=Minggu, 1=Senin, ... 6=Sabtu)
     bio           -> deskripsi singkat (tampil di modal detail barber)
     gambar        -> path foto profil
   >>> KUSTOMISASI FOTO: timpa file di images/barber/ (nama file sama). */
const dataBarber = [
  {
    id: "B01",
    nama: "Martin Pratama",
    level: "Master Barber",
    spesialisasi: "Classic Cut & Pompadour",
    rating: 4.9,
    pengalaman: 10,
    biayaTambahan: 25000,
    hariLibur: [1], // libur hari Senin
    bio: "Barber senior dengan pengalaman 10 tahun. Ahli potongan klasik, pompadour, dan styling untuk acara formal.",
    gambar: "images/barber/martin.jpg"
  },
  {
    id: "B02",
    nama: "James Saputra",
    level: "Senior Barber",
    spesialisasi: "Skin Fade & Hair Tattoo",
    rating: 4.8,
    pengalaman: 6,
    biayaTambahan: 15000,
    hariLibur: [2], // libur hari Selasa
    bio: "Spesialis fade dengan gradasi super halus. Juga mahir membuat hair tattoo / design line.",
    gambar: "images/barber/james.jpg"
  },
  {
    id: "B03",
    nama: "Sean Hermawan",
    level: "Senior Barber",
    spesialisasi: "Beard Grooming & Shave",
    rating: 4.7,
    pengalaman: 5,
    biayaTambahan: 15000,
    hariLibur: [3], // libur hari Rabu
    bio: "Ahli perawatan jenggot dan hot towel shave. Teliti membentuk jenggot sesuai bentuk wajah.",
    gambar: "images/barber/sean.jpg"
  },
  {
    id: "B04",
    nama: "Keonho Ardiansyah",
    level: "Barber",
    spesialisasi: "Kids Cut & Hair Coloring",
    rating: 4.6,
    pengalaman: 3,
    biayaTambahan: 0,
    hariLibur: [4], // libur hari Kamis
    bio: "Ramah dan sabar, favorit pelanggan anak-anak. Juga menangani pewarnaan rambut kekinian.",
    gambar: "images/barber/keonho.jpg"
  }
];

/* [OBJECT] Slot jam booking (array) ---------------------------------- */
/* >>> KUSTOMISASI: tambah/kurangi jam sesuai jam operasional toko */
const jamSlot = [
  "10:00", "11:00", "12:00", "13:00", "14:00",
  "15:00", "16:00", "17:00", "18:00", "19:00", "20:00"
];

/* [OBJECT] Kode promo (object dengan key = kode) --------------------- */
/* Properti:
     tipe        -> "persen" (diskon %) atau "nominal" (potongan Rupiah)
     nilai       -> besar diskon
     minBelanja  -> minimal subtotal agar promo berlaku
     keterangan  -> teks yang ditampilkan
   >>> KUSTOMISASI: tambah kode promo baru dengan format yang sama. */
const dataPromo = {
  "AURUM10":  { tipe: "persen",  nilai: 10,    minBelanja: 0,      keterangan: "Diskon 10% untuk semua layanan" },
  "GANTENG20":{ tipe: "persen",  nilai: 20,    minBelanja: 150000, keterangan: "Diskon 20% min. belanja Rp150.000" },
  "HEMAT25K": { tipe: "nominal", nilai: 25000, minBelanja: 100000, keterangan: "Potongan Rp25.000 min. belanja Rp100.000" }
};

/* Daftar status pesanan (dipakai di halaman riwayat) */
const daftarStatus = ["Menunggu", "Dikonfirmasi", "Selesai", "Dibatalkan"];
