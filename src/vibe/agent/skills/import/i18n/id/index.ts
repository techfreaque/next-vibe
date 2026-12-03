import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "Skill",
  },
  enums: {
    platform: {
      characterAi: "Character.AI",
      talkie: "Talkie",
      characterCard: "Kartu karakter",
    },
    visibility: {
      private: "Privat",
      unlisted: "Tidak terdaftar",
      public: "Publik",
    },
  },
  post: {
    title: "Impor karakter dari tautan",
    titleShort: "Impor dari tautan",
    description:
      "Impor karakter dari tautan publik Character.AI (character.ai, c.ai) atau Talkie (talkie-ai.com). Nama, avatar, sapaan, deskripsi, definisi, dan tag disalin ke karakter baru milik Anda. Salinan menyertakan nama kreator asli dan tautan ke sumber. Jika tautan yang sama diimpor lagi, karakter yang sudah ada akan dibuka.",
    dynamicTitle: "Impor: {{url}}",
    intro:
      "Tempel tautan karakter publik. Informasi yang tampil untuk umum akan disalin, dengan mencantumkan kreator aslinya.",
    supported: "Mendukung Character.AI dan Talkie.",
    url: {
      label: "Tautan karakter",
      description: "Tautan publik ke halaman karakter",
      placeholder: "https://character.ai/character/...",
      validation: {
        invalid: "Tempel tautan lengkap yang diawali https://",
      },
    },
    visibility: {
      label: "Visibilitas",
      description:
        "Privat: hanya Anda yang bisa melihat. Tidak terdaftar: tidak muncul di daftar publik. Publik: tampil untuk semua orang.",
    },
    response: {
      id: { content: "ID karakter" },
      name: { content: "Nama" },
      platform: { content: "Sumber" },
      creatorName: { content: "Kreator asli" },
      sourceUrl: { content: "Tautan sumber" },
      avatarUrl: { content: "Avatar" },
      alreadyImported: { content: "Sudah pernah diimpor" },
      importedFields: { content: "Diimpor" },
    },
    fields: {
      name: "nama",
      avatar: "avatar",
      greeting: "sapaan",
      description: "deskripsi",
      definition: "definisi",
      tags: "tag",
    },
    result: {
      imported: "{{name}} siap diajak chat.",
      alreadyImported: "{{name}} sudah pernah diimpor. Membuka salinan Anda.",
      credit: "Karya asli {{creator}} di {{platform}}",
      creditUnknown: "Diimpor dari {{platform}}",
      cardCredit: "Kartu karya {{creator}}",
      cardCreditUnknown: "Diimpor dari kartu karakter",
      fieldsList: "Yang diimpor: {{fields}}",
      openSkill: "Buka karakter",
      importAnother: "Impor karakter lain",
    },
    errors: {
      validation: {
        title: "Tautan tidak valid",
        description: "Tempel tautan lengkap ke karakter publik.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengimpor karakter.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akun Anda tidak bisa mengimpor karakter.",
      },
      notFound: {
        title: "Karakter tidak ditemukan",
        description:
          "Halaman ini tidak menampilkan data karakter secara publik. Karakternya mungkin privat atau sudah dihapus, atau Anda perlu masuk.",
      },
      server: {
        title: "Impor gagal",
        description: "Terjadi kesalahan saat mengimpor. Coba lagi.",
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
        title: "Sudah pernah diimpor",
        description: "Anda sudah mengimpor karakter ini.",
      },
      unsupported:
        "Tautan tidak didukung. Tempel tautan karakter dari Character.AI (character.ai, c.ai) atau Talkie (talkie-ai.com).",
      blocked:
        "{{platform}} memblokir permintaan. Coba lagi beberapa menit lagi atau buat karakter secara manual.",
      noPublicData:
        "{{platform}} tidak menampilkan data karakter ini secara publik. Karakternya mungkin privat atau sudah dihapus, atau Anda perlu masuk.",
      rateLimited:
        "Terlalu banyak impor. Tunggu {{seconds}} detik, lalu coba lagi.",
      notConfigured:
        "Untuk membuka halaman {{platform}}, server memerlukan pengambil halaman yang belum dikonfigurasi.",
    },
    success: {
      title: "Karakter berhasil diimpor",
      description: "Salinan Anda siap diajak chat.",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Impor",
      loadingText: "Mengimpor…",
    },
  },
};
