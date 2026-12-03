import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Eksekusi pulse",
  tags: {
    execute: "Jalankan",
  },
  errors: {
    executePulse: "Pulse gagal dijalankan",
  },
  post: {
    title: "Jalankan pulse",
    titleShort: "Jalankan pulse",
    description:
      "Jalankan pulse untuk memantau kondisi sistem dan menjalankan tugas",
    container: {
      title: "Eksekusi pulse",
      description: "Jalankan pemantauan pulse dan tugas terjadwal",
    },
    fields: {
      dryRun: {
        label: "Simulasi",
        description: "Jalankan simulasi tanpa menerapkan perubahan",
      },
      taskNames: {
        label: "Alias tugas",
        description:
          "Masukkan alias endpoint, lalu tekan Enter. Kosongkan untuk menyertakan semua tugas yang memenuhi syarat.",
      },
      force: {
        label: "Paksa eksekusi",
        description: "Tetap jalankan tugas meski belum waktunya",
      },
      success: {
        title: "Berhasil",
      },
      message: {
        title: "Pesan",
      },
    },
    response: {
      pulseId: "ID pulse",
      executedAt: "Waktu eksekusi",
      totalTasksDiscovered: "Jumlah tugas yang ditemukan",
      tasksDue: "Tugas yang sudah waktunya dijalankan",
      tasksExecuted: "Tugas yang dijalankan",
      tasksSucceeded: "Tugas yang berhasil",
      tasksFailed: "Tugas yang gagal",
      tasksSkipped: "Tugas yang dilewati",
      totalExecutionTimeMs: "Total waktu eksekusi (ms)",
      errors: "Kesalahan",
      summary: "Ringkasan eksekusi",
      results: "Hasil",
      resultsDescription: "Hasil eksekusi tugas",
      taskName: "Nama tugas",
      success: "Berhasil",
      duration: "Durasi",
      message: "Pesan",
      executionFailed: "Eksekusi gagal",
      dryRunSuccess: "Simulasi selesai",
      executionSuccess: "Eksekusi berhasil",
    },
    examples: {
      basic: {
        title: "Eksekusi pulse dasar",
      },
      dryRun: {
        title: "Eksekusi simulasi",
      },
      success: {
        title: "Eksekusi berhasil",
      },
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
  },
};
