import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Pendaftaran",
  titleShort: "Pendaftaran",
  description:
    "Siapa yang mendaftar, dari kanal atau kode ref mana, berapa yang terverifikasi, tetap aktif, dan membayar, serta siapa yang menghabiskan kredit gratis. Setiap angka dibandingkan dengan periode sebelumnya, dan setiap kartu atau baris membuka daftar akun terkait.",
  category: "Pengguna",
  tag: "Statistik",
  response: {
    window: "Periode",
    kpis: "KPI",
    totals: "Total",
    signupTrend: "Pendaftaran dari waktu ke waktu",
    activityTrend: "Aktivitas dari waktu ke waktu",
    funnel: "Corong pendaftaran",
    byChannel: "Menurut kanal",
    byRefCode: "Menurut kode ref",
    byPlan: "Pelanggan menurut paket",
    byLocale: "Menurut bahasa",
    freeBurners: "Pemakai kredit gratis terbesar",
  },
  widget: {
    cohortNote:
      "Hasil hingga saat ini. Pendaftar lama punya waktu lebih panjang untuk memverifikasi, memakai kredit, atau membayar.",
    activityToggle: "Aktivitas akun",
    reviewUnverified: "Tinjau {{count}} pendaftar belum terverifikasi",
    planLapsed: "Langganan berakhir",
    planPacks: "Hanya paket kredit",
    groups: {
      abuse: "Penyalahgunaan",
      signups: "Pendaftaran periode ini",
      accounts: "Semua akun cocok, periode ini",
    },
    cliHint:
      "Akun di balik pendaftaran ini: vibe users-list --audience=enums.audience.humans --signupFrom={{from}} --signupTo={{to}}",
    loading: "Menghitung angka...",
    filters: "Filter",
    openUsers: "Buka akun",
    empty: "Belum ada pendaftaran di periode ini.",
    noJourney: "(tidak tercatat)",
    noRefCodes: "Tidak ada pendaftaran dengan kode ref di periode ini.",
    noSubscribers: "Tidak ada pelanggan aktif di kohort ini.",
    noBurners: "Tidak ada yang menghabiskan kredit gratis di periode ini.",
    signedUpOn: "bergabung {{date}}",
    banned: "Diblokir",
    unverified: "Belum terverifikasi",
    kpi: {
      revenuePerPayerHint: "Pendapatan periode ini / akun berbayar",
      revenuePerPayer: "Pendapatan per pembayar",
      revenuePeriod: "Pendapatan di periode ini",
      activatedRate: "Memakai kredit",
      signups: "Pendaftaran",
      signupsHint:
        "Mendaftar di periode ini. {{total}} akun cocok sepanjang waktu",
      verifiedRate: "Terverifikasi",
      paidConversion: "Konversi berbayar",
      ofSignups: "{{count}} dari {{total}} pendaftar",
      activeUsers: "Akun aktif",
      activeHint: "Semua akun cocok yang memakai kredit di periode ini",
      payingUsers: "Akun berbayar",
      payingHint: "Semua akun cocok yang membayar di periode ini",
      revenue: "Pendapatan",
      revenueHint:
        "Semua akun cocok, pembayaran berhasil di periode ini, dalam USD",
      freeBurn: "Pemakaian kredit gratis",
      freeBurnHint:
        "Kredit yang dipakai akun yang belum pernah membayar. Akun: {{count}}",
      banned: "Pendaftar diblokir",
      bannedHint: "Mendaftar di periode ini, kini diblokir",
    },
    series: {
      paid: "Berbayar",
      verified: "Terverifikasi, belum bayar",
      unverified: "Belum terverifikasi, belum bayar",
      active: "Akun aktif",
      paying: "Akun berbayar",
    },
    funnel: {
      paid: "Berbayar",
      active: "Memakai kredit",
      verified: "Email terverifikasi",
      signups: "Mendaftar",
    },
    charts: {
      signups: "Pendaftaran",
      signupsHint:
        "Akun baru per kelompok waktu, dipecah berdasarkan tindakannya. Klik batang untuk membuka daftar akun.",
      activity: "Aktivitas",
      activityHint:
        "Semua akun cocok per kelompok waktu. Legenda menampilkan akun unik di periode ini",
      funnel: "Tahapan pendaftaran",
      funnelHint:
        "Pendaftar di periode ini yang mencapai tiap tahap. Jumlah cocok dengan kartu di atas.",
      byChannel: "Pendaftaran menurut kanal sentuh pertama",
      byChannelHint:
        "Sentuhan pertama para pendaftar ini. Pendapatan = pembayaran mereka di periode ini",
      byRefCode: "Pendaftaran menurut kode ref",
      byRefCodeHint:
        "Pendaftaran yang tercatat pada kode, atau kode kunjungan pertama. Bisa melebihi baris kanal ref:",
      byPlan: "Akun berbayar menurut paket",
      byPlanHint:
        "Akun yang membayar di periode ini beserta pendapatannya; totalnya cocok dengan kartu Pembayar dan Pendapatan",
      byLocale: "Pendaftaran menurut bahasa",
      freeBurners: "Pemakai kredit gratis terbesar",
      freeBurnersHint:
        "Belum pernah membayar, pemakaian kredit terbanyak di periode ini",
    },
    columns: {
      ofSignups: "% pendaftar",
      accounts: "Akun",
      milestone: "Tahap",
      active: "Memakai kredit",
      creditsGranted: "Diberikan",
      creditsSpentTotal: "Sepanjang waktu",
      creditBalance: "Saldo",
      signups: "Pendaftaran",
      verified: "Terverifikasi",
      paid: "Berbayar",
      conversion: "Konv.",
      revenue: "Pendapatan periode",
      channel: "Kanal",
      refCode: "Kode ref",
      plan: "Paket",
      subscribers: "Akun",
      revenueWindow: "Pendapatan",
      locale: "Bahasa",
      account: "Akun",
      creditsSpent: "Di periode",
    },
    definitions:
      "Hanya manusia secara bawaan: admin dan domain uji dikecualikan. Aktif = memakai kredit pada dompet sendiri atau dompet tamu tertaut. Pendapatan dalam USD memakai kurs tetap. Konversi menghitung pembayaran kapan saja setelah mendaftar.",
  },
  errors: {
    validation: {
      title: "Permintaan statistik tidak valid",
      description: "Periksa rentang dan tanggal",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat statistik",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Diperlukan peran admin untuk melihat statistik",
    },
    notFound: {
      title: "Tidak ada data",
      description: "Tidak ada laporan untuk rentang ini",
    },
    server: {
      title: "Gagal menghitung statistik",
      description: "Server gagal menghitung statistik pengguna",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Server tidak dapat dijangkau",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan saat menghitung statistik",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan bentrok dengan data saat ini",
    },
  },
  success: {
    title: "Statistik siap",
    description: "Statistik pengguna berhasil dihitung",
  },
  figures: {
    title: "Akun orang sungguhan",
    verifiedRate: "Orang yang mengonfirmasi email",
    activatedRate: "Orang baru yang memakai kredit",
    paidConversion: "Orang baru yang membayar",
    activeAccounts: "Akun yang memakai kredit",
    freeBurn: "Kredit yang dipakai orang yang belum pernah membayar",
    bannedSignups: "Akun baru yang kini diblokir",
    signupOutcomes: "Orang baru menurut status hari ini",
    activity: "Akun yang memakai kredit dari waktu ke waktu",
    byLocale: "Orang baru menurut bahasa",
    freeBurners: "Pemakaian kredit terbanyak tanpa membayar",
    ofSignups: "{{count}} dari {{total}} orang baru, tanpa admin dan akun uji",
  },
};
