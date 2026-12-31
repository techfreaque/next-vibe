import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  snapshot: "Per {{date}}",
  reviewErrors: "Tinjau kesalahan",
  reviewTasks: "Tinjau tugas gagal",
  reviewConnections: "Tinjau koneksi",
  title: "Ringkasan operasional",
  description:
    "Tinjau kesalahan yang belum selesai, tugas terjadwal yang gagal, dan kesehatan instans terhubung.",
  errors: "Kelas kesalahan belum selesai",
  tasks: "Tugas gagal",
  connections: "Koneksi bermasalah",
  errorAlert: "Kelas kesalahan belum selesai, tanpa peringatan ({{count}})",
  taskAlert: "Tugas terjadwal yang gagal ({{count}})",
  connectionAlert: "Koneksi yang perlu perhatian ({{count}})",
  attention: "Perlu perhatian",
  clear: "Tidak ada masalah terbuka pada pemeriksaan ini.",
  unavailable: "Sebagian pemeriksaan kesehatan tidak tersedia.",
  recent: "Aktivitas terbaru",
  loading: "Memuat kesehatan sistem",
  retry: "Coba lagi",
  figures: {
    errorsOverTime: "Error dari waktu ke waktu",
    errorsAttention: "Error yang perlu perhatian",
    recentUnresolved:
      "Kelompok belum terselesaikan yang terlihat dalam satu jam terakhir",
    occurrences: "Kesalahan dan peringatan tercatat",
    onlyOpen: "Hanya yang belum diselesaikan siapa pun",
    withoutWarnings: "Tanpa peringatan",
  },
};
