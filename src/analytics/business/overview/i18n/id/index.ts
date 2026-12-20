import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  platformSummary: {
    reviewPayouts: "Tinjau permintaan pencairan",
    creditsPurchased: "Kredit yang dibeli dalam 30 hari",
    creditsUsed: "Kredit yang dipakai dalam 30 hari",
    creditsUnused: "Kredit berbayar yang belum dipakai",
    activeSubscriptions: "Langganan aktif",
    renewalsSoon: "Diperpanjang dalam 7 hari",
    pastDueSubscriptions: "Langganan yang lewat jatuh tempo",
    pendingPayouts: "Permintaan pencairan tertunda",
    pendingPayoutValue: "Dana yang menunggu pencairan",
    messagesSent: "Email terkirim",
    messagesBounced: "Email terpental",
    messagesFailed: "Email gagal dikirim",
    activeCompanies: "Perusahaan aktif",
    inactiveCompanies: "Perusahaan nonaktif",
    totalConnections: "Koneksi",
    grossReceipts: "Penerimaan kotor",
    refunds: "Pengembalian dana",
    netReceipts: "Penerimaan setelah pengembalian dana",

    valuationBasis:
      "Margin dihitung dari nilai kredit pada harga resmi dikurangi biaya penyedia. Hanya pemakaian dengan biaya tercatat yang dihitung.",
    valuationCost: "Perkiraan biaya AI",
    valuationMargin: "Perkiraan margin pemakaian AI",
    newAccount: "Pendaftaran akun",
    receivedPayment: "Pembayaran diterima",
    completedTask: "Tugas terjadwal selesai",
    operations: "Operasional",
    emptyActivity: "Tidak ada aktivitas pada periode ini.",
    period: "30 hari terakhir dibandingkan 30 hari sebelumnya",
    retry: "Coba lagi",
    title: "Ringkasan platform",
    description:
      "Lihat akuisisi, pendapatan, dan kondisi layanan selama 30 hari terakhir.",
    unavailable: "Tidak tersedia",
    recent: "Aktivitas terbaru",
    recentPayments: "Pembayaran terbaru",
    emptyPayments: "Tidak ada pembayaran dalam 30 hari terakhir.",
  },
  category: "Analitik",
  tags: {
    analytics: "Analitik",
    overview: "Ringkasan",
  },
  get: {
    title: "Ringkasan bisnis",
    titleShort: "Ringkasan",
    description:
      "Bandingkan trafik, prospek, pendaftaran, pelanggan yang membayar, pendapatan, biaya AI, dan peringatan dengan periode sebelumnya. Klik angka untuk membuka laporan terkait.",
    response: {
      window: "Periode",
      generatedAt: "Data per",
      acquisition: "Akuisisi",
      referral: "Referal",
      money: "Keuangan",
      ops: "Operasional",
    },
    widget: {
      today: "Hari ini (UTC)",
      topCustomers: "Pelanggan teratas",
      kpi: {
        toolOutOfCreditsRefusals:
          "Panggilan alat ditolak karena kredit tidak cukup",
        visits: "Kunjungan manusia",
        humanLeads: "Prospek baru",
        botLeadsHint: "{{count}} prospek dari bot tidak dihitung",
        botVisitsHint: "{{count}} kunjungan bot tidak dihitung",
        excludedLeadsHint:
          "{{bots}} prospek dari bot dan {{unknown}} prospek tak dikenal tidak dihitung",
        excludedVisitsHint:
          "{{bots}} kunjungan bot dan {{unknown}} kunjungan tak dikenal tidak dihitung",
        creditSpendHintNoPrevCost:
          "Biaya penyedia {{cost}} (belum tercatat pada periode sebelumnya). Tamu memakai {{guests}}.",
        creditSpendHintNoCompare:
          "Biaya penyedia {{cost}}. Tamu memakai {{guests}}.",
        payersHint: "Pelanggan unik yang membayar pada periode ini",
        signups: "Pendaftaran",
        signupRateHint: "{{rate}} dari prospek baru",
        payers: "Pelanggan yang membayar",
        revenue: "Penerimaan kotor",
        revenueHint:
          "Pembayaran yang diterima sebelum pengembalian dana, dalam perkiraan USD",
        revenueNetHint:
          "Penerimaan dalam perkiraan USD. Tersisa {{net}} setelah biaya penyedia AI.",
        creditSpend: "Pemakaian AI (kredit terpakai)",
        guestSpendHint: "{{amount}} dipakai oleh tamu",
        creditSpendHint:
          "Biaya penyedia {{cost}} (sebelumnya {{previous}}). Tamu memakai {{guests}}.",
        margin: "Margin pemakaian AI",
        marginPartial: "Margin AI (sebagian)",
        marginHint:
          "Biaya penyedia {{cost}}. Tagihan dikurangi biaya yang tercatat.",
        marginBaseHint:
          "{{rate}} dari tagihan pemakaian sebesar {{base}} yang biayanya tercatat. Biaya penyedia {{cost}}.",
        marginRateHint:
          "Margin {{margin}} dari {{base}} dengan biaya tercatat ({{coverage}} dari pemakaian).",
        errors: "Kesalahan yang belum ditangani",
        errorsHint: "{{count}} kejadian pada periode ini",
        botShare: "Persentase prospek dari bot",
        botShareHint:
          "{{count}} prospek dari bot. Sumber terbesar ada di Perlu perhatian.",
        botShareTopHint:
          "{{count}} prospek dari bot. Lonjakan terbesar di {{prefix}}.",
      },
      trafficChart: "Prospek dan pendaftaran dari manusia",
      trafficChartHint: "Bot tidak dihitung",
      moneyChart: "Tren penerimaan kotor",
      moneyChartHint:
        "Pembayaran yang diterima per periode, sebelum pengembalian dana.",
      series: {
        visits: "Kunjungan",
        leads: "Prospek baru",
        signups: "Pendaftaran",
        revenueUsd: "Pendapatan",
        spendUsd: "Tagihan pemakaian AI",
        upstreamCostUsd: "Biaya penyedia",
      },
      sources: "Sumber pertama prospek",
      sourcesDimension: "Kanal",
      sourcesHint:
        "Aktivitas periode ini menurut kanal pertama yang dijangkau setiap orang",
      referralsHint:
        "Klik, pendaftaran, dan pembayaran yang tercatat atas kode ini pada periode tersebut",
      leadShare: "Persentase prospek",
      revenueShare: "Persentase pendapatan",
      footerSources:
        "Pendapatan pada baris ini mencapai {{rows}} dari total {{total}} pada periode ini",
      footerReferrals:
        "Pendapatan yang tercatat atas kode sebagai dasar komisi mencapai {{rows}} dari total {{total}} pada periode ini",
      referrals: "Kode referal teratas",
      referralsDimension: "Kode",
      columns: {
        leads: "Prospek",
        signups: "Pendaftaran",
        payers: "Pelanggan yang membayar",
        clicks: "Klik",
        revenueUsd: "Pendapatan",
        conversion: "Prospek yang mendaftar",
        clickToSignup: "Klik yang berujung pendaftaran",
      },
      alerts: {
        severity: { high: "Tinggi", medium: "Sedang", low: "Rendah" },
        title: "Perlu perhatian",
        none: "Tidak ada yang perlu ditangani pada periode ini.",
        abuse:
          "Lonjakan prospek ditemukan di {{count}} rentang IP. Terbesar di {{prefix}} ({{leads}} prospek).",
        payouts: "{{count}} permintaan pencairan menunggu ({{amount}})",
        tasks: "{{count}} tugas terjadwal gagal",
        connections: "{{count}} koneksi jarak jauh bermasalah",
        failedPayments: "{{count}} pembayaran gagal dalam 30 hari terakhir",
        disputes: "{{count}} sengketa pembayaran masih terbuka",
        costCoverage:
          "Biaya penyedia tercatat untuk {{coverage}} pemakaian AI. Margin hanya mencakup bagian tersebut.",
        unattributed:
          "Sumber {{share}} pendapatan tidak diketahui ({{amount}})",
        errors:
          "{{count}} kesalahan belum ditangani, dengan {{occurrences}} kejadian pada periode ini",
        errorsSince:
          "{{count}} kesalahan belum ditangani, dengan {{occurrences}} kejadian sejak {{date}} (awal pencatatan harian)",
      },
      open: {
        acquisition: "Laporan akuisisi",
        funnel: "Corong konversi",
        referrals: "Ringkasan referal",
        revenue: "Laporan pendapatan",
        usage: "Laporan pemakaian AI",
        errors: "Log kesalahan",
      },
      unavailable: "Bagian ini gagal dimuat.",
      asOf: "Data per {{time}}. Cache berlaku satu menit.",
      loading: "Memuat ringkasan",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk sebagai admin untuk melihat ringkasan bisnis.",
      },
      validation: {
        title: "Periode tidak valid",
        description: "Periksa periode dan tanggalnya.",
      },
      server: {
        title: "Ringkasan gagal dimuat",
        description: "Gagal menghitung ringkasan. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan saat memuat ringkasan.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau.",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Hanya admin yang dapat melihat ringkasan bisnis.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Ringkasan tidak tersedia.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Data berubah saat dimuat. Coba lagi.",
      },
    },
    success: {
      title: "Ringkasan dimuat",
      description: "Ringkasan bisnis untuk periode yang dipilih.",
    },
  },
};
