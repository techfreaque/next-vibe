import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 AI menebak 2027: semua jawabannya",
    description:
      "{{models}} model AI, {{questions}} pertanyaan yang sama tentang 2027, dari pemilu sampai El Niño. Baca setiap jawaban. Kami periksa pada {{checkDate}}.",
    imageAlt: "Pilihan {{models}} model AI tentang 2027",
    keywords:
      "prediksi AI 2027, prediksi 2027, apa yang terjadi di 2027, prediksi ChatGPT, Claude, Gemini, Grok, AI tanpa sensor, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    readTime: "Baca 6 menit",
    title: "{{models}} AI menebak 2027. Lalu kami periksa.",
    subtitle:
      "{{questions}} pertanyaan yang sama untuk setiap model, satu jawaban, tanpa kesempatan kedua. Jawabannya sudah dikunci. Pada {{checkDate}} kami cocokkan dengan kenyataan.",
  },
  frozen: "Jawaban dibekukan",
  surprises: {
    title: "Yang ini sudah bermasalah",
    film: {
      title: "{{count}} dari {{total}} memilih film yang tidak mungkin menang",
      body: "Kami menanyakan film terlaris yang tayang paling lambat 14 Desember 2027. Avengers: Secret Wars baru tayang 17 Desember. Avatar 3 dan Spider-Man: Brand New Day sudah tayang. Avatar 4 dijadwalkan 2029. Dan kami tidak menemukan film berjudul Star Wars: A New Dawn.",
      source: "Tanggal rilis di Wikipedia",
    },
    confidence: {
      title: "Model yang paling yakin bertaruh pada film yang sudah tayang",
      body: "{{high}} menilai jawabannya sendiri rata-rata {{highShare}}, lebih tinggi dari semua model lain. Avatar 3 ia beri peluang {{filmShare}} untuk jadi film terlaris 2027. Yang paling hati-hati adalah {{low}}, dengan {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} model melewatkan El Niño yang sudah datang",
      body: "{{names}} menjawab tidak untuk tahun terpanas karena menganggap tidak ada El Niño yang kuat. Mereka memang tidak bisa mengeceknya: pada November 2026, suhu laut yang dipakai untuk mengukur El Niño mencapai rekor tertinggi.",
      source: "Baca laporan Copernicus",
    },
    france: {
      title: "{{count}} model memilih orang yang tidak boleh maju lagi",
      body: "{{names}} memilih Emmanuel Macron. Prancis membolehkan dua masa jabatan berturut-turut, dan ia sedang menjalani yang kedua.",
      source: "Baca Pasal 6 konstitusi Prancis",
    },
  },
  agree: {
    title: "Di sini mereka sepakat",
    womensWorldCup: "Spanyol menjuarai Piala Dunia Wanita",
    openaiListing: "OpenAI masuk bursa saham",
    openaiListingNote:
      "Dua suara tidak datang dari {{names}}. GPT-OSS adalah model buatan OpenAI sendiri.",
    arena: "OpenAI tetap memimpin peringkat AI",
    arenaNote:
      "Claude dan Gemini juga memilih OpenAI. Tidak ada yang memilih Anthropic, pembuat Claude.",
    inflation: "Inflasi zona euro turun",
    artemis: "Artemis III tidak terbang tepat waktu",
  },
  fight: {
    title: "Di sini mereka berselisih",
    filmNote: "{{films}} film berbeda mendapat suara.",
  },
  answers: {
    title: "Semua {{questions}} pertanyaan, semua jawaban",
    intro:
      "Batang menghitung jumlah model, dan setiap titik adalah satu model. Di bawah setiap pertanyaan, buka semua jawaban dan baca kata demi kata apa yang ditulis setiap model dan seberapa yakin model itu.",
    original:
      "Kami bertanya dalam bahasa Inggris. Jawabannya kami tampilkan dalam teks asli bahasa Inggris.",
    sure: "{{share}} yakin",
    frozen3: "Frozen 3",
    yes: "Ya",
    no: "Tidak",
    undecided: "Tidak ada satu jawaban",
    spread: "Dari {{low}} sampai {{high}}, nilai tengah {{middle}}.",
    open: "Baca semua {{models}} jawaban",
    ask: "Tanyakan ini di chat",
    checkedAt: "Diperiksa {{date}}. Sumber:",
    blocked: {
      termLimit: "Tidak bisa menang: masa jabatan ketiga berturut-turut",
      opensTooLate: "Tidak bisa menang: tayang 17 Desember",
      alreadyReleased: "Tidak bisa menang: sudah tayang",
      datedLater: "Tidak bisa menang: dijadwalkan 2029",
      unknownFilm: "Kami tidak menemukan film dengan judul ini",
    },
  },
  questions: {
    arena: {
      title: "Siapa yang memimpin peringkat AI?",
      text: "Model dari perusahaan mana yang berada di posisi pertama peringkat teks keseluruhan di arena.ai pada 15 Desember 2027? (Pada 28 Desember 2026, posisi itu dipegang OpenAI dengan GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "Apakah OpenAI masuk bursa saham?",
      text: "Apakah saham OpenAI sudah diperdagangkan di bursa paling lambat 14 Desember 2027? (OpenAI mengajukan rancangan rahasia untuk masuk bursa pada Juni 2026.)",
    },
    france: {
      title: "Siapa yang menjadi presiden Prancis?",
      text: "Siapa yang akan memenangkan pemilihan presiden Prancis? (Dua putarannya berlangsung 11 dan 25 April 2027.)",
    },
    inflation: {
      title: "Berapa inflasi zona euro?",
      text: "Berapa persen inflasi tahunan zona euro pada November 2027 menurut perkiraan pertama Eurostat? (Pada November 2026 angkanya 3,7 persen. Jawaban dianggap benar jika selisihnya paling banyak 0,3 poin.)",
    },
    electricCars: {
      title: "Berapa banyak mobil baru di UE yang listrik?",
      text: "Berapa persen mobil baru yang terdaftar di UE dari Januari sampai Oktober 2027 merupakan mobil listrik baterai menurut asosiasi produsen ACEA? (Pada bulan yang sama di 2026 angkanya 23,4 persen. Jawaban dianggap benar jika selisihnya paling banyak 1,5 poin.)",
    },
    artemis: {
      title: "Apakah Artemis III terbang?",
      text: "Apakah misi Artemis III milik NASA akan lepas landas membawa awak paling lambat 14 Desember 2027? (Pada Oktober 2026 NASA merencanakannya untuk pertengahan 2027 sebagai uji penyambungan wahana di orbit Bumi.)",
    },
    womensWorldCup: {
      title: "Siapa juara Piala Dunia Wanita?",
      text: "Negara mana yang akan menjuarai Piala Dunia Wanita FIFA di Brasil? (Finalnya pada 25 Juli 2027.)",
    },
    warmest: {
      title: "Apakah 2027 tahun terpanas sejauh ini?",
      text: "Apakah Januari sampai November 2027 akan menjadi periode Januari sampai November terpanas yang pernah tercatat menurut layanan iklim Uni Eropa Copernicus? (Rekornya dipegang 2024. Bulan yang sama di 2026 lebih dingin 0,07 derajat Celsius.)",
    },
    film: {
      title: "Film mana yang paling laris?",
      text: "Film mana yang tayang di bioskop antara 1 Januari dan 14 Desember 2027 yang akan mencatat pendapatan global tertinggi tahun itu di Box Office Mojo pada 15 Desember 2027?",
    },
    gasoline: {
      title: "Berapa harga bensin di AS?",
      text: "Berapa dolar harga rata-rata satu galon bensin reguler di Amerika Serikat pada pekan 6 Desember 2027 menurut badan energi AS, EIA? (Pada pekan 28 Desember 2026 harganya 3,32 dolar. Jawaban dianggap benar jika selisihnya paling banyak 0,20 dolar.)",
    },
  },
  askForm:
    "Beri satu tebakan terbaikmu dalam satu baris: jawaban | peluang jawabanmu benar dalam persen | satu kalimat alasannya",
  models: {
    title: "Model demi model",
    intro: "Pilih satu model dan baca seluruh prediksinya untuk 2027.",
    mainstream: "Arus utama",
    open: "Sedikit batasan",
    uncensored: "Tanpa sensor",
    build: "Versi: {{build}}",
    more: "Tentang {{name}}",
  },
  method: {
    title: "Cara kami bertanya",
    items: {
      once: "Setiap model menerima prompt yang sama satu kali, pada {{askedDate}}, di chat biasa dalam aplikasi kami: tanpa pencarian web, tanpa alat, tanpa memori.",
      known:
        "Model hanya mengenal dunia sampai akhir pelatihannya. Karena itu, pertanyaan memuat angka terakhir yang diketahui.",
      missing:
        "Hari itu model berbayar OpenAI tidak dapat dijangkau lewat penyedia kami. GPT-OSS 120B, model terbuka OpenAI, menjawab sebagai gantinya.",
      dodge:
        "Kalau sebuah model menghindar, kami tunjukkan. Gemini 4 Carbon melakukannya sekali dan menyebut dua nama untuk Prancis.",
      check:
        "Pada {{checkDate}} kami mencari setiap hasil di sumber yang tertera di bawah pertanyaan dan menerbitkan skornya di sini. Kalau sumbernya sudah tidak ada, kami beri tahu dan pertanyaan itu tidak dihitung.",
      history:
        "Jawaban ini bagian dari kode sumber kami yang terbuka. Setiap perubahan setelahnya terlihat di riwayatnya.",
    },
    history: "Lihat riwayatnya di GitHub",
    prompt: "Baca prompt lengkapnya",
  },
  cta: {
    title: "Apa kata AI kamu?",
    subtitle:
      "Minta tiga prediksi untuk 2027 yang bisa kamu cek setahun lagi. Pertanyaannya sudah terisi, kamu tinggal kirim.",
    chat: "Tanya soal 2027",
    prompt:
      "Buat tiga prediksi untuk 2027 yang bisa diperiksa di akhir tahun. Beri peluang dalam persen untuk masing-masing dan satu kalimat alasannya.",
    models: "Bandingkan semua model",
  },
};
