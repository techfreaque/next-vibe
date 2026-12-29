import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "jurnal",
    accruals: "akrual",
    recurring: "berulang",
  },
  cron: {
    name: "Penjalan jurnal akrual & berulang",
    description:
      "Memposting cicilan bulanan akrual, penangguhan, dan jurnal berulang yang jatuh tempo untuk jadwal aktif yang diaktifkan.",
  },
  list: {
    title: "Biaya dan pendapatan per bulan",
    titleShort: "Per bulan",
    description:
      "Misalnya asuransi tahunan untuk dua belas bulan, atau jurnal yang berulang tiap bulan.",
    success: "Jadwal akrual berhasil dimuat",
    empty: "Belum ada yang dibagi per bulan.",
    createAction: "Bagi jumlah",
    runDueAction: "Bukukan yang jatuh tempo",
    activeSchedules: "Berjalan",
    postedInstallments: "Bulan dibukukan",
    pendingInstallments: "Bulan tersisa",
    autoPostOn: "Dibukukan otomatis",
    autoPostOff: "Anda membukukan sendiri",
    progress: "{{posted}} dari {{total}} dibukukan",
    installmentsTitle: "Bulan demi bulan",
  },
  get: {
    title: "Jumlah yang dibagi per bulan",
    titleShort: "Jumlah dibagi",
    description:
      "Satu jumlah, akunnya, dan apa yang sudah dibukukan bulan demi bulan.",
  },
  create: {
    title: "Bagi jumlah ke beberapa bulan",
    titleShort: "Bagi jumlah",
    description:
      "Setiap bulan mendapat bagiannya di pembukuan. Saat disimpan belum ada yang dibukukan.",
    success: "Disimpan",
    createdNotice: "{{scheduleNumber}}, {{count}} bulan.",
    submitAction: "Simpan",
    detailsSection: "Apa yang ingin dibagi?",
    accountsSection: "Akun yang dibukukan tiap bulan",
    previewSection: "Bulan demi bulan",
    previewEmpty:
      "Isi jumlah, banyaknya bulan, dan bulan pertama untuk melihat setiap bagian.",
    previewTotal: "{{count}} bulan, total {{total}}",
    autoPostHint:
      'Mati: Anda membukukan bulannya sendiri lewat "Bukukan yang jatuh tempo".',
    selectAccount: "Pilih akun",
    viewSchedules: "Kembali ke daftar",
    runDueAction: "Bukukan yang jatuh tempo",
    readOnlyNotice:
      "Anda hanya memiliki akses baca-saja ke buku besar perusahaan ini.",
    back: "Kembali",
  },
  run: {
    title: "Bukukan bulan yang jatuh tempo",
    titleShort: "Bukukan yang jatuh tempo",
    description: "Lihat dulu jurnalnya, lalu bukukan.",
    success: "Selesai",
    previewRun: "Lihat dulu",
    applyRun: "Bukukan sekarang",
    openSchedules: "Kembali ke daftar",
    empty: "Tidak ada yang jatuh tempo sampai bulan ini.",
    back: "Kembali",
    previewTitle:
      "Belum dibukukan. Periksa daftarnya, lalu tekan Bukukan sekarang.",
    summary: "Dibukukan: {{booked}}. Gagal: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Dibayar di muka (mis. asuransi)",
    DEFERRED_REVENUE: "Diterima di muka (mis. paket tahunan)",
    ACCRUED_EXPENSE: "Biaya, tagihan menyusul",
    ACCRUED_REVENUE: "Pendapatan, faktur belum dikirim",
    ESTIMATED_ITEM: "Jumlah perkiraan",
    RECURRING: "Jurnal yang sama tiap bulan",
  },
  scheduleStatus: {
    ACTIVE: "Aktif",
    COMPLETED: "Selesai",
    PAUSED: "Dijeda",
    CANCELLED: "Dibatalkan",
  },
  installmentStatus: {
    PENDING: "Belum",
    POSTED: "Dibukukan",
    SKIPPED: "Dilewati",
    FAILED: "Gagal",
  },
  runOutcome: {
    POSTED: "Dibukukan",
    PREVIEW: "Pratinjau",
    SKIPPED: "Dilewati",
    FAILED: "Gagal",
  },
  fields: {
    companyId: "Perusahaan",
    scheduleId: "ID jadwal",
    scheduleNumber: "Nomor",
    kind: "Jenis",
    name: "Nama",
    description: "Keterangan jurnal",
    evidenceReference: "Nomor kontrak atau tagihan",
    debitAccountId: "Akun debit",
    creditAccountId: "Akun kredit",
    currency: "Mata uang",
    totalAmount: "Jumlah total",
    postedAmount: "Sudah dibukukan",
    remainingAmount: "Belum dibukukan",
    createdAt: "Dibuat",
    startMonth: "Bulan pertama",
    installmentCount: "Berapa bulan",
    autoPost: "Bukukan otomatis tiap bulan",
    status: "Status",
    asOfMonth: "Sampai dengan",
    dryRun: "Simulasi",
    installmentIndex: "#",
    periodMonth: "Bulan",
    postingDate: "Tanggal dibukukan",
    amount: "Jumlah",
    journalEntryNumber: "Entri jurnal",
    lastError: "Kesalahan terakhir",
    postedAt: "Diposting pada",
    total: "Total",
    schedules: "Entri",
    installments: "Bulan",
    processedCount: "Diproses",
    postedCount: "Terposting",
    previewCount: "Pratinjau",
    skippedCount: "Dilewati",
    failedCount: "Gagal",
    completedScheduleCount: "Jadwal selesai",
    items: "Item eksekusi",
  },
  placeholders: {
    name: "Asuransi kantor 2027",
    description: "Bagian asuransi kantor",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses jadwal akrual dan berulang.",
    },
    validation: {
      title: "Detail jadwal tidak valid",
      description: "Periksa akun, jumlah, bulan mulai, dan jumlah cicilan.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk tindakan ini di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Jadwal atau perusahaan yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik posting",
      description:
        "Periode akuntansi untuk cicilan ini tertutup atau terkunci.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses jadwal akrual saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description:
        "Terjadi kesalahan tak terduga saat memproses jadwal akrual.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memproses jadwal akrual.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
    sameAccounts: "Akun debit dan kredit harus berbeda.",
    invalidAccounts:
      "Kedua akun harus merupakan akun aktif yang dapat diposting milik perusahaan ini.",
    invalidAmount:
      "Jumlah total harus positif (maks. 2 desimal) dan minimal 0,01 per cicilan.",
    invalidMonth: "Pilih bulan dan tahun.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka yang mencakup tanggal posting cicilan ini.",
    scheduleNotFound: "Jadwal tidak ditemukan untuk perusahaan ini.",
  },
};
