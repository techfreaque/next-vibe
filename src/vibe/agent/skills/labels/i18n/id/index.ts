import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    category: {
      companion: "Teman ngobrol",
      assistant: "Asisten",
      coding: "Pemrograman",
      creative: "Kreatif",
      writing: "Menulis",
      analysis: "Analisis",
      roleplay: "Roleplay",
      education: "Edukasi",
      controversial: "Kontroversial",
      background: "Latar belakang",
      custom: "Kustom",
    },
    source: {
      all: "Semua",
      builtIn: "Bawaan",
      my: "Milik saya",
      community: "Komunitas",
    },
    ownershipType: {
      system: "Skill bawaan",
      user: "Dibuat oleh Anda",
      public: "Dari komunitas",
    },
    voice: {
      male: "Suara pria",
      female: "Suara wanita",
    },
    mode: {
      auto: "Otomatis",
      manual: "Manual",
    },
    selectionType: {
      skillBased: "Berdasarkan skill",
      manual: "Model tertentu",
      filters: "Kriteria filter",
    },
    intelligence: {
      quick: "Cepat",
      smart: "Cerdas & hemat",
      brilliant: "Brilian",
    },
    price: {
      cheap: "Hemat",
      standard: "Standar",
      premium: "Premium",
    },
    content: {
      mainstream: "Arus utama",
      open: "Terbuka",
      uncensored: "Tanpa sensor",
    },
    skillType: {
      persona: "Persona",
      specialist: "Spesialis",
      toolBundle: "Paket alat",
    },
    skillStatus: {
      draft: "Draf",
      published: "Dipublikasikan",
      unlisted: "Tidak tercantum",
    },
    trustLevel: {
      community: "Komunitas",
      verified: "Terverifikasi",
    },
    voteDirection: {
      up: "Upvote",
      down: "Downvote",
    },
  },
  modelSelection: {
    sort: {
      intelligence: "Kecerdasan",
      price: "Harga",
      content: "Konten",
    },
    sortDirection: {
      asc: "Naik",
      desc: "Turun",
    },
  },
};
