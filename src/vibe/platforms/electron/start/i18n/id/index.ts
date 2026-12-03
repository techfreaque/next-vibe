import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Electron",
  tags: {
    electronStart: "Jalankan Electron",
  },
  post: {
    title: "Jalankan aplikasi Electron",
    titleShort: "Jalankan Electron",
    description:
      "Kompilasi main/preload dan buka jendela desktop Electron dalam mode pengembangan tanpa membuat paket distribusi",
    form: {
      title: "Setelan peluncuran Electron",
      description: "Atur cara aplikasi Electron dijalankan",
    },
    response: {
      title: "Respons",
      description: "Data respons peluncuran",
    },
    fields: {
      port: {
        title: "Port",
        description: "Port tempat server vibe berjalan (bawaan: 3000)",
      },
      vibeStart: {
        title: "Jalankan vibe start",
        description:
          "Jalankan vibe start di latar belakang sebelum membuka jendela",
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
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
        compileFailed: "Gagal mengompilasi Electron: {{error}}",
        startFailed: "Gagal menjalankan Electron: {{error}}",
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
      description: "Aplikasi Electron sudah berjalan",
    },
  },
};
