import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: {{tagline}} | {{appName}}",
    titlePlain: "{{name}} | {{appName}}",
    category: "Skill AI",
    keywords: "skill AI, {{name}}, {{appName}}, chat AI tanpa sensor",
    descriptionSuffix:
      "Chat dengan {{name}} di browser lewat {{appName}}, kredit gratis, tanpa daftar.",
    descriptionSuffixShort:
      "Coba {{name}} di {{appName}} dengan kredit gratis.",
    descriptionFallback:
      "Chat dengan {{name}}, skill AI kustom di {{appName}}. Pilih model mainstream atau tanpa sensor, lalu mulai di browser dengan kredit gratis.",
  },
  breadcrumb: {
    skills: "Skill",
  },
  hero: {
    tryGeneric: "Coba skill ini",
  },
  publishedBy: "Diterbitkan oleh {{name}}",
  madeBy: "Oleh {{name}}",
  startChat: "Mulai chat",
  chatWith: "Chat dengan {{name}}",
  guest: "Tanpa daftar",
  chatModel: "Model chat",
  facts: {
    runsOn: "Berjalan di",
    content: "Konten",
    perMessage: "Per pesan",
    versions: "Versi",
    goodAt: "Unggul di",
    keepInMind: "Perlu diingat",
  },
  prompts: {
    intro:
      "Setiap pilihan membuka chat dengan {{name}}, sudah terisi dan siap dikirim.",
    start: "Mulai dengan salah satu ini",
  },
  story: {
    title: "Tentang {{name}}",
  },
  model: {
    credits: "{{cost}} kredit",
    creditsAbout: "~{{cost}} kredit",
    fixedPrice: "{{cost}} kredit per pesan",
    estimatedPrice: "Sekitar {{cost}} kredit per pesan",
    free: "Gratis per pesan",
    perMessageHint:
      "Pesan biasa: {{input}} token masuk, {{output}} keluar. Tergantung panjangnya.",
    perMessageWithImageHint:
      "Pesan biasa: {{input}} token masuk, {{output}} keluar, satu gambar. Tergantung panjangnya.",
  },
  actions: {
    shareEarn: "Bagikan & dapatkan",
    addToSkills: "Tambahkan ke skill saya",
    added: "Ditambahkan ke skill Anda",
    addFailed: "Gagal menambahkan. Coba lagi",
  },
  tier: {
    mainstream:
      "{{name}} berjalan di {{model}}, model dari lab besar dengan filter keamanannya sendiri. Permintaan yang berani bisa ditolak.",
    open: "{{name}} berjalan di {{model}}, model open-weight dengan filter lebih ringan. Lebih banyak dibahas, lebih jarang menolak dibanding bot lab besar.",
    uncensored:
      "{{name}} berjalan di {{model}}, model tanpa sensor tanpa topik terlarang. Cek usia 18+ sekali sebelum pesan pertama.",
    ownWorldview:
      "{{model}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream. {{name}} memberi pandangan politik yang berlawanan dengan arus utama. Cek usia 18+ sekali sebelum pesan pertama.",
    abliterated:
      "{{model}} adalah model mainstream yang refleks menolaknya sudah dihapus. {{name}} menjawab, bukan menceramahi. Cek usia 18+ sekali sebelum pesan pertama.",
    fineTuned:
      "{{model}} di-fine-tune agar tidak menolak seperti biasanya. {{name}} menjawab saat bot mainstream mengelak. Cek usia 18+ sekali sebelum pesan pertama.",
  },
  share: {
    text: "Kenal seseorang yang bakal suka {{name}}? Bagikan tautannya dan dapatkan bagian dari pengeluaran mereka.",
  },
  related: {
    similar: "Skill serupa",
    moreFrom: "Lainnya dari {{name}}",
  },
};
