import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Tahun",
      quarter: "Kuartal",
      month: "Bulan",
    },
    direction: {
      improving: "Membaik",
      worsening: "Memburuk",
      stable: "Stabil",
      unknown: "Riwayat belum cukup",
    },
  },
  tags: {
    ratios: "rasio keuangan",
    reports: "laporan",
  },
  ratios: {
    currentRatio: "Rasio lancar",
    quickRatio: "Rasio cepat",
    cashRatio: "Rasio kas",
    grossMargin: "Margin laba kotor",
    operatingMargin: "Margin laba operasional",
    netMargin: "Margin laba bersih",
    roa: "Imbal hasil aset (ROA)",
    roe: "Imbal hasil ekuitas (ROE)",
    debtRatio: "Rasio utang",
    equityRatio: "Rasio ekuitas",
    debtToEquity: "Rasio utang terhadap ekuitas",
    interestCoverage: "Rasio cakupan bunga",
    assetTurnover: "Perputaran aset",
    dso: "Hari penagihan piutang (DSO)",
    dpo: "Hari pembayaran pemasok (DPO)",
    dio: "Hari persediaan (DIO)",
  },
  amounts: {
    revenue: "Pendapatan",
    netProfit: "Laba bersih",
    totalAssets: "Total aset",
    totalEquity: "Ekuitas",
    cash: "Kas dan bank",
  },
  history: {
    title: "Riwayat rasio",
    titleShort: "Riwayat rasio",
    description:
      "Rasio keuangan utama Anda per tahun, kuartal, atau bulan secara berdampingan: perubahan dari periode sebelumnya, rata-rata, dan arah. Periode yang disimpan menunjukkan angka yang dilaporkan saat itu.",
    success: "Riwayat rasio dimuat",
    show: "Bandingkan",
    saveSnapshot: "Simpan periode yang sudah tutup",
    toDate: "(sampai hari ini)",
    savedValue: "tersimpan: {{value}}",
    empty: "Tidak ada jurnal di periode ini",
    emptyMessage:
      "Pilih lebih banyak periode atau jenis periode yang lebih panjang.",
    formulaTitle: "Rumus versi {{version}}",
    disclaimer:
      "Rasio diambil langsung dari buku besar yang sudah diposting, dengan rumus yang sama seperti analisis keuangan. Ini angka manajemen, bukan laporan yang diaudit.",
    errors: {
      mixedCurrencies:
        "Pembukuan mencampur mata uang tanpa nilai dalam mata uang perusahaan, jadi rasio tidak bisa dibandingkan.",
    },
  },
  snapshot: {
    title: "Simpan rasio",
    titleShort: "Simpan",
    description:
      "Membekukan rasio setiap periode yang sudah tutup beserta versi rumus yang dipakai. Jurnal yang masuk belakangan ke periode itu akan tampil sebagai selisih.",
    success: "Rasio disimpan",
    submit: "Simpan",
    result: "Disimpan: {{saved}}. Sudah tersimpan sebelumnya: {{kept}}.",
    errors: {
      nothingComplete:
        "Belum ada periode tutup dengan jurnal yang bisa disimpan.",
    },
  },
  fields: {
    companyId: "Perusahaan",
    periodKind: "Bandingkan per",
    periods: "Periode",
    periodsHint:
      "Berapa periode yang ditampilkan, termasuk periode berjalan (2 sampai 12).",
    currency: "Mata uang",
    formulaVersion: "Versi rumus",
    columns: "Periode",
    ratios: "Rasio",
    amounts: "Angka dasar",
    ratio: "Rasio",
    amount: "Angka",
    change: "Perubahan dari periode sebelumnya",
    average: "Rata-rata",
    trend: "Arah",
    overwrite: "Ganti nilai tersimpan",
    overwriteHint:
      "Menyimpan angka saat ini menggantikan angka yang disimpan sebelumnya.",
    saved: "Disimpan",
    kept: "Dipertahankan",
  },
  errors: {
    validation: {
      title: "Periksa input Anda",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk menyimpan rasio, Anda perlu hak akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan ini tidak ada.",
    },
    server: {
      title: "Terjadi masalah",
      description: "Rasio tidak bisa dihitung. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description: "Datanya berubah. Muat ulang lalu coba lagi.",
    },
  },
};
