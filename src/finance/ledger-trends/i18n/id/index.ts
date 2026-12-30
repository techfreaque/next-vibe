import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Akuntansi",
    reports: "Laporan",
    planning: "Perencanaan",
    forecast: "Proyeksi",
  },
  enums: {
    direction: {
      up: "Naik",
      down: "Turun",
      flat: "Stabil",
    },
    method: {
      linear: "Garis tren",
      seasonal: "Garis tren dengan pola musiman",
      average: "Rata-rata beberapa bulan terakhir",
    },
  },
  trend: {
    title: "Tren pendapatan dan beban",
    titleShort: "Tren",
    description:
      "Per bulan dari pembukuan Anda: ke mana arah pendapatan, beban dan laba dibanding bulan lalu dan tahun lalu, serta akun mana yang paling banyak berubah.",
    submit: "Tampilkan tren",
    success: "Tren dihitung",
    partialMonth:
      "Bulan terakhir masih berjalan. Angkanya akan terus bertambah sampai akhir bulan.",
    summaryTitle: "Arah",
    perMonth: "bulan",
    monthsTitle: "Per bulan",
    noData: "Tidak ada jurnal pendapatan atau beban di bulan-bulan ini.",
    moversTitle:
      "Perubahan terbesar: 3 bulan terakhir dibanding 3 bulan sebelumnya",
    noMovers: "Bulan belum cukup untuk dibandingkan, atau tidak ada perubahan.",
  },
  forecast: {
    title: "Proyeksi pendapatan dan beban",
    titleShort: "Proyeksi",
    description:
      "Memproyeksikan pendapatan, beban dan laba beberapa bulan ke depan dari riwayat yang sudah dibukukan dan faktur berulang, lengkap dengan rentang dan uji seberapa tepat metodenya di masa lalu.",
    submit: "Hitung proyeksi",
    success: "Proyeksi dihitung",
    draftNote:
      "Proyeksi statistik dari bulan yang sudah dibukukan. Bukan anggaran dan bukan janji: pakai untuk merencanakan, lalu bandingkan dengan kenyataannya.",
    insufficientHistory:
      "Baru ada {{count}} bulan dengan jurnal. Sampai ada minimal 6, proyeksi memakai rata-rata beberapa bulan terakhir.",
    contractedNote:
      "Di {{count}} bulan, faktur berulang yang sudah dijadwalkan lebih tinggi dari tren, jadi faktur itulah yang menentukan pendapatan.",
    dimensionNote:
      "Difilter per dimensi: faktur berulang tidak masuk ke proyeksi ini.",
    monthsTitle: "Proyeksi per bulan",
  },
  fields: {
    method: "Metode",
    currencyPlaceholder: "Mata uang perusahaan",
    moreOptions: "Opsi lainnya",
    companyId: "Perusahaan",
    endMonth: "Bulan terakhir",
    endMonthHelp:
      "Tanggal mana saja di bulan terakhir yang ingin ditampilkan. Kosong: bulan ini.",
    months: "Jumlah bulan",
    monthsHelp: "3 sampai 36. Bawaan 12.",
    currency: "Mata uang",
    currencyHelp: "Kosongkan untuk memakai mata uang perusahaan.",
    dimensionId: "Pusat biaya atau proyek",
    dimensionHelp:
      "Hanya jurnal yang ditandai dengan dimensi ini, dibobot sesuai porsinya.",
    historyMonths: "Bulan riwayat",
    historyMonthsHelp:
      "6 sampai 60, berakhir di bulan terakhir yang sudah lengkap. Bawaan 24. Pola musiman butuh 24.",
    horizonMonths: "Bulan ke depan",
    horizonMonthsHelp: "1 sampai 24. Bawaan 6.",
    reportCompanyName: "Perusahaan",
    reportCurrency: "Mata uang",
    fromMonth: "Dari",
    toMonth: "Sampai",
    partialLastMonth: "Bulan terakhir masih berjalan",
    revenue: "Pendapatan",
    expenses: "Beban",
    result: "Laba",
    monthRows: "Bulan",
    movers: "Perubahan terbesar",
    metric: "Angka",
    direction: "Arah",
    slopePerMonth: "Perubahan per bulan",
    average: "Rata-rata bulanan",
    lastMonth: "Bulan terakhir",
    monthOverMonth: "vs bulan sebelumnya",
    yearOverYear: "vs tahun lalu",
    month: "Bulan",
    movingAverage: "Rata-rata 3 bulan",
    margin: "Margin",
    code: "Kode",
    name: "Akun",
    kind: "Jenis",
    prior: "3 bulan sebelumnya",
    recent: "3 bulan terakhir",
    change: "Perubahan",
    historyFrom: "Riwayat dari",
    historyTo: "Riwayat sampai",
    bookedHistoryMonths: "Bulan dengan jurnal",
    revenueMethod: "Metode pendapatan",
    expensesMethod: "Metode beban",
    revenueBacktestErrorPercent: "Selisih uji mundur pendapatan",
    expensesBacktestErrorPercent: "Selisih uji mundur beban",
    historyAverageRevenue: "Rata-rata pendapatan sejauh ini",
    historyAverageExpenses: "Rata-rata beban sejauh ini",
    totalRevenue: "Proyeksi pendapatan",
    totalExpenses: "Proyeksi beban",
    totalResult: "Proyeksi laba",
    contractedFloorMonths: "Bulan yang ditentukan faktur berulang",
    contractedIncluded: "Faktur berulang disertakan",
    forecastMonths: "Bulan proyeksi",
    backtest:
      "Rata-rata selisih pada 3 bulan terakhir yang diketahui (pendapatan / beban)",
    range: "Rentang yang mungkin (80 %)",
    contractedRevenue: "Sudah dijadwalkan",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada nilai yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk memakai alat akuntansi.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan atau dimensi tersebut tidak ada di sini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Perhitungan gagal. Coba lagi nanti.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Mata uang campuran",
      description:
        "Ada jurnal dalam beberapa mata uang tanpa nilai dalam mata uang perusahaan. Pilih satu mata uang.",
    },
    selectCompany: "Pilih perusahaan.",
  },
};
