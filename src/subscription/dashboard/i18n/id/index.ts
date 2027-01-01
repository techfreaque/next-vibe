import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Semua langganan",
  },
  get: {
    title: "Ringkasan langganan",
    titleShort: "Dasbor",
    description: "Langganan aktif, akan berakhir, dan uji coba",
    period: "Periode",
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat langganan Anda",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat data ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat data langganan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan koneksi",
        description: "Periksa koneksi internet Anda",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Langganan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Sudah dimuat",
      description: "Data langganan berhasil dimuat",
    },
    response: {
      activeCount: "Langganan aktif saat ini",
      cancelingCount: "Langganan yang segera berakhir",
      trialCount: "Langganan uji coba",
      totalCount: "Total",
    },
  },
  widget: {
    renewalDiagnostics: "Perpanjangan dan pembayaran gagal",
    mySubscription: "Langganan saya",
    manage: "Kelola",
  },
  figures: {
    title: "Angka langganan",
    description:
      "Langganan aktif, yang akan dibatalkan, dan masa uji coba, sebagai angka untuk dasbor.",
    only: "Hanya angka ini",
    byStatus: "Langganan menurut status",
    byInterval: "Langganan berjalan menurut periode tagihan",
    interval: "Periode tagihan",
    status: "Status",
    count: "Langganan",
    canceledWithReason: "Pembatalan dengan alasan",
    cancelReasons: "Mengapa paket dibatalkan",
    cancelAnswers: "Jawaban setelah pembatalan",
    reason: "Alasan",
    plans: "Paket",
    followUps: "Jawaban lanjutan",
    words: "Dengan kata-kata mereka",
    canceledAt: "Dibatalkan",
    plan: "Paket",
    cancellations: "Pembatalan",
    cancelCostly: "Model yang dianggap terlalu mahal",
    paidPerAnswer: "Dibayar per jawaban",
    model: "Model",
  },
};
