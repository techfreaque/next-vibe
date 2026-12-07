import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran",
  tags: {
    payment: "pembayaran",
    estimate: "penawaran",
  },
  post: {
    title: "Tolak penawaran",
    titleShort: "Tolak penawaran",
    description: "Tolak penawaran dan beri tahu penjual alasannya",
    response: {
      status: "Status",
      declineReason: "Alasan",
      declinedAt: "Ditolak pada",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Tindakan ini perlu login",
      },
      validation: {
        title: "Periksa isian",
        description: "Beberapa kolom kosong atau tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Ada masalah di sistem kami. Coba lagi dalam satu menit",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi sesuatu yang tidak terduga",
      },
      network: {
        title: "Masalah koneksi",
        description: "Periksa koneksi internet lalu coba lagi",
      },
      forbidden: {
        title: "Tautan tidak valid",
        description:
          "Tautan penawaran ini salah atau tidak lengkap. Gunakan tautan dari email",
      },
      notFound: {
        title: "Penawaran tidak ditemukan",
        description: "Penawaran ini tidak ada atau belum dikirim",
      },
      conflict: {
        title: "Penawaran sudah dijawab",
        description: "Penawaran ini tidak bisa diubah lagi",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      accepted:
        "Penawaran ini sudah diterima. Hubungi penjual untuk mengubah pesanan.",
      expired: "Penawaran ini sudah kedaluwarsa. Tidak perlu ditolak.",
    },
    success: {
      title: "Penawaran ditolak",
      description: "Terima kasih atas kabarnya.",
    },
  },
  estimateId: {
    label: "Penawaran",
    description: "Penawaran yang dibuka tautan ini",
  },
  token: {
    label: "Kode akses",
    description: "Kode dari tautan di email penawaran",
  },
  reason: {
    label: "Mengapa Anda menolak?",
    description:
      "Alasan singkat membantu penjual memberi penawaran yang lebih cocok",
    placeholder: "Harga di atas anggaran kami",
  },
  widget: {
    intro:
      "Tulis alasannya secara singkat. Penjual langsung melihat jawaban Anda.",
    submit: "Tolak penawaran",
    cancel: "Kembali",
    doneTitle: "Penawaran ditolak",
    doneDescription:
      "Terima kasih atas kabarnya. Penjual bisa melihat alasan Anda.",
  },
};
