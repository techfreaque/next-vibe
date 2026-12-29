import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Investasi di {{appName}}",
  meta: {
    title: "Investasi di {{appName}}: AI tanpa sensor",
    description:
      "Di {{appName}}, pengguna yang menentukan apa yang boleh dijawab AI. Siapa yang membayar, dari mana untungnya, apa risikonya. Mulai {{ticket}}.",
    category: "Investasi",
    imageAlt: "Investasi di {{appName}}",
    keywords:
      "investasi di {{appName}}, startup AI, AI tanpa sensor, angel investor, AI open source",
  },
  hero: {
    eyebrow: "Investasi di {{appName}}",
    title: "Investasikan dana Anda pada AI yang mau menjawab.",
    subtitle:
      "{{appName}} menyatukan {{catalogChatCount}} model chat dalam satu akun, dari yang ketat sampai yang tanpa sensor, ditambah model untuk gambar, video, dan musik. Pengguna memilih siapa yang menjawab. Kami tidak ikut campur.",
    cta: "Hubungi kami",
    ticket: "Investasi mulai {{ticket}}",
  },
  choice: {
    title: "Satu pertanyaan. Siapa yang menjawab?",
    tiers: {
      mainstream: "Filter dari pembuatnya tetap aktif.",
      open: "Dirilis pembuatnya untuk siapa saja.",
      uncensored:
        "Tidak berkelit. Pengguna cukup sekali menyatakan sudah dewasa.",
    },
    link: "Lihat semua model",
  },
  who: {
    title: "Siapa yang memakai, dan siapa yang membayar?",
    intro:
      "Orang-orang yang ditolak AI lain. Mencobanya gratis. Yang butuh lebih dari {{freeCredits}} kredit gratis per bulan akan berlangganan.",
    items: {
      blunt: {
        title: "Orang yang bertanya blak-blakan",
        body: "Soal kesehatan, hukum, politik, atau seks. Mereka mau jawaban, bukan ceramah.",
      },
      writers: {
        title: "Penulis",
        body: "Penjahat dalam cerita harus benar-benar jahat. AI yang mundur di tengah adegan tidak ada gunanya.",
      },
      builders: {
        title: "Developer dan perusahaan",
        body: "Mereka menyambungkan model kami ke perangkat lunak sendiri, atau menjalankan seluruh platform di server mereka.",
      },
    },
  },
  why: {
    title: "Mengapa sekarang, dan mengapa kami?",
    items: {
      models: {
        title: "Model bagus kini terbuka untuk siapa saja",
        body: "Hari ini siapa pun bisa mengunduh model AI yang andal, sebagian bahkan sudah tanpa penolakan. Tidak perlu lagi minta izin ke lab besar.",
      },
      live: {
        title: "Produknya sudah berjalan",
        body: "{{appName}} beroperasi sejak {{foundedYear}}. Coba dan baca kodenya sebelum menghubungi kami.",
      },
      team: {
        title: "Satu pendiri, banyak agen AI",
        body: "Agen kami menulis kode, menjawab pertanyaan pengguna, dan memperbaiki error. Urusan uang, hukum, dan desain diputuskan pendiri. Hasilnya banyak, gaji yang dibayar sedikit.",
      },
    },
    teamLink: "Cara kami bekerja dengan agen",
  },
  moat: {
    title: "Mengapa perusahaan besar tidak melakukannya?",
    items: {
      rules: {
        title: "Mereka harus menyenangkan semua orang",
        body: "Sekolah, bank, dan instansi pemerintah memakai AI yang sama. Aturannya pun mengikuti pelanggan yang paling hati-hati.",
      },
      labs: {
        title: "Mereka menjual model sendiri",
        body: "Di sini model dari {{catalogLabCount}} lab tersedia berdampingan. Tidak ada lab yang senang mengirim pelanggannya ke pesaing.",
      },
      open: {
        title: "Mereka menutup kodenya",
        body: "Kode kami terbuka. Siapa pun bisa memeriksa apa yang terjadi pada sebuah pertanyaan, atau menjalankan platform ini tanpa kami.",
      },
    },
  },
  income: {
    title: "Dari mana uangnya?",
    intro:
      "Setiap jawaban memakai kredit. Satu kredit bernilai {{creditValue}}. Kredit dibeli lewat langganan bulanan.",
    items: {
      free: {
        title: "Gratis",
        body: "{{guestCredits}} kredit per bulan tanpa akun, {{freeCredits}} dengan akun, {{maxCredits}} dengan newsletter kami. Tanpa kartu.",
      },
      plans: {
        title: "Langganan",
        body: "{{planList}} per bulan. Makin besar paketnya, makin banyak kreditnya.",
      },
      packs: {
        title: "Isi ulang",
        body: "{{packCredits}} kredit tambahan seharga {{packPrice}}, untuk yang sudah berlangganan.",
      },
      margin: {
        title: "Bagian kami",
        body: "Harga sebuah jawaban sudah menutup biaya model, biaya transaksi, server, dan kredit gratis. Sisanya untuk kami.",
      },
      referrals: {
        title: "Yang kami bagikan",
        body: "Hingga {{totalPct}} dari sebuah pembayaran diberikan kepada orang yang membawa pelanggan itu.",
      },
    },
  },
  money: {
    title: "Uang Anda dipakai untuk apa?",
    items: {
      reach: {
        title: "Lebih banyak orang menemukan kami",
        body: "Lewat mesin pencari, kreator, dan komunitas, dalam semua bahasa yang kami layani.",
      },
      product: {
        title: "Lebih banyak yang bertahan",
        body: "Berkat skill yang dibagikan sesama pengguna, chat publik, dan alat yang meringankan pekerjaan mereka.",
      },
      terms: {
        title: "Tertulis dulu, baru transfer",
        body: "Berapa yang Anda tanam, apa yang Anda terima, dan untuk apa uangnya: semua disepakati secara tertulis sebelum ada uang berpindah.",
      },
    },
  },
  risks: {
    title: "Apa yang bisa salah?",
    intro: "Cukup banyak. Baca ini sebelum menghubungi kami.",
    items: {
      loss: {
        title: "Uang Anda bisa hilang semua",
        body: "Kami perusahaan muda. Tanamkan hanya uang yang siap Anda relakan.",
      },
      founder: {
        title: "Banyak hal bergantung pada satu orang",
        body: "Jika pendiri berhalangan, agen kami tidak bisa menggantikannya.",
      },
      providers: {
        title: "Kami membeli dari pihak lain",
        body: "Penyedia model bisa menaikkan harga atau menghentikan sebuah model. Kami bekerja dengan beberapa, tetapi dampaknya tetap terasa.",
      },
      law: {
        title: "Hukum terus berubah",
        body: "Makin banyak negara menyusun aturan AI sendiri. AI tanpa sensor akan diawasi lebih ketat.",
      },
      rivals: {
        title: "Pihak lain juga bisa",
        body: "Kode kami terbuka dan pesaing kecil bergerak cepat. Kami harus tetap lebih baik.",
      },
    },
  },
  start: {
    title: "Bagaimana memulainya?",
    steps: {
      write: {
        title: "Anda menghubungi kami",
        body: "Ceritakan siapa Anda, kira-kira berapa dana yang Anda pikirkan, dan apa yang ingin Anda ketahui.",
      },
      talk: {
        title: "Kita berbicara",
        body: "Anda bertanya. Kami juga menunjukkan angka yang tidak ada di halaman ini.",
      },
      decide: {
        title: "Anda memutuskan",
        body: "Jangan terburu-buru dan mintalah nasihat independen. Belum ada kesepakatan sebelum kedua pihak tanda tangan.",
      },
    },
    notice:
      "Halaman ini adalah undangan untuk berbicara. Ini bukan penawaran penjualan saham atau efek lain, dan kami tidak menjanjikan imbal hasil apa pun.",
  },
};
