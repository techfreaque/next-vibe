import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akuntansi",
  tags: {
    ledger: "buku besar",
    fx: "valas",
    rates: "kurs",
  },
  fields: {
    companyId: "Perusahaan",
    baseCurrency: "Mata uang dasar",
    quoteCurrency: "Mata uang kuotasi",
    rate: "Kurs",
    rateDate: "Tanggal kurs",
    source: "Sumber",
    asOfDate: "Tanggal revaluasi",
    dryRun: "Hanya pratinjau",
    postReversalNextDay: "Balik jurnal otomatis keesokan hari",
    currency: "Mata uang",
    limit: "Jumlah baris maksimum",
  },
  list: {
    title: "Kurs",
    titleShort: "Kurs valas",
    description:
      "Kurs acuan harian ECB dan kurs manual untuk konversi di buku besar multi mata uang",
    syncEcbAction: "Sinkronkan kurs ECB",
    setManualAction: "Tambahkan kurs manual",
    revalueAction: "Revaluasi valas akhir periode",
    empty:
      "Belum ada kurs tersimpan. Sinkronkan kurs harian ECB atau tambahkan kurs manual.",
    countLabel: "Kurs tersimpan",
    latestDate: "Tanggal kurs terbaru",
    sourceEcb: "ECB",
    sourceManual: "Manual",
    success: "Kurs dimuat",
  },
  set: {
    title: "Tetapkan kurs manual",
    description:
      "Catat kurs manual (1 unit mata uang dasar = nilai kurs dalam mata uang kuotasi). Pada tanggal yang sama, kurs ini menggantikan kurs ECB, hanya di pembukuan perusahaan ini.",
    action: "Simpan kurs",
    success: "Kurs disimpan",
  },
  sync: {
    title: "Sinkronkan kurs harian ECB",
    description: "Ambil kurs acuan euro terbaru dari Bank Sentral Eropa",
    action: "Ambil kurs ECB sekarang",
    success: "Kurs harian ECB berhasil disinkronkan",
    upsertedCount: "Kurs diperbarui",
  },
  revaluation: {
    title: "Revaluasi valas akhir periode",
    description:
      "Nilai kembali piutang, utang, serta saldo kas dan bank dalam valas dengan kurs penutupan",
    action: "Jalankan revaluasi valas",
    previewAction: "Lihat pratinjau revaluasi",
    postAction: "Bukukan jurnal revaluasi",
    success: "Revaluasi valas selesai",
    noAdjustments: "Tidak ada saldo valas yang perlu direvaluasi.",
    functionalCurrency: "Mata uang fungsional",
    totalUnrealized: "Laba atau rugi kurs neto yang belum terealisasi",
    journalEntryId: "Jurnal revaluasi",
    reversalEntryId: "Jurnal pembalik keesokan hari",
    missingRates: "Mata uang tanpa kurs penutupan",
    account: "Akun",
    foreignBalance: "Saldo dalam mata uang asal",
    carryingFunctional: "Nilai tercatat",
    closingRate: "Kurs penutupan",
    revaluedFunctional: "Nilai setelah revaluasi",
    unrealizedDelta: "Selisih kurs belum terealisasi",
    previewBanner: "Ini pratinjau. Belum ada jurnal yang dibukukan.",
    postedBanner:
      "Jurnal revaluasi selisih kurs yang belum terealisasi sudah dibukukan.",
    parametersSection: "Parameter revaluasi",
    openJournal: "Buka jurnal",
  },
  errors: {
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa kode mata uang, tanggal, dan nilai kurs.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses kurs dan revaluasi valas.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Tindakan ini memerlukan izin akuntan.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan atau data kurs yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Belum ada periode akuntansi terbuka atau akun valas yang diperlukan.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Gagal terhubung ke sumber data kurs ECB.",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan tak terduga saat memproses data valas.",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Masih ada perubahan yang belum disimpan.",
    },
  },
};
