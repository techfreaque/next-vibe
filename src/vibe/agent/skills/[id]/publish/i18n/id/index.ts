import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "skill",
  },
  enums: {
    skillStatus: {
      draft: "Draf",
      published: "Terbit",
      unlisted: "Hanya lewat tautan",
    },
  },
  patch: {
    title: "Terbitkan skill",
    titleShort: "Terbitkan skill",
    description:
      "Terbitkan skill kustom atau tarik kembali. Status PUBLISHED menampilkannya di toko komunitas.",
    dynamicTitle: "Terbitkan: {{name}}",
    status: {
      label: "Status",
      description:
        "Gunakan PUBLISHED agar tampil di toko, DRAFT untuk menyembunyikannya, atau UNLISTED agar hanya bisa diakses lewat tautan.",
    },
    changeNote: {
      label: "Catatan perubahan",
      description: "Catatan opsional tentang perubahan pada versi ini.",
      placeholder: "Mis. instruksi di prompt sistem diperjelas",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menerbitkan skill",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda hanya bisa menerbitkan skill buatan sendiri",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Skill tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat menerbitkan skill",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
    },
    success: {
      title: "Skill sudah terbit",
      description: "Skill Anda kini tampil di toko komunitas",
    },
    response: {
      status: { content: "Status" },
      publishedAt: { content: "Diterbitkan pada" },
    },
    backButton: {
      label: "Kembali",
    },
    button: {
      submit: "Simpan status",
      loading: "Menyimpan…",
    },
  },
};
