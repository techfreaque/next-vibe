import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Pemeliharaan",
  },
  post: {
    title: "Pembersih tugas yatim Studio",
    titleShort: "Yatim Studio",
    description:
      'Menuntaskan video, lagu, dan suara Studio yang tertinggal "berjalan" setelah proses server mati. Tanya penyedia dulu: pekerjaan yang selesai dikirim gratis, yang mati berakhir gagal. Tidak pernah menagih.',
    container: {
      title: "Pembersih tugas yatim Studio",
      description: "Lihat atau tuntaskan proses Studio yang macet",
    },
    fields: {
      thresholdMinutes: {
        label: "Ambang (menit)",
        description:
          "Hanya baris yang lebih tua; tidak pernah di bawah polling langsung terlama",
      },
      providerRunningCapMinutes: {
        label: 'Batas "masih berjalan di penyedia" (menit)',
        description:
          "Terus tanya selama penyedia bilang berjalan, sampai umur ini",
      },
      batchSize: {
        label: "Maks. baris",
        description: "Batas atas baris yang dituntaskan per proses",
      },
      dryRun: {
        label: "Uji coba",
        description: "Hanya daftar baris macet, tanpa perubahan",
      },
    },
    response: {
      candidates: "Baris macet ditemukan",
      recovered: "Dipulihkan gratis",
      waiting: "Masih berjalan di penyedia",
      failed: "Ditandai gagal",
      generationIds: "ID generasi",
      executionTimeMs: "Waktu eksekusi (ms)",
    },
    success: {
      title: "Sapuan selesai",
      description: "Proses Studio yang macet dituntaskan",
    },
  },
  errors: {
    server: {
      title: "Kesalahan sapuan",
      description: "Sapuan yatim Studio gagal",
    },
  },
  task: {
    name: "Pembersih tugas yatim Studio",
    description:
      "Setiap 15 menit: menuntaskan proses Studio yang ditinggal proses server yang mati",
  },
};
