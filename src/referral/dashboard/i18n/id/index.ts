import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  backToChat: "Kembali ke chat",
  title:
    "Bagikan link Anda. Dapat {{directPct}} dari tiap pembayaran. Selamanya.",
  description:
    "Siapa pun yang mendaftar lewat link Anda memberi Anda {{directPct}} dari setiap pembayarannya. Tanpa kedaluwarsa, tanpa batas. Publikasikan skill dan dapat {{skillBonusPct}} dari pengguna yang dibawa orang lain.",
  tagline: "Referral & skill",

  hero: {
    directEarning: "Anda dapat",
    directNote: "dari orang yang Anda ajak, selamanya",
    bonusEarning: "Sebagai kreator skill",
    bonusNote: "saat orang lain membagikan skill Anda, berulang selamanya",
  },

  commissionTable: {
    youLabel: "Anda",
    perMonth: "/ bln",
    colLevel: "Siapa yang dapat",
    colCut: "Bagian",
    alwaysYours: "selalu milik Anda",
    heroLabel: "dari setiap pembayaran",
    heroSub: "Berulang. Selamanya.",
    chainTitle: "10 pelanggan. Pendapatan Anda per bulan.",
    chainSubtitle:
      "Setiap level separuh dari level di atasnya. Terbentuk sekali saat pendaftaran: dibayar selamanya.",
    whoLabel0: "Anda: yang merujuk mereka langsung",
    whoLabel1: "Kreator skill (jika berbeda) atau perujuk Anda",
    whoLabel2: "Perujuk dari perujuk mereka",
    whoLabel3: "Level 4",
    whoLabel4: "Level 5",
    whoLabel5: "Level 6",
    tableNote:
      "Link referral: {{directPct}} per pengguna. Skill Anda dibagikan orang lain: {{skillBonusPct}} per pengguna. Keduanya berulang, selamanya.",
  },

  // Story scenario section
  story: {
    title: "Cara rantai ini berlipat",
    subtitle:
      "10 pelanggan yang sama. Setiap level yang aktif menambah total Anda: selamanya.",
    totalLabel: "Total / bln",
    addedLabel: "+{{amount}} dari level ini",
    levelLabel: "Level {{n}} aktif",
    level1Desc: "10 pelanggan langsung Anda. Masing-masing {{directPct}}.",
    level2Desc: "Rujukan Anda merujuk orang lain. Anda ikut dapat bagian.",
    level3Desc: "Rujukan mereka merujuk lagi. Rantainya terus tumbuh.",
    level4Desc: "Tingkat keempat. Masih membayar.",
    level5Desc: "Tingkat kelima.",
    level6Desc: "Tingkat keenam. Setiap sen, selamanya.",
    noob: {
      label: "Baru mulai",
      earning: "~{{story_noob_earning}}/bln",
      desc: "{{story_noob_users}} pelanggan berbayar lewat link referral Anda. Masing-masing {{directPct}}: penghasilan pasif dari satu tweet atau postingan blog.",
    },
    mid: {
      label: "Audiens berkembang",
      earning: "~{{story_mid_earning}}/bln",
      desc: "{{story_mid_users}} pelanggan: campuran link referral dan link skill. Sebagian teman mereka juga mendaftar. Rantainya tumbuh sendiri.",
    },
    pro: {
      label: "Kreator mapan",
      earning: "~{{story_pro_earning}}/bln",
      desc: "{{story_pro_users}} pelanggan dari link referral + skill, plus pendapatan upline dari orang yang mereka rujuk. Berlipat penuh.",
    },
  },

  overview: {
    title: "Pendapatan Anda",
    subtitle: "Statistik live. Diperbarui di setiap pembayaran.",
  },

  howItWorks: {
    title: "Cara kerjanya",
    step1Title: "Buat kode referral",
    step1Body:
      "Buat kode unik untuk audiens berbeda: teman, Discord, postingan blog. Masing-masing dilacak terpisah.",
    step2Title: "Bagikan link Anda",
    step2Body:
      "Link referral → {{directPct}} per pengguna, selamanya. Skill Anda dibagikan orang lain → {{skillBonusPct}} per pengguna. Dua sumber, tanpa kerja tambahan.",
    step3Title: "Terima bayaran",
    step3Body:
      "Pendapatan terbuka {{holdDays}} hari setelah setiap pembayaran: masa refund. Setelah itu pakai sebagai kredit atau tarik ke BTC/USDC mulai {{minPayout}}.",
  },

  manage: {
    codesSubtitle: "Salin link, bagikan, lihat hasilnya.",
  },
  myCodes: {
    title: "Link Anda",
  },
  cta: {
    title: "Buat akun untuk mulai menghasilkan",
    description:
      "Dapatkan link referral Anda. {{directPct}} dari setiap pembayaran: berulang, tanpa kedaluwarsa. Publikasikan skill dan dapat {{skillBonusPct}} saat orang lain membagikannya.",
    signUp: "Buat akun",
    logIn: "Masuk",
    pitch1: "Komisi referral {{directPct}}: berulang, tanpa kedaluwarsa",
    pitch2:
      "Publikasikan skill → {{skillBonusPct}} dari setiap pengguna yang dibawa orang lain",
    pitch3:
      "Terbuka {{holdDays}} hari setelah pembayaran. Penarikan BTC/USDC mulai {{minPayout}}.",
  },
  payout: {
    title: "Tarik pendapatan Anda",
    description: "Dua cara memakai hasil Anda",
    useAsCredits: "Pakai sebagai kredit chat",
    useAsCreditsDesc:
      "Instan. Tanpa minimum. Dikonversi 1:1 menjadi kredit percakapan AI.",
    cryptoPayout: "Tarik ke kripto",
    cryptoPayoutDesc: "BTC atau USDC ke alamat wallet Anda.",
    minimumNote:
      "Minimum: {{minPayout}}. Diproses dalam {{cryptoPayoutHours}} jam setelah disetujui.",
  },
  audienceCallout: {
    title: "Dua cara menghasilkan",
    newTitle: "Link referral: {{directPct}} per pengguna",
    newBody:
      "Bagikan kode Anda. Siapa pun yang mendaftar dan membayar memberi Anda {{directPct}} dari setiap pembayaran, setiap bulan, selamanya. Posting sekali. Hasilkan selamanya.",
    newCta: "Dapatkan link referral",
    proTitle: "Kreator skill: {{skillBonusPct}} per pengguna",
    proBody:
      "Bangun skill. Bagikan link-nya. Setiap orang yang mendaftar lewat link Anda sendiri membayar Anda {{directPct}}, berulang. Pengalinya: saat orang lain membagikan skill Anda dengan link mereka, Anda tetap dapat {{skillBonusPct}} sebagai pembuat skill. Platform mencatat kepemilikan skill: atribusi pasif tanpa kerja tambahan.",
    proCta: "Buat skill",
  },
  discord: {
    title: "Gabung komunitas",
    description:
      "Berbagi strategi, bertanya, terhubung dengan sesama pencari penghasilan.",
    cta: "Gabung Discord",
  },
};
