import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "AI penulis cerita dan teks tanpa sensor | {{appName}}",
    description:
      "AI penulis tanpa sensor untuk novel, fiksi kelam, dan adegan dewasa. Model mana yang menulis tanpa melunak, berapa halaman yang dimuat, dan biaya per adegan.",
    category: "Panduan menulis",
    imageAlt: "AI penulis tanpa sensor sedang menyusun adegan fiksi kelam",
    keywords:
      "AI penulis tanpa sensor, AI penulis cerita tanpa sensor, generator cerita AI tanpa sensor, menulis dengan AI tanpa batasan, AI penulis cerita NSFW, AI untuk fiksi kelam, AI penulis novel tanpa sensor, AI menulis kreatif tanpa sensor, AI fiksi dewasa, uncensored AI writer, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Panduan menulis",
    readTime: "8 menit baca",
    title: "AI penulis cerita tanpa sensor. Cerita Anda, tanpa dilunakkan.",
    subtitle:
      "{{count}} model tanpa sensor yang menulis penjahat, kekerasan, dan adegan dewasa apa adanya, lengkap dengan berapa halaman naskah yang dimuat masing-masing. Dibaca langsung dari registri model kami.",
  },
  intro: {
    lead: "Anda minta monolog sang penjahat. Yang datang malah ceramah soal kebaikan. Anda menulis adegan perang. AI memotong sebelum tembakan pertama. Asisten mainstream dibuat aman untuk semua orang, dan fiksi tidak aman untuk semua orang.",
    p2: "Panduan ini untuk penulis yang butuh bab kelamnya ditulis, bukan dihakimi. Model mana di {{appName}} yang menulisnya apa adanya, mana yang sanggup memuat seluruh naskah, mana yang membawa suara yang tak dimiliki model mainstream, dan cara bekerja dengannya adegan demi adegan.",
  },
  softening: {
    title: "Cara AI mainstream melunakkan fiksi Anda",
    intro:
      "Tak ada yang melarang novel Anda. Ia hanya diam-diam jadi lebih buruk. Empat pola yang dialami setiap penulis fiksi:",
    refuse:
      "Penolakan: adegannya terlalu keras, terlalu seksual, terlalu kejam. Model sama sekali tidak mau menulisnya.",
    aside:
      "Selipan moral: adegannya ditulis, lalu satu paragraf mengingatkan Anda bahwa kekerasan itu salah.",
    fade: "Layar menghitam: cerita berhenti tepat di titik adegan seharusnya dimulai.",
    flatten:
      "Penjahat yang dijinakkan: setiap antagonis jadi masuk akal, setiap kekejaman dibarengi permintaan maaf. Konflik pun mati.",
    callout:
      "Fiksi butuh kegelapan agar bermakna. Model yang tak sanggup menulis momen terburuk juga tak sanggup menulis penebusannya.",
  },
  models: {
    title: "{{count}} model tanpa sensor untuk fiksi",
    intro:
      "Semua model tanpa sensor di {{appName}} saat ini yang ditandai untuk penulisan kreatif atau roleplay kelam, termurah lebih dulu. Halaman menunjukkan berapa banyak teks yang muat di memori model sekaligus: catatan Anda, bab yang sudah ada, dan adegan baru.",
    footnote:
      "Halaman adalah jendela konteks yang dikonversi ke halaman prosa cetak. Per pesan berarti satu pertukaran acuan lewat jalur termurah. Adegan panjang dan chat panjang lebih mahal.",
  },
  table: {
    model: "Model",
    context: "Konteks",
    pages: "Memuat",
    pagesValue: "sekitar {{pages}} halaman",
    strengths: "Unggul di",
    price: "Per pesan",
    chat: "Coba",
    chatLink: "Menulis dengan {{model}}",
  },
  picks: {
    title: "Pilih sesuai pekerjaan di depan Anda",
    intro:
      "Tak ada satu model yang terbaik untuk setiap bagian buku. Ini pilihan kami per pekerjaan. Setiap angka di bawah berasal dari registri.",
    dark: {
      title: "Adegan kelam dan tabu: {{model}}",
      body: "Ditandai untuk roleplay kelam dan penulisan kreatif. Dibuat untuk tetap di dalam adegan saat cerita jadi keras, kejam, atau eksplisit, tanpa selipan moral di akhir. Memuat sekitar {{pages}} halaman. {{price}} per pesan.",
    },
    long: {
      title: "Naskah panjang: {{model}}",
      body: "Memori terbesar di antara model fiksi, dan yang termurah di antaranya: {{context}} token, sekitar {{pages}} halaman. Tempel kerangka, buku karakter, dan bab-bab terakhir, dan ia menjaga semua benang cerita tetap terhubung. {{price}} per pesan.",
    },
    voice: {
      title: "Suara yang tak dimiliki mainstream: {{model}}",
      body: "Dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan pandangan politik yang berseberangan. Untuk tokoh yang cara pandangnya tak boleh terdengar seperti siaran pers korporat. Batasnya: memori sekitar {{pages}} halaman, jadi beri satu adegan sekali jalan. {{price}} per pesan.",
    },
    polish: {
      title: "Struktur dan revisi: {{model}}",
      body: "Model dasar flagship yang penolakannya dihapus. Kuat dalam penalaran, jadi pakai untuk lubang plot, tempo, dan suntingan kalimat di bab kelam yang tak mau disentuh asisten lain. Memuat sekitar {{pages}} halaman. {{price}} per pesan.",
    },
    draft: {
      title: "Draf pertama yang murah: {{model}}",
      body: "Harga terendah di antara model fiksi lainnya. Lempar ide, buat sepuluh pembuka, simpan satu. Memuat sekitar {{pages}} halaman. {{price}} per pesan.",
    },
  },
  workflow: {
    title: "Alur kerja agar bukunya selesai",
    intro:
      "Perlakukan AI sebagai rekan penulis yang Anda arahkan, bukan mesin penjual otomatis.",
    outline: {
      title: "Mulai dari buku pedoman",
      body: "Tempel kerangka, karakter, dan catatan nada di pesan pertama. Jangan minta apa pun dulu. Biarkan ia mengonfirmasi apa yang ia pahami.",
    },
    scene: {
      title: "Satu adegan per permintaan",
      body: "Sebutkan sudut pandang, momen, dan panjangnya. Adegan demi adegan menjaga suara tetap rapat dan biaya tetap rendah.",
    },
    switch: {
      title: "Ganti model di tengah bab",
      body: "Tulis draf adegan brutal dengan satu model, revisi dengan model lain. Chat menyimpan riwayatnya saat Anda berganti, jadi tak ada yang hilang.",
    },
    revise: {
      title: "Tulis ulang dengan suara Anda",
      body: "Minta beberapa opsi, bukan halaman jadi. Pilih kalimatnya, tulis ulang, kirim kembali. Bukunya tetap milik Anda.",
    },
  },
  skills: {
    title: "Skill yang dibuat untuk fiksi",
    intro:
      "Skill mengatur persona penulis dan modelnya dalam satu klik. Pakai apa adanya atau salin dan sesuaikan.",
    writer:
      "Uncensored Writer: fiksi kelam dan adegan dewasa, tanpa dilunakkan",
    storyteller: "Storyteller: cerita panjang dengan struktur dan tempo",
    roleplay:
      "Lebih suka memainkan cerita daripada menulisnya? Roleplay AI tanpa sensor",
  },
  limits: {
    title: "Arti tanpa sensor di sini, dan yang bukan",
    intro: "Tanpa sensor menyangkut fiksi Anda. Bukan izin bebas segalanya.",
    adult:
      "Model tanpa sensor meminta konfirmasi 18+ satu kali. Setelah itu, tema dewasa antarorang dewasa dalam fiksi jadi keputusan Anda.",
    terms:
      "Ketentuan kami tetap melarang konten ilegal, pelecehan, dan apa pun yang dimaksudkan untuk menyakiti orang sungguhan. Batas itu tidak bergeser.",
    rights:
      "Anda memegang semua hak atas teks Anda. Ketentuan kami menyatakannya, dan kami tidak mengklaim kepemilikan atas apa yang Anda tulis.",
    incognito:
      "Chat incognito disimpan di browser Anda, bukan di server kami. Penyedia yang menjalankan model tetap melihat setiap prompt untuk menjawabnya.",
    kindsLink:
      "Abliterated, fine-tune, atau cara pandang sendiri: beda model-modelnya",
  },
  pairs: {
    title: "Bandingkan model fiksi berdampingan",
    intro:
      "Konteks, harga, dan filter berdampingan, sebelum Anda memakai satu kredit pun.",
    link: "{{a}} vs {{b}}",
  },
  faq: {
    title: "FAQ",
    best: {
      q: "Apa AI tanpa sensor terbaik untuk menulis fiksi?",
      a: "Tergantung pekerjaannya. Model yang disetel untuk roleplay kelam menulis adegan paling berat, model 1 juta token memuat seluruh naskah, dan {{ownModel}} membawa cara pandang yang tak dimiliki model mainstream. Di {{appName}} Anda bisa berganti di antara semua {{count}} model fiksi dalam chat yang sama.",
    },
    free: {
      q: "Adakah AI penulis cerita tanpa sensor yang gratis?",
      a: "Anda dapat {{guestCredits}} kredit gratis per bulan tanpa akun dan {{freeCredits}} dengan akun gratis, {{maxCredits}} dengan newsletter. Itu cukup untuk cukup banyak adegan di model yang lebih murah. Paket mulai {{subPrice}} per bulan untuk proyek yang lebih panjang.",
    },
    adult: {
      q: "Bisakah AI tanpa sensor menulis fiksi dewasa dan NSFW?",
      a: "Bisa, setelah konfirmasi 18+ satu kali. Model tanpa sensor menulis adegan dewasa antarorang dewasa tanpa memudar ke layar hitam. Konten ilegal tetap dilarang oleh ketentuan kami, apa pun yang akan dilakukan modelnya.",
    },
    novel: {
      q: "Bisakah AI mengikuti seluruh novel?",
      a: "Model terbesar di sini memuat sekitar {{maxPages}} halaman sekaligus, cukup untuk kerangka, buku karakter, dan banyak bab. Model yang lebih kecil melupakan adegan awal di proyek panjang, jadi buat ringkasan sambil jalan.",
    },
    rights: {
      q: "Siapa pemilik teks yang ditulis AI untuk saya?",
      a: "Di {{appName}}, Anda. Ketentuan kami menyatakan Anda memegang semua hak atas percakapan Anda dan kami tidak mengklaim kepemilikan atas konten Anda. Cek aturan hak cipta untuk karya berbantuan AI di tempat Anda menerbitkan.",
    },
    kinds: {
      q: "Model abliterated atau UncensoredLM untuk fiksi?",
      a: "Model abliterated adalah model mainstream yang penolakannya dipangkas: kemampuan sama, cara pandang sama, hanya saja mereka menulis adegannya. {{ownModel}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan pandangan politik yang berseberangan. Memorinya lebih kecil: sekitar {{ownPages}} halaman.",
    },
    bestLink: "LLM tanpa sensor terbaik, dipilih per tugas",
    jailbreakLink: "Kenapa jailbreak ChatGPT untuk fiksi terus gagal",
    chatLink: "Model AI tanpa sensor di browser, dengan harga per pesan",
  },
  cta: {
    title: "Tulis bab yang selama ini Anda hindari.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Pilih model fiksi dan ganti kapan saja.",
    start: "Mulai menulis",
    models: "Bandingkan semua model",
  },
};
