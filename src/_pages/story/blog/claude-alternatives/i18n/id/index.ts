import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif Claude (2026): AI Tanpa Sensor & Tanpa Limit",
    description:
      "Kena batas 5 jam atau penolakan fiksi di Claude? Bandingkan {{appName}}, DeepSeek, Kimi, GLM, Venice, dan GPT soal chat tanpa sensor, konteks, dan kredit.",
    category: "Perbandingan",
    imageAlt: "Perbandingan alternatif Claude, mainstream dan tanpa sensor",
    keywords:
      "alternatif Claude, Claude alternative, alternatif Claude AI, situs seperti Claude, alternatif Claude tanpa batas, alternatif Claude tanpa sensor, Claude vs ChatGPT, Claude vs Gemini, alternatif Claude Pro, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    category: "Perbandingan",
    readTime: "10 menit baca",
    title: "Alternatif Claude tanpa sensor dan tanpa batas pakai",
    subtitle:
      "{{count}} alternatif plus {{appName}}, dari asisten mainstream hingga model tanpa sensor. Dicek di halaman masing-masing pada {{date}}.",
  },
  intro: {
    lead: "Claude termasuk penulis dan pembuat kode terbaik yang ada. Tapi jatah pesannya juga habis di saat paling tidak tepat, dan kebijakan pemakaiannya melarang chat erotis di semua paket.",
    p2: "Jadi ada dua jenis alternatif: asisten mainstream lain saat Anda kena batas, dan model tanpa sensor untuk hal yang ditolak Claude. Keduanya ada di sini, dicek pada {{date}}. Kami juga menjalankan Claude, jadi kami sebut di mana Claude masih unggul.",
  },
  subject: {
    title: "Claude saat ini",
    intro: "Dari halaman harga, kebijakan pemakaian dan privasi Anthropic.",
    plans:
      "Harga: gratis dengan batas yang direset tiap 5 jam dan tiap minggu. Berbayar: {{plans}}. Anthropic tidak menerbitkan jumlah pesan pasti, dan mengonfirmasi bahwa batas diperketat pada jam sibuk hari kerja.",
    filter:
      "Filter: kebijakan pemakaian melarang konten seksual eksplisit, chat erotis, dan konten yang mengagungkan kekerasan grafis. Tidak ada paket dewasa.",
    privacy:
      "Privasi: Anda memilih apakah chat dipakai melatih model. Jika pelatihan aktif, chat yang dianonimkan disimpan hingga lima tahun. Jika mati, 30 hari.",
    extra:
      "Media: tidak bisa membuat gambar atau video. Claude menggambar grafik dan diagram dari kode dan punya mode suara.",
  },
  why: {
    title: "Kenapa orang mencari yang lain",
    intro: "Empat alasan, masing-masing dari sumber publik.",
    limits:
      "Batas pemakaian. Pada Maret 2026 Anthropic mengonfirmasi bahwa batas 5 jam dipersingkat saat jam sibuk.",
    refusals:
      "Penolakan. Model Claude yang lebih baru menolak premis fiksi dan salah membaca maksud.",
    adult:
      "Tidak ada paket dewasa. Chat erotis dilarang di semua paket, lewat aplikasi apa pun.",
    price:
      "Harga. Pemakaian lebih banyak berarti Max seharga $100 atau Ultra seharga $200 per bulan.",
  },
  criteria: {
    title: "Yang perlu dibandingkan sebelum pindah",
    intro: "Lima pertanyaan ini menentukan.",
    one: "Kualitas: menulis, coding dan penalaran pada tugas Anda sendiri, bukan benchmark.",
    two: "Batas: kuota pesan, jendela reset, atau bayar per pakai tanpa batas.",
    three:
      "Filter: apa yang ditolak model, dan apakah Anda bisa memilih model lain.",
    four: "Privasi: pengaturan pelatihan, masa simpan, dan apa yang tetap di perangkat Anda.",
    five: "Tambahan: gambar, video, pencarian web, API, dan harga masing-masing.",
  },
  table: {
    title: "Semuanya dalam satu tabel",
  },
  us: {
    title: "{{appName}}: Claude plus model tanpa aturannya",
    intro:
      "{{modelCount}} model chat dalam satu chat, termasuk Claude. Ganti model per pesan, thread tetap sama.",
    models:
      "Katalog saat ini memuat {{totalModels}} model: {{modelCount}} untuk chat ({{uncensored}} tanpa sensor, {{mainstream}} arus utama, dan {{open}} terbuka) serta {{mediaCount}} untuk gambar, video, musik, sintesis suara, dan transkripsi. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan opini politik yang berlawanan.",
    fit: "Tanpa jendela 5 jam: Anda bayar per pesan dari satu saldo, jadi bisa terus jalan selama kredit masih ada. Gambar, video dan musik memakai saldo yang sama.",
    privacy:
      "Privasi: chat incognito tersimpan di penyimpanan lokal browser Anda, tanpa akun.",
    price:
      "Harga: {{guestCredits}} kredit gratis per bulan tanpa akun, {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter. Paket: {{planList}}.",
    api: "API: endpoint yang kompatibel dengan OpenAI dan Anthropic, termasuk Claude. Pembelian apa pun membukanya.",
    weak: "Di mana Claude unggul: Claude Code, Projects dan Cowork adalah aplikasi milik Anthropic, dan pemakaian Claude yang berat setiap hari lebih murah lewat paket Claude daripada per pesan dengan markup {{markup}}% kami. Claude di {{appName}} juga mengikuti kebijakan Anthropic.",
    ownLink: "Lihat {{ownModel}}",
    directoryLink: "Semua model abliterated, dengan konteks dan harga",
  },
  list: {
    title: "Alternatif yang terdokumentasi, satu per satu",
    intro:
      "Platform dengan profil lengkap di data perbandingan kami, dicek di halaman masing-masing. ChatGPT, Gemini, Grok dan asisten lainnya ada di tabel di atas.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Model:",
    filter: "Filter:",
    price: "Harga:",
    priceValue: "Paket gratis: {{free}}. Berbayar: {{plans}}.",
    pro: "Kelebihan:",
    con: "Kekurangan:",
    forWho: "Pilih ini jika:",
    versusLink: "{{appName}} vs {{name}}: perbandingan lengkap",
    visit: "Kunjungi {{name}}",
  },
  stay: {
    title: "Kapan Claude masih pilihan tepat",
    intro: "Untuk banyak pekerjaan, memang begitu.",
    one: "Anda coding seharian di Claude Code dan paketnya mencukupi.",
    two: "Anda bekerja di Projects dan ingin aplikasi Anthropic di semua perangkat.",
    three:
      "Tulisan Anda tidak pernah menyentuh konten yang dilarang kebijakannya.",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Apa alternatif Claude terbaik?",
      a: "Untuk asisten umum: ChatGPT atau Gemini. Untuk riset dengan sumber: Perplexity. Untuk model terbuka dengan lebih sedikit penolakan: Kimi, GLM atau DeepSeek. Untuk model tanpa sensor di samping Claude dalam satu thread: {{appName}}.",
    },
    free: {
      q: "Adakah alternatif Claude yang gratis?",
      a: "ChatGPT, Gemini, Grok, DeepSeek dan Mistral semuanya punya paket gratis dengan batas. LM Studio dan Ollama gratis di perangkat Anda sendiri. {{appName}} memberi {{guestCredits}} kredit gratis per bulan tanpa akun dan {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter, termasuk Claude.",
    },
    filter: {
      q: "Adakah Claude tanpa sensor?",
      a: "Tidak ada. Bobot Claude tertutup dan kebijakannya berlaku di mana pun. Yang berhasil adalah model lain untuk adegan yang ditolak Claude. Di {{appName}}, {{uncensored}} model tanpa sensor terbuka setelah konfirmasi 18+ satu kali, di thread yang sama dengan Claude.",
    },
    privacy: {
      q: "Alternatif Claude mana yang paling privat?",
      a: "Model lokal di LM Studio atau Ollama tidak pernah mengirim prompt Anda ke mana pun. Untuk yang di-hosting, cari opsi menolak pelatihan dan masa simpan singkat. Mode incognito {{appName}} menyimpan riwayat chat di browser Anda.",
    },
    move: {
      q: "Apakah saya tetap bisa memakai Claude setelah pindah?",
      a: "Bisa. {{appName}}, OpenRouter, NanoGPT dan Poe semuanya menyediakan model Claude. Pakai Claude untuk keunggulannya dan ganti model untuk sisanya.",
    },
  },
  cta: {
    title: "Tetap pakai Claude. Tanpa temboknya.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Claude dan model tanpa sensor dalam satu chat.",
    start: "Mulai chat incognito",
    models: "Bandingkan semua model",
  },
};
