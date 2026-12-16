import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Sudah membangun dengan AI? Kini dapat uang dari berbagi.",
    description:
      "Untuk developer: README, artikel blog, dan tutorial Anda sudah punya potensi referral. Ini hitungannya, plus bonus saat orang lain membagikan skill Anda.",
    category: "Program Affiliate",
    imageAlt: "Terminal developer dengan statistik penghasilan di samping kode",
    keywords:
      "program referral developer, affiliate AI, penghasilan pasif developer, monetisasi open source",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Untuk developer",
    readTime: "5 menit baca",
    title:
      "Anda membangun sesuatu dengan AI. Kini dapatkan penghasilan dari membagikannya.",
    subtitle:
      "Anda sudah merilis karya dengan AI. Tautan referral Anda adalah sumber pendapatan yang belum Anda nyalakan.",
  },
  useCase: {
    title: "Tempat developer biasa merekomendasikan tool",
    p1: "Anda sudah membuat konten yang mengarahkan orang ke berbagai tool. Artikel blog tentang workflow Anda. README yang menyebut AI yang Anda pakai. Tutorial YouTube. Jawaban di Discord saat Anda merekomendasikan sebuah platform. Semua itu punya potensi referral yang dibiarkan begitu saja oleh kebanyakan developer.",
    p2: "Di mana pun Anda biasa menyebut {{appName}}, tambahkan tautan referral Anda. Orang yang mengklik dan berlangganan memberi Anda {{directPct}} dari setiap pembayaran mereka: setiap bulan, selamanya. Anda tidak mengubah apa yang Anda katakan. Anda hanya menambahkan tautannya.",
    examples: [
      'README GitHub: "Saya membangun ini dengan API {{appName}}. Coba: [tautan Anda]"',
      'Footer artikel blog: "Tool yang saya pakai: ...{{appName}} untuk akses AI [tautan ref]"',
      'Discord/Slack: "Saya sudah pakai {{appName}}. Ini tautan referral saya kalau mau ikut"',
      'Deskripsi YouTube: "Tool AI di video ini: {{appName}} [tautan referral]"',
    ],
  },
  skillAngle: {
    title: "Terbitkan skill: dapat bagian saat orang lain membagikannya",
    p1: "Setiap skill yang Anda terbitkan punya tautan yang bisa dibagikan. Bagikan sendiri dan Anda mendapat {{directPct}} langsung seperti biasa. Saat anggota lain membagikannya dengan tautan mereka sendiri, Anda tetap mendapat {{skillBonusPct}} dari setiap pembayaran pengguna tersebut, selamanya.",
    p2: "Ini yang sering terlewat: Anda mendapat {{skillBonusPct}} sebagai pembuat skill bahkan saat orang lain yang membagikan skill Anda. Seorang pengguna menemukan skill Anda di direktori, membagikan tautannya ke teman: temannya mendaftar, Anda mendapat {{skillBonusPct}} dari pembayarannya. Otomatis. Platform melacak siapa pembuat skill, bukan siapa yang membagikan tautan. Skill Anda bekerja untuk Anda bahkan saat bukan Anda yang mempromosikannya.",
    p3: "Sematkan tautan skill Anda di README GitHub. Posting di Discord developer. Setiap orang yang mendaftar lewat tautan itu membayar Anda {{directPct}}. Setiap orang yang dibawa orang lain ke skill Anda membayar Anda {{skillBonusPct}}. Satu skill, dua jalur penghasilan.",
  },
  math: {
    title: "Hitungannya (angka nyata)",
    subtitle:
      "Tautan Anda ({{directPct}}) vs. skill Anda yang dibagikan orang lain ({{skillBonusPct}})",
    tableHeaderProfile: "Profil pengguna",
    tableHeaderSpend: "Belanja bulanan",
    tableHeaderDirect: "Langsung saja ({{directPct}})",
    tableHeaderSkill: "Orang lain membagikan skill Anda ({{skillBonusPct}})",
    rows: [
      {
        profile: "Pelanggan Starter",
        spend: "{{planPrice}}/bln",
        direct: "{{planEarn}}/bln",
        skill: "{{planSkillEarn}}/bln",
      },
      {
        profile: "Starter + 1 paket kredit",
        spend: "{{plusPackSpend}}/bln",
        direct: "{{plusPackEarn}}/bln",
        skill: "{{plusPackSkillEarn}}/bln",
      },
      {
        profile: "Pengguna berat: Starter + {{heavyPacks}} paket",
        spend: "{{heavySpend}}/bln",
        direct: "{{heavyEarn}}/bln",
        skill: "{{heavySkillEarn}}/bln",
      },
      {
        profile: "Power user: Starter + {{powerPacks}} paket",
        spend: "{{powerSpend}}/bln",
        direct: "{{powerEarn}}/bln",
        skill: "{{powerSkillEarn}}/bln",
      },
    ],
    note: "Satu power user lewat tautan Anda memberi Anda {{powerEarn}}/bln. Setara {{powerVsPlan}} pelanggan paket sekaligus. Developer sudah terbiasa membayar tool AI. Mereka cepat berlangganan dan jarang berhenti.",
    growthNote:
      "Seiring {{appName}} menambah model dan kemampuan, ARPU cenderung naik. Referral yang Anda buat hari ini menghasilkan lebih banyak tahun depan tanpa kerja tambahan.",
  },
  chain: {
    title: "Rantainya: saat referral Anda mereferensikan orang lain",
    p1: "Saat orang yang Anda referensikan mereferensikan orang lain, Anda juga mendapat bagian dari pembayaran tersebut. Ini rinciannya:",
    level0:
      "Anda → referral langsung: {{directPct}} dari setiap pembayaran, selamanya",
    level1:
      "Referral mereka (level 2): ~{{skillBonusPct}} dari setiap pembayaran (setengah dari pool upline, yang totalnya {{uplinePct}})",
    level2: "Level 3: ~{{level3Pct}} dari setiap pembayaran",
    level3: "Level 4: ~{{level4Pct}} dari setiap pembayaran",
    level4: "Level 5: ~{{level5Pct}} dari setiap pembayaran",
    total:
      "Total pembayaran maksimum untuk semua penerima: ~{{totalPct}} dari satu pembayaran",
    p2: "Catatan jujur: bonus rantai cepat mengecil. {{directPct}} langsung + {{skillBonusPct}} skill adalah sumber pendapatan sebenarnya. Jika Anda membangun secara terbuka dan referral Anda juga developer, rantainya bisa bertambah, tapi jangan mengoptimalkan kedalaman. Optimalkan referral langsung yang berkualitas.",
  },
  crypto: {
    title: "Pencairan dalam kripto: tanpa rekening bank",
    p1: "Penghasilan dicairkan dalam BTC atau USDC. Diproses dalam 48 jam setelah disetujui. Pencairan minimum {{minPayout}}: sekitar {{payoutPowerMonths}} bulan dari satu power user, atau {{payoutPlanMonths}} bulan-pelanggan di Starter.",
    p2: "Atau ubah penghasilan langsung menjadi kredit platform. Jika Anda sendiri memakai {{appName}}, penghasilan referral menutup biaya pemakaian Anda.",
  },
  close: {
    title: "Nyalakan alirannya",
    p1: "Anda sudah membangun, menulis, dan membicarakan tool AI. Menambahkan tautan referral tidak memakan biaya dan hanya butuh lima menit. Terbitkan juga skill, dan Anda ikut mendapat bagian saat orang lain membagikannya.",
    p2: "Komisi berulang, pendapatan per pengguna yang terus naik, dan referral antardeveloper yang berlipat saat Anda membangun secara terbuka.",
    createCode: "Buat kode referral Anda",
    joinDiscord: "Gabung ke Discord",
  },
};
