import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Tinjau risiko pembayaran",
    reason: "Buka catatan risiko pembayaran dan periksa pola yang ditandai.",
    none: "Tidak perlu tindakan.",
  },
  category: "Notifikasi operasional",
  template: {
    subscription: {
      name: "Langganan baru (ops)",
      description:
        "Email operasional untuk paket baru, kembali berlangganan, pindah penyedia, dan ganti paket beserta atribusi dan pendapatan.",
    },
    pack: {
      name: "Pembelian paket kredit (ops)",
      description:
        "Email operasional untuk setiap penjualan paket kredit beserta atribusi dan total pendapatan.",
    },
  },
  title: {
    subscriptionNew: "Langganan baru",
    subscriptionReturning: "Pelanggan kembali",
    subscriptionRenewal: "Langganan diperpanjang",
    subscriptionRefused: "Perpanjangan ditolak",
    subscriptionRecovered: "Perpanjangan akhirnya dibayar",
    subscriptionLost: "Perpanjangan hilang",
    subscriptionSwitch: "Paket dipindahkan ke penyedia baru",
    subscriptionChange: "Paket diubah",
    pack: "Paket kredit terjual",
  },
  subject: {
    purchaseCluster:
      "Kemungkinan rangkaian penipuan: {{payments}} pembayaran, {{names}} nama",
    subscriptionNew:
      "Langganan baru: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Pelanggan kembali: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Perpanjangan: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Perpanjangan ditolak: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Perpanjangan akhirnya dibayar: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Perpanjangan hilang: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Pindah penyedia: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Ganti paket: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Paket: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused: "Tidak perlu tindakan. Bisa dibayar sampai {{date}}.",
    subscriptionRecovered: "Akhirnya dibayar. Batasnya {{date}}.",
    subscriptionLost: "Hilang. Batasnya {{date}}.",
    text: "Pertama ditolak {{date}}. Alasan bank: {{reason}}",
  },
  reason: {
    funds: "saldo kurang atau limit kartu terlampaui",
    bankDeclined: "bank menolak tanpa alasan",
    notAllowed: "kartu tidak mengizinkan pembayaran ini",
    security: "diblokir karena risiko keamanan",
    cardDetails: "data kartu salah atau kedaluwarsa",
    verificationFailed: "konfirmasi bank gagal",
    verificationExpired: "waktu konfirmasi bank habis",
    reviewVoided: "dihentikan pemeriksaan risiko kami atau penyedia",
    other: "alasan lain",
    none: "tidak disebutkan",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Pemegang kartu per percobaan pembayaran",
    failed: "Ditolak",
    open: "Terbuka",
    paid: "Dibayar",
    refunded: "Dikembalikan",
  },
  section: {
    who: "Siapa",
    source: "Dari mana asalnya",
    value: "Nilai",
    risk: "Risiko",
  },
  row: {
    user: "Pengguna",
    offer: "Dibeli",
    payment: "Pembayaran",
    previous: "Sebelumnya",
    firstSource: "Kunjungan pertama",
    landing: "Halaman tujuan",
    referrer: "Perujuk",
    lastCampaign: "Sentuhan kampanye terakhir",
    lastPage: "Halaman terakhir sebelum bayar",
    signupPath: "Pendaftaran",
    localeCountry: "Lokal / negara",
    device: "Perangkat",
    timeline: "Linimasa",
    purchases: "Pembelian sebelumnya",
    revenue: "Total pendapatan",
    usedLastMonth: "Kredit terpakai bulan lalu",
    nextRenewal: "Perpanjangan berikutnya",
    usedSinceRefusal: "Kredit terpakai sejak ditolak",
    balance: "Saldo kredit",
    balanceAfterPurchase: "Saldo kredit setelah pembelian",
    firstModel: "Model pertama",
    topModel: "Model paling sering dipakai",
    abuse: "Sinyal",
    admin: "Admin",
  },
  value: {
    month: "bulan ke-{{number}}",
    year: "tahun ke-{{number}}",
    endsOn: "berakhir {{date}}",
    partialPayment: "pembayaran sebagian",
    signupAt: "daftar {{date}}",
    paymentVia: "{{amount}} via {{provider}}",
    none: "tidak ada",
    unknown: "tidak diketahui",
    noLanding: {
      api: "Pendaftaran via API atau skrip, tanpa kunjungan browser",
      noVisit: "tidak ada kunjungan browser tercatat",
      noLead: "tidak ada prospek tertaut",
    },
    direct: "Langsung",
    firstVisit: "kunjungan pertama {{date}}",
    signup: "daftar +{{duration}}",
    payment: "bayar +{{duration}}",
    purchases: "{{count}} sebelum ini",
    topModel: "{{model}} ({{credits}} kredit)",
    openUser: "Buka pengguna",
    openBilling: "Penagihan",
  },
  sourceKind: {
    search: "pencarian",
    ai: "asisten AI",
    referral: "kode rujukan",
    campaign: "kampanye",
    website: "situs web",
    direct: "langsung",
  },
  abuse: {
    disposable: "domain email sekali pakai",
    sharedNetwork: "berbagi jaringan dengan {{count}} akun lain",
    hosting: "jaringan hosting / VPN (ASN {{asn}})",
  },
  footer: "Email operasional internal. Tanpa alamat IP, email disamarkan.",
};
