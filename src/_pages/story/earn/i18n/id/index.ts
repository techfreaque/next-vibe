import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hasilkan uang dengan {{appName}}: komisi referal bulanan",
    category: "Penghasilan",
    description:
      "Bagikan {{appName}}, dapat {{directPct}} dari setiap pembayaran referal Anda selama mereka bayar. Terbitkan skill, dapat {{skillBonusPct}} dari pengguna yang dibawa orang lain.",
    imageAlt: "Hasilkan uang dengan {{appName}}",
    keywords:
      "{{appName}}, program referal, afiliasi, komisi berulang, skill AI, penghasilan pasif",
  },
  hero: {
    eyebrow: "Penghasilan",
    title: "Bagikan yang Anda pakai. Dibayar tiap bulan.",
    subtitle:
      "{{directPct}} dari setiap pembayaran orang yang Anda ajak, bukan sekali saja, tapi setiap bulan mereka membayar. Terbitkan skill dan dapatkan {{skillBonusPct}} setiap kali orang lain membagikannya.",
    ctaPrimary: "Ambil link Anda",
    ctaSecondary: "Buat skill",
  },
  start: {
    label: "Dari nol",
    title: "Tiga langkah. Tak perlu punya audiens.",
    intro:
      "Anda tidak perlu jadi influencer. Satu teman yang terus berlangganan sudah membayar Anda setiap bulan.",
    step1: {
      title: "Ambil link Anda",
      body: "Buat akun gratis dan buka halaman referal. Link pribadi Anda siap dalam hitungan detik.",
    },
    step2: {
      title: "Bagikan link atau skill",
      body: "Tempel link di chat, README, atau video. Atau terbitkan skill: link berbaginya otomatis membawa kode referal Anda.",
    },
    step3: {
      title: "Dapat bagian dari setiap pembayaran",
      body: "{{directPct}} dari semua yang mereka bayar, terus berulang. Saat anggota lain mengajak seseorang lewat skill Anda, Anda juga mendapat {{skillBonusPct}} dari pengguna itu.",
    },
  },
  split: {
    label: "Pembagiannya",
    title: "Ke mana setiap pembayaran mengalir",
    perUser: "Per pengguna dengan paket {{examplePrice}}/bln",
  },
  facts: {
    direct: "per referal, berulang",
    skill: "sebagai pembuat skill, saat orang lain membagikannya",
    payout: "penarikan kripto minimum",
    hours: "proses pencairan kripto",
    hoursValue: "{{cryptoPayoutHours}} jam",
  },
  cta: {
    title: "Link Anda tinggal satu klik.",
    subtitle:
      "Akun gratis. Tanpa minimum belanja. Penghasilan menjadi kredit setelah masa refund {{holdDays}} hari. Tarik ke BTC atau USDC mulai {{minPayout}}.",
    primary: "Ambil link Anda",
    secondary: "Baca panduan pemula",
    partners: "Untuk kreator dan newsletter",
  },
};
