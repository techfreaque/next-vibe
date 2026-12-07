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
    title: "Jadwal akrual & jurnal berulang",
    titleShort: "Jadwal akrual",
    description:
      "Lacak beban dibayar di muka, pendapatan diterima di muka, pos akrual, dan jadwal jurnal bulanan berulang.",
    success: "Jadwal akrual berhasil dimuat",
    empty:
      "Belum ada jadwal akrual atau berulang yang dibuat untuk perusahaan ini.",
    createAction: "Jadwal baru",
    runDueAction: "Posting jatuh tempo",
    allKinds: "Semua jenis jadwal",
    allStatuses: "Semua status",
    back: "Kembali",
    pickCompany: "Pilih perusahaan untuk melihat jadwal akrual dan berulang.",
    activeSchedules: "Jadwal aktif",
    postedInstallments: "Cicilan terposting",
    pendingInstallments: "Cicilan tertunda",
    autoPostOn: "Posting otomatis aktif",
    autoPostOff: "Hanya manual",
    progress: "{{posted}} / {{total}} terposting",
    installmentsTitle: "Cicilan bulanan",
    openJournal: "Buka jurnal",
  },
  create: {
    title: "Buat jadwal akrual atau berulang",
    titleShort: "Jadwal baru",
    description:
      "Tentukan jadwal akrual, penangguhan, pos estimasi, atau entri berulang bulanan yang akurat hingga sen.",
    success: "Jadwal berhasil dibuat",
    createdNotice:
      "Jadwal {{scheduleNumber}} dibuat dengan {{count}} cicilan bulanan.",
    submitAction: "Buat jadwal",
    detailsSection: "Detail jadwal",
    accountsSection: "Akun debit & kredit",
    previewSection: "Pratinjau cicilan bulanan",
    previewEmpty:
      "Masukkan jumlah total positif, bulan mulai (TTTT-BB), dan jumlah cicilan (1–120) untuk melihat pratinjau.",
    previewTotal: "Jumlah {{count}} cicilan: {{total}}",
    autoPostHint:
      "Opsional: nonaktif secara bawaan. Jika diaktifkan, cron harian otomatis memposting cicilan bulanan yang jatuh tempo.",
    selectAccount: "Pilih akun",
    viewSchedules: "Semua jadwal",
    runDueAction: "Posting jatuh tempo",
    readOnlyNotice:
      "Anda hanya memiliki akses baca-saja ke buku besar perusahaan ini.",
    back: "Kembali",
  },
  run: {
    title: "Jalankan cicilan akrual jatuh tempo",
    titleShort: "Jalankan akrual",
    description:
      "Pratinjau atau posting cicilan bulanan akrual, penangguhan, dan jurnal berulang yang jatuh tempo.",
    success: "Eksekusi akrual selesai",
    previewRun: "Pratinjau cicilan jatuh tempo",
    applyRun: "Posting cicilan jatuh tempo",
    openSchedules: "Lihat jadwal",
    empty:
      "Tidak ada cicilan tertunda yang jatuh tempo hingga bulan batas yang dipilih.",
    back: "Kembali",
  },
  kind: {
    PREPAID_EXPENSE: "Beban dibayar di muka",
    DEFERRED_REVENUE: "Pendapatan ditangguhkan",
    ACCRUED_EXPENSE: "Beban akrual",
    ACCRUED_REVENUE: "Pendapatan akrual",
    ESTIMATED_ITEM: "Pos estimasi",
    RECURRING: "Entri berulang",
  },
  scheduleStatus: {
    ACTIVE: "Aktif",
    COMPLETED: "Selesai",
    PAUSED: "Dijeda",
    CANCELLED: "Dibatalkan",
  },
  installmentStatus: {
    PENDING: "Tertunda",
    POSTED: "Terposting",
    SKIPPED: "Dilewati",
    FAILED: "Gagal",
  },
  runOutcome: {
    POSTED: "Terposting",
    PREVIEW: "Pratinjau",
    SKIPPED: "Dilewati",
    FAILED: "Gagal",
  },
  fields: {
    companyId: "Perusahaan",
    scheduleId: "ID jadwal",
    scheduleNumber: "Nomor jadwal",
    kind: "Jenis jadwal",
    name: "Nama jadwal",
    description: "Deskripsi",
    evidenceReference: "Referensi bukti",
    debitAccountId: "Akun debit",
    creditAccountId: "Akun kredit",
    currency: "Mata uang",
    totalAmount: "Jumlah total",
    startMonth: "Bulan mulai (TTTT-BB)",
    installmentCount: "Cicilan (bulan)",
    autoPost: "Posting otomatis via cron harian",
    status: "Status",
    asOfMonth: "Per bulan (TTTT-BB)",
    dryRun: "Simulasi",
    installmentIndex: "#",
    periodMonth: "Bulan periode",
    postingDate: "Tanggal posting",
    amount: "Jumlah",
    journalEntryNumber: "Entri jurnal",
    lastError: "Kesalahan terakhir",
    postedAt: "Diposting pada",
    total: "Total",
    schedules: "Jadwal",
    installments: "Cicilan",
    processedCount: "Diproses",
    postedCount: "Terposting",
    previewCount: "Pratinjau",
    skippedCount: "Dilewati",
    failedCount: "Gagal",
    completedScheduleCount: "Jadwal selesai",
    items: "Item eksekusi",
  },
  placeholders: {
    name: "mis. Amortisasi asuransi tahunan",
    description: "Amortisasi bulanan asuransi dibayar di muka",
    evidenceReference: "mis. POL-2026-88 / Kontrak #4",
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
    invalidMonth: "Masukkan tahun-bulan yang valid dalam format TTTT-BB.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka yang mencakup tanggal posting cicilan ini.",
    scheduleNotFound: "Jadwal tidak ditemukan untuk perusahaan ini.",
  },
};
