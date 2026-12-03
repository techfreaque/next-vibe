import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "skill",
  },
  post: {
    title: "Laporkan skill",
    titleShort: "Laporkan skill",
    description:
      "Laporkan skill komunitas untuk moderasi. Idempoten, satu laporan per pengguna untuk setiap skill.",
    dynamicTitle: "Laporkan: {{name}}",
    reason: {
      label: "Alasan",
      description: "Mengapa Anda melaporkan skill ini?",
      placeholder: "Jelaskan masalahnya...",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Masukkan alasan laporan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Masuk terlebih dahulu untuk mengirim laporan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak dapat melaporkan skill ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Skill tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat mengirim laporan Anda",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Sudah dilaporkan",
        description: "Anda sudah pernah melaporkan skill ini",
      },
    },
    success: {
      title: "Laporan terkirim",
      description: "Terima kasih telah membantu menjaga keamanan komunitas",
    },
    response: {
      reported: { content: "Dilaporkan" },
      reportCount: { content: "Jumlah laporan" },
    },
    backButton: {
      label: "Kembali",
    },
    button: {
      submit: "Kirim laporan",
      loading: "Mengirim...",
    },
  },
};
