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
    baseCurrency: "1 satuan",
    quoteCurrency: "Bernilai dalam",
    rate: "Kurs",
    rateDate: "Tanggal",
    source: "Sumber",
    asOfDate: "Nilai per",
    dryRun: "Hanya pratinjau",
    postReversalNextDay: "Batalkan otomatis keesokan harinya",
    currency: "Mata uang",
    limit: "Jumlah baris maksimum",
  },
  list: {
    title: "Kurs",
    titleShort: "Kurs",
    description:
      "Kurs untuk mengubah mata uang lain ke mata uang Anda. Bank Sentral Eropa menerbitkannya setiap hari kerja.",
    syncEcbAction: "Ambil kurs hari ini",
    setManualAction: "Isi kurs",
    revalueAction: "Nilai jumlah terbuka di akhir periode",
    empty: "Belum ada kurs",
    countLabel: "Kurs tersimpan",
    latestDate: "Tanggal kurs terbaru",
    sourceEcb: "Bank Sentral",
    sourceManual: "Diisi manual",
    success: "Kurs dimuat",
  },
  set: {
    title: "Isi kurs",
    description:
      "Kurs Anda berlaku untuk perusahaan ini pada hari itu, mendahului kurs Bank Sentral Eropa.",
    action: "Simpan kurs",
    success: "Kurs disimpan",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Ambil kurs hari ini",
    description: "Memuat kurs euro terbaru dari Bank Sentral Eropa.",
    action: "Ambil kurs",
    success: "Kurs dimuat",
    upsertedCount: "Kurs diperbarui",
  },
  revaluation: {
    title: "Nilai jumlah terbuka dalam mata uang lain",
    description:
      "Di akhir periode, faktur terbuka dan saldo bank dalam mata uang lain dinilai dengan kurs hari itu. Untung atau ruginya dibukukan.",
    action: "Jalankan revaluasi valas",
    previewAction: "Lihat pratinjau revaluasi",
    postAction: "Bukukan selisihnya",
    success: "Revaluasi valas selesai",
    noAdjustments: "Tidak ada yang terbuka dalam mata uang lain.",
    functionalCurrency: "Mata uang Anda",
    totalUnrealized: "Untung atau rugi kurs",
    journalEntryId: "Jurnal revaluasi",
    reversalEntryId: "Jurnal pembalik keesokan hari",
    missingRates: "Kurs tidak ditemukan untuk",
    account: "Akun",
    foreignBalance: "Saldo dalam mata uang asal",
    carryingFunctional: "Nilai di pembukuan",
    closingRate: "Kurs hari itu",
    revaluedFunctional: "Nilai baru",
    unrealizedDelta: "Selisih",
    previewBanner: "Belum dibukukan",
    postedBanner: "Selisih sudah dibukukan",
    parametersSection: "Hari",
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
