import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chatbot AI Tanpa Bias (2026): Bandingkan Model Bebas",
    description:
      "Mencari chatbot AI yang tidak bias? Bandingkan di {{appName}} bagaimana model mainstream, abliterated, dan UncensoredLM menjawab pertanyaan yang sama persis.",
    category: "Panduan",
    imageAlt: "Timbangan yang menimbang jawaban beberapa chatbot AI",
    keywords:
      "chatbot AI tanpa bias, AI tanpa bias politik, AI netral politik, AI netral, apakah ChatGPT bias, bias politik chatbot AI, chatbot AI konservatif, AI dengan pandangan berlawanan, AI politik tanpa sensor, tanya AI dua sisi, unbiased AI chatbot, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Panduan",
    readTime: "7 menit baca",
    title: "Chatbot AI tanpa bias itu tidak ada. Tanya beberapa sekaligus.",
    subtitle:
      "Kenapa setiap model condong, bagaimana {{count}} model membingkai pertanyaan yang sama secara berbeda, dan metode empat langkah untuk mendengar semua sisi dalam satu chat.",
  },
  intro: {
    lead: "Setiap chatbot mengaku seimbang. Lalu ia menjawab pertanyaan satu pihak dan menceramahi pihak lain. Anda menyadarinya. Semua orang menyadarinya. Kebanyakan lalu menyimpulkan mereka butuh satu AI yang benar-benar netral.",
    p2: "AI itu tidak ada. Yang ada: model dengan bingkai berbeda, berdampingan. Di {{appName}} Anda bisa mengajukan pertanyaan yang sama ke model arus utama, model abliterated, dan model dengan pandangan politik yang berlawanan, dalam satu chat, lalu menilai sendiri.",
  },
  neutral: {
    title: "Kenapa tidak ada AI yang netral",
    intro: "Bias bukan bug yang lupa diperbaiki. Ia tertanam lewat tiga cara.",
    data: "Data pelatihan: model belajar dari apa yang ditulis, diterbitkan, dan disimpan online. Apa yang dikecualikan atau dihapus membentuknya sama kuatnya dengan apa yang dimasukkan.",
    tuning:
      "Umpan balik manusia: setelah pelatihan, orang menilai jawaban dan model belajar menyenangkan mereka. Penilaian mereka tentang apa yang terdengar wajar menjadi milik model.",
    rules:
      "Aturan penolakan: seseorang memutuskan pertanyaan mana yang berbahaya. Itu soal penilaian, dan dampaknya lebih keras pada sebagian topik dibanding yang lain.",
    sourcesIntro: "Bahkan lab dan peneliti mengakuinya:",
    sources: {
      openai: "OpenAI: mendefinisikan dan mengevaluasi bias politik pada LLM",
      paper: "Makalah riset: netralitas politik pada AI itu mustahil",
    },
    callout:
      "Solusinya bukan model yang sempurna. Solusinya lebih dari satu model, dan Anda sebagai hakimnya.",
  },
  frames: {
    title: "Empat bingkai, satu pertanyaan",
    intro:
      "Model condong ke arah berbeda. Ketahui bingkai mana yang sedang Anda baca.",
    mainstream:
      "Model arus utama: asisten dari lab-lab besar. Cakap dan hati-hati, dibentuk oleh aturan keamanan lab-nya. Pada topik yang diperdebatkan, mereka berkelit atau menolak.",
    abliterated:
      "Model abliterated: model arus utama atau terbuka yang sedikit diubah agar berhenti menghindari pertanyaan. Semua dijawab, tapi dari pelatihan dan cara pandang yang sama dengan model dasarnya.",
    own: "{{ownModel}}: dilatih dengan buku dan dokumen yang dilarang di internet arus utama, sehingga menghasilkan model dengan pandangan politik yang berlawanan. Sisi lain dari perdebatan, dikatakan terus terang.",
    gab: "{{gabModel}}: Gab menyebutnya dibangun di atas nilai-nilai Kristen dan prinsip konservatif. Kecondongan yang dinyatakan terbuka, lebih dari yang ditawarkan kebanyakan model.",
    kindsLink: "Beda model abliterated dan model tanpa sensor",
  },
  lineup: {
    title: "{{count}} model, {{count}} bingkai",
    intro:
      "Jajaran untuk pertanyaan yang diperdebatkan: model andalan arus utama, satu model andalan abliterated, model kontra, dan satu yang terang-terangan condong. Konteks dan harga dibaca langsung dari registri kami.",
    footnote:
      "Per pesan berarti satu pertukaran acuan di rute termurah. Model tanpa sensor meminta konfirmasi 18+ satu kali.",
  },
  table: {
    model: "Model",
    context: "Konteks",
    price: "Per pesan",
    chat: "Coba",
    chatLink: "Tanya {{model}}",
  },
  method: {
    title: "Dengar semua sisi dalam empat langkah",
    intro: "Satu chat. Beberapa kali ganti model. Penilaian Anda sendiri.",
    ask: {
      title: "Ajukan pertanyaan Anda yang sebenarnya",
      body: "Bukan versi yang diperhalus. Tanyakan seperti Anda bertanya ke teman yang tidak sependapat.",
    },
    switch: {
      title: "Ganti model, chat tetap",
      body: "Pilih model lain dari pemilih dan tanya lagi. Chat menyimpan riwayatnya, jadi setiap model melihat pertanyaan yang sama.",
    },
    steelman: {
      title: "Minta tiap model membela sisi lain",
      body: "Minta argumen terkuat yang menentang jawabannya sendiri. Model yang tidak sanggup membela sisi lain sedang menunjukkan bingkainya.",
    },
    check: {
      title: "Periksa faktanya sendiri",
      body: "Jika model berbeda soal fakta, bukan opini, carilah sendiri. {{ownModel}} menyatakan klaim yang diperdebatkan seterang klaim yang sudah mapan.\u00A0Model lain juga begitu, ke arahnya masing-masing.",
    },
  },
  skills: {
    title: "Skill yang membela setiap sisi",
    intro:
      "Skill mengatur persona dan model dalam satu klik. Yang ini dibuat untuk wilayah yang diperdebatkan.",
    historian: "Sejarawan Netral: fakta, bukan narasi",
    advocate: "Devil's Advocate: menantang setiap asumsi",
    debater: "Pendebat: membahas topik kontroversial dari semua sisi",
    chan: "4chan: greentext dan celotehan, suara imageboard lama, tanpa sensor",
  },
  pairs: {
    title: "{{ownModel}} melawan arus utama",
    intro:
      "Halaman perbandingan berdampingan: konteks, harga, dan filter model kontra dibanding nama-nama besar.",
    link: "{{a}} vs {{b}}",
  },
  faq: {
    title: "FAQ",
    exists: {
      q: "Apakah ada chatbot AI tanpa bias?",
      a: "Tidak. Setiap model dibentuk oleh data pelatihannya, orang yang menilai jawabannya, dan aturan penolakannya. Jawaban praktisnya: tanya beberapa model dengan bingkai berbeda lalu bandingkan. Di {{appName}} cukup satu chat dan beberapa klik.",
    },
    most: {
      q: "AI apa yang paling tidak bias?",
      a: "Tidak ada satu model yang layak menyandang gelar itu, dan chatbot yang mengklaimnya sedang menjual bingkainya sendiri. Susunan yang paling tidak berat sebelah adalah beberapa model dengan bingkai berbeda untuk pertanyaan yang sama: model arus utama, model abliterated yang penolakannya dihapus, dan {{ownModel}}. Di {{appName}} semuanya ada dalam satu chat, jadi Anda membandingkan dan menilai.",
    },
    chatgpt: {
      q: "Apakah ChatGPT bias secara politik?",
      a: "Setiap model condong ke suatu arah, dan asisten arus utama berkelit atau menolak pada topik yang diperdebatkan. OpenAI menerbitkan evaluasinya sendiri tentang bias politik pada modelnya. Ajukan pertanyaan yang sama ke model dengan bingkai lain dan perbedaannya terlihat.",
    },
    conservative: {
      q: "Apakah ada chatbot AI konservatif atau condong kanan?",
      a: "{{gabModel}} disebut Gab dibangun di atas nilai-nilai Kristen dan prinsip konservatif. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet arus utama, sehingga menghasilkan model dengan pandangan politik yang berlawanan. Keduanya ada di pemilih model {{appName}}.",
    },
    truth: {
      q: "Apakah {{ownModel}} mengatakan kebenaran?",
      a: "Ia mengatakan apa yang tidak akan dikatakan model arus utama. Ia juga tidak netral, dan menyatakan klaim yang diperdebatkan seterang klaim yang sudah mapan. Pakai sebagai sisi lain dari perdebatan dan periksa fakta yang penting.",
    },
    side: {
      q: "Apakah {{appName}} memihak secara politik?",
      a: "Tidak. Kami menjalankan model arus utama, terbuka, dan tanpa sensor berdampingan, dan Anda yang memilih. Manusia yang menentukan apa yang mereka baca, bukan korporasi.",
    },
    free: {
      q: "Bisakah saya membandingkan model secara gratis?",
      a: "Bisa. Anda mendapat {{guestCredits}} kredit gratis per bulan tanpa akun dan {{freeCredits}} dengan akun gratis, {{maxCredits}} dengan newsletter. Berganti model di dalam chat tidak menambah biaya.",
    },
    refusalLink: "Indeks penolakan: AI mana yang benar-benar menjawab",
    jailbreakLink: "Kenapa jailbreak ChatGPT selalu gagal lagi",
    bestLink: "LLM tanpa sensor terbaik, dipilih per tugas",
  },
  cta: {
    title: "Dengar sisi yang dilewati chatbot Anda.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Tanya model kontra, lalu ganti dan bandingkan.",
    start: "Tanya model kontra",
    models: "Bandingkan semua model",
  },
};
