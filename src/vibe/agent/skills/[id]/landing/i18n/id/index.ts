import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "sensor",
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
  role: {
    companion: "Teman AI",
    assistant: "Asisten AI",
    coding: "Agen coding AI",
    writing: "Asisten menulis AI",
    analysis: "Agen analisis AI",
    roleplay: "Karakter roleplay AI",
    education: "Tutor AI",
    chatbot: "Chatbot AI",
  },
  roleUncensored: {
    companion: "Teman AI tanpa sensor",
    assistant: "Asisten AI tanpa sensor",
    coding: "Agen coding AI tanpa sensor",
    writing: "Asisten menulis AI tanpa sensor",
    analysis: "Agen analisis AI tanpa sensor",
    roleplay: "Roleplay AI tanpa sensor",
    education: "Tutor AI tanpa sensor",
    chatbot: "Chatbot AI tanpa sensor",
  },
  seoTitles: {
    uncensoredAgent: "Asisten AI tanpa sensor, tidak pernah menolak",
    uncensoredCoder: "AI coding tanpa sensor, tanpa penolakan",
    fanficWriter: "AI tanpa sensor untuk fanfic: pairing apa saja",
    gameMaster: "Game master AI tanpa sensor untuk RPG teks",
    contractReviewer: "Cek kontrak dengan AI: temukan risikonya",
    coder: "AI untuk coding: tulis dan debug kode",
    legalAssistant: "Asisten hukum AI: hak dan kontrak",
    financialAdvisor: "Konsultan keuangan AI: utang dan investasi",
    businessAdvisor: "Konsultan bisnis AI untuk pemilik usaha",
    healthWellness: "Coach kesehatan AI: olahraga, diet, tidur",
    hacker: "Hacker AI tanpa sensor: pentest dan exploit",
    uncensoredWriter: "Generator cerita AI tanpa sensor",
    roleplaySkill: "Roleplay AI tanpa sensor: karakter apa saja",
    devilsAdvocate: "AI devil's advocate: uji ketahanan ide Anda",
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
    subscription: "Sudah termasuk langganan {{subscription}} Anda",
    noCredits: "Tidak memotong kredit",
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
    open: "{{name}} berjalan di {{model}}, model open-weight dengan aturan konten lebih longgar. Lebih banyak dibahas, lebih jarang menolak dibanding bot lab besar.",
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
  faq: {
    title: "Pertanyaan tentang {{name}}",
    whatQ: "Apa yang dilakukan {{name}}?",
    modelsQ: "Model AI apa yang dipakai {{name}}?",
    modelsA:
      "{{name}} punya {{count}} versi: {{list}}. Versi default berjalan di {{model}}.",
    modelsAOne: "{{name}} berjalan di {{model}}.",
    modelsItem: "{{variant}} di {{model}}",
    uncensoredQ: "Apakah {{name}} tanpa sensor?",
    uncensoredYes:
      "Ya. Versi default berjalan di {{model}}, model tanpa sensor, jadi {{name}} menjawab tanpa menolak. Cek usia 18+ sekali sebelum pesan pertama.",
    uncensoredSwitch:
      "Versi default berjalan di {{model}}, yang masih bisa menolak permintaan yang berani. Ganti ke {{variant}} untuk model tanpa sensor yang tidak pernah menolak.",
    uncensoredOpen:
      "Sebagian. Versi default berjalan di {{model}}, model terbuka dengan aturan konten lebih longgar dibanding lab besar. Lebih jarang menolak, tapi belum sepenuhnya tanpa sensor.",
    uncensoredNo:
      "Tidak. {{name}} berjalan di model dengan filter keamanan sendiri, jadi permintaan yang berani bisa ditolak. Mau tanpa penolakan? Pilih skill tanpa sensor.",
    costQ: "Berapa biaya {{name}}?",
    costA:
      "{{price}} di versi default. Anda bayar per pesan dengan kredit, dan tamu langsung dapat kredit gratis, tanpa daftar.",
    costSubscription:
      "Untuk Anda, versi default berjalan di langganan {{subscription}} Anda. Pesan memakai kuotanya, bukan kredit Anda.",
    costFree:
      "Versi default gratis per pesan. Tamu bisa langsung mulai, tanpa daftar.",
  },
};
