import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    conversionRate: "Porsi referral yang membeli",
    totalSpent: "Kredit terpakai",
    yearlyCount: "Langganan tahunan",
    monthlyCount: "Langganan bulanan",
    canceledCount: "Langganan dibatalkan",
    trialingCount: "Langganan masa percobaan",
  },
  get: {
    title: "Ringkasan langganan",
    titleShort: "Ringkasan langganan",
    description:
      "Lihat berapa banyak langganan yang aktif, dalam masa uji coba, atau menunggak.",
    form: {
      title: "Dasbor statistik",
      description: "Metrik bisnis agregat",
    },
    timePeriodOptions: {
      title: "Periode waktu",
      description: "Atur rentang waktu",
    },
    timePeriod: {
      label: "Periode",
      description: "Interval pengelompokan",
    },
    dateRangePreset: {
      label: "Rentang tanggal",
      description: "Rentang tanggal siap pakai",
    },
    response: {
      revenueStats: {
        title: "Pendapatan",
        description: "Metrik pendapatan",
        mrr: { label: "MRR" },
        arr: { label: "ARR" },
        totalRevenue: { label: "Total pendapatan" },
        avgOrderValue: { label: "Rata-rata pesanan" },
      },
      subscriptionStats: {
        title: "Langganan",
        description: "Jumlah langganan",
        activeCount: { label: "Aktif" },
        trialingCount: { label: "Uji coba" },
        pastDueCount: { label: "Menunggak" },
        canceledCount: { label: "Dibatalkan" },
        churnRate: { label: "Tingkat berhenti" },
      },
      intervalStats: {
        title: "Interval penagihan",
        description: "Perbandingan bulanan vs tahunan",
        monthlyCount: { label: "Bulanan" },
        yearlyCount: { label: "Tahunan" },
        yearlyRevenuePct: { label: "% Pendapatan tahunan" },
      },
      creditStats: {
        title: "Kredit",
        description: "Metrik paket kredit",
        totalPurchased: { label: "Dibeli" },
        spentFromFree: { label: "Dari jatah gratis" },
        totalSpent: { label: "Terpakai" },
        packsSold: { label: "Paket terjual" },
        avgPackSize: { label: "Rata-rata ukuran paket" },
      },
      referralStats: {
        title: "Referral",
        description: "Metrik program referral",
        totalReferrals: { label: "Referral" },
        conversionRate: { label: "Konversi" },
        totalEarned: { label: "Diperoleh mitra" },
        pendingPayouts: { label: "Pencairan tertunda" },
      },
      growthMetrics: {
        title: "Pertumbuhan",
        description: "Tren pendapatan dan langganan",
        revenueChart: {
          label: "Pendapatan dari waktu ke waktu",
          description: "Tren pendapatan",
        },
        subscriptionChart: {
          label: "Pertumbuhan langganan",
          description: "Tren langganan aktif",
        },
      },
      businessInsights: {
        title: "Wawasan",
        description: "Metrik yang dihasilkan",
        generatedAt: { label: "Dibuat pada" },
      },
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat statistik",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      server: {
        title: "Langganan gagal dimuat",
        description: "Coba muat ulang ringkasan langganan.",
        detail: "Gagal menyusun statistik: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Statistik tidak tersedia",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: { title: "Berhasil", description: "Statistik berhasil dibuat" },
  },
  widget: {
    loading: "Memuat jumlah langganan",
    paidPacks: "Paket berbayar: langganan + dibeli",
    canceledShare: "Porsi dibatalkan, sepanjang waktu",
    spentSplit:
      "{{packs}} diambil dari paket (seperti di Paket kredit) · {{free}} dari jatah gratis",
    creditsSold: "Kredit terjual",
    creditsSoldHint:
      "Langganan dan paket yang dibeli. Pemberian gratis dan penghasilan referral tidak termasuk.",
    pastDueHint: "Pembayaran gagal, masih dihitung sebagai pelanggan",
    yearlyShare: "Paket tahunan",
    yearlyShareHint:
      "Porsi langganan aktif, uji coba, dan menunggak yang ditagih tahunan",
    showLegacy: "Tampilkan cuplikan pendapatan lama",
    hideLegacy: "Sembunyikan cuplikan pendapatan lama",
    approxUsd: "perkiraan USD",
    openLabel: "Buka:",
    linkSubscriptions: "Daftar langganan",
    linkPurchases: "Paket kredit",
    linkReferrals: "Referral",
    apply: "Terapkan",
    sectionSubscriptions: "Langganan",
    sectionSubscriptionsHint: "Status terkini di seluruh langganan",
    activePaid: "Langganan aktif",
    activePaidHint: "Tidak termasuk uji coba dan langganan menunggak.",
    churnHint:
      "Yang dibatalkan dari total aktif, uji coba, menunggak, dan dibatalkan. Bukan tingkat berhenti bulanan.",
    sectionCredits: "Kredit",
    purchasedHint: "Kredit dalam paket yang dimiliki akun",
    spentHint: "Kredit yang terpakai oleh penggunaan",
    sectionReferrals: "Referral",
    sectionLegacy: "Cuplikan pendapatan lama",
    sectionLegacyHint:
      "Digantikan oleh laporan pendapatan. Dikonversi ke perkiraan USD.",
    revenueReportTitle: "Pendapatan pembayaran",
    revenueReportHint:
      "Lihat pembayaran aktual menurut mata uang, tanggal, dan jenis. Buka total mana pun untuk meninjau pembayarannya.",
    openRevenueReport: "Buka laporan pendapatan",
    refresh: "Muat ulang",
    filters: "Filter",
  },
  stats: {
    timePeriod: {
      day: "Hari",
      week: "Minggu",
      month: "Bulan",
      quarter: "Triwulan",
      year: "Tahun",
    },
    dateRange: {
      today: "Hari ini",
      yesterday: "Kemarin",
      last7Days: "7 hari terakhir",
      last30Days: "30 hari terakhir",
      last90Days: "90 hari terakhir",
      thisWeek: "Minggu ini",
      lastWeek: "Minggu lalu",
      thisMonth: "Bulan ini",
      lastMonth: "Bulan lalu",
      thisQuarter: "Triwulan ini",
      lastQuarter: "Triwulan lalu",
      thisYear: "Tahun ini",
      lastYear: "Tahun lalu",
      custom: "Kustom",
    },
  },
};
