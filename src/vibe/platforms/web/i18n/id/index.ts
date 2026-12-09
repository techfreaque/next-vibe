import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan server",
  enum: {
    processStatus: {
      running: "Berjalan",
      stopped: "Berhenti",
      error: "Kesalahan",
    },
    environment: {
      development: "Pengembangan",
      production: "Produksi",
      testing: "Pengujian",
      staging: "Staging",
    },
    mode: {
      development: "Pengembangan",
      production: "Produksi",
    },
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  build: {
    category: "Pengelolaan server",
    tags: {
      build: "Build",
    },
    post: {
      title: "Jalankan build aplikasi",
      description: "Siapkan build aplikasi untuk deployment ke produksi",
      form: {
        title: "Konfigurasi build",
        description: "Atur opsi build",
      },
      fields: {
        package: {
          title: "Jalankan build paket",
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
          description: "Buat berkas endpoint API saat build",
        },
        generateSeeds: {
          title: "Buat seed",
          description: "Buat berkas seed saat build",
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
          title: "Jalankan seeding",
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
            "Gunakan webpack sebagai pengganti Turbopack. Pemakaian memori lebih rendah (~7,5 GB vs ~12 GB). Opsi ini aktif secara bawaan untuk build Docker produksi.",
        },
        skipEndpoints: {
          title: "Lewati pembuatan endpoint",
          description: "Lewati pembuatan berkas endpoint",
        },
        skipSeeds: {
          title: "Lewati pembuatan seed",
          description: "Lewati pembuatan berkas seed",
        },
        skipProdMigrations: {
          title: "Lewati migrasi produksi",
          description: "Lewati migrasi basis data produksi",
        },
        skipProdSeeding: {
          title: "Lewati seeding produksi",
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
          title: "Tahapan build",
        },
        label: {
          title: "Tahap",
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
          title: "Gangguan jaringan",
          description: "Koneksi jaringan gagal saat build",
        },
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Masuk untuk menjalankan build aplikasi",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk menjalankan build aplikasi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya build tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server saat build",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui saat build",
        },
        conflict: {
          title: "Konflik",
          description: "Terdeteksi konflik saat build",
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
          buildStart: "🚀 Memulai build aplikasi…",
          packageBuildStart: "Menjalankan build paket…",
          packageBuildSuccess: "✅ Build paket berhasil",
          packageBuildFailed: "Build paket gagal",
          buildPrerequisites: "Menyiapkan prasyarat build…",
          skipGeneration: "Melewati pembuatan endpoint API (--skip-generation)",
          generatingEndpoints: "Membuat endpoint API…",
          generationSuccess: "✅ Kode berhasil dibuat",
          generationFailed: "Gagal membuat kode",
          skipNextBuild:
            "Melewati build Next.js (akan dijalankan oleh package.json)",
          buildingNextjs: "Menjalankan build aplikasi Next.js…",
          nextjsBuildSuccess: "✅ Build Next.js berhasil",
          nextjsBuildFailed: "Build Next.js gagal",
          skipProdDb:
            "Melewati operasi basis data produksi (--run-prod-database=false)",
          buildFailed: "❌ Build gagal",
          schemaGenerationStart: "Membuat skema basis data…",
          schemaGenerationSuccess: "✅ Skema basis data berhasil dibuat",
          schemaGenerationFailed: "Gagal membuat skema basis data",
          skipSchemaGeneration:
            "Melewati pembuatan skema basis data (--run-prod-database=false)",
          reportsGenerationStart: "Membuat semua laporan…",
          reportsGenerationSuccess: "✅ Semua laporan berhasil dibuat",
          reportsGenerationFailed: "Gagal membuat laporan",
          prodDbStart: "🚀 Menjalankan operasi basis data produksi…",
          prodDbSuccess: "🎉 Operasi basis data produksi berhasil",
          prodDbFailed:
            "❌ Build produksi gagal saat menjalankan operasi basis data",
          prodDbNotReady:
            "💡 Build ini belum siap untuk deployment ke produksi",
          deploymentReady: "🚀 Aplikasi siap dijalankan di produksi!",
          dbConnectionError:
            "Gagal terhubung ke basis data. Pastikan basis data berjalan dan bisa diakses.",
          dbStartSuggestion:
            "Coba jalankan 'docker compose -f docker-compose-dev.yml up -d' untuk memulai basis data",
          nextBuildHandled:
            "✅ Build Next.js akan dijalankan oleh perintah yarn build",
          failedProdMigrations: "Gagal menjalankan migrasi produksi",
        },
      },
    },
  },
  dev: {
    category: "Pengelolaan server",

    post: {
      title: "Dev",
      description: "Endpoint pengembangan",
      form: {
        title: "Konfigurasi pengembangan",
        description: "Atur parameter pengembangan",
      },
      response: {
        title: "Respons",
        description: "Data respons endpoint pengembangan",
      },
      fields: {
        debug: {
          title: "Mode debug",
          description: "Aktifkan mode debug untuk melihat keluaran terperinci",
        },
        skipDbSetup: {
          title: "Lewati penyiapan basis data",
          description: "Lewati langkah penyiapan basis data",
        },
        skipNextCommand: {
          title: "Lewati perintah Next.js",
          description: "Lewati server pengembangan Next.js",
        },
        skipDbReset: {
          title: "Lewati reset basis data",
          description: "Lewati operasi reset basis data",
        },

        port: {
          title: "Port",
          description: "Nomor port server pengembangan",
        },
        skipGeneratorWatcher: {
          title: "Lewati pemantau generator",
          description: "Lewati pemantau pembuatan kode otomatis",
        },
        generatorWatcherInterval: {
          title: "Interval generator",
          description: "Interval pemantau generator dalam milidetik",
        },
        skipTaskRunner: {
          title: "Lewati pelaksana tugas",
          description: "Jangan mulai sistem pelaksana tugas",
        },
        skipMigrations: {
          title: "Lewati migrasi",
          description: "Lewati migrasi basis data",
        },
        skipMigrationGeneration: {
          title: "Lewati pembuatan migrasi",
          description: "Lewati pembuatan migrasi otomatis",
        },
        skipSeeding: {
          title: "Lewati seeding",
          description: "Lewati pengisian data awal basis data",
        },
        framework: {
          title: "Framework",
          description: "Framework atau bundler frontend yang akan dipakai",
        },
        profile: {
          title: "Profil",
          description:
            "Aktifkan profiling dengan NEXT_TURBOPACK_TRACING=1 (berkas trace di .next/dev/trace-turbopack) dan NEXT_CPU_PROF=1 (menulis .cpuprofile saat proses berhenti)",
        },
        success: {
          title: "Berhasil",
        },
        output: {
          title: "Keluaran",
        },
        duration: {
          title: "Durasi",
        },
        serverUrl: {
          title: "URL server",
        },
        databaseStatus: {
          title: "Status basis data",
        },
        processes: {
          title: "Proses",
        },
        errors: {
          title: "Kesalahan",
        },
      },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Lakukan autentikasi terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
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
      },
      success: {
        title: "Berhasil",
        description: "Operasi selesai",
      },
    },
  },
  health: {
    category: "Pengelolaan server",

    tag: "Kesehatan server",
    get: {
      title: "Pemeriksaan kesehatan",
      description: "Lihat status kesehatan server dan hasil diagnostik",
      form: {
        title: "Opsi pemeriksaan kesehatan",
        description: "Atur parameter pemeriksaan kesehatan",
      },
      fields: {
        detailed: {
          title: "Laporan terperinci",
          description: "Sertakan informasi sistem terperinci",
        },
        includeDatabase: {
          title: "Sertakan basis data",
          description: "Sertakan pemeriksaan kesehatan basis data",
        },
        includeTasks: {
          title: "Sertakan tugas",
          description: "Sertakan pemeriksaan kesehatan pelaksana tugas",
        },
        includeSystem: {
          title: "Sertakan sistem",
          description: "Sertakan informasi sumber daya sistem",
        },
      },
      response: {
        status: {
          title: "Status",
          description: "Status kesehatan keseluruhan",
        },
        timestamp: {
          title: "Waktu",
          description: "Waktu pemeriksaan kesehatan",
        },
        uptime: {
          title: "Waktu aktif",
          description: "Waktu aktif server dalam detik",
        },
        environment: {
          title: "Lingkungan",
          description: "Informasi lingkungan server",
          name: {
            title: "Nama lingkungan",
          },
          nodeEnv: {
            title: "Lingkungan Node",
          },
          platform: {
            title: "Platform",
          },
          supportsTaskRunners: {
            title: "Mendukung pelaksana tugas",
          },
        },
        database: {
          title: "Status basis data",
          description: "Status koneksi basis data",
          status: {
            title: "Status koneksi",
          },
          responseTime: {
            title: "Waktu respons (ms)",
          },
          error: {
            title: "Pesan kesalahan",
          },
        },
        tasks: {
          title: "Status tugas",
          description: "Status pelaksana tugas",
          runnerStatus: {
            title: "Status pelaksana",
          },
          activeTasks: {
            title: "Tugas aktif",
          },
          totalTasks: {
            title: "Total tugas",
          },
          errors: {
            title: "Jumlah kesalahan",
          },
          lastError: {
            title: "Kesalahan terakhir",
          },
        },
        system: {
          title: "Info sistem",
          description: "Informasi sumber daya sistem",
          memory: {
            title: "Penggunaan memori",
            description: "Informasi memori sistem",
            used: {
              title: "Memori terpakai",
            },
            total: {
              title: "Total memori",
            },
            percentage: {
              title: "Penggunaan memori (%)",
            },
          },
          cpu: {
            title: "Penggunaan CPU",
            description: "Informasi CPU sistem",
            usage: {
              title: "Penggunaan CPU (%)",
            },
            loadAverage: {
              title: "Beban rata-rata",
            },
          },
          disk: {
            title: "Penggunaan disk",
            description: "Informasi disk sistem",
            available: {
              title: "Ruang tersedia",
            },
            total: {
              title: "Total ruang",
            },
            percentage: {
              title: "Penggunaan disk (%)",
            },
          },
        },
        checks: {
          title: "Pemeriksaan kesehatan",
          description: "Pemeriksaan kesehatan tiap komponen",
          item: {
            title: "Pemeriksaan kesehatan",
            description: "Hasil tiap pemeriksaan kesehatan",
            name: {
              title: "Nama pemeriksaan",
            },
            status: {
              title: "Status pemeriksaan",
            },
            message: {
              title: "Pesan pemeriksaan",
            },
            duration: {
              title: "Durasi (ms)",
            },
          },
        },
      },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Lakukan autentikasi terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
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
        unsavedChanges: {
          title: "Perubahan belum tersimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Pemeriksaan kesehatan selesai",
      },
    },
  },
  start: {
    category: "Pengelolaan server",
    tags: {
      start: "Mulai",
    },
    post: {
      title: "Mulai server produksi",
      description:
        "Jalankan tugas persiapan, lalu mulai server produksi dengan Next.js",
      form: {
        title: "Konfigurasi startup",
        description: "Atur parameter untuk memulai server",
      },
      response: {
        title: "Respons",
        description: "Data respons startup",
      },
      fields: {
        skipPre: {
          title: "Lewati tugas persiapan",
          description: "Lewati tugas persiapan sebelum memulai server",
        },
        skipNextCommand: {
          title: "Lewati perintah Next.js",
          description: "Lewati perintah start Next.js",
        },
        mode: {
          title: "Mode server",
          description:
            "Pilih subsistem yang berjalan: all (bawaan), web (hanya Next.js + WS), atau tasks (hanya pelaksana tugas)",
          options: {
            all: "Semua (bawaan)",
            web: "Hanya web (Next.js + WebSocket)",
            tasks: "Hanya tugas (pelaksana cron)",
          },
        },
        seed: {
          title: "Jalankan seeding",
          description: "Isi data awal basis data saat startup",
        },
        dbSetup: {
          title: "Penyiapan basis data",
          description: "Siapkan dan migrasikan basis data saat startup",
        },
        taskRunner: {
          title: "Pelaksana tugas",
          description: "Mulai sistem pelaksana tugas",
        },
        nextServer: {
          title: "Server Next.js",
          description: "Mulai server Next.js",
        },
        port: {
          title: "Port",
          description: "Nomor port server",
        },
        profile: {
          title: "Profil",
          description:
            "Aktifkan profiling server produksi Next.js dengan --cpu-prof milik Bun (menulis .cpuprofile saat server berhenti).",
        },
        framework: {
          title: "Framework",
          description: "Framework atau bundler frontend yang akan dijalankan",
        },
        skipTaskRunner: {
          title: "Lewati pelaksana tugas",
          description: "Jangan mulai pelaksana tugas",
        },
        success: {
          title: "Berhasil",
        },
        serverStarted: {
          title: "Server sudah berjalan",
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
          title: "Perlu autentikasi",
          description: "Lakukan autentikasi terlebih dahulu",
        },
        validation: {
          title: "Validasi gagal",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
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
          "Build TanStack Start tidak ditemukan. Sudah menjalankan 'vibe build --tanstack'?",
        tanstackServerExited:
          "Server TanStack Start langsung berhenti setelah dimulai",
        nextBuildNotFound:
          "Build .next-prod tidak ditemukan. Sudah menjalankan 'vibe build'?",
        startFailed: "Gagal memulai server",
      },
      success: {
        title: "Berhasil",
        description: "Operasi selesai",
      },
      repository: {
        messages: {
          startingServer: "🚀 Memulai server produksi…",
          environment: "✅ Lingkungan: ",
          runningPreTasks: "Menjalankan tugas persiapan…",
          runningMigrations: "Menjalankan migrasi basis data…",
          migrationsCompleted: "✅ Migrasi basis data selesai",
          failedMigrations: "Gagal menjalankan migrasi",
          seedingDatabase: "Mengisi data awal basis data…",
          seedingCompleted: "✅ Pengisian data awal basis data selesai",
          failedSeeding: "Gagal mengisi data awal basis data",
          startingTaskRunner: "Memulai sistem pelaksana tugas produksi…",
          failedTaskRunner: "Gagal memulai pelaksana tugas produksi",
          taskRunnerStarted: "✅ Pelaksana tugas produksi dimulai dengan ",
          taskRunnerStartedSuffix: " tugas",
          taskRunnerSkipped:
            "Pelaksana tugas produksi dilewati karena flag --skip-task-runner digunakan",
          skipNextStart:
            "Melewati startup Next.js (akan dijalankan oleh package.json)",
          serverWillStart: "Server produksi akan dimulai oleh package.json",
          serverAvailable: "Server akan tersedia di http://localhost:",
          startupPrepared: "✅ Server produksi siap dimulai",
          failedStart: "❌ Gagal memulai server produksi: ",
          gracefulShutdown:
            "Pelaksana tugas produksi menerima permintaan untuk berhenti dengan aman",
        },
      },
    },
  },
};
