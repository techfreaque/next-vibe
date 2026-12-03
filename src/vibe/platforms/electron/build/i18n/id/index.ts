import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Electron",
  tags: {
    electronBuild: "Build Electron",
  },
  post: {
    title: "Build aplikasi Electron",
    titleShort: "Build Electron",
    description:
      "Kompilasi main/preload dengan bun, jalankan vibe build, lalu buat paket dengan electron-builder",
    form: {
      title: "Konfigurasi build Electron",
      description: "Atur parameter build Electron",
    },
    response: {
      title: "Respons",
      description: "Data respons build",
    },
    fields: {
      viBuild: {
        title: "Jalankan vibe build",
        description:
          "Jalankan vibe build (Next.js + migrasi) sebelum membuat paket",
      },
      generate: {
        title: "Buat indeks endpoint",
        description: "Buat ulang indeks endpoint sebelum build",
      },
      target: {
        title: "Platform target",
        description: "Platform yang akan dibuatkan paketnya",
        options: {
          current: "OS saat ini",
          linux: "Linux",
          mac: "macOS",
          win: "Windows",
          all: "Semua platform",
        },
      },
      app: {
        title: "Aplikasi",
        description:
          "Pilih aplikasi yang akan dikemas, antara shell desktop dan installer langkah demi langkah",
        options: {
          desktop: "Aplikasi desktop",
          installer: "Installer",
        },
      },
      success: {
        title: "Berhasil",
      },
      output: {
        title: "Keluaran",
      },
      duration: {
        title: "Durasi (ms)",
      },
      errors: {
        title: "Kesalahan",
      },
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
        viBuildFailed: "vibe build gagal ({{error}})",
        compileFailed: "Kompilasi Electron gagal ({{error}})",
        builderFailed: "electron-builder gagal ({{error}})",
        buildFailed: "Build Electron gagal ({{error}})",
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
    },
    success: {
      title: "Berhasil",
      description: "Build aplikasi Electron berhasil",
    },
  },
};
