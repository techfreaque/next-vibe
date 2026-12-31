import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "Skill",
  },
  enums: {
    visibility: {
      private: "Pribadi",
      unlisted: "Tidak tercantum",
      public: "Publik",
    },
  },
  post: {
    title: "Impor kartu karakter",
    titleShort: "Impor kartu",
    description:
      "Impor kartu karakter (V1, V2, atau V3) dari SillyTavern, Chub, RisuAI, atau aplikasi lain yang mendukung format Tavern. Gunakan file .json, kartu .png yang memuat data, atau teks JSON dari kartu. Nama, deskripsi, kepribadian, skenario, pesan pertama, contoh dialog, instruksi kartu, dan tag dipakai untuk membuat karakter milik Anda. Gambar pada kartu PNG menjadi avatar. Isi kartu tidak akan dijalankan. Jika kartu yang sama diimpor lagi, karakter yang sudah ada akan dibuka.",
    intro:
      "Pindahkan karakter Anda ke sini. Seret file kartu hasil ekspor dari SillyTavern, Chub, atau RisuAI.",
    supported: "Kartu V1, V2, dan V3. JSON atau PNG, hingga 10 MB.",
    mapping: {
      title: "Data yang ikut diimpor",
      fields:
        "Nama, deskripsi, kepribadian, skenario, pesan pertama, contoh dialog, instruksi kartu, tag, dan pembuat.",
      avatar: "Gambar pada kartu PNG menjadi avatar.",
      safe: "Lorebook dan skrip dilewati. Isi kartu tidak akan dijalankan.",
    },
    card: {
      label: "File kartu",
      description: "Kartu karakter dalam format .json atau .png",
      validation: {
        required: "Pilih file kartu.",
        tooLarge: "Ukuran file kartu melebihi 10 MB.",
      },
    },
    visibility: {
      label: "Visibilitas",
      description:
        "Pribadi hanya untuk Anda. Karakter yang tidak tercantum tidak muncul di daftar publik. Karakter publik tercantum dan bisa dilihat semua orang.",
    },
    response: {
      id: { content: "ID karakter" },
      name: { content: "Nama" },
      platform: { content: "Sumber" },
      creatorName: { content: "Pembuat kartu" },
      sourceUrl: { content: "Tautan sumber" },
      avatarUrl: { content: "Avatar" },
      alreadyImported: { content: "Sudah diimpor" },
      importedFields: { content: "Diimpor" },
    },
    fields: {
      name: "nama",
      avatar: "avatar",
      greeting: "pesan pertama",
      description: "deskripsi",
      definition: "kepribadian dan skenario",
      tags: "tag",
    },
    result: {
      imported: "{{name}} sudah siap.",
      alreadyImported:
        "Anda sudah pernah mengimpor {{name}}. Membuka salinan Anda.",
      fieldsList: "Diimpor: {{fields}}",
      openSkill: "Buka karakter",
      importAnother: "Impor kartu lain",
    },
    errors: {
      validation: {
        title: "Kartu tidak valid",
        description: "Pilih file kartu karakter (.json atau .png).",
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
        title: "Tidak diizinkan",
        description: "Akun Anda tidak dapat mengimpor karakter.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Kartu tidak ditemukan.",
      },
      server: {
        title: "Impor gagal",
        description: "Terjadi kesalahan saat mengimpor. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan.",
      },
      conflict: {
        title: "Impor sedang berjalan",
        description: "Kartu ini sedang diimpor.",
      },
      invalidCard:
        "File ini bukan kartu karakter. Gunakan file .json atau .png yang diekspor dari SillyTavern, Chub, atau RisuAI.",
      noCardInPng:
        "PNG ini tidak memuat data kartu. Aplikasi foto, aplikasi chat, dan tangkapan layar menghapusnya. Unduh kartu aslinya lalu pilih dari file Anda, atau gunakan file .json.",
      rateLimited:
        "Terlalu banyak impor. Tunggu {{seconds}} detik, lalu coba lagi.",
    },
    success: {
      title: "Karakter diimpor",
      description: "Karakter Anda siap diajak chat.",
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Impor kartu",
      loadingText: "Mengimpor...",
    },
  },
};
