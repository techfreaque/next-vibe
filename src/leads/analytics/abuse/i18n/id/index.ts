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
    title: "Sinyal penyalahgunaan",
    titleShort: "Penyalahgunaan",
    description:
      "Lonjakan prospek dan pendaftaran dari satu jaringan atau satu user agent, serta kredit gratis yang dihabiskan pengunjung tanpa mendaftar. Setiap baris membuka daftar prospek terkait.",
    fields: {
      minLeads: {
        label: "Ambang lonjakan",
        description:
          "Jumlah prospek dari satu klaster dalam periode sebelum dihitung sebagai lonjakan",
      },
    },
    response: {
      window: "Periode",
      groupByUsed: "Dikelompokkan menurut",
      minLeadsUsed: "Ambang lonjakan",
      kpis: "Angka utama",
      trend: "Prospek dari klaster yang ditandai",
      clusters: "Klaster",
      burners: "Pengguna kredit gratis terbanyak",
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
        description: "Laporan penyalahgunaan tidak dapat dihitung.",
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
      description: "Laporan penyalahgunaan sudah dimuat.",
    },
  },
  widget: {
    details: "Detail",
    fast: "Cepat",
    noIp: "Tanpa IP",
    perHour: "Prospek/jam",
    thresholdOption: "{{count}}+ prospek",
    loading: "Memuat sinyal penyalahgunaan...",
    flaggedPrefixes: "Jaringan ditandai",
    flaggedAgents: "User agent ditandai",
    thresholdHint: "{{count}}+ prospek dalam periode",
    flaggedLeads: "Prospek dalam lonjakan",
    flaggedShare: "{{percent}}% dari prospek baru",
    freeCredits: "Kredit gratis terpakai",
    freeCreditsHint: "Oleh pengunjung tanpa akun",
    burners: "Pengunjung penguras kredit",
    burnersHint: "Non-pengguna yang memakai kredit gratis",
    trendTitle: "Prospek dari lonjakan",
    trendSubtitle:
      "Lonjakan = klaster dengan {{count}}+ prospek dalam periode ini.",
    seriesFlagged: "Dari lonjakan",
    seriesOther: "Prospek lain",
    clustersIpTitle: "Lonjakan menurut jaringan",
    clustersUaTitle: "Lonjakan menurut user agent",
    clustersSubtitle:
      "Diurutkan berdasarkan prospek per jam. Cepat = {{rate}}+ prospek/jam. Klik baris untuk membuka prospeknya.",
    prefix: "Jaringan",
    userAgent: "User agent",
    prefixes: "Jaringan unik",
    agents: "User agent unik",
    noClusters:
      "Belum ada klaster yang mencapai {{count}} prospek di periode ini.",
    burnersTitle: "Penguras kredit gratis terbanyak",
    burnersSubtitle: "Pengunjung tanpa akun. Klik untuk membuka prospek.",
    lead: "Prospek",
    requests: "Permintaan",
    noBurners:
      "Tidak ada kredit gratis yang dipakai non-pengguna di periode ini.",
    filtersTitle: "Segmen",
    filtersSubtitle: "Saring semua angka di halaman ini.",
    apply: "Terapkan",
  },
};
