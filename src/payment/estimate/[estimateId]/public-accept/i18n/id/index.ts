import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran",
  tags: {
    payment: "pembayaran",
    estimate: "penawaran",
  },
  post: {
    title: "Terima penawaran",
    titleShort: "Terima penawaran",
    description:
      "Terima penawaran dengan nama lengkap Anda. Ini berlaku sebagai pesanan.",
    response: {
      status: "Status",
      acceptedName: "Diterima oleh",
      acceptedAt: "Diterima pada",
      orderNumber: "Nomor pesanan",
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
      declined: "Penawaran ini sudah ditolak dan tidak bisa diterima lagi.",
      expired: "Penawaran ini sudah kedaluwarsa dan tidak bisa diterima lagi.",
    },
    success: {
      title: "Penawaran diterima",
      description: "Terima kasih. Pesanan Anda sudah dikonfirmasi.",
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
  name: {
    label: "Nama lengkap Anda",
    description: "Berlaku sebagai tanda tangan Anda pada penawaran ini",
    placeholder: "Budi Santoso",
  },
  confirmTerms: {
    label: "Saya menerima penawaran beserta syaratnya",
    description:
      "Dengan menerima, Anda memesan secara mengikat dengan harga yang tertera",
  },
  widget: {
    intro:
      "Ketik nama lengkap Anda sebagai tanda tangan. Dengan menerima, Anda memesan secara mengikat dengan harga yang tertera.",
    submit: "Terima dan pesan",
    cancel: "Kembali",
    doneTitle: "Penawaran diterima",
    doneBy: "Diterima oleh {{name}} pada {{date}}. Terima kasih.",
    doneDescription: "Terima kasih. Pesanan Anda sudah dikonfirmasi.",
    orderNumber: "Nomor pesanan: {{number}}",
  },
};
