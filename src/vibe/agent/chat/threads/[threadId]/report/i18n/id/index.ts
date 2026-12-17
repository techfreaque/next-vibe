import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  message: {
    report: "Laporkan",
    actions: "Tindakan pesan",
    description: "Laporkan pesan ini kepada moderator.",
    alertSubject:
      "Sebuah pesan dilaporkan karena diduga memuat materi pelecehan seksual terhadap anak",
    alertBody: "Tinjau laporan di antrean moderasi percakapan.",
  },
  category: "Obrolan",
  tags: {
    moderation: "Moderasi",
  },
  post: {
    title: "Laporkan konten",
    titleShort: "Laporkan",
    description:
      "Laporkan postingan publik atau percakapan yang dibagikan. Jika cukup banyak orang melapor, konten akan disembunyikan hingga admin selesai memeriksanya.",
    reason: {
      label: "Alasan",
      description: "Apa masalahnya dengan konten ini?",
    },
    note: {
      label: "Rincian",
      description: "Opsional. Tambahkan konteks untuk pemeriksa.",
      placeholder: "Apa yang perlu diketahui pemeriksa?",
    },
    reasons: {
      spam: "Spam",
      illegal: "Konten ilegal",
      abuse: "Pelecehan",
      csamFlag: "Materi pelecehan seksual terhadap anak (CSAM)",
      other: "Lainnya",
    },
    messageId: {
      label: "ID pesan",
      description: "Pesan tertentu yang dilaporkan (opsional)",
    },
    errors: {
      validation: { title: "Kesalahan validasi", description: "Pilih alasan" },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Anda tidak dapat melaporkan konten ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak dapat melaporkan konten sendiri",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Konten ini sudah dihapus atau tidak tersedia",
      },
      server: {
        title: "Kesalahan server",
        description: "Laporan Anda gagal dikirim",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Sudah dilaporkan",
        description: "Anda sudah melaporkan konten ini",
      },
      rateLimited: {
        title: "Terlalu banyak laporan",
        description:
          "Anda mengirim terlalu banyak laporan dalam waktu singkat. Coba lagi nanti.",
      },
    },
    success: {
      title: "Laporan terkirim",
      description: "Terima kasih. Kami memeriksa setiap laporan.",
    },
    response: {
      reported: { content: "Dilaporkan" },
      reportCount: { content: "Jumlah laporan" },
      hidden: { content: "Disembunyikan" },
    },
    backButton: {
      label: "Kembali",
    },
    button: {
      submit: "Kirim laporan",
      loading: "Mengirim…",
    },
  },
};
