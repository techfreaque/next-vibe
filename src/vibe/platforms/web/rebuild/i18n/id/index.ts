import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan server",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  tags: {
    rebuild: "Build ulang",
  },
  post: {
    title: "Build dan mulai ulang server",
    titleShort: "Build ulang",
    description:
      "Build ulang aplikasi dan lakukan hot restart pada server Next.js yang sedang berjalan. Ada 6 langkah berurutan: 1) pembuatan kode, 2) vibe check (pemeriksaan kualitas kode), 3) build produksi Next.js, 4) migrasi basis data, 5) pengisian data awal, 6) hot restart lewat SIGUSR1. Jika ada kesalahan, vibe check menghentikan build. Jalankan 'vibe check' atau alat check MCP untuk melihat rinciannya. PERINGATAN: Respons HTTP bisa terputus jika server menyala ulang sebelum respons selesai.",
    form: {
      title: "Build dan mulai ulang server",
      description: "Build ulang aplikasi dan mulai ulang server",
    },
    fields: {
      framework: {
        title: "Framework",
        description: "Framework target untuk build dan mulai ulang",
      },
      webpack: {
        title: "Webpack",
        description:
          "Gunakan webpack sebagai pengganti Turbopack (bawaan: true)",
      },
      success: {
        title: "Hasil",
      },
      errors: {
        title: "Kesalahan",
      },
      duration: {
        title: "Durasi",
      },
      steps: {
        title: "Langkah",
      },
    },
    steps: {
      codegen: "Pembuatan kode",
      vibeCheck: "Vibe check",
      nextBuild: "Build Next.js",
      migrate: "Migrasi",
      seed: "Pengisian data awal",
      restart: "Mulai ulang",
      codegenFailed: "Pembuatan kode gagal: {{error}}",
      vibeCheckFailed:
        "Vibe check: {{errors}} kesalahan, {{warnings}} peringatan. Jalankan 'vibe check' atau alat check MCP untuk melihat rinciannya.",
      vibeCheckError: "Vibe check gagal: {{error}}",
      buildFailed: "Build Next.js gagal: {{error}}",
      buildOom:
        "Sistem operasi menghentikan build Next.js (kemungkinan kehabisan memori). Sinyal: {{signal}}",
      buildExitCode: "Build Next.js berakhir dengan kode {{code}}",
      migrationFailed: "Migrasi gagal: {{error}}",
      seedingFailed: "Pengisian data awal gagal: {{error}}",
      restartFailed: "Gagal memulai ulang server: {{error}}",
      unknownError: "kesalahan tak dikenal",
      noPidFile:
        "File .vibe-pid tidak ditemukan. Apakah vibe start sedang berjalan?",
      invalidPid: "PID di .vibe-pid tidak valid: {{pid}}",
      processNotRunning: "Proses {{pid}} tidak berjalan",
      signalFailed: "Gagal mengirim SIGUSR1: {{error}}",
    },
    errors: {
      validation: {
        title: "Validasi gagal",
        description: "Parameter build ulang tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan gagal saat build ulang",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menjalankan build ulang aplikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk menjalankan build ulang aplikasi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya untuk build ulang tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server saat build ulang",
        buildFailed: "Build gagal: {{error}}",
        migrationsFailed: "Migrasi gagal: {{error}}",
        rebuildFailed: "Build ulang gagal: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat build ulang",
      },
      conflict: {
        title: "Konflik",
        description: "Build ulang sedang berjalan",
      },
    },
    success: {
      title: "Build ulang selesai",
      description:
        "Aplikasi berhasil dibangun ulang dan server telah dimulai ulang",
    },
    widget: {
      rebuildComplete: "Build ulang selesai",
      rebuildFailed: "Build ulang gagal",
      errors: "Kesalahan:",
      runRebuild: "Jalankan build ulang",
      runAgain: "Jalankan lagi",
      skipped: "dilewati",
    },
  },
};
