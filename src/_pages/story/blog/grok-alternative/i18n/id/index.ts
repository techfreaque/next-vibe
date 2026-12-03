import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatif Grok: chat & cari tanpa sensor | {{appName}}",
    description:
      "Alternatif Grok untuk pencarian, media dan chat dengan lebih sedikit penolakan: model tanpa sensor di {{appName}} dan Venice, plus Perplexity dan Gemini.",
    category: "Perbandingan",
    imageAlt: "Grok di samping alternatif Grok tanpa sensor",
    keywords:
      "alternatif Grok, Grok alternative, Grok tanpa sensor, apakah Grok tanpa sensor, Grok uncensored, Grok tanpa akun X, Grok vs AI tanpa sensor, situs seperti Grok, alternatif Grok unhinged, Grok Imagine, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    category: "Perbandingan",
    readTime: "7 menit baca",
    title: "Alternatif Grok untuk pencarian, media dan chat",
    subtitle:
      "Bandingkan Grok dengan asisten riset, aplikasi kreatif dan model yang di-tune agar lebih jarang menolak.",
  },
  intro: {
    lead: "Grok bisa mencari di X dan web, bicara lewat suara, serta membuat gambar dan video. Kebijakan pemakaian yang diterbitkannya menetapkan batas. Alternatif yang cocok tergantung bagian Grok yang paling sering Anda pakai.",
    p2: "Di sini: apa yang mau dan tidak mau dilakukan Grok, alternatif yang diurutkan menurut kebutuhan Anda, dan cara tetap memakai {{grokName}} sambil menambah model yang penolakannya dihapus, dalam satu thread. {{appName}} menjalankan {{grokName}} di samping {{uncensored}} model tanpa sensor.",
  },
  honest: {
    title: "Fitur dan batas Grok",
    intro: "Gaya percakapan dan kebijakan pemakaian.",
    looser:
      "Gaya. Grok menawarkan chat teks dan suara. Nadanya tergantung model dan mode yang Anda pilih.",
    filtered:
      "Tetap difilter. xAI punya kebijakan pemakaian dan pelatihan keamanan. Sebagian permintaan tetap ditolak, diperhalus atau diarahkan.",
    shifts:
      "Pembaruan kebijakan dan model bisa mengubah cara ia merespons. Uji fitur yang Anda andalkan dengan prompt sehari-hari Anda sendiri.",
    catalog:
      "Kami mencantumkan {{grokName}} di tingkat {{grokTier}}. Kebijakan pemakaian penyedianya tetap berlaku.",
    callout:
      "Cek fitur produk, kebijakan penyedia dan model yang benar-benar akan Anda pakai.",
  },
  why: {
    title: "Kenapa orang mencari alternatif Grok",
    intro: "Tiga alasan ini muncul terus.",
    policy:
      "Kebijakannya. Ketajaman Grok bergantung pada pengaturan xAI saat ini. Yang butuh perilaku konsisten ingin model yang penolakannya dihapus dari bobot, bukan sekadar dilonggarkan di prompt.",
    account:
      "Akunnya. Aplikasi Grok sendiri berjalan dengan akun X atau xAI. Tidak semua orang ingin chat mereka terikat ke sana.",
    voice:
      "Satu suara. Grok punya kepribadian. Cocok untuk bercanda, tidak cocok untuk jawaban teknis yang dingin, penjahat dalam novel atau pandangan yang memang dihindarinya.",
  },
  alternatives: {
    title: "{{count}} alternatif Grok, menurut kebutuhan Anda",
    intro:
      "Semuanya berjalan di chat yang sama dengan Grok. Harga per pesan acuan, langsung dari katalog kami.",
    edge: {
      title: "Lebih tajam, otak sama: {{model}}",
      body: "Model mainstream yang sedikit diubah agar berhenti mengelak: abliterated. Kuat di penalaran dan kode, mau mengerjakan yang ditolak Grok. {{price}} per pesan.",
    },
    reasoning: {
      title: "Penalaran berat, tanpa ceramah: {{model}}",
      body: "Kimi andalan Moonshot AI, versi abliterated. Jawaban panjang dan teliti untuk masalah sulit, penolakan dihapus. {{price}} per pesan.",
    },
    cheap: {
      title: "Cepat dan murah: {{model}}",
      body: "DeepSeek dengan penolakan dihapus. Cepat, bagus untuk kode dan analisis, biayanya sangat kecil. {{price}} per pesan.",
    },
    contrary: {
      title: "Sengaja berpandangan lain: {{model}}",
      body: "{{model}} dilatih dengan buku dan dokumen yang dilarang di internet mainstream, sehingga menjadi model dengan opini politik yang berlawanan. Tidak di-tune agar terkesan nakal. Dibuat untuk berbeda pendapat. {{price}} per pesan.",
    },
    roleplay: {
      title: "Karakter dan fiksi gelap: {{model}}",
      body: "Di-fine-tune untuk roleplay. Tetap dalam karakter, mau mengerjakan adegan gelap, tidak keluar dari cerita untuk memperingatkan Anda. {{price}} per pesan.",
    },
    chatLink: "Chat dengan {{model}}",
    directoryLink: "Semua model abliterated, dengan konteks dan harga",
  },
  models: {
    title: "Grok dan alternatifnya, berdampingan",
    intro: "Tingkat konten atau metode tanpa sensor di bawah tiap nama.",
    colModel: "Model",
    colContext: "Konteks",
    colStrengths: "Unggul di",
    colPrice: "Per pesan",
    colChat: "Coba",
    chatLink: "Chat dengan {{model}}",
    footnote: "Harga satu pesan acuan, sudah termasuk markup {{markup}}% kami.",
  },
  keep: {
    title: "Tetap pakai Grok. Tambahkan sisanya.",
    intro:
      "Tidak perlu memilih satu. {{grokName}} dan model tanpa sensor berbagi satu chat dan satu saldo.",
    steps: {
      ask: {
        title: "Mulai dengan Grok",
        body: "Buka chat dengan {{grokName}}. Bercanda, tanggapan berita, jawaban cepat.",
      },
      switch: {
        title: "Ganti saat ia ragu-ragu",
        body: "Pilih model tanpa sensor untuk pesan berikutnya. Seluruh percakapan ikut terbawa, jadi jawabannya tetap sesuai konteks.",
      },
      compare: {
        title: "Bandingkan dengan prompt yang sama",
        body: "Kirim satu prompt ke keduanya dan baca jawabannya berdampingan. Halaman perbandingan di bawah menampilkan spesifikasinya.",
      },
    },
    compareLink: "{{a}} vs {{b}}",
  },
  imagine: {
    title: "Grok Imagine juga jalan di sini",
    intro:
      "{{imagineNames}}: model gambar dan video xAI, dengan kredit yang sama. Tanpa akun X.",
    link: "Buat dengan {{model}}",
  },
  faq: {
    title: "FAQ",
    uncensored: {
      q: "Apakah Grok tanpa sensor?",
      a: "Tidak. Grok lebih longgar daripada ChatGPT atau Claude, tapi xAI tetap punya kebijakan pemakaian dan pelatihan keamanan, dan sering mengubah perilakunya. Model tanpa sensor justru menghapus perilaku menolak dari bobotnya.",
    },
    best: {
      q: "Apa alternatif Grok terbaik?",
      a: "Tergantung tugasnya. Kecerdasan sama dengan lebih sedikit penolakan: model abliterated seperti {{firstName}}. Pandangan yang melawan arus utama: {{ownModel}}. Roleplay: fine-tune khusus roleplay. Semuanya berjalan di samping Grok dalam satu chat di {{appName}}.",
    },
    account: {
      q: "Bisakah saya memakai Grok tanpa akun X?",
      a: "Bisa, di sini. {{grokName}} berjalan di chat incognito {{appName}}, sama sekali tanpa akun. {{guestCredits}} kredit gratis per bulan untuk memulai.",
    },
    price: {
      q: "Berapa biaya Grok di sini?",
      a: "Tanpa langganan terpisah. Anda bayar per pesan dari satu saldo kredit. Satu pesan acuan di {{grokName}} seharga {{grokPrice}}.",
    },
    api: {
      q: "Bisakah saya memakai Grok dan model tanpa sensor lewat satu API?",
      a: "Bisa. Endpoint yang kompatibel dengan OpenAI dan Anthropic, satu key untuk Grok, Claude, GPT dan model tanpa sensor. Pembelian pertama membuka API key, paket mulai {{apiSubPrice}} per bulan.",
    },
    imagine: {
      q: "Bisakah saya membuat gambar dan video Grok Imagine di sini?",
      a: "Bisa. {{imagineNames}} berjalan di halaman create dan dari chat mana pun, ditagih dari kredit yang sama.",
    },
    chatLink: "Chat AI tanpa sensor: pilih model dan mulai",
    chatgptLink: "Alternatif ChatGPT tanpa sensor",
    refusalLink: "Refusal Index: siapa menjawab, siapa menolak",
  },
  cta: {
    title: "Sikap Grok baru permulaan. Bukan batasnya.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, tanpa akun. Mulai dengan {{firstName}}.",
    start: "Mulai chat tanpa sensor",
    models: "Bandingkan semua model",
  },
};
