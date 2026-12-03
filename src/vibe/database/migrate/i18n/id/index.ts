import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",

  tag: "Migrasi",
  post: {
    title: "Migrasi basis data",
    titleShort: "Migrasikan basis data",
    description: "Jalankan migrasi basis data",
    form: {
      title: "Pengaturan migrasi",
      description: "Atur opsi migrasi basis data",
    },
    response: {
      title: "Respons migrasi",
      description: "Hasil operasi migrasi",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter migrasi tidak valid",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Operasi migrasi gagal",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan untuk menjalankan migrasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin untuk menjalankan migrasi tidak mencukupi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya migrasi tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server saat migrasi",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal saat migrasi",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik migrasi terdeteksi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat migrasi",
        detail: "Migrasi gagal: {{error}}",
        exitCode: "drizzle-kit migrate berhenti dengan kode {{code}}",
      },
    },
    success: {
      title: "Migrasi berhasil",
      description: "Migrasi basis data selesai",
    },
  },
  fields: {
    generate: {
      title: "Buat migrasi",
      description: "Buat berkas migrasi baru dari perubahan skema",
    },
    redo: {
      title: "Ulangi migrasi terakhir",
      description: "Batalkan migrasi terakhir, lalu jalankan lagi",
    },
    schema: {
      title: "Skema basis data",
      description: "Skema basis data tujuan (bawaan: public)",
    },
    success: {
      title: "Status keberhasilan",
    },
    migrationsRun: {
      title: "Migrasi yang dijalankan",
    },
    migrationsGenerated: {
      title: "Migrasi yang dibuat",
    },
    output: {
      title: "Keluaran",
    },
    duration: {
      title: "Durasi (ms)",
    },
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter migrasi tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Operasi migrasi gagal",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Autentikasi diperlukan untuk menjalankan migrasi",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Izin untuk menjalankan migrasi tidak mencukupi",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya migrasi tidak ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal server saat migrasi",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak dikenal saat migrasi",
    },
    conflict: {
      title: "Konflik",
      description: "Konflik migrasi terdeteksi",
    },
    generationFailed: "Migrasi gagal dibuat: {{message}}",
    generationFailedWithCode:
      "Pembuatan migrasi gagal dengan kode {{code}}: {{output}}",
    migrationFailed: "Migrasi gagal dijalankan: {{message}}",
  },
  success: {
    title: "Migrasi berhasil",
    description: "Migrasi basis data selesai",
  },
  status: {
    pending: "Menunggu",
    running: "Berjalan",
    success: "Berhasil",
    failed: "Gagal",
    rolledBack: "Dikembalikan ke kondisi semula",
  },
  direction: {
    up: "Terapkan",
    down: "Urungkan",
  },
  environment: {
    development: "Pengembangan",
    staging: "Staging",
    production: "Produksi",
  },
  messages: {
    dryRun: "SIMULASI: Migrasi akan dijalankan",
    generatingMigrations: "Pembuatan migrasi:\n{{output}}\n",
    noMigrationsFolder: "Folder migrasi tidak ditemukan",
    noMigrationFiles: "Berkas migrasi tidak ditemukan",
    executedMigrations: "{{count}} migrasi berhasil dijalankan",
    redoNotImplemented: "Fitur pengulangan migrasi akan diterapkan di sini",
    repairCompleted: "Perbaikan migrasi selesai",
    repairDryRun: "Simulasi: Migrasi akan diperbaiki",
    trackingReset: "Pelacakan migrasi berhasil direset",
    productionCompleted: "Migrasi produksi selesai",
    productionWithBackup: " (dengan cadangan)",
    syncCompleted: "Sinkronisasi migrasi selesai ({{direction}})",
    failedToGenerate: "Migrasi gagal dibuat: {{error}}",
    failedToExecute: "Migrasi gagal dijalankan: {{error}}",
    failedToRedo: "Migrasi gagal diulangi: {{error}}",
  },
};
