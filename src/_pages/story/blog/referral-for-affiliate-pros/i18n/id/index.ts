import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Affiliate marketing untuk langganan AI: apa bedanya",
    description:
      "Untuk affiliate marketer berpengalaman: kenapa referral langganan AI punya ekonomi jangka panjang yang lebih baik daripada kebanyakan program affiliate lain.",
    category: "Program Affiliate",
    imageAlt: "Grafik pertumbuhan pendapatan berulang dari waktu ke waktu",
    keywords:
      "affiliate marketing AI, komisi berulang, program affiliate SaaS, referral unbottled ai",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Untuk pro affiliate",
    readTime: "6 menit baca",
    title: "Saya affiliate marketer. Apa bedanya dengan langganan AI?",
    subtitle:
      "Anda sudah paham cara kerja program affiliate. Ini alasan program yang satu ini layak diperhatikan.",
  },
  recurringMath: {
    title: "Hitungan pendapatan berulang",
    p1: "Kebanyakan program affiliate membayar Anda sekali. E-commerce: satu potongan per penjualan. Uji coba software: biaya tetap saat upgrade. {{appName}} membayar {{directPct}} dari setiap pembayaran langganan, setiap bulan, selamanya. Itu mengubah hitungannya secara signifikan.",
    p2: "Dasarnya adalah paket Starter {{planPrice}}/bulan. Dengan {{directPct}}, itu {{planEarn}}/bulan per referral. Tapi ini yang menggerakkan angkanya:",
    powerUserTitle: "Pengali power user",
    powerUserBody:
      "Developer dan pengguna berat AI menjalankan agen, API, serta pembuatan gambar atau video di atas paket mereka, dan membeli paket kredit sambil jalan. Power user dengan belanja {{powerSpend}}/bulan memberi Anda {{powerEarn}}/bulan secara berulang. Setara {{powerVsPlan}} referral paket dalam satu orang.",
    floorTitle: "ARPU naik seiring platform tumbuh",
    floorBody:
      "Setiap kali {{appName}} menambah model, kemampuan, atau modalitas pembuatan, pelanggan yang sudah ada membelanjakan lebih banyak. Referral yang Anda buat enam bulan lalu bernilai lebih tinggi hari ini dibanding saat Anda membuatnya, tanpa kerja tambahan dari Anda.",
    tableHeaderProfile: "Profil pengguna",
    tableHeaderSpend: "Belanja bulanan",
    tableHeaderYouEarn: "Pendapatan Anda/bln",
    row1Profile: "Pelanggan Starter",
    row1Spend: "{{planPrice}}",
    row1Earn: "{{planEarn}}",
    row2Profile: "Starter + 1 paket kredit",
    row2Spend: "{{plusPackSpend}}",
    row2Earn: "{{plusPackEarn}}",
    row3Profile: "Pengguna berat: Starter + {{heavyPacks}} paket",
    row3Spend: "{{heavySpend}}",
    row3Earn: "{{heavyEarn}}",
    row4Profile: "Power user: Starter + {{powerPacks}} paket",
    row4Spend: "{{powerSpend}}",
    row4Earn: "{{powerEarn}}",
  },
  structure: {
    title: "Struktur komisi lengkap",
    p1: "Referral langsung: {{directPct}} dari setiap pembayaran orang yang Anda referensikan langsung. Ini selalu milik Anda, seumur hidup, apa pun yang terjadi.",
    p2: "Bonus skill: jika seseorang mendaftar lewat tautan anggota lain ke skill yang Anda terbitkan, Anda mendapat {{skillBonusPct}} dari pembayaran mereka, di luar {{directPct}} yang didapat anggota itu. Skill adalah preset AI yang bisa dibagikan, dan siapa pun bisa membuat serta menerbitkannya. Detail penting untuk pro affiliate: Anda mendapat {{skillBonusPct}} sebagai pembuat skill bahkan saat orang lain yang membagikan tautan skill Anda. Seorang pengguna menemukan skill Anda di direktori lalu membagikannya. Anda tetap tercatat. Kepemilikan skill dilacak oleh platform, bukan oleh siapa yang menyebarkan tautannya. Hasilnya atribusi pasif yang tidak perlu Anda kelola.",
    p3: "Rantai multi-level: pool tambahan {{uplinePct}} dibagikan ke hingga 5 level rantai referral Anda dengan peluruhan geometris, setiap level mendapat setengah dari level di atasnya. Referral dari referral langsung Anda memberi ~{{skillBonusPct}}, referral mereka ~{{level3Pct}}, dan seterusnya. Total pembayaran maksimum untuk semua penerima: ~{{totalPct}} dari satu pembayaran.",
    p4: "Terus terang saja: bonus rantai cepat mengecil. {{directPct}} langsung + {{skillBonusPct}} skill adalah sumber pendapatan sebenarnya. Jangan bangun strategi di atas kedalaman multi-level. Bangun di atas referral langsung yang berkualitas dan skill yang layak terbit.",
  },
  audience: {
    title: "Siapa yang paling cepat jadi pelanggan",
    intro:
      "Inti tawaran {{appName}}: AI tanpa sensor dengan {{modelCount}} model, filter konten yang diatur pengguna, open source, privasi nomor satu. Itu paling mengena pada:",
    group1Title: "Developer dan pengguna teknis",
    group1Body:
      "Sudah membayar beberapa tool AI. Ingin lebih sedikit batasan. ARPU tinggi, retensi tinggi, mereferensikan orang lain di komunitasnya. Target terbaik.",
    group2Title: "Pengguna yang peduli privasi",
    group2Body:
      "Pengguna Signal, pelanggan VPN, dan orang yang meng-host sendiri. Open source dan riwayat incognito yang tetap di browser menarik bagi kelompok ini. Mereka tidak percaya platform tertutup.",
    group3Title: "Kreator konten",
    group3Body:
      "Penulis, YouTuber, blogger yang memakai AI untuk draf, riset, dan naskah. Diuntungkan oleh model tanpa sensor untuk fiksi, kasus ekstrem, atau topik kontroversial.",
    group4Title: "Awam yang penasaran soal AI",
    group4Body:
      "Orang yang mengikuti gelombang AI tapi kewalahan oleh pilihan. Satu platform dengan semua model besar plus alternatif tanpa sensor. Konten tutorial berkonversi baik di sini.",
  },
  promotion: {
    title: "Angle promosi yang menghasilkan konversi",
    angle1Title:
      '"Saya membandingkan 10 tool AI: ini satu-satunya yang saya pakai terus"',
    angle1Body:
      "Konten perbandingan adalah pendorong affiliate terbaik untuk kategori ini. Buka dengan ragam model, harga, dan posisi kebebasan berbicara dibanding tool satu model.",
    angle2Title: "Komunitas developer",
    angle2Body:
      "README GitHub, Discord developer, r/LocalLLaMA, Hacker News. Pengguna teknis punya ARPU lebih tinggi dan secara alami mereferensikan orang lain di komunitasnya. Terbitkan juga skill di sana: Anda dapat bagian saat orang lain membagikannya.",
    angle3Title: "Komunitas privasi dan self-hosting",
    angle3Body:
      "r/selfhosted, forum privasi, Mastodon. Kode open source dan opsi host sendiri diterima dengan baik. Pengguna ini membenci platform tertutup.",
    angle4Title: "Konten tutorial dengan tool-nya",
    angle4Body:
      '"Cara memakai AI untuk X" dengan {{appName}} sebagai tool spesifiknya. Asisten coding, menulis, riset: kasus pemakaian spesifik berkonversi lebih baik daripada review AI umum.',
  },
  payouts: {
    title: "Mekanisme pencairan",
    p1: "Pencairan minimum: {{minPayout}}. Setara {{payoutPlanMonths}} bulan-pelanggan di Starter, atau sekitar {{payoutPowerMonths}} bulan dari satu power user.",
    p2: "Pilihan: BTC, USDC (diproses dalam 48 jam setelah disetujui), atau kredit platform (instan). Tanpa rekening bank.",
    p3: "Pelacakan: dashboard real-time yang menampilkan pengunjung, pendaftaran, pendapatan, dan penghasilan per kode. Buat beberapa kode untuk kampanye berbeda.",
  },
  close: {
    title: "Layak masuk ke portofolio Anda",
    p1: "Bukan program dengan bayaran tertinggi yang akan Anda jalankan. Tapi komisi berulang di kategori yang tumbuh cepat, dengan segmen power user yang sudah belanja besar dan terus naik. Itu kelas aset yang berbeda dari pembayaran affiliate sekali bayar.",
    p2: "Jika audiens Anda beririsan dengan salah satu kelompok di atas, sebuah kode dan satu postingan layak dicoba.",
    createCode: "Buat kode referral Anda",
    joinDiscord: "Gabung ke Discord",
  },
};
