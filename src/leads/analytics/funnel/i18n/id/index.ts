import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "Prospek",
    analytics: "Analitik",
  },
  get: {
    title: "Alur konversi",
    titleShort: "Alur konversi",
    description:
      "Lihat sejauh mana prospek baru melangkah dalam periode ini, dari pengunjung nonbot, chat pertama, pendaftaran, dan konfirmasi email hingga pembayaran. Rinci per kanal, sumber, atau kode referral. Buka tiap tahap untuk melihat prospeknya.",
    response: {
      window: "Periode",
      dimensionUsed: "Dasar pengelompokan",
      steps: "Tahap konversi",
      previousSteps: "Tahap periode sebelumnya",
      rates: "Tingkat konversi",
      segments: "Alur konversi per segmen",
      trend: "Tren kohor",
      signupSteps: "Tahap pendaftaran dalam periode ini",
      previousSignupSteps: "Tahap pendaftaran periode sebelumnya",
      signupSegments: "Tahap pendaftaran per segmen",
      signupTrackedSince: "Tahap pendaftaran dicatat sejak",
      wallSteps: "Hambatan konversi dalam periode ini",
      previousWallSteps: "Hambatan konversi periode sebelumnya",
      wallSegments: "Hambatan konversi per segmen",
      wallTrackedSince: "Hambatan konversi dicatat sejak",
    },
    errors: {
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk sebagai admin.",
      },
      validation: {
        title: "Filter tidak valid",
        description: "Periksa periode dan nilai filter.",
      },
      server: {
        title: "Laporan gagal dibuat",
        description: "Alur konversi gagal dihitung.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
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
        description: "Terapkan atau batalkan perubahan filter.",
      },
      conflict: { title: "Konflik", description: "Data berubah. Muat ulang." },
    },
    success: {
      title: "Laporan siap",
      description: "Laporan alur konversi berhasil dimuat.",
    },
  },
  widget: {
    wallTitle: "Hambatan konversi",
    wallSubtitle:
      "Pengguna yang terhalang dicatat pada tanggal kejadian. Tiap pengguna dihitung sekali per jenis hambatan.",
    wallTrackedHint:
      "Pencatatan dimulai {{date}}. Hambatan sebelumnya tidak tercatat.",
    creditWallGuests: "Tamu kehabisan kredit",
    creditWallAccounts: "Akun kehabisan kredit",
    consentDeclined: "Persetujuan 18+ ditolak",
    creditWallHint: "Pesan gagal dikirim dan pemberitahuan kredit habis muncul",
    consentDeclinedHint: "Menutup dialog persetujuan tanpa menyetujuinya",
    wallSegmentsTitle: "Hambatan per segmen",
    wallSegmentsSubtitle:
      "Hambatan dikelompokkan menurut kategori yang dipilih.",
    wallEmpty: "Tidak ada pengguna yang terhalang dalam periode ini.",
    signupTitle: "Konfirmasi pendaftaran",
    signupSubtitle:
      "Prospek dihitung di tiap tahap berdasarkan tanggal kejadian. Lihat di tahap mana pendaftaran terhenti.",
    signupTrackedHint:
      "Pencatatan dimulai {{date}}. Untuk pendaftaran sebelumnya, hanya kegagalan yang tercatat.",
    started: "Dimulai",
    emailSent: "Email terkirim",
    sendFailed: "Gagal dikirim",
    bounced: "Ditolak server email",
    expired: "Kedaluwarsa",
    expiredHint: "Gagal dikirim: {{failed}} · Sudah diingatkan: {{reminded}}",
    reminded: "Sudah diingatkan",
    confirmed: "Terkonfirmasi",
    confirmRate: "Tingkat konfirmasi",
    ofStarted: "{{count}} dari {{total}} yang mulai mendaftar",
    signupSegmentsTitle: "Tahap pendaftaran per segmen",
    signupSegmentsSubtitle:
      "Tahap pendaftaran dikelompokkan menurut kategori yang dipilih.",
    signupEmpty: "Tidak ada aktivitas pendaftaran dalam periode ini.",
    signupLost: "Terhenti di tahap email",
    signupLostHint:
      "Email ditolak, gagal dikirim, atau kedaluwarsa sebelum konfirmasi",
    loading: "Memuat alur konversi…",
    cohortHint: "dari {{count}} prospek baru",
    signupRate: "Tingkat pendaftaran",
    payRate: "Tingkat pembayaran",
    overallRate: "Prospek yang akhirnya membayar",
    overallShort: "Akhirnya membayar",
    ofHumans: "{{count}} dari {{total}} prospek nonbot",
    ofSignups: "{{count}} dari {{total}} pendaftaran",
    funnelTitle: "Alur konversi per kohor",
    funnelSubtitle:
      "Alur konversi prospek nonbot (menggunakan browser atau tanpa user agent). Lihat kartu pertama untuk data bot dan semua prospek.",
    trendTitle: "Kohor berdasarkan tanggal masuk",
    trendSubtitle: "Jumlah prospek nonbot dan berapa yang mencapai tiap tahap.",
    segmentsTitle: "Alur konversi per segmen",
    segmentsSubtitle:
      "Persentase dihitung dari jumlah prospek nonbot. Klik baris untuk melihat prospeknya.",
    filtersTitle: "Segmen",
    filtersSubtitle: "Saring semua angka di halaman ini.",
    apply: "Terapkan",
    empty: "Tidak ada prospek dalam periode ini.",
  },
};
