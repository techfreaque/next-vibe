import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const items = {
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
};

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
  items,
  itemsFew: items,
  itemsOne: items,
  widget: {
    empty: "Tidak ada yang perlu Anda tangani saat ini.",
    nextDue: "Jatuh tempo berikutnya {{date}}",
    overdueSince: "Lewat jatuh tempo sejak {{date}}",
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
