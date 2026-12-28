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
    start: "Mulai",
  },
  post: {
    title: "Jalankan server produksi",
    titleShort: "Jalankan server",
    description: "Jalankan server produksi dengan Next.js dan tugas persiapan",
    form: {
      title: "Pengaturan startup",
      description: "Atur parameter startup server",
    },
    response: {
      title: "Respons",
      description: "Data respons startup",
    },
    fields: {
      skipPre: {
        title: "Lewati tugas persiapan",
        description: "Lewati tugas persiapan sebelum menjalankan server",
      },
      skipNextCommand: {
        title: "Lewati perintah Next.js",
        description: "Lewati perintah untuk menjalankan Next.js",
      },
      mode: {
        title: "Mode server",
        description:
          "Subsistem yang dijalankan: all (bawaan), web (hanya Next.js + WS), tasks (hanya penjalan tugas)",
        options: {
          all: "Semua (bawaan)",
          web: "Hanya web (Next.js + WebSocket)",
          tasks: "Hanya tugas (penjalan cron)",
        },
      },
      seed: {
        title: "Isi data awal",
        description: "Isi data awal basis data saat startup",
      },
      dbSetup: {
        title: "Penyiapan basis data",
        description: "Siapkan dan migrasikan basis data saat startup",
      },
      taskStandby: {
        title: "Cadangan tugas",
        description:
          "Ambil alih tugas terjadwal yang terlambat dijalankan server lain. Tidak berpengaruh jika task runner aktif",
      },
      taskRunner: {
        title: "Penjalan tugas",
        description: "Jalankan sistem penjalan tugas",
      },
      nextServer: {
        title: "Server Next.js",
        description: "Jalankan server Next.js",
      },
      port: {
        title: "Port",
        description: "Nomor port server",
      },
      profile: {
        title: "Pembuatan profil",
        description:
          "Aktifkan profiling server produksi Next.js dengan --cpu-prof milik Bun (menulis .cpuprofile saat server berhenti).",
      },
      framework: {
        title: "Framework",
        description: "Framework atau bundler frontend yang akan dijalankan",
      },
      vibeMode: {
        title: "Mode instans",
        description:
          "Ubah mode instans saat runtime dengan memodifikasi bundel hasil build. 'agent' = instans lokal pribadi. 'cloud' = SaaS. 'dev' = instans untuk pengembangan kode.",
        options: {
          agent: "Agent (instans lokal pribadi)",
          cloud: "Cloud (deployment SaaS)",
          dev: "Dev (instans untuk pengembangan kode)",
        },
      },
      skipTaskRunner: {
        title: "Lewati penjalan tugas",
        description: "Jangan jalankan penjalan tugas",
      },
      success: {
        title: "Berhasil",
      },
      serverStarted: {
        title: "Server berjalan",
      },
      output: {
        title: "Keluaran",
      },
      serverInfo: {
        title: "Informasi server",
      },
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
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
      tanstackBuildNotFound:
        "Hasil build TanStack Start tidak ditemukan. Sudah menjalankan 'vibe build --tanstack'?",
      tanstackServerExited: "Server TanStack Start langsung berhenti",
      nextBuildNotFound:
        "Hasil build .next-prod tidak ditemukan. Sudah menjalankan 'vibe build'?",
      startFailed: "Server gagal dijalankan",
    },
    success: {
      title: "Berhasil",
      description: "Operasi selesai",
    },
    repository: {
      messages: {
        startingServer: "🚀 Menjalankan server produksi...",
        environment: "✅ Lingkungan: ",
        runningPreTasks: "Menjalankan tugas persiapan...",
        runningMigrations: "Menjalankan migrasi basis data...",
        migrationsCompleted: "✅ Migrasi basis data selesai",
        failedMigrations: "Migrasi gagal dijalankan",
        seedingDatabase: "Mengisi data awal basis data...",
        seedingCompleted: "✅ Pengisian data awal basis data selesai",
        failedSeeding: "Data awal basis data gagal diisi",
        startingTaskRunner: "Menjalankan sistem penjalan tugas produksi...",
        failedTaskRunner: "Penjalan tugas produksi gagal dijalankan",
        taskRunnerStarted: "✅ Penjalan tugas produksi aktif dengan ",
        taskRunnerStartedSuffix: " tugas",
        taskRunnerSkipped:
          "Penjalan tugas produksi dilewati (opsi --skip-task-runner digunakan)",
        skipNextStart:
          "Startup Next.js dilewati (akan dijalankan lewat package.json)",
        serverWillStart: "Server produksi akan dijalankan lewat package.json",
        serverAvailable: "Server akan tersedia di http://localhost:",
        startupPrepared: "✅ Startup server produksi siap",
        failedStart: "❌ Server produksi gagal dijalankan: ",
        gracefulShutdown:
          "Permintaan untuk menghentikan penjalan tugas produksi dengan tertib diterima",
      },
    },
  },
};
