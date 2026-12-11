import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inventaris",
  tags: {
    inventory: "inventaris",
    digital: "stok digital",
  },
  get: {
    title: "Stok digital",
    titleShort: "Stok digital",
    description:
      "Saldo prabayar di setiap penyedia AI, dicatat sebagai stok: saldo, nilai, titik pesan ulang, serta isi ulang dan pemakaian tiap bulan. Ditambah paket langganan dan paket kredit yang Anda jual, lengkap dengan unit terjual.",
    success: "Stok digital dimuat",
    back: "Kembali",
    pickCompany: "Pilih perusahaan untuk melihat stok digitalnya.",
    walletsSection: "Saldo di penyedia",
    walletsHint:
      "Saldo berasal dari pembacaan per jam di setiap penyedia. Titik pesan ulang = batas peringatan saldo rendah.",
    walletsEmpty:
      "Perusahaan ini belum punya akun penyedia. Akun muncul setelah penyedia dihubungkan di Keuangan.",
    movementsSection: "Pergerakan per bulan",
    movementsHint:
      "Bulan terukur menjumlahkan pembacaan per jam dan berakhir pada saldo yang dihitung. Bulan perkiraan mengambil isi ulang dari tagihan dan baris bank. Pembacaan pertama adalah stok opname: pemakaian yang tidak tercatat di log kami dibagi ke bulan-bulan itu sesuai isi ulangnya.",
    allProviders: "Semua penyedia",
    productsSection: "Produk digital",
    productsHint:
      "Item digital di katalog. Paket langganan dan paket kredit ditulis otomatis dari konfigurasi harga. Unit terjual menghitung baris faktur yang lunas dalam tahun itu.",
    productsEmpty: "Tidak ada produk digital di katalog perusahaan ini.",
    tieHint:
      "Saldo di penyedia bernilai {{value}}. Akun biaya dibayar di muka di buku besar mencatat {{ledger}}: {{gap}} saldo masih tercatat sebagai beban.",
    tieOk: "Akun biaya dibayar di muka cocok dengan saldo di penyedia.",
    autoTopUp: "Isi ulang otomatis",
    retired: "Dihentikan",
    noValue: "Kredit paket, tanpa nilai uang",
    creditsUnit: "kredit",
  },
  fields: {
    companyId: "Perusahaan",
    year: "Tahun",
    currency: "Mata uang",
    walletValue: "Total saldo",
    prepaidLedgerBalance: "Dibayar di muka di buku besar",
    unbookedPrepaid: "Belum dibukukan",
    lowCount: "Rendah atau kosong",
    wallets: "Akun",
    movements: "Pergerakan",
    products: "Produk",
    provider: "Penyedia",
    balance: "Saldo",
    value: "Nilai",
    reorderPoint: "Titik pesan ulang",
    status: "Status",
    lastReading: "Pembacaan terakhir",
    receipts: "Isi ulang",
    issues: "Pemakaian",
    month: "Bulan",
    opening: "Saldo awal",
    adjustments: "Penyesuaian opname",
    closing: "Saldo akhir",
    closingValue: "Nilai akhir bulan",
    basis: "Sumber",
    product: "Produk",
    sku: "SKU",
    interval: "Penagihan",
    prices: "Harga",
    unitsSold: "Unit terjual",
    revenue: "Ditagihkan",
    lastSold: "Penjualan terakhir",
  },
  status: {
    ok: "Tersedia",
    low: "Rendah",
    out: "Kosong",
    unknown: "Belum ada pembacaan",
  },
  basis: {
    measured: "Terukur",
    estimated: "Perkiraan",
  },
  interval: {
    MONTHLY: "Bulanan",
    YEARLY: "Tahunan",
    oneTime: "Sekali bayar",
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa perusahaan dan tahun.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat stok digital.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak boleh melihat stok perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan tidak ada atau tidak aktif.",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah, muat ulang.",
    },
    server: {
      title: "Kesalahan server",
      description: "Stok digital gagal dihitung.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server.",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi masalah yang tidak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan dulu.",
    },
  },
};
