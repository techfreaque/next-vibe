import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "prospek",
    analytics: "analitik",
  },
  get: {
    title: "Asal pelanggan Anda",
    titleShort: "Sumber pelanggan",
    description:
      "Lihat dari mana pengunjung pertama kali menemukan Anda dan sumber mana yang mendatangkan pelanggan berbayar baru.",
    response: {
      window: "Periode",
      kpis: "Angka utama",
      trend: "Tren",
      breakdown: "Rincian",
      agents: "User agent",
      browserLanguagesLast30Days: "Bahasa browser (30 hari terakhir)",
      coverage: "Cakupan pelacakan",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk sebagai admin.",
      },
      validation: {
        title: "Filter tidak valid",
        description: "Periksa periode dan nilai filter.",
      },
      server: {
        title: "Laporan gagal dimuat",
        description: "Coba muat ulang sumber pelanggan.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau.",
      },
      forbidden: { title: "Akses ditolak", description: "Khusus admin." },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada data laporan.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Terapkan atau batalkan perubahan filter Anda.",
      },
      conflict: {
        title: "Konflik",
        description: "Data telah berubah. Muat ulang halaman.",
      },
    },
    success: {
      title: "Laporan siap",
      description: "Laporan akuisisi sudah dimuat.",
    },
  },
  widget: {
    firstPayments: "Pembayaran pertama",
    retry: "Coba lagi",
    noActivity: "Tidak ada aktivitas di rentang tanggal ini",
    clearFilters: "Hapus filter",
    showLast90Days: "Tampilkan 90 hari terakhir",

    revenue: "Pendapatan",
    humanVisits: "Kunjungan manusia",
    botVisits: "Kunjungan bot",
    botVisitsHint: "{{count}} kunjungan bot",
    unknownLeadsHint: "{{count}} lainnya tanpa user agent (tidak diketahui)",
    botsTitle: "Prospek bot",
    botsSubtitle:
      "Crawler, pratinjau, dan skrip. Klik batang grafik untuk melihat prospeknya.",
    loading: "Memuat laporan akuisisi...",
    pageSubtitle:
      "Mulai dari tabel sumber untuk melihat berapa pelanggan yang pertama kali membayar pada tanggal terpilih.",
    coverage:
      "Kunjungan dilacak sejak {{date}}. Prospek lama tetap dihitung, tetapi tanpa data kunjungan.",
    botShareHint: "{{percent}} dari prospek baru",
    leadsTitle: "Prospek manusia",
    leadsSubtitle:
      "Prospek manusia baru. Klik batang grafik untuk melihat prospeknya.",
    visitsTitle: "Kunjungan terlacak",
    visitsSubtitle:
      "Kunjungan yang tercatat. Manusia dibandingkan prospek yang terklasifikasi sebagai bot.",
    conversionsTitle: "Pendaftaran dan pembayaran",
    conversionsSubtitle: "Berdasarkan tanggal terjadinya tiap langkah.",
    breakdownTitle: "Sumber pelanggan dan pembayaran pertama",
    breakdownSubtitle:
      "Sumber diurutkan berdasarkan jumlah prospek. Pembayaran pertama menghitung pelanggan yang baru pertama kali membayar di rentang tanggal ini.",
    agentsTitle: "Siapa yang datang",
    agentsSubtitle: "Kelompok agen berdasarkan user agent.",
    browserLanguagesTitle: "Bahasa browser (30 hari terakhir)",
    browserLanguagesSubtitle:
      "Bahasa utama browser dari prospek non-bot, terlepas dari lokal URL.",
    filtersTitle: "Segmen",
    filtersSubtitle: "Saring semua angka di halaman ini.",
    apply: "Terapkan",
    empty: "Tidak ada prospek di periode ini.",
    emptyHint: "Coba rentang tanggal lain atau hapus filter.",
    visitorToSignup: "Pengunjung ke pendaftaran",
    automatedSignups: "Pendaftaran otomatis",
    automatedSignupsHint:
      "Sudah termasuk dalam Pendaftaran. Banyak akun dalam satu jam dari satu versi browser lama, tanpa aktivitas di halaman",
    bridgeWithoutAutomated:
      "Perbandingan ini tidak menghitung pendaftaran otomatis.",
    visitorToSignupHint:
      "Pendaftaran tanpa yang otomatis, dibagi kunjungan manusia",
    visitorToSignupNoVisits: "Belum ada kunjungan tercatat di periode ini",
    botsExcludedChip: "{{count}} kunjungan bot dikecualikan",
    coverageUnknownChip:
      "{{percent}} sumber tidak diketahui ({{unknown}} dari {{total}} pendaftaran)",
    coverageFullChip: "100% beratribusi",
    coverageNoSignupsChip: "Belum ada pendaftaran di periode ini",
    completeDaysCaption: "{{days}} hari penuh, sejajar hari kerja",
    todayPaceLabel: "Hari ini sejauh ini ({{day}} hingga {{time}} UTC)",
    todayPaceHeadline: "{{signups}} pendaftaran, {{payers}} pembayar pertama",
    todayPaceDetail:
      "Kemarin di jam yang sama: {{signups}} pendaftaran, {{payers}} pembayar pertama",
    todayPaceOpen: "Lihat hari ini",
    answerZero:
      "Tidak ada pendaftaran atau pembayar pertama di periode ini (periode sebelumnya juga 0).",
    answerZeroNoPrior:
      "Tidak ada pendaftaran atau pembayar pertama di periode ini.",
    answerFromZero:
      "{{signups}} pendaftaran (naik dari 0) dan {{payers}} pembayar pertama di periode ini.",
    answerUp:
      "{{signups}} pendaftaran (+{{change}} dari {{prior}}) dan {{payers}} pembayar pertama (dibanding {{priorPayers}}).",
    answerDown:
      "{{signups}} pendaftaran (-{{change}} dari {{prior}}) dan {{payers}} pembayar pertama (dibanding {{priorPayers}}).",
    answerSteady:
      "{{signups}} pendaftaran (tetap dari {{prior}}) dan {{payers}} pembayar pertama (dibanding {{priorPayers}}).",
    answerCurrent:
      "{{signups}} pendaftaran dan {{payers}} pembayar pertama di periode ini.",
    whyTitle: "Mengapa berubah",
    whySubtitle:
      "Pemisahan eksak perubahan pendaftaran antara volume trafik dan rasio konversi, serta kontribusi sumber.",
    bridgeTitle: "Jembatan trafik vs konversi",
    bridgePrior: "Periode sebelumnya",
    bridgeTraffic: "Efek volume trafik",
    bridgeTrafficDetail:
      "{{visitDelta}} kunjungan pada rasio sebelumnya {{rate}}",
    bridgeConversion: "Efek rasio konversi",
    bridgeConversionDetail:
      "Rasio bergerak ke {{rate}} pada {{visits}} kunjungan",
    bridgeCurrent: "Periode saat ini",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} pendaftaran",
    bridgeUnavailableCoverage:
      "Pelacakan kunjungan dimulai {{date}}, jadi jembatan hanya tersedia setelah kedua periode tercakup.",
    bridgeUnavailableZero:
      "Kunjungan manusia bernilai 0 pada minimal satu periode, sehingga pemisahan tidak dapat dihitung.",
    bridgeUnavailableNoPrior:
      "Pilih periode dengan perbandingan sebelumnya untuk menghitung jembatan.",
    contributionTitle: "Kontribusi sumber",
    contributionSubtitle:
      "Perubahan pendaftaran per sumber, diurutkan menurut dampak",
    contributionEmpty: "Tidak ada perubahan sumber di periode ini.",
    contributionRate: "{{rate}} konv.",
    signalsTitle: "Apa yang harus dilakukan",
    signalsSubtitle: "{{matched}} dari {{checked}} aturan cocok",
    signalsEmptyTitle:
      "Tidak ada sinyal tindakan yang terpicu ({{checked}} aturan diperiksa)",
    signalsEmptyDetail:
      "Aturan memantau sumber kreator atau kampanye dengan 30+ pendaftaran dan 0 pembayar, lonjakan 50%+ (30+ pendaftaran), penurunan 10%+ (20+ pendaftaran), cakupan sumber dikenal di bawah 70%, dan sumber baru dengan 10+ pendaftaran.",
    signalCreatorTitle:
      "{{source}}: {{signups}} pendaftaran, 0 pembayar pertama",
    signalCreatorDetail:
      "{{visits}} kunjungan manusia dan {{signups}} pendaftaran tanpa pembayaran pertama.",
    signalCreatorRule:
      "Aturan: Sumber kreator atau kampanye dengan 30+ pendaftaran dan 0 pembayar",
    signalSurgeTitle: "{{source}} naik {{percent}}",
    signalSurgeDetail:
      "{{signups}} pendaftaran dibanding {{prior}} sebelumnya ({{payers}} pembayar pertama).",
    signalSurgeRule: "Aturan: Sumber naik 50%+ dengan 30+ pendaftaran",
    signalDropTitle: "{{source}} turun {{percent}}",
    signalDropDetail:
      "{{signups}} pendaftaran dibanding {{prior}} sebelumnya ({{payers}} pembayar pertama).",
    signalDropRule: "Aturan: Sumber turun 10%+ dengan 20+ pendaftaran",
    signalCoverageTitle: "{{percent}} pendaftaran tanpa sumber dikenal",
    signalCoverageDetail:
      "{{unknown}} dari {{total}} pendaftaran datang tanpa sumber eksternal beratribusi.",
    signalCoverageRule: "Aturan: Cakupan sumber dikenal di bawah 70%",
    signalNewTitle: "Sumber baru: {{source}} ({{signups}} pendaftaran)",
    signalNewDetail:
      "{{signups}} pendaftaran (0 di periode sebelumnya) dan {{payers}} pembayar pertama.",
    signalNewRule: "Aturan: Sumber baru dengan 10+ pendaftaran",
    signalOpenSignups: "Lihat {{count}} pendaftaran",
    signalOpenPayers: "Lihat {{count}} pembayar",
    moreBreakdowns: "Rincian lainnya",
    peakDayChip: "Puncak: {{date}} ({{count}})",
  },
};
