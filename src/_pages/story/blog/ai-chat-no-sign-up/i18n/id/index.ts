import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{appName}}: chat AI tanpa sensor, gratis tanpa daftar",
    description:
      "Buka {{appName}} sebagai tamu, pilih model tanpa sensor, lalu mulai chat. Pelajari cara kerja kredit gratis dan tempat riwayat incognito disimpan.",
    category: "Panduan",
    imageAlt:
      "Chat AI tanpa sensor yang langsung dimulai tanpa formulir pendaftaran",
    keywords:
      "chat AI tanpa sensor tanpa daftar, chat AI tanpa daftar, chat AI tanpa akun, chat AI anonim, chat AI tanpa login, chat AI privat, chat AI gratis tanpa registrasi, chat AI incognito, chatbot AI tanpa email, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Panduan",
    readTime: "6 menit baca",
    title: "Pakai {{appName}} tanpa mendaftar",
    subtitle:
      "{{guestCredits}} kredit tamu gratis per bulan, {{modelCount}} model chat termasuk {{uncensored}} model tanpa sensor, riwayat incognito tersimpan di browser Anda.",
  },
  intro: {
    lead: "Buka {{appName}} dan langsung ketik. Tanpa email, tanpa nomor telepon, tanpa kartu. Tamu mendapat {{guestCredits}} kredit gratis per bulan untuk semua {{modelCount}} model chat, {{uncensored}} di antaranya tanpa sensor setelah satu kali konfirmasi 18+. Riwayat incognito tetap di browser Anda. Ada dua jenis tanpa sensor: model mainstream yang penolakannya sudah dipangkas, dan UncensoredLM, yang dilatih dengan buku dan dokumen yang dilarang di internet mainstream.",
    p2: "Di bawah ini: kredit tamu dibandingkan akun gratis dan paket berbayar, dibaca langsung dari konfigurasi kami, model termurah untuk mulai di setiap tingkat konten, arti anonim yang sebenarnya di sini, dan kapan akun layak dibuat.",
  },
  tiers: {
    title: "Tanpa daftar vs akun gratis vs paket berbayar",
    intro:
      "Kredit dan paket dibaca langsung dari konfigurasi harga kami. Mulai sebagai tamu. Buat akun kalau Anda butuh lebih banyak kredit atau riwayat yang tersinkron, dan pilih paket kalau Anda butuh API key.",
    colTier: "Tingkat",
    colPrice: "Harga",
    colCredits: "Kredit / bulan",
    colSignup: "Pendaftaran",
    colHistory: "Riwayat chat",
    colApi: "Akses API",
    guestName: "Tamu",
    freeAccountName: "Akun gratis",
    free: "Gratis",
    noSignup: "Tanpa daftar",
    emailOnly: "Email",
    browserOnly: "Hanya di browser",
    syncedOrBrowser: "Tersinkron atau incognito",
    chatOnly: "Tidak termasuk",
    apiIncluded: "Termasuk",
    perMonth: "{{price}} / bln",
    freeAccountCredits: "{{freeCredits}} ({{maxCredits}} dengan newsletter)",
  },
  guest: {
    title: "Yang Anda dapat tanpa akun",
    intro:
      "Tanpa daftar bukan berarti versi demo. Ini versi aslinya, dengan kuota.",
    credits:
      "{{guestCredits}} kredit gratis setiap bulan, tanpa akun, tanpa kartu. Jatahnya diperbarui tiap bulan.",
    models:
      "Semua {{modelCount}} model chat dari {{labCount}} lab: mainstream, open, dan tanpa sensor, dalam satu pemilih model.",
    uncensored:
      "Termasuk {{uncensored}} model tanpa sensor, setelah satu kali konfirmasi 18+.",
    media:
      "Gambar, video, musik, dan suara dari kredit yang sama: {{imageModels}} model gambar, {{videoModels}} model video.",
    mediaLink: "Buat gambar, video, dan musik",
  },
  starters: {
    title: "Model termurah untuk memulai",
    intro:
      "Dua model teks termurah di setiap tingkat, dibaca dari registri kami. Murah bukan berarti lemah: model inilah yang membuat {{guestCredits}} kredit bertahan paling lama.",
    footnote:
      "Per pesan berarti satu pertukaran acuan di rute termurah. Dengan {{cheapestModel}}, {{guestCredits}} kredit tamu cukup untuk sekitar {{guestMessages}} pesan pendek. Chat panjang dan jawaban panjang butuh lebih banyak kredit.",
  },
  table: {
    model: "Model",
    context: "Konteks",
    price: "Per pesan",
    chat: "Coba",
    chatLink: "Chat dengan {{model}}",
  },
  anonymous: {
    title: "Arti anonim di sini, dan apa yang tidak termasuk",
    intro:
      "Privat bukan berarti tak terlihat. Ini versi jujurnya, tanpa janji yang tidak tertulis di kebijakan privasi kami.",
    yesTitle: "Yang tetap di tangan Anda",
    noEmail:
      "Tanpa nama, tanpa email, tanpa nomor telepon. Kami tidak butuh semua itu untuk menjawab Anda.",
    incognito:
      "Chat incognito disimpan di browser Anda, bukan di server kami. Hapus data browser, riwayatnya pun hilang.",
    trackers:
      "Tanpa pelacak pihak ketiga, tanpa piksel iklan, tanpa fingerprinting. Satu cookie pihak pertama memberi tahu server kami browser mana yang sedang berbicara dengannya.",
    noTitle: "Yang tetap melihat pesan Anda",
    provider:
      "Penyedia AI: setiap pesan melewati server kami menuju perusahaan yang menjalankan model, dan perusahaan itu melihat prompt untuk menjawabnya. Semua AI yang di-host bekerja seperti ini.",
    media:
      "Media yang dihasilkan: gambar, audio, dan video yang dibuat tanpa akun disimpan di server kami supaya bisa Anda lihat dan unduh, lalu otomatis dihapus setelah 4 bulan jika Anda tidak pernah mendaftar.",
    network:
      "Jaringan: seperti situs web mana pun, server kami melihat koneksi yang dibuat browser Anda. VPN juga menyembunyikan alamat Anda dari kami.",
    callout:
      "Butuh prompt yang tidak pernah keluar dari perangkat Anda? Tidak ada chat yang di-host yang bisa menjanjikan itu. Jalankan model secara lokal atau self-host.",
    policyLink: "Baca kebijakan privasi",
  },
  steps: {
    title: "Dari nol ke jawaban dalam kurang dari semenit",
    intro: "Empat langkah. Tidak ada satu pun formulir.",
    open: {
      title: "Buka chat incognito",
      body: "Satu klik dari halaman mana pun. Tidak ada layar akun yang menghalangi.",
    },
    pick: {
      title: "Pilih model",
      body: "Mulai dari yang murah, ganti kapan saja. Riwayat chat tetap ada saat Anda berganti model.",
    },
    confirm: {
      title: "Konfirmasi 18+ jika memilih tanpa sensor",
      body: "Model tanpa sensor meminta konfirmasi 18+ dan persetujuan syarat satu kali saja. Model mainstream dan open tidak butuh apa-apa.",
    },
    ask: {
      title: "Tanya",
      body: "{{guestCredits}} kredit per bulan. Kalau habis, tunggu bulan depan atau buat akun gratis.",
    },
  },
  account: {
    title: "Kapan akun gratis layak dibuat",
    intro: "Tidak pernah wajib. Kadang berguna.",
    credits:
      "Hingga {{freeCredits}} kredit gratis per bulan dengan email terverifikasi, bukan {{guestCredits}}.",
    newsletter:
      "Konfirmasi newsletter dan total bulanan naik menjadi {{maxCredits}}: bonus {{newsletterBonus}} kredit di atasnya.",
    sync: "Chat tersimpan di folder pribadi Anda, di setiap perangkat tempat Anda masuk.",
    control:
      "Ekspor semua data Anda sebagai JSON atau hapus akun dari Pengaturan. Penghapusan menghapus data pribadi Anda.",
    plans:
      "Langganan mulai {{subPrice}} per bulan kalau kredit gratis tidak cukup.",
  },
  stricter: {
    title: "Butuh privasi lebih ketat?",
    intro: "Pilih pengaturan yang sesuai dengan risikonya.",
    selfHost: "Self-host {{appName}}: server Anda, log Anda, aturan Anda",
    local: "Jalankan model tanpa sensor secara lokal, atau online tanpa GPU",
    venice: "Alternatif Venice AI, dibandingkan dari sisi privasi",
  },
  faq: {
    startGuest: {
      q: "Bagaimana cara memulai chat di {{appName}} tanpa akun?",
      a: "Buka chat incognito baru, pilih model, lalu kirim pesan. Jika memilih model tanpa sensor, konfirmasikan bahwa usia Anda minimal 18 tahun saat diminta. Riwayat incognito tetap di browser yang sedang dipakai.",
    },
    title: "FAQ",
    exists: {
      q: "Adakah chat AI tanpa perlu daftar?",
      a: "Ada. Di {{appName}} Anda buka chat lalu mengetik, tanpa akun dan tanpa email. Tamu mendapat {{guestCredits}} kredit gratis per bulan untuk semua {{modelCount}} model chat.",
    },
    anonymous: {
      q: "Apakah chat AI tanpa akun benar-benar anonim?",
      a: "Anonim bagi kami dalam arti kami tidak pernah menanyakan siapa Anda, dan riwayat incognito tetap di browser Anda. Bukan tak terlihat: penyedia AI melihat setiap prompt untuk menjawabnya, dan server kami melihat koneksi Anda seperti situs web lain.",
    },
    free: {
      q: "Apakah gratis?",
      a: "{{guestCredits}} kredit per bulan gratis tanpa akun, hingga {{freeCredits}} dengan akun gratis terverifikasi. Seberapa jauh kredit itu cukup tergantung modelnya: yang termurah, {{cheapestModel}}, seharga {{cheapestPrice}} per pesan.",
    },
    uncensored: {
      q: "Bisakah saya memakai AI tanpa sensor tanpa mendaftar?",
      a: "Bisa. Semua {{uncensored}} model tanpa sensor berjalan tanpa akun setelah satu kali konfirmasi 18+.",
    },
    saved: {
      q: "Apakah chat saya disimpan?",
      a: "Chat incognito hanya disimpan di browser Anda, jadi bisa Anda buka lagi di perangkat yang sama. Hapus data browser, chat itu hilang. Dengan akun, Anda juga bisa menyimpan chat di folder pribadi yang tersinkron antarperangkat.",
    },
    runOut: {
      q: "Apa yang terjadi kalau kredit gratis saya habis?",
      a: "Tunggu jatah bulan depan, atau buat akun gratis dan verifikasi email Anda untuk hingga {{freeCredits}} kredit per bulan. Kredit yang sudah Anda pakai sebagai tamu di bulan itu dihitung ke total tersebut.",
    },
    chatLink: "Model AI tanpa sensor di browser Anda, dengan harga per pesan",
    abliteratedLink: "Model abliterated online: coba di browser Anda",
    apiLink: "API AI tanpa sensor: kompatibel dengan OpenAI dan Anthropic",
    imageLink: "Generator gambar AI tanpa sensor: model dan harga terkini",
    faqLink: "FAQ AI tanpa sensor: jawaban lugas",
    chatgptLink: "Alternatif ChatGPT dengan model tanpa sensor",
  },
  cta: {
    title: "Tanpa formulir. Langsung tanya.",
    subtitle:
      "{{guestCredits}} kredit gratis per bulan, semua model, incognito sejak awal.",
    start: "Mulai chat incognito",
    models: "Bandingkan semua model",
  },
};
