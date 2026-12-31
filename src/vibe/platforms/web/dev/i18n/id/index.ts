import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Manajemen server",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  post: {
    title: "Dev",
    titleShort: "Server dev",
    description:
      "Menjalankan server pengembangan. Setiap folder punya satu server Atlas dan satu Hermes per situs: menjalankan ulang akan menggantikannya. Port bawaan 3000 untuk Atlas dan 3002 untuk Hermes. Jika dipakai instance atau program lain, naik 10: 3010, 3020.",
    form: {
      title: "Konfigurasi dev",
      description: "Atur parameter pengembangan",
    },
    response: {
      title: "Respons",
      description: "Data respons dev",
    },
    fields: {
      debug: {
        title: "Mode debug",
        description: "Aktifkan mode debug untuk output yang lebih rinci",
      },
      skipDbSetup: {
        title: "Lewati penyiapan DB",
        description:
          "Lewati penyiapan database, koneksi ke instans tetap tertutup",
      },
      skipNextCommand: {
        title: "Lewati perintah Next",
        description: "Lewati menjalankan server pengembangan Next.js",
      },
      skipDbReset: {
        title: "Lewati reset DB",
        description: "Lewati operasi reset database",
      },

      port: {
        title: "Port",
        description:
          "Port untuk kali ini. Jika sedang dipakai, server memakai port 10 lebih tinggi.",
      },
      skipGeneratorWatcher: {
        title: "Lewati pemantau generator",
        description: "Lewati pemantau pembuatan kode otomatis",
      },
      watch: {
        title: "Pantau file sumber",
        description:
          "Memuat ulang file sumber yang berubah. Atur false untuk instance yang melayani alat dari folder yang diedit agen lain; perubahan kode berlaku setelah restart.",
      },
      generatorWatcherInterval: {
        title: "Interval generator",
        description: "Interval pemantau generator dalam milidetik",
      },
      skipTaskRunner: {
        title: "Lewati pelaksana tugas",
        description:
          "Tanpa tugas terjadwal (koneksi ke instans tetap terbuka: skipDbSetup)",
      },
      skipMigrations: {
        title: "Lewati migrasi",
        description: "Lewati migrasi database",
      },
      skipMigrationGeneration: {
        title: "Lewati pembuatan migrasi",
        description: "Lewati pembuatan migrasi otomatis",
      },
      skipSeeding: {
        title: "Lewati seeding",
        description: "Lewati pengisian data awal database",
      },
      framework: {
        title: "Framework",
        description: "Framework/bundler frontend yang digunakan",
      },
      profile: {
        title: "Profil performa",
        description:
          "Aktifkan profiling: menyetel NEXT_TURBOPACK_TRACING=1 (file trace di .next/dev/trace-turbopack) dan NEXT_CPU_PROF=1 (menulis .cpuprofile saat keluar)",
      },
      success: {
        title: "Berhasil",
      },
      output: {
        title: "Output",
      },
      duration: {
        title: "Durasi",
      },
      serverUrl: {
        title: "URL server",
      },
      databaseStatus: {
        title: "Status database",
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
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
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
      description: "Operasi selesai dengan baik",
    },
  },
};
