import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Estimasi",
  tags: { payment: "pembayaran", estimate: "estimasi" },
  post: {
    title: "Tandai estimasi sudah dikirim",
    titleShort: "Tandai estimasi sudah dikirim",
    description: "Catat bahwa estimasi sudah dikirim ke pelanggan",
    form: {
      title: "Tandai estimasi sudah dikirim",
      description: "Catat bahwa estimasi sudah dikirim ke pelanggan",
    },
    response: { success: "Berhasil", message: "Pesan status" },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang penyebabnya belum diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Estimasi tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Status estimasi saat ini tidak mengizinkan tindakan ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Catat bahwa estimasi sudah dikirim ke pelanggan",
    },
  },
  estimateId: {
    label: "ID estimasi",
    description: "Estimasi yang akan ditandai",
  },
  widget: {
    back: "Kembali",
    submit: "Tandai sudah dikirim",
    sent: "Status estimasi diperbarui menjadi sudah dikirim ke pelanggan.",
    sendNote: "Konfirmasikan bahwa estimasi ini sudah Anda kirim ke pelanggan.",
  },
  share: {
    viewUrl: "Tautan pelanggan",
    emailedTo: "Dikirim ke",
    emailed:
      "Penawaran dikirim ke {{email}} dengan tautan untuk menerima atau menolak secara online.",
    noEmail:
      "Email pelanggan belum ada. Salin tautan dan kirim sendiri ke pelanggan.",
    copyLink: "Salin tautan pelanggan",
    linkCopied: "Tautan disalin",
  },
  email: {
    subject: "Penawaran {{number}} dari {{company}}",
    text: "{{company}} mengirimkan penawaran {{number}} kepada Anda.\n\nBaca lalu terima atau tolak secara online:\n{{url}}",
  },
};
