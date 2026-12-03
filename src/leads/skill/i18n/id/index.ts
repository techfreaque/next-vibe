import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prospek",
  tags: {
    leads: "Prospek",
    skill: "Skill",
  },

  patch: {
    title: "Atribusikan skill",
    titleShort: "Atribusi skill",
    description:
      "Catat skill yang mendatangkan prospek ini (atribusi sentuhan pertama)",
    skillId: {
      label: "Skill",
      description: "Pilih skill komunitas yang dipublikasikan.",
    },
    errors: {
      validation: {
        title: "Pilih skill",
        description: "Pilih skill komunitas yang sudah dipublikasikan.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau. Coba lagi.",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Masuk untuk memperbarui data ini.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui prospek ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Prospek tidak ditemukan.",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan.",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik.",
      },
    },
    success: {
      title: "Skill diatribusikan",
      description: "Skill berhasil dicatat untuk prospek ini.",
    },
    skipped: {
      title: "Tidak dicatat",
      description:
        "Skill pertama pengunjung tetap dipertahankan. Mulai sesi baru jika perlu memverifikasi skill lain.",
    },
    submit: "Atribusikan skill",
  },
};
