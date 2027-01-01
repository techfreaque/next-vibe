import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Penerimaan pembayaran",
    titleShort: "Penerimaan",
    description:
      "Lihat pembayaran yang diterima, pengembalian dana, dan penerimaan setelah pengembalian dana per hari atau bulan. Tinjau pendapatan berulang pada akhir periode.",
    tags: {
      revenue: "Pendapatan",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Jenis",
        description:
          "Paket kredit, langganan baru, ganti paket, beli lagi, perpanjangan, atau semua",
      },
      provider: {
        label: "Pemroses pembayaran",
        description: "Hanya pembayaran melalui pemroses ini",
      },
      currency: {
        label: "Mata uang",
        description: "Hanya pembayaran dalam mata uang ini (USD, EUR, PLN)",
      },
      plan: {
        label: "Paket langganan",
        description: "Hanya pembayaran dan langganan untuk paket ini",
      },
      includeInternal: {
        label: "Sertakan akun admin",
        description: "Hitung juga pembayaran dari akun admin",
      },
    },
    response: {
      window: "Periode",
      appliedFilters: "Filter aktif",
      kpis: "Angka utama",
      revenueByKind: "Pendapatan menurut jenis",
      revenueByProcessor: "Pendapatan menurut pemroses",
      subscriptionFlow: "Langganan baru dan berakhir",
      byPlan: "Menurut paket atau produk",
      byCurrency: "Menurut mata uang",
      byProcessor: "Menurut pemroses pembayaran",
      recentPayments: "Pembayaran terbaru",
      fxRates: "Kurs ke USD",
    },
    errors: {
      validation: {
        title: "Filter tidak valid",
        description: "Periksa periode dan filter, lalu coba lagi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk sebagai admin untuk melihat pendapatan.",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Hanya admin yang dapat melihat pendapatan.",
      },
      notFound: {
        title: "Tidak ada hasil",
        description: "Tidak ada pembayaran yang cocok.",
      },
      server: {
        title: "Laporan gagal dimuat",
        description: "Gagal menyusun laporan pendapatan. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan saat memuat laporan.",
      },
      network: {
        title: "Gangguan koneksi",
        description: "Server tidak dapat dijangkau.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Terapkan atau buang perubahan filter terlebih dahulu.",
      },
      conflict: {
        title: "Konflik data",
        description: "Data berubah saat dimuat. Muat ulang laporan.",
      },
    },
    success: {
      title: "Laporan siap",
      description: "Data pendapatan dimuat",
    },
  },
  widget: {
    retainedOriginalFees: "Biaya awal yang ditahan",
    originalAmount: "Jumlah awal",
    blendedRate: "Kurs rata-rata ke USD",
    retainedAfter30Days: "Masih aktif setelah 30 hari",
    checkoutConversion: {
      title: "Konversi pembayaran Whop menurut perangkat",
      hint: "Yang dihitung adalah checkout Whop pertama setiap pembeli per hari UTC. Pembayaran dihitung jika Whop mengonfirmasinya dalam {{hours}} jam. Periode yang dipilih dan periode sebelumnya mencakup semua pembelian melalui Whop.",
      device: "Perangkat",
      noComparison: "Tidak ada periode pembanding",
      counts: "{{paid}} dibayar / {{opened}} dibuka",
      devices: {
        mobile: "Ponsel",
        desktop: "Komputer",
        tablet: "Tablet",
        unknown: "Tidak diketahui",
      },
    },
    costs: {
      title: "Penerimaan menurut pemroses pembayaran",
      subtitle:
        "Lihat dana masuk, pengembalian, tagihan balik, biaya, dan dana yang tersisa.",
      totalFees: "Biaya pembayaran",
      disputeFeeAmount: "Biaya sengketa dan peringatan {{amount}}",
      processingFees: "Biaya pemrosesan",
      processingFeesHint: "Biaya per penjualan: {{rate}} dari bruto",
      disputeCosts: "Biaya sengketa",
      disputeCostsHint:
        "Biaya peringatan dan sengketa, refund karena peringatan dan chargeback yang kalah: {{rate}} dari bruto",
      disputeFees: "Biaya sengketa dan peringatan",
      alertRefunds: "Pengembalian karena peringatan sengketa",
      chargebacks: "Chargeback yang kalah",
      otherRefunds: "Pengembalian kepada pelanggan dan lainnya",
      afterFees: "Tersisa setelah biaya",
      afterFeesHint:
        "Bruto dikurangi refund, biaya pemroses dan chargeback yang kalah",
      footer:
        "Biaya dan debit akibat sengketa berasal dari catatan terverifikasi. Biaya yang ditahan sudah termasuk dalam biaya pemrosesan.",
      givenBack: {
        title: "Biaya atas uang yang dikembalikan",
        month: "Bulan",
        cause: "Penyebab",
        keptFees: "Biaya yang ditahan setelah pengembalian",
        total: "Total biaya",
        note: "Pembayaran yang dikembalikan atau kalah sengketa pada periode ini, menurut bulan uang keluar. Catatan lama tidak menyebut jenis biaya.",
        kinds: {
          payment_processing_fixed_fee: "Biaya tetap per pembayaran",
          payment_processing_percentage_fee: "Biaya dasar kartu",
          whop_processing_fee: "Biaya pemrosesan Whop",
          fraud_prevention_fee: "Pemeriksaan penipuan",
          fx_percentage_fee: "Konversi mata uang",
          billing_percentage_fee: "Biaya penagihan",
          orchestration_percentage_fee: "Biaya perutean pembayaran",
          cross_border_percentage_fee: "Biaya kartu internasional",
          sales_tax_fee: "Biaya pajak penjualan",
          three_ds_fixed_fee: "Biaya 3D Secure",
          dispute_alert_fee: "Biaya peringatan bank",
          payment_dispute_fee: "Biaya sengketa",
          notStored: "Jenis tidak disimpan",
        },
      },
      movement: "Transaksi",
      currentPeriod: "Periode ini",
      priorPeriod: "Periode sebelumnya",
      protectiveRefunds: "Pengembalian untuk mencegah penipuan",
      refundFees: "Biaya pengembalian dana",
      eventCount: "Jumlah {{count}}",
      unavailable: "Tidak tersedia",
      retainedFees: "Biaya awal yang ditahan: {{amount}}",
      deletedCustomer: "Akun pelanggan dihapus",
    },
    answer: "Dana bersih yang diterima pada periode ini sebesar {{amount}}.",
    loadingReport: "Memuat pendapatan operasional…",
    operatingTitle: "Berapa yang terkumpul?",
    currencyBasis: "Nominal berupa perkiraan dalam USD",
    today: "Pendapatan bersih hari ini",
    todayInProgress: "Data hari ini masih berjalan.",
    collectionsTrend: "Tren penerimaan dan pengembalian dana",
    collectionsTrendHint:
      "Pembayaran, pengembalian dana, dan penerimaan bersih menurut tanggal pembukuan.",
    showMetrics: "Tampilkan lebih banyak metrik",
    hideMetrics: "Tampilkan lebih sedikit metrik",
    emptyHint:
      "Ubah tanggal atau hapus filter untuk memperluas cakupan laporan.",
    filterDisclosure: "Filter",
    extra: {
      grossHint: "Langganan {{subs}} · paket {{packs}} · perkiraan USD",
      newSubsHint:
        "Langganan dimulai pada periode ini · {{count}} pembayaran pertama",
      churn30Hint:
        "Berakhir pada periode ini · tingkat berhenti 30 hari {{rate}}",
      notLoaded: "Laporan gagal dimuat. Muat ulang untuk mencoba lagi.",
      firstPayments: "Pembayaran pertama langganan",
      openAll: "Buka semua pembayaran",
      churnChart: "Tingkat berhenti langganan 30 hari",
      churnNote:
        "Dari semua orang dengan paket yang akan diperpanjang selama 30 hari tersebut. Paket dianggap hilang pada hari dibatalkan. Pengembalian dana pencegahan dan sengketa tidak dihitung.",
      kindPack: "Paket kredit",
      kindNew: "Pembayaran pertama langganan",
      kindRenewal: "Perpanjangan",
      paid: "Dibayar",
      subscriptionNote:
        "Angka langganan mengabaikan filter jenis dan mata uang.",
      netHint:
        "Penerimaan kotor dikurangi pengembalian, biaya tercatat, dan tagihan balik yang kalah.",
      mrrChart: "Tren MRR",
      mrrNote:
        "Paket yang akan ditagih lagi. Paket dihitung sampai hari dibatalkan.",
      churnRate: "{{rate}} dari langganan yang aktif pada awal periode",
      seriesMrr: "MRR",
      seriesActive: "Langganan aktif",
      packUnknown: "Paket kredit, jumlah kredit tidak tercatat",
      filterIgnored: "Filter jenis dan mata uang tidak memengaruhi angka ini",
      processorAll: "Semua pemroses pembayaran",
      currencyAll: "Semua mata uang",
    },
    group: {
      money: "Keuangan",
      customers: "Pelanggan dan langganan",
      volume: "Volume pembayaran",
    },
    kpi: {
      grossRevenueUsd: "Penerimaan kotor",
      netRevenueUsd: "Penerimaan bersih",
      refundsUsd: "Pengembalian dana",
      mrrUsd: "MRR",
      payingCustomers: "Pelanggan yang membayar",
      activeSubscriptions: "Langganan aktif",
      newSubscriptions: "Langganan baru",
      churnedSubscriptions: "Berakhir",
      renewals: "Perpanjangan",
      packPurchases: "Pembelian paket",
      disputes: "Sengketa pembayaran",
      failedPayments: "Pembayaran gagal",
    },
    hint: {
      grossRevenueUsd: "Dana yang diterima sebelum pengembalian dana",
      netRevenueUsd:
        "Penerimaan kotor dikurangi pengembalian dana pada periode ini",
      refundsUsd: "Pengembalian dana yang berhasil pada periode yang dipilih",
      mrrUsd: "Paket yang akan ditagih lagi, tahunan / 12",
      payingCustomers: "Akun dengan minimal satu pembayaran yang diterima",
      activeSubscriptions:
        "Diperpanjang pada akhir periode, tanpa paket yang dibatalkan",
      newSubscriptions: "Langganan yang dimulai pada periode ini",
      churnedSubscriptions:
        "Paket yang dibatalkan atau tidak dibayar pada periode ini",
      renewals: "Pembayaran perpanjangan yang diterima",
      packPurchases: "Pembayaran paket kredit yang diterima",
      disputes: "Sengketa tagihan balik yang dibuka pada periode ini",
      failedPayments: "Pembayaran yang gagal pada periode ini",
    },
    chart: {
      kind: "Pendapatan menurut jenis",
      processor: "Pendapatan menurut pemroses",
      flow: "Langganan baru dan berakhir",
    },
    series: {
      pack: "Paket kredit",
      newSubscription: "Langganan baru",
      planChange: "Ganti paket",
      boughtAgain: "Beli lagi",
      renewal: "Perpanjangan",
      new: "Baru",
      churned: "Berakhir",
    },
    breakdown: {
      byPlan: "Menurut paket atau produk",
      byCurrency: "Menurut mata uang",
      byProcessor: "Menurut pemroses pembayaran",
      recent: "Pembayaran terbaru",
      recentHint:
        "Klik pembayaran untuk membukanya di daftar transaksi pemroses.",
      drillHint: "Klik baris untuk memfilter laporan.",
      plan: "Paket atau produk",
      currency: "Mata uang",
      processor: "Pemroses pembayaran",
      payment: "Pembayaran",
    },
    column: {
      revenueUsd: "Pendapatan",
      amount: "Nominal dalam mata uang asli",
      payments: "Pembayaran",
      customers: "Pelanggan",
      failed: "Gagal",
      refundsUsd: "Dana dikembalikan",
      usd: "USD",
    },
    label: {
      creditPack: "Paket kredit ({{credits}})",
      creditPackLarge: "Paket kredit (2,500)",
      pack: "Paket kredit",
      newSubscription: "Langganan baru, paket tidak tercatat",
      renewal: "Perpanjangan, paket tidak tercatat",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Nilai transaksi Whop dikonversi dengan kurs ECB yang tersimpan untuk tanggal masing-masing transaksi. Tiap mata uang menampilkan kurs rata-rata tertimbang untuk periode yang dipilih.",
    subscriptionNote:
      "Angka langganan hanya mengikuti filter pemroses dan paket.",
    filter: {
      kind: "Jenis",
      provider: "Pemroses pembayaran",
      currency: "Mata uang",
      plan: "Paket langganan",
      internal: "Termasuk admin",
    },
    empty: "Tidak ada penerimaan atau pengembalian dana pada periode ini",
    includeInternal: "Sertakan admin",
    answerZeroBoth:
      "Tidak ada pembayaran terkumpul di periode ini (periode sebelumnya juga {{prior}}).",
    answerZeroNoPrior: "Tidak ada pembayaran terkumpul di periode ini.",
    answerZeroFromPrior:
      "Tidak ada pembayaran terkumpul di periode ini, turun dari {{prior}} di periode sebelumnya.",
    answerFromZero:
      "Terkumpul {{current}} bersih di periode ini (naik dari {{prior}} sebelumnya).",
    answerUp:
      "Terkumpul {{current}} bersih, naik {{change}} dari {{prior}} di periode sebelumnya.",
    answerDown:
      "Terkumpul {{current}} bersih, turun {{change}} dari {{prior}} di periode sebelumnya.",
    answerSteady:
      "Terkumpul {{current}} bersih, tetap dibanding {{prior}} di periode sebelumnya.",
    preset7d: "7 hari terakhir",
    preset30d: "30 hari terakhir",
    presetThisMonth: "Bulan ini",
    preset90d: "90 h",
    exportCsv: "Ekspor CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "CSV disalin",
    copyFailed: "Gagal menyalin CSV",
    widenTo90Days: "Perluas ke 90 hari",
    resetFilters: "Reset filter",
    todayPaceLabel: "Hari ini sejauh ini ({{day}} hingga {{time}} UTC)",
    todayPaceHeadline: "{{net}} bersih dari {{count}} pembayaran",
    todayPaceDetail:
      "Bruto {{gross}}, pengembalian {{refunds}} ({{protective}} untuk pencegahan)",
    todayPaceOpen: "Lihat hari ini",
    recurring: {
      refundCohort:
        "Pengembalian dana pelanggan untuk {{count}} dari {{base}} pembayaran",
      refundCohortRule:
        "Ditampilkan mulai {{rate}} dari pembayaran pada periode itu.",
      refundCohortRate:
        "Sebanyak {{rate}} pembayaran pada periode ini menerima pengembalian dana pelanggan.",
      opening: "Aktif di awal",
      new: "Paket berbayar baru",
      reactivated: "Mulai membayar lagi",
      expansion: "Harga bulanan naik",
      contraction: "Harga bulanan turun",
      left: "Dibatalkan atau berakhir",
      paymentFailed: "Pembayaran gagal",
      protective: "Pengembalian dana pencegahan dan sengketa",
      moved: "Pindah penyedia pembayaran",
      closing: "Aktif di akhir",
      scheduled: "Dibatalkan, masih berjalan",
      late: "Di antaranya, pembayaran terlambat",
      paidOnce: "Dibayar sekali, tanpa perpanjangan",
      endsSoon: "Segera berakhir",
      endsSoonCount: "{{count}} paket yang dibatalkan masih berjalan",
      notCounted:
        "Tidak dihitung: {{ending}} paket dibatalkan yang segera berakhir ({{endingAmount}}) dan {{once}} yang dibayar sekali ({{onceAmount}})",
      transferIn: "Masuk ke filter ini",
      transferOut: "Keluar dari filter ini",
      endsBy: "Paket terakhir berakhir paling lambat {{date}}",
      basis:
        "Perkiraan pendapatan langganan bulanan dalam USD. Dasarnya harga yang dibayar setelah diskon, sebelum biaya pemrosesan. Pembayaran tahunan dibagi ke dua belas bulan. Pajak yang dicatat terpisah dan paket kredit tidak dihitung.",
      customerNoReason: "Pelanggan membatalkan tanpa memberi alasan",
      refunded: "Dana dikembalikan",
      expired: "Masa berbayar berakhir",
      details: "Langganan pada baris ini · {{count}}",
      churnObserved:
        "Berhenti dalam 30 hari terakhir: {{rate}} ({{count}} dari {{base}})",
      smallSample: "Pelanggan sedikit",
      cohorts: "Masih membayar setelah 30 hari, menurut minggu mulai",
      cohortPending: "Belum diketahui ({{base}} mulai)",
      cohortRetained: "{{count}} dari {{base}} bertahan",
      renewals: "Perpanjangan pertama yang akan datang",
      renewalCounts:
        "{{days}} hari ke depan: {{count}} jatuh tempo, {{scheduled}} sudah dibatalkan",
      sampleSizes: "Jumlah orang di setiap titik",
      sample: "{{rate}} · {{base}} orang",
    },
    whyMrrTitle: "Mengapa pendapatan langganan bulanan berubah",
    mrrOpening: "MRR awal",
    mrrNew: "Langganan baru ({{count}})",
    mrrExpansion: "Ekspansi ({{count}})",
    mrrContraction: "Penurunan ({{count}})",
    mrrChurned: "Dibatalkan ({{count}})",
    mrrClosing: "MRR akhir",
    mrrNoMovement: "Tidak ada pergerakan MRR langganan di periode ini.",
    cancellationsTitle: "Mengapa langganan berakhir",
    cancellationsEmpty: "Tidak ada pembatalan langganan di periode ini.",
    cancellationCount: "{{count}} dibatalkan",
    cancellationUnspecified: "Tidak ada alasan diberikan",
    needsYouTitle: "Perlu perhatian Anda",
    needsYouSubtitle: "{{count}} item untuk diperiksa",
    needsYouEmptyTitle: "Tidak ada yang perlu perhatian di periode ini",
    needsYouEmptyDetail:
      "Memeriksa sengketa, perpanjangan gagal dan masa tenggang, rasio pengembalian di atas 5%, serta pembatalan.",
    attentionDisputesTitle: "{{count}} sengketa terbuka",
    attentionDisputesDetail:
      "Sengketa yang dibuka pada periode terpilih memerlukan tinjauan bukti.",
    attentionDisputesRule: "Aturan: Setiap sengketa yang dibuka pada periode",
    attentionDisputesAction: "Buka pembayaran",
    attentionFailedTitle: "{{count}} pembayaran gagal",
    attentionFailedWithGraceTitle:
      "{{count}} pembayaran gagal, {{grace}} di masa tenggang",
    attentionFailedDetail:
      "Tagihan atau perpanjangan gagal di masa tenggang berisiko kehilangan akses.",
    attentionFailedRule:
      "Aturan: Pembayaran gagal atau perpanjangan aktif di masa tenggang",
    attentionFailedAction: "Tinjau yang gagal",
    attentionRefundsTitle: "Pengembalian mencapai {{amount}}",
    attentionRefundsDetail:
      "Rasio pengembalian adalah {{rate}} dari penerimaan kotor periode ini.",
    attentionRefundsRule:
      "Aturan: Rasio pengembalian minimal 5% dari penerimaan kotor",
    attentionRefundsAction: "Lihat pengembalian",
    attentionChurnTitle: "{{count}} langganan berakhir",
    attentionChurnDetail:
      "Tinjau langganan yang berakhir dan alasan pembatalan.",
    attentionChurnRule: "Aturan: Langganan yang berakhir pada periode",
    attentionChurnAction: "Lihat yang dibatalkan",
    planAll: "Semua paket",
    customDates: "Tanggal khusus",
  },
  enums: {
    kind: {
      all: "Semua",
      pack: "Paket",
      newSubscription: "Pembayaran pertama",
      planChange: "Ganti paket",
      boughtAgain: "Beli lagi",
      renewal: "Perpanjangan",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Menunggu",
      processing: "Diproses",
      succeeded: "Berhasil",
      failed: "Gagal",
      canceled: "Dibatalkan",
      refunded: "Dana dikembalikan",
      expired: "Kedaluwarsa",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
