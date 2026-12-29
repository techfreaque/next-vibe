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
    build: "Build",
  },
  widget: {
    complete: "Build selesai",
    failed: "Build gagal",
    run: "Jalankan build",
    runAgain: "Jalankan lagi",
    errors: "Kesalahan:",
    skipped: "dilewati",
  },
  post: {
    title: "Build aplikasi",
    titleShort: "Build aplikasi",
    description: "Siapkan build aplikasi untuk deployment produksi",
    form: {
      title: "Konfigurasi build",
      description: "Atur opsi build",
    },
    fields: {
      package: {
        title: "Build paket",
        description: "Jalankan build paket sebelum build aplikasi",
      },
      skipNextCommand: {
        title: "Lewati perintah Next.js",
        description: "Lewati perintah build Next.js",
      },
      target: {
        title: "Target build",
        description:
          "Tentukan target build, misalnya 'production' atau 'staging'",
      },
      skipGeneration: {
        title: "Lewati pembuatan kode",
        description: "Lewati pembuatan endpoint API saat build",
      },
      generate: {
        title: "Buat kode",
        description: "Jalankan pembuatan kode saat build",
      },
      generateEndpoints: {
        title: "Buat endpoint",
        description: "Buat file endpoint API saat build",
      },
      generateSeeds: {
        title: "Buat file seed",
        description: "Buat file seed saat build",
      },
      nextBuild: {
        title: "Build Next.js",
        description: "Jalankan proses build Next.js",
      },
      migrate: {
        title: "Jalankan migrasi",
        description: "Jalankan migrasi basis data saat build",
      },
      seed: {
        title: "Isi data awal",
        description: "Isi data awal basis data saat build",
      },
      force: {
        title: "Paksa build",
        description: "Lanjutkan build meski terjadi kesalahan",
      },
      framework: {
        title: "Framework",
        description: "Framework atau bundler frontend untuk build",
      },
      webpack: {
        title: "Gunakan Webpack",
        description:
          "Gunakan webpack sebagai pengganti Turbopack. Memori yang dibutuhkan lebih rendah (~7.5 GB dibanding ~12 GB). Aktif secara bawaan saat build Docker produksi.",
      },
      vibeMode: {
        title: "Mode instans",
        description:
          "Tetapkan mode instans di bundel Next.js. 'agent' untuk instans lokal pribadi, 'cloud' untuk deployment SaaS, dan 'dev' untuk instans pengembangan (bawaan). Pengaturan ini mengesampingkan NEXT_PUBLIC_VIBE_MODE di .env.",
        options: {
          agent: "Agent (instans lokal pribadi)",
          cloud: "Cloud (deployment SaaS)",
          dev: "Dev (instans pengembangan, bawaan)",
        },
      },
      skipEndpoints: {
        title: "Lewati pembuatan endpoint",
        description: "Lewati pembuatan file endpoint",
      },
      skipSeeds: {
        title: "Lewati pembuatan file seed",
        description: "Lewati pembuatan file seed",
      },
      skipProdMigrations: {
        title: "Lewati migrasi produksi",
        description: "Lewati migrasi basis data produksi",
      },
      skipProdSeeding: {
        title: "Lewati pengisian data awal produksi",
        description: "Lewati pengisian data awal basis data produksi",
      },
      runProdDatabase: {
        title: "Jalankan operasi basis data produksi",
        description: "Jalankan operasi basis data produksi setelah build",
      },
      success: {
        title: "Build berhasil",
      },
      output: {
        title: "Keluaran build",
      },
      duration: {
        title: "Durasi build (ms)",
      },
      errors: {
        title: "Kesalahan build",
      },
      steps: {
        title: "Langkah build",
      },
      label: {
        title: "Langkah",
      },
      ok: {
        title: "Berhasil",
      },
      skipped: {
        title: "Dilewati",
      },
    },
    errors: {
      validation: {
        title: "Validasi gagal",
        description: "Parameter build tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Koneksi jaringan terputus saat build",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menjalankan build aplikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk menjalankan build aplikasi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya build tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server saat build",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui saat build",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik build terdeteksi",
      },
      nextjs_build_failed: {
        title: "Build Next.js gagal",
        description: "Proses build Next.js gagal: {{error}}",
      },
    },
    success: {
      title: "Build selesai",
      description: "Build aplikasi berhasil",
    },
    repository: {
      messages: {
        buildStart: "🚀 Memulai build aplikasi...",
        packageBuildStart: "Menjalankan build paket...",
        packageBuildSuccess: "✅ Build paket berhasil",
        packageBuildFailed: "Build paket gagal: {{error}}",
        buildPrerequisites: "Menjalankan langkah persiapan build...",
        skipGeneration: "Melewati pembuatan endpoint API (--skip-generation)",
        generatingEndpoints: "Membuat endpoint API...",
        generationSuccess: "✅ Kode berhasil dibuat",
        generationFailed: "Gagal membuat kode",
        generationFailedDetail: "Gagal membuat kode: {{error}}",
        tanstackBuildStart: "Menjalankan build TanStack Start (SSR)...",
        tanstackBuildSuccess: "✅ Build TanStack Start (SSR) berhasil",
        tanstackBuildFailed: "Build TanStack Start gagal",
        tanstackBuildFailedDetail: "Build TanStack Start gagal: {{error}}",
        skipNextBuild:
          "Melewati build Next.js (akan dijalankan lewat package.json)",
        buildingNextjs: "Menjalankan build aplikasi Next.js...",
        nextjsBuildSuccess: "✅ Build Next.js berhasil",
        nextjsBuildFailed: "Build Next.js gagal: {{error}}",
        nextjsBuildOom:
          "Sistem operasi menghentikan build Next.js (kemungkinan kehabisan memori). Sinyal: {{signal}}",
        nextjsBuildExitCode: "Build Next.js berakhir dengan kode {{code}}",
        skipProdDb:
          "Melewati operasi basis data produksi (--run-prod-database=false)",
        buildFailed: "❌ Build gagal: {{error}}",
        unknownError: "kesalahan tak dikenal",
        schemaGenerationStart: "Membuat skema basis data...",
        schemaGenerationSuccess: "✅ Skema basis data selesai dibuat",
        schemaGenerationFailed: "Gagal membuat skema basis data",
        skipSchemaGeneration:
          "Melewati pembuatan skema basis data (--run-prod-database=false)",
        reportsGenerationStart: "Membuat semua laporan...",
        reportsGenerationSuccess: "✅ Semua laporan berhasil dibuat",
        reportsGenerationFailed: "Gagal membuat laporan",
        prodDbStart: "🚀 Menjalankan operasi basis data produksi...",
        prodDbSuccess: "🎉 Operasi basis data produksi berhasil",
        prodDbFailed:
          "❌ Build produksi gagal saat menjalankan operasi basis data: {{error}}. Coba jalankan 'docker compose -f docker-compose-dev.yml up -d' untuk memulai basis data.",
        prodDbConnectionFailed:
          "❌ Build produksi gagal karena basis data tidak dapat dijangkau ({{error}}). Pastikan basis data sedang berjalan, lalu coba 'docker compose -f docker-compose-dev.yml up -d' untuk memulainya.",
        prodDbNotReady: "💡 Build ini belum siap untuk deployment produksi",
        deploymentReady: "🚀 Aplikasi Anda siap untuk deployment produksi!",
        nextBuildHandled:
          "✅ Build Next.js akan dijalankan lewat perintah yarn build",
        failedProdMigrations: "Gagal menjalankan migrasi produksi",
      },
    },
  },
};
