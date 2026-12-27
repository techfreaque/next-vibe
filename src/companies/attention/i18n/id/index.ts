import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Perlu ditangani",
  titleShort: "Tugas",
  description:
    "Pekerjaan yang masih terbuka di perusahaan Anda: faktur jatuh tempo, tagihan pemasok yang perlu disetujui, mutasi bank yang belum dibukukan, dan laporan pajak yang segera jatuh tempo.",
  tag: "tugas",
  companyId: {
    label: "Perusahaan",
    description: "Perusahaan yang pekerjaan terbukanya ditampilkan",
  },
  response: {
    items: "Item terbuka",
  },
  items: {
    failedPayments: "Pembayaran gagal hari ini",
    overdueInvoices: "Faktur pelanggan lewat jatuh tempo",
    billsToApprove: "Tagihan pemasok perlu disetujui",
    billsToPay: "Tagihan disetujui yang perlu dibayar",
    bankLinesToBook: "Mutasi bank belum dibukukan",
    documentsToReview: "Dokumen pemasok perlu diperiksa",
    mailBillsToReview: "Tagihan dari kotak surat perlu diperiksa",
    expenseReportsToApprove: "Laporan pengeluaran perlu disetujui",
    draftJournalEntries: "Draf jurnal",
    taxFilingsDue: "Laporan pajak jatuh tempo",
    unresolvedErrors: "Error belum diselesaikan",
    openSupportTickets: "Tiket dukungan menunggu balasan",
    subscriptionsCanceledToday: "Langganan dibatalkan hari ini",
  },
  widget: {
    review: "Tinjau",
    setup: "Langkah awal",
    start: "Mulai",
    setupSteps: {
      customer: "Tambahkan pelanggan",
      invoice: "Buat faktur pertama",
      bank: "Impor rekening koran",
    },
    performance: "Ringkasan usaha",
    performanceRows: {
      revenue: "Pendapatan",
      expenses: "Beban",
      profit: "Laba bersih",
    },
    forecast: "Jatuh tempo dalam beberapa minggu ke depan",
    through: "Sampai {{date}}",
    forecastRows: {
      incoming: "Faktur belum lunas",
      outgoing: "Tagihan disetujui",
      tax: "Pelaporan pajak berikutnya",
    },
    noneDue: "Tidak ada yang jatuh tempo",
    actions: {
      overdueInvoices: "Tinjau faktur",
      billsToApprove: "Tinjau tagihan",
      billsToPay: "Tinjau pembayaran",
      bankLinesToBook: "Mulai pencocokan",
      documentsToReview: "Tinjau dokumen",
      mailBillsToReview: "Tinjau tagihan",
      expenseReportsToApprove: "Tinjau laporan",
      draftJournalEntries: "Tinjau jurnal",
      taxFilingsDue: "Buka kalender",
      unresolvedErrors: "Tinjau galat",
      openSupportTickets: "Balas",
      subscriptionsCanceledToday: "Tinjau pembatalan",
      failedPayments: "Tinjau pembayaran",
    },
    empty: "Tidak ada yang perlu Anda tangani saat ini.",
    nextDue: "Jatuh tempo berikutnya {{date}}",
    open: "Buka",
    loading: "Memeriksa pekerjaan terbuka…",
    selectCompany: "Pilih perusahaan untuk melihat pekerjaan terbukanya.",
  },
  success: {
    title: "Pekerjaan terbuka dimuat",
    description: "Semua yang perlu perhatian",
  },
  errors: {
    unauthorized: { title: "Belum masuk", description: "Silakan masuk dulu" },
    validation: {
      title: "Input tidak valid",
      description: "Periksa perusahaan",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda bukan anggota perusahaan ini",
    },
    server: {
      title: "Kesalahan server",
      description: "Pekerjaan terbuka gagal dimuat",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan",
    },
    conflict: { title: "Konflik", description: "Konflik data" },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dihubungi",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan tidak ditemukan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
};
