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
  },
};
