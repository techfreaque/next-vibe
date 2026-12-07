import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Laporan Arus Kas",
  titleShort: "Arus Kas",
  description:
    "Laporan arus kas metode tidak langsung yang merekonsiliasi kas awal dan kas akhir dari mutasi buku besar yang telah diposting.",
  companyId: {
    label: "Perusahaan",
    description: "Perusahaan yang laporan arus kasnya akan dihitung",
    placeholder: "Pilih perusahaan",
  },
  from: {
    label: "Tanggal mulai",
    description: "Hari pertama periode pelaporan",
    placeholder: "TTTT-BB-HH",
  },
  to: {
    label: "Tanggal akhir",
    description: "Hari terakhir periode pelaporan",
    placeholder: "TTTT-BB-HH",
  },
  currency: {
    label: "Mata uang",
    placeholder: "Otomatis",
  },
  response: {
    company: "Perusahaan",
    currency: "Mata uang",
    from: "Tanggal mulai",
    to: "Tanggal akhir",
    accountId: "ID Akun",
    code: "Kode",
    name: "Akun",
    subtype: "Subtipe",
    amount: "Dampak kas",
    openingBalance: "Saldo awal",
    closingBalance: "Saldo akhir",
    openingCash: "Kas & setara kas awal",
    closingCash: "Kas & setara kas akhir",
    netChangeInCash: "Perubahan bersih kas",
    netIncome: "Laba / (rugi) bersih",
    totalRevenue: "Total pendapatan",
    totalExpenses: "Total beban",
    operatingNonCash: "Penyesuaian non-kas",
    totalNonCashAdjustments: "Total penyesuaian non-kas",
    operatingWorkingCapital: "Perubahan modal kerja",
    totalWorkingCapitalChanges: "Total perubahan modal kerja",
    operatingCashFlow: "Arus kas bersih dari aktivitas operasi",
    investing: "Aktivitas investasi",
    investingCashFlow: "Arus kas bersih dari aktivitas investasi",
    financing: "Aktivitas pendanaan",
    financingCashFlow: "Arus kas bersih dari aktivitas pendanaan",
    unclassified: "Mutasi neraca belum diklasifikasikan",
    unclassifiedCashFlow: "Total mutasi belum diklasifikasikan",
    cashSummary: "Rincian kas & setara kas",
    computedClosingCash: "Kas akhir terhitung",
    difference: "Selisih rekonsiliasi",
    reconciles: "Terekonsiliasi",
  },
  widget: {
    selectCompany: "Pilih perusahaan untuk melihat laporan arus kasnya.",
    back: "Kembali",
    switchReport: "Ganti laporan",
    navProfitLoss: "Laba Rugi",
    navBalanceSheet: "Neraca",
    navTrialBalance: "Neraca Saldo",
    navPostingReview: "Tinjauan Posting",
    periodRange: "{{from}} hingga {{to}}",
    reconciled: "Terekonsiliasi",
    reconciledDetail:
      "Kas awal ditambah arus kas operasi, investasi, dan pendanaan sama persis dengan kas akhir.",
    discrepancy: "Selisih: {{amount}}",
    discrepancyDetail:
      "Kas akhir terhitung berbeda {{amount}} dari saldo kas buku besar. Periksa jurnal di Tinjauan Posting.",
    operatingSection: "Aktivitas operasi (metode tidak langsung)",
    nonCashSubheading: "Penyesuaian non-kas (penyusutan & amortisasi)",
    workingCapitalSubheading: "Perubahan modal kerja",
    investingSection: "Aktivitas investasi",
    financingSection: "Aktivitas pendanaan",
    unclassifiedSection: "Mutasi neraca belum diklasifikasikan",
    unclassifiedHint:
      "{{count}} akun neraca menggunakan subtipe umum dan ditampilkan di sini agar tidak ada mutasi yang terlewat dari rekonsiliasi.",
    cashSummarySection: "Rekonsiliasi kas & setara kas",
    noMovements:
      "Tidak ada mutasi pada bagian ini selama periode yang dipilih.",
    noCashAccounts:
      "Tidak ada saldo akun kas atau bank pada periode yang dipilih.",
    colAccount: "Akun",
    colSubtype: "Subtipe",
    colOpening: "Awal",
    colClosing: "Akhir",
    colCashEffect: "Dampak kas",
    colPeriodChange: "Perubahan periode",
    drillHint:
      "Klik baris akun mana pun untuk membuka buku besarnya pada periode ini.",
    managementNoticeTitle: "Laporan manajemen akuntansi",
    managementNoticeBody:
      "Laporan arus kas metode tidak langsung yang dihitung dari jurnal terposting untuk tinjauan manajemen. Laporan ini bukan pelaporan resmi bersertifikat.",
    downloadCsv: "Unduh CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "CSV disalin",
    copyFailed: "Gagal menyalin CSV. Coba lagi.",
    sectionCol: "Bagian",
    summarySection: "Rekonsiliasi kas",
  },
  tags: {
    ledger: "Buku Besar",
    reports: "Laporan",
    cashFlow: "Arus Kas",
  },
  errors: {
    unauthorized: {
      title: "Tidak berwenang",
      description: "Autentikasi diperlukan untuk melihat laporan arus kas.",
    },
    validation: {
      title: "Parameter tidak valid",
      description:
        "Periksa perusahaan, rentang tanggal, dan filter mata uang yang dipilih.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk melihat laporan perusahaan ini.",
    },
    server: {
      title: "Gagal menghitung laporan arus kas",
      description:
        "Terjadi kesalahan tak terduga saat menghitung laporan arus kas.",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kesalahan yang tidak diketahui.",
    },
    conflict: {
      title: "Mata uang campuran di buku besar",
      description:
        "Jurnal mencakup beberapa mata uang tanpa translasi mata uang fungsional lengkap. Pilih filter mata uang tertentu.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat menghubungi server. Periksa koneksi Anda.",
    },
    notFound: {
      title: "Perusahaan tidak ditemukan",
      description: "Perusahaan yang diminta tidak ditemukan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Terdapat perubahan yang belum disimpan.",
    },
  },
  success: {
    title: "Laporan arus kas siap",
    description:
      "Laporan arus kas berhasil dihitung dari mutasi buku besar terposting.",
  },
};
