import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Proyeksi Arus Kas 30 / 60 / 90 Hari",
  titleShort: "Perkiraan kas",
  description:
    "Lihat perkiraan saldo kas dalam 30, 60, dan 90 hari. Buka tagihan dan perkiraan pembayaran pajak yang mendasarinya.",
  companyId: {
    label: "Perusahaan",
    description: "Perusahaan untuk menyusun proyeksi arus kas",
    placeholder: "Pilih perusahaan",
  },
  asOfDate: {
    label: "Tanggal Referensi",
    description:
      "Tanggal penilaian saldo kas GL awal dan horizon proyeksi (UTC)",
    placeholder: "TTTT-BB-HH",
  },
  currency: {
    label: "Mata Uang",
    description:
      "Satu mata uang pelaporan (mata uang campuran tidak pernah dijumlahkan)",
    placeholder: "Default perusahaan",
  },
  usePaymentDelayAdjustment: {
    label: "Sesuaikan dengan Keterlambatan Pelanggan",
    description:
      "Menggeser tanggal perkiraan penerimaan piutang berdasarkan rata-rata hari keterlambatan historis per pelanggan (0–90 hari)",
  },
  tags: {
    finance: "Keuangan",
    cashForecast: "Proyeksi Kas",
    planning: "Perencanaan",
  },
  response: {
    company: "Perusahaan",
    currency: "Mata Uang",
    asOfDate: "Tanggal Referensi",
    usePaymentDelayAdjustment: "Penyesuaian Keterlambatan Aktif",
    startingCash: "Kas Awal",
    estimatedNetVatPayable: "Estimasi PPN Terutang Bersih",
    nextVatDueDate: "Jatuh Tempo PPN Berikutnya",
    customerDelaysAppliedCount: "Piutang Disesuaikan",
    horizonDays: "Horizon (Hari)",
    endDate: "Tanggal Akhir",
    openingCash: "Kas Awal",
    expectedInflows: "Arus Masuk Diperkirakan",
    expectedOutflows: "Arus Keluar Diperkirakan",
    netFlow: "Arus Kas Bersih",
    projectedClosingCash: "Proyeksi Kas Akhir",
    minimumProjectedCash: "Proyeksi Kas Minimum",
    lowCashWarning: "Peringatan Kas Rendah",
    bucket: "Kelompok Waktu",
    inflows: "Arus Masuk",
    outflows: "Arus Keluar",
    itemCount: "Item",
    openInvoicesCount: "Faktur Terbuka",
    openBillsCount: "Tagihan Terbuka",
    recurringSchedulesCount: "Jadwal Berulang",
    glLinesCount: "Baris Kas GL",
    id: "ID Peristiwa",
    kind: "Sumber",
    direction: "Arah",
    sourceId: "ID Sumber",
    reference: "Referensi",
    counterparty: "Pihak Lawan",
    dueDate: "Jatuh Tempo",
    expectedDate: "Tanggal Perkiraan",
    appliedDelayDays: "Keterlambatan (Hari)",
    amount: "Jumlah",
    confidence: "Keyakinan",
  },
  buckets: {
    overdue: "Terlambat",
    days_0_30: "0–30 Hari",
    days_31_60: "31–60 Hari",
    days_61_90: "61–90 Hari",
    beyond_90: "Di atas 90 Hari",
  },
  kinds: {
    AR_INVOICE: "Faktur Penjualan",
    RECURRING_INVOICE: "Faktur Berulang",
    AP_BILL: "Tagihan Pemasok",
    TAX_VAT_ESTIMATE: "Estimasi PPN",
  },
  directions: {
    inflow: "Masuk",
    outflow: "Keluar",
  },
  confidences: {
    committed: "Terkomitmen",
    scheduled: "Terjadwal",
    estimated: "Estimasi",
  },
  widget: {
    closingIncludesOverdue:
      "Perkiraan saldo akhir mencakup penerimaan dan pembayaran yang lewat jatuh tempo.",
    back: "Kembali",
    selectCompany:
      "Pilih perusahaan untuk melihat proyeksi arus kas 30 / 60 / 90 hari.",
    selectCompanyHint:
      "Dimulai dari saldo kas dan bank GL tercatat dalam satu mata uang.",
    horizonCardTitle: "Proyeksi {{days}} Hari",
    horizonClosingLabel: "Saldo Akhir",
    horizonMinLabel: "Kas min: {{amount}}",
    horizonNetLabel: "Bersih: {{amount}}",
    lowCashAlertTitle: "Proyeksi Saldo Kas Negatif",
    lowCashAlertBody:
      "Likuiditas yang diproyeksikan turun ke {{amount}} dalam horizon 90 hari. Tinjau arus keluar mendatang dan piutang jatuh tempo.",
    excludedCurrencyTitle: "Mata Uang Lain Dikecualikan",
    excludedCurrencyBody:
      "Untuk mencegah pencampuran mata uang, transaksi dalam mata uang lain dikecualikan dari total {{currency}}: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} faktur, {{bills}} tagihan, {{schedules}} jadwal, {{glLines}} baris GL)",
    delayAppliedNote:
      "Keterlambatan historis pelanggan menggeser {{count}} piutang.",
    delayDisabledNote:
      "Menampilkan tanggal jatuh tempo kontrak tanpa penyesuaian keterlambatan.",
    bucketTableTitle: "Arus Kas per Kelompok Horizon",
    itemsTableTitle: "Rincian Peristiwa Kas Mendatang",
    filterAll: "Semua ({{count}})",
    filterInflows: "Arus Masuk ({{count}})",
    filterOutflows: "Arus Keluar ({{count}})",
    colBucket: "Kelompok",
    colInflows: "Masuk",
    colOutflows: "Keluar",
    colNetFlow: "Bersih",
    colCount: "Item",
    colSource: "Sumber",
    colReference: "Referensi",
    colCounterparty: "Pihak Lawan",
    colDueDate: "Jatuh Tempo",
    colExpectedDate: "Perkiraan",
    colConfidence: "Keyakinan",
    colAmount: "Jumlah",
    delayBadge: "+{{days}}h terlambat",
    emptyItems: "Tidak ada peristiwa kas mendatang untuk filter ini.",
    downloadCsv: "Unduh CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "Tersalin",
    copyFailed: "Gagal menyalin",
    openTaxCalendar: "Kalender Pajak",
  },
  errors: {
    unauthorized: {
      title: "Tidak Diizinkan",
      description: "Masuk untuk melihat proyeksi arus kas.",
    },
    forbidden: {
      title: "Akses Ditolak",
      description:
        "Anda tidak memiliki izin untuk melihat proyeksi arus kas perusahaan ini.",
    },
    validation: {
      title: "Parameter Tidak Valid",
      description:
        "Berikan perusahaan, mata uang, dan tanggal referensi yang valid.",
    },
    notFound: {
      title: "Perusahaan Tidak Ditemukan",
      description: "Perusahaan yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan proyeksi arus kas tidak dapat diselesaikan.",
    },
    server: {
      title: "Kesalahan Server",
      description: "Gagal menghitung proyeksi arus kas.",
    },
    network: {
      title: "Kesalahan Jaringan",
      description: "Tidak dapat menghubungi server.",
    },
    unknown: {
      title: "Kesalahan Tak Terduga",
      description:
        "Terjadi kesalahan tak terduga saat membuat proyeksi arus kas.",
    },
    unsavedChanges: {
      title: "Perubahan Belum Disimpan",
      description: "Terdapat perubahan yang belum disimpan.",
    },
  },
  success: {
    title: "Proyeksi Kas Dimuat",
    description: "Proyeksi arus kas 30 / 60 / 90 hari berhasil dihitung.",
  },
};
