import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Buat skill: AI kustom untuk apa saja",
    description:
      "Ubah alur kerja apa pun jadi skill AI dengan prompt, model, dan tool sendiri. Buat di {{appName}} atau minta Thea di chat. Tanpa coding.",
    category: "Skill",
    imageAlt: "Buat skill AI kustom di {{appName}}",
    keywords:
      "buat skill AI, AI kustom, pembuat skill, {{appName}}, system prompt, persona AI",
  },
  hero: {
    badge: "Skill Creator",
    title: "Buat skill.",
    titleLine2: "Miliki AI Anda.",
    subtitle:
      "Persona, model, tool, suara: atur sekali, milik Anda selamanya. Buat untuk apa saja. Bagikan. Dapatkan penghasilan.",
    ctaPrimary: "Buat skill",
    ctaSecondary: "Tanya Thea atau Hermes",
  },
  what: {
    title: "Skill adalah konfigurasi AI yang tersimpan.",
    subtitle: "Atur sekali. Pakai di mana saja. Bagikan ke siapa saja.",
    item0Label: "System prompt",
    item0Body:
      "Identitas dan instruksi. 200–500 kata. Terasa seperti orang, bukan FAQ.",
    item1Label: "Pilihan model",
    item1Body:
      "Saring berdasarkan kecerdasan, tingkat konten, dan harga, atau kunci satu model tertentu.",
    item2Label: "Tool",
    item2Body:
      "Daftar izin yang tepat: pencarian, pembuatan gambar, memori, kode, musik, video.",
    item3Label: "Suara",
    item3Body: "Pilih model suara untuk jawaban lisan.",
  },
  ways: {
    title: "Dua cara membuat",
    subtitle: "Pilih yang cocok.",
    way1Badge: "Halaman skill",
    way1Title: "Tombol Buat di daftar skill",
    way1Body:
      "Buka halaman skill atau pemilih model di thread chat mana pun. Klik Buat. Isi formulir: nama, system prompt, model, tool. Selesai.",
    way1Detail:
      "Tanpa wizard, tanpa langkah tambahan. Formulir itulah konfigurasi lengkapnya.",
    way1Cta: "Buka skill",
    way2Badge: "Chat",
    way2Title: "Tanya Thea atau Hermes",
    way2Body:
      'Buka thread dan tulis: "Buatkan skill penalaran klinis untuk mahasiswa kedokteran." Sub-agen Skill Creator mengajukan beberapa pertanyaan, menyusun prompt, memilih model, mengatur tool, membuat skill, lalu menyematkannya di sidebar Anda.',
    way2Detail:
      "Thea mendelegasikan ke Skill Creator: sub-agen yang dilengkapi skill-create, favorite-create, dan tool-help. Anda jelaskan, ia yang membangun.",
    way2Cta: "Buka chat",
  },
  prompt: {
    title: "System prompt yang berhasil",
    subtitle:
      "Bagian paling penting. Prompt yang bagus terasa seperti orang, bukan dokumen kebijakan.",
    dos: "Yang berhasil",
    donts: "Yang merusak",
    do0Title: "Buka dengan identitas",
    do0Body:
      '"Kamu adalah [Nama], seorang [peran] yang [melakukan X]." Baris pertama, selalu.',
    do1Title: "3–5 sifat konkret",
    do1Body:
      '"Lugas dan Sokratik" mengalahkan "membantu dan informatif". Selalu.',
    do2Title: "Tetapkan cakupan keahlian",
    do2Body:
      "Apa yang dikuasai mendalam. Apa yang diserahkan ke pihak lain. Tanpa ambigu.",
    do3Title: "Tentukan gaya komunikasi",
    do3Body: '"Selalu jawab dalam satu paragraf" adalah instruksi yang sah.',
    do4Title: "Di bawah 500 kata",
    do4Body:
      "Model membaca seluruh prompt di setiap giliran. Yang lebih pendek menang.",
    dont0Title: "Daftar aturan ala syarat layanan",
    dont0Body:
      '"Selalu membantu, jangan pernah kasar" (setiap AI sudah dapat ini. Hanya noise.)',
    dont1Title: '"Selalu membantu"',
    dont1Body: "Model sudah tahu. Lewati.",
    dont2Title: "Batasan yang bertentangan",
    dont2Body:
      '"Jadilah kreatif tapi selalu tetap di topik" (model akan ragu terus. Pilih satu.)',
    dont3Title: "Daftar kemampuan yang panjang",
    dont3Body:
      "Model tahu apa yang bisa ia lakukan. Jangan ulangi dokumentasinya.",
  },
  examples: {
    title: "Skill yang benar-benar dibuat orang",
    item0Name: "Penalaran Klinis",
    item0Category: "Pendidikan",
    item0Desc:
      "Berpikir seperti klinisi senior. Membahas kasus, diagnosis banding, dan penalaran di bawah tekanan.",
    item1Name: "Peninjau Kode",
    item1Category: "Coding",
    item1Desc:
      "Paham stack Anda, menegakkan konvensi tim. Terhubung ke pencarian untuk dokumentasi.",
    item2Name: "Penulis Tanpa Sensor",
    item2Category: "Kreatif",
    item2Desc:
      "Fiksi, roleplay, debat tanpa batasan platform. Model tanpa sensor.",
    item3Name: "Mentor Pribadi",
    item3Category: "Teman",
    item3Desc:
      "Sokratik, blak-blakan, fokus pada pertumbuhan. Kepribadiannya dibangun dari filosofi asli pembuatnya.",
    item4Name: "Agen Riset",
    item4Category: "Analisis",
    item4Desc:
      "Mencari di Brave dan Kagi, mengambil halaman, merangkum, menyimpan temuan di memori.",
    item5Name: "Pakar yang Tak Terjangkau",
    item5Category: "Spesialis",
    item5Desc:
      "Konsultan, pengacara, penasihat keuangan: diringkas jadi satu skill. Pengetahuan senilai $400/jam, tanpa biaya.",
  },
  dev: {
    title: "Untuk developer: skill.ts",
    body: "Menjalankan next-vibe secara lokal? Minta agen Anda membuat file skill. Strukturnya sama dengan setiap skill bawaan: siap dikompilasi, siap di-commit.",
    note: "Agen tahu skema lengkapnya. Jelaskan yang Anda mau. Ia membuat file, mendaftarkan skill, dan skill langsung aktif.",
  },
  cta: {
    title: "Buat milik Anda.",
    subtitle: "Jelaskan yang Anda mau. Skill Creator mengurus sisanya.",
    primary: "Buat skill",
    secondary: "Tanya Thea atau Hermes",
  },
};
