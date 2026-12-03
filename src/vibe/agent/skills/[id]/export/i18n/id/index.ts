import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "skill",
  },
  get: {
    title: "Ekspor kartu karakter",
    titleShort: "Ekspor kartu",
    description:
      "Ekspor skill sebagai gambar Character Card V2 dalam format PNG (dengan metadata chara tertanam) dan file JSON. Impor ke SillyTavern, RisuAI, Chub, atau aplikasi lain yang mendukung format Tavern, atau simpan sebagai cadangan. Ini berlaku untuk skill Anda sendiri, skill publik komunitas, dan skill bawaan yang publik. Kartu mencantumkan nama kreator dan tautan ke halaman skill.",
    dynamicTitle: "Ekspor {{name}}",
    id: {
      label: "Skill",
      description: "Skill yang akan diekspor",
    },
    widget: {
      intro:
        "Simpan karakter sebagai file milik Anda. Character Card V2 tersedia dalam format PNG dan JSON untuk SillyTavern, RisuAI, dan Chub.",
      included:
        "Kartu memuat nama, prompt karakter lengkap, slogan, deskripsi, nama kreator, dan tautan ke halaman ini.",
      pngHint:
        "Kartu PNG berisi data karakter V2 yang tertanam. Langsung impor ke SillyTavern, RisuAI, atau Chub.",
      downloadPng: "Unduh kartu PNG",
      downloadJson: "Unduh JSON",
      copy: "Salin JSON",
      copied: "Tersalin",
    },
    card: {
      skillPage: "Halaman skill {{url}}",
    },
    response: {
      name: { content: "Nama" },
      fileName: { content: "Nama file JSON" },
      card: { content: "JSON kartu" },
      pngFileName: { content: "Nama file PNG" },
      pngBase64: { content: "PNG kartu (base64)" },
    },
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa ID skill.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengekspor skill ini.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak dapat mengekspor skill ini.",
      },
      notFound: {
        title: "Skill tidak ditemukan",
        description: "Skill ini tidak ada atau Anda tidak memiliki akses.",
      },
      server: {
        title: "Ekspor gagal",
        description: "Terjadi kesalahan saat membuat kartu. Coba lagi.",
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
        description: "Skill berubah saat diekspor. Coba lagi.",
      },
    },
    success: {
      title: "Kartu siap",
      description: "Unduh kartu PNG atau simpan atau salin JSON.",
    },
  },
};
