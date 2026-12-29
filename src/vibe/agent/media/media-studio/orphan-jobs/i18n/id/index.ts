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
        label: "Batas pengecekan audio (menit)",
        description:
          "Terus periksa musik dan efek suara hingga batas usia ini jika penyedia masih melaporkan prosesnya berjalan.",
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
      waiting: "Menunggu konfirmasi penyedia",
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
      "Setiap menit: menuntaskan media chat yang proses servernya berakhir dan proses Studio yang macet",
  },
};
