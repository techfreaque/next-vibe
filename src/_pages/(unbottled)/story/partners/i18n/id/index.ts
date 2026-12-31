import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Program Partner {{appName}}: {{directPct}} berulang, tanpa batas",
    category: "Partner",
    description:
      "Kreator, newsletter, direktori: dapat {{directPct}} dari tiap pembelian orang yang Anda kirim ke {{appName}}. Berulang, tanpa batas. Kredit atau BTC/USDC.",
    imageAlt: "Program Partner {{appName}}",
    keywords:
      "{{appName}}, program afiliasi, program partner, afiliasi AI tanpa sensor, komisi berulang, program kreator, sponsor newsletter, affiliate program",
  },
  hero: {
    eyebrow: "Program partner",
    title:
      "Audiens Anda ingin AI tanpa diceramahi. Dapat bayaran karena mengirim mereka.",
    subtitle:
      "{{directPct}} dari setiap pembelian mereka, selama mereka membayar. Tanpa batas. Satu link terlacak per video, edisi, atau listing, jadi Anda tahu persis apa yang menghasilkan.",
    ctaPrimary: "Dapatkan link partner Anda",
    ctaSecondary: "Baca ketentuannya",
  },
  facts: {
    commission: "dari setiap pembelian, berulang",
    capValue: "Tanpa batas",
    cap: "untuk rujukan maupun komisi",
    holdValue: "{{holdDays}} hari",
    hold: "masa refund, lalu jadi milik Anda",
    minPayout: "penarikan minimum",
  },
  audience: {
    label: "Untuk siapa",
    title: "Dibuat untuk yang sudah sering bicara soal AI",
    intro:
      "Jika audiens Anda sering kena penolakan, filter, atau tembok harga, pitch-nya sudah ada di tangan Anda. Kami beri link dan angkanya.",
    creators: {
      title: "Kreator",
      body: "YouTube, TikTok, streaming. Pasang satu link per video di deskripsi. Lihat video mana yang membawa pengguna berbayar, bukan cuma klik.",
    },
    newsletters: {
      title: "Newsletter dan blog",
      body: "Satu link per edisi atau postingan. Pembaca yang mendaftar tetap tercatat atas nama Anda, jadi satu sebutan terus menghasilkan.",
    },
    directories: {
      title: "Direktori dan situs ulasan",
      body: "Cantumkan kami dengan link Anda. Setiap pengguna yang mendaftar dari listing Anda terikat dengan Anda selamanya.",
    },
  },
  steps: {
    label: "Cara kerjanya",
    title: "Aktif dalam lima menit",
    intro:
      "Tanpa pendaftaran, tanpa antrean persetujuan, tanpa minimum audiens.",
    step1: {
      title: "Buat akun gratis",
      body: "Daftar. Halaman referral langsung terbuka setelahnya.",
    },
    step2: {
      title: "Buat kode, lalu link per penempatan",
      body: "Pilih kode referral sekali. Lalu buat link terlacak untuk tiap video, edisi, atau listing. Masing-masing menghitung kunjungan, pendaftar, dan komisinya sendiri.",
    },
    step3: {
      title: "Bagikan",
      body: "Deskripsi, komentar yang disematkan, footer newsletter, listing direktori. Siapa pun yang mendaftar lewat link itu jadi milik Anda.",
    },
    step4: {
      title: "Dapat bayaran dari setiap pembelian",
      body: "{{directPct}} dari setiap pembayaran langganan dan paket kredit yang mereka beli. Setelah masa refund {{holdDays}} hari, komisi berubah jadi kredit yang bisa dipakai atau ditarik.",
    },
  },
  terms: {
    label: "Ketentuan",
    title: "Semua yang menentukan penghasilan Anda",
    intro:
      "Tidak ada level yang harus dikejar. Semua yang menentukan pembayaran Anda ada di tabel ini.",
    rows: {
      commission: {
        term: "Komisi",
        value:
          "{{directPct}} dari setiap pembelian pengguna yang Anda rujuk: langganan dan paket kredit.",
      },
      duration: {
        term: "Durasi",
        value:
          "Berulang selama mereka terus membayar. Begitu seseorang mendaftar lewat link Anda, ia tetap milik Anda.",
      },
      cap: {
        term: "Batas",
        value: "Tidak ada. Tidak untuk jumlah pengguna, tidak untuk komisi.",
      },
      hold: {
        term: "Masa refund",
        value:
          "Komisi baru berstatus tertunda selama {{holdDays}} hari. Refund atau chargeback dalam masa itu membatalkannya. Setelahnya, komisi dikonfirmasi.",
      },
      payout: {
        term: "Pembayaran",
        value:
          "Pakai komisi yang dikonfirmasi sebagai kredit 1:1, atau tarik ke BTC atau USDC.",
      },
      minimum: {
        term: "Penarikan minimum",
        value:
          "{{minPayout}}. Pembayaran kripto diproses dalam {{cryptoPayoutHours}} jam setelah disetujui.",
      },
      second: {
        term: "Level kedua",
        value:
          "Saat orang yang Anda rujuk membawa pengguna mereka sendiri, Anda juga mendapat {{level2Pct}} dari pembayaran pengguna tersebut.",
      },
      tracking: {
        term: "Pelacakan",
        value:
          "Kode referral plus tag UTM di setiap link. Kunjungan, pendaftar, pengguna berbayar, dan komisi per link, langsung di halaman referral Anda.",
      },
    },
  },
  product: {
    label: "Ke mana Anda mengirim mereka",
    title: "Platform AI yang benar-benar bisa direkomendasikan audiens Anda",
    intro:
      "Mudah dipromosikan karena menyelesaikan hal yang sering dikeluhkan orang.",
    choice: {
      title: "Model arus utama, terbuka, dan tanpa sensor",
      body: "Model ternama di samping model terbuka dan tanpa sensor, dalam satu chat. Model tanpa sensor ada dua jenis: model arus utama yang penolakannya dipangkas, dan UncensoredLM, yang dilatih dengan buku dan dokumen yang dilarang di internet arus utama. Pengguna bebas berganti kapan saja.",
    },
    control: {
      title: "Mereka yang menentukan batasnya",
      body: "Tidak ada penolakan diam-diam yang diputuskan untuk mereka. Setiap pengguna memilih model mainstream, terbuka, atau tanpa sensor.",
    },
    free: {
      title: "Gratis untuk mulai",
      body: "Pengguna baru mencoba chat tanpa kartu. Mudah diterima audiens Anda, mudah dikonversi untuk Anda. Developer: API butuh paket apa pun, mulai {{subPrice}} per bulan.",
    },
  },
  press: {
    label: "Diulas oleh",
    title: "Diuji di proyek nyata",
    intro:
      "Media independen memakai kami untuk bekerja dan menerbitkan temuannya.",
    items: {
      tudoSobreIa: {
        meta: "Brasil · November 2026",
        body: "Membuat maskot mereka dan film 50 detik dengan model gambar, video, suara, dan musik kami. Kesimpulan: layak untuk kreator.",
        link: "Baca ulasannya (bahasa Portugis)",
      },
      companaya: {
        meta: "Ulasan AI companion · November 2026",
        body: "Menguji katalog model kami, tingkat tanpa sensor, kredit gratis, dan biaya bulanan nyata dibanding aplikasi companion khusus. Skor: 7,9/10, 5/5 untuk ragam model.",
        link: "Baca ulasannya",
      },
    },
  },
  faq: {
    label: "FAQ",
    title: "Pertanyaan yang sering diajukan partner",
    items: {
      audience: {
        q: "Apakah saya butuh jumlah audiens minimum?",
        a: "Tidak. Tanpa pendaftaran, tanpa syarat jumlah pengikut. Satu pembaca yang berlangganan membayar Anda setiap bulan selama ia bertahan.",
      },
      counts: {
        q: "Apa yang dihitung sebagai pembelian?",
        a: "Setiap pembayaran langganan dan setiap paket kredit yang dibeli pengguna rujukan. Perpanjangan juga dihitung, setiap kali.",
      },
      attribution: {
        q: "Berapa lama atribusi berlaku?",
        a: "Permanen. Saat seseorang mendaftar lewat link Anda, ia terhubung ke akun Anda selamanya. Tidak ada cookie yang kedaluwarsa setelah pendaftaran.",
      },
      placements: {
        q: "Bisakah saya melacak tiap penempatan secara terpisah?",
        a: "Bisa. Buat satu link terlacak per video, edisi, atau listing di halaman referral Anda. Masing-masing menampilkan kunjungan, pendaftar, pengguna berbayar, dan komisinya sendiri.",
      },
      refunds: {
        q: "Apa yang terjadi jika ada refund?",
        a: "Komisi berstatus tertunda selama {{holdDays}} hari. Jika pembelian di-refund atau di-chargeback dalam masa itu, komisinya dibatalkan. Setelahnya, komisi jadi milik Anda.",
      },
      payout: {
        q: "Bagaimana cara saya dibayar?",
        a: "Komisi yang dikonfirmasi masuk sebagai kredit yang bisa dipakai di platform. Atau ajukan penarikan ke BTC atau USDC mulai {{minPayout}}, diproses dalam {{cryptoPayoutHours}} jam setelah disetujui.",
      },
    },
  },
  cta: {
    title: "Link Anda tinggal lima menit lagi.",
    subtitle:
      "Akun gratis. Tanpa persetujuan. {{directPct}} dari setiap pembelian, berulang, tanpa batas.",
    primary: "Dapatkan link partner Anda",
    secondary: "Cara kerja referral",
  },
};
