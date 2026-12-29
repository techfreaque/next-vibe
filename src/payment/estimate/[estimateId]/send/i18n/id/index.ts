import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran",
  tags: { payment: "pembayaran", estimate: "penawaran" },
  post: {
    title: "Kirim penawaran atau catat pengiriman",
    titleShort: "Kirim penawaran",
    description:
      "Kirim penawaran ke pelanggan lewat email, atau catat bahwa Anda sudah mengirimnya sendiri.",
    form: {
      title: "Kirim penawaran",
      description:
        "Kirim penawaran ke pelanggan lewat email, atau catat bahwa Anda sudah mengirimnya sendiri.",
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
      title: "Penawaran terkirim",
      description: "Penawaran terkirim",
    },
  },
  estimateId: {
    label: "ID estimasi",
    description: "Estimasi yang akan ditandai",
  },
  widget: {
    markOnly: "Tandai terkirim, tanpa email",
    back: "Kembali",
    submit: "Kirim lewat email",
    sent: "Penawaran terkirim",
    sendNote:
      "Pelanggan menerima tautan untuk membaca penawaran dan menerima atau menolaknya secara online. Setelah itu penawaran tidak bisa diubah.",
  },
  share: {
    emailFailed:
      "Penawaran sudah ditandai terkirim, tetapi emailnya tidak terkirim. Salin tautannya dan kirim sendiri.",
    emailTo: "Kirim ke",
    viewUrl: "Tautan pelanggan",
    emailedTo: "Dikirim ke",
    emailed:
      "Penawaran dikirim ke {{email}} dengan tautan untuk menerima atau menolak secara online.",
    noEmail:
      "Tidak ada email yang dikirim. Salin tautannya jika pelanggan perlu menjawab online.",
    copyLink: "Salin tautan pelanggan",
    linkCopied: "Tautan disalin",
  },
  email: {
    subject: "Penawaran {{number}} dari {{company}}",
    text: "{{company}} mengirimkan penawaran {{number}} kepada Anda.\n\nBaca lalu terima atau tolak secara online:\n{{url}}",
  },
};
