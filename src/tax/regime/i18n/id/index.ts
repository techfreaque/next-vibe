import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description:
        "Periksa negara perusahaan, perlakuan PPN, dan tanggal mulai berlaku.",
    },
    unauthorized: {
      title: "Akses ditolak",
      description: "Masuk untuk melanjutkan",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Hanya pemilik dan admin perusahaan yang dapat mengubah ketentuan PPN.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan tidak ditemukan",
    },
    conflict: {
      title: "Tanggal mulai berlaku sudah digunakan",
      description:
        "Perusahaan ini sudah memiliki ketentuan PPN untuk tanggal tersebut.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi gangguan jaringan",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  reviewDescription:
    "Lihat ketentuan PPN yang berlaku untuk perusahaan ini pada tanggal pilihan.",
  view: "Tinjau ketentuan PPN",
  asOf: "Per tanggal",
  change: "Ubah ketentuan pajak",
  regimes: {
    standard: "PPN standar",
    german: "Usaha kecil di Jerman (§ 19 UStG)",
    austrian: "Usaha kecil di Austria (§ 6 Abs. 1 Z 27 UStG)",
    slovak: "Slovakia, usaha tidak terdaftar untuk PPN",
    slovakSection7:
      "Slovakia, terdaftar untuk PPN berdasarkan § 7 (bukan pembayar PPN)",
    slovakSection7a:
      "Slovakia, terdaftar untuk PPN berdasarkan § 7a (bukan pembayar PPN)",
  },
  title: "Ketentuan PPN perusahaan",
  description:
    "Pilih perlakuan PPN untuk dokumen mulai dari tanggal yang ditentukan.",
  company: "Perusahaan",
  from: "Berlaku mulai",
  save: "Simpan ketentuan pajak",
  regime: "Perlakuan PPN",
  saved: "Ketentuan pajak berlaku sejak tanggal yang dipilih.",
  conflict: "Pilih tanggal lain atau tinjau ketentuan yang sudah ada.",
  foreign:
    "Konsultasikan layanan dari luar negeri dengan penasihat pajak. Kewajiban memungut dan menyetor PPN bisa beralih ke penerima jasa meski usaha kecil mendapat pembebasan PPN.",
  saleConflict:
    "PPN penjualan bertentangan dengan pembebasan PPN perusahaan. Periksa baris faktur sebelum menerbitkannya.",
  choose: "Pilih perlakuan PPN",
  back: "Kembali",
  appliesOn: "Perlakuan PPN pada {{date}}",
  invoiceText: "Teks pada faktur",
  savedTitle: "{{regime}} berlaku mulai {{date}}",
  pickCompany: {
    title: "Pilih perusahaan",
    message:
      "Lihat ketentuan PPN yang berlaku untuk faktur perusahaan pada tanggal mana pun.",
  },
  hints: {
    standard:
      "Faktur mengenakan PPN sesuai tarif perusahaan. PPN masukan dari pemasok dapat dikreditkan.",
    german:
      "Faktur tidak mengenakan PPN dan mencantumkan pembebasan berdasarkan § 19 UStG.",
    austrian:
      "Faktur tidak mengenakan PPN dan mencantumkan pembebasan untuk usaha kecil di Austria.",
    slovak:
      "Faktur tidak mengenakan PPN karena usaha belum terdaftar untuk PPN.",
    slovakSection7:
      "Faktur dalam negeri tidak mengenakan PPN. Untuk pembelian barang dari UE di atas ambang batas, Anda menghitung sendiri PPN dengan nomor PPN Slovakia (SK).",
    slovakSection7a:
      "Faktur dalam negeri tidak mengenakan PPN. Untuk jasa bagi perusahaan di UE, kewajiban PPN beralih ke penerima jasa (reverse charge) dengan nomor PPN Slovakia (SK) Anda.",
  },
  restate: {
    label: "Catat PPN penjualan lama",
    hint: "Penjualan yang ditagih tanpa PPN di periode ini sudah memuat pajak dalam harganya. Faktur yang sudah terbit tidak berubah.",
    dryRun: "Tampilkan dampaknya saja",
    dryRunHint: "Menghitung semuanya tanpa mengubah apa pun.",
    title: "Penjualan lama",
    previewTitle: "Pratinjau: {{documents}} penjualan lama",
    appliedTitle: "PPN tercatat untuk {{documents}} penjualan lama",
    openTitle: "{{documents}} penjualan lama masih tanpa PPN",
    openHint: "Simpan lagi dengan “Catat PPN penjualan lama” diaktifkan.",
    unchanged: "Tidak ada yang diubah.",
    own: "{{count}} pembelian oleh pemilik tidak dihitung.",
    documents: "Penjualan",
    gross: "Dibayar",
    vat: "PPN di dalam harga",
    total: "Total",
    basis: {
      home: "Negara sendiri",
      euConsumerBelowThreshold: "Konsumen UE di bawah EUR 10.000",
      euConsumerOss: "Konsumen UE dengan PPN negaranya (OSS)",
      euBusiness: "Perusahaan UE (reverse charge)",
      outsideEu: "Di luar UE",
      countryUnknown: "Negara tidak diketahui, PPN negara sendiri",
    },
    blocked: {
      noRules: "Belum ada aturan PPN untuk negara perusahaan ini.",
      exchangeRate: "Kurs untuk salah satu penjualan tidak ada.",
      accounts:
        "Ada penjualan tanpa catatan pendapatan, atau bagan akun tidak punya akun pendapatan ber-PPN.",
      periodClosed: "Periode akuntansi penjualan ini sudah ditutup.",
    },
  },
};
