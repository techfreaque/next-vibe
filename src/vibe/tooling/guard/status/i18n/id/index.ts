import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Guard",
  post: {
    title: "Status Guard",
    titleShort: "Status Guard",
    description: "Periksa status lingkungan Guard",
    tag: "Status",
    container: {
      title: "Konfigurasi status Guard",
      description: "Atur parameter pemeriksaan status",
    },
    fields: {
      projectPath: {
        title: "Path proyek",
        description: "Path ke proyek Guard",
        placeholder: "/path/to/project",
      },
      guardId: {
        title: "ID Guard",
        description: "ID unik lingkungan Guard",
        placeholder: "guard-123",
      },
      username: {
        title: "Nama pengguna",
      },
      status: {
        title: "Status",
      },
      createdAt: {
        title: "Waktu dibuat",
      },
      securityLevel: {
        title: "Tingkat keamanan",
      },
      isolationMethod: {
        title: "Metode isolasi",
      },
      isRunning: {
        title: "Sedang berjalan",
      },
      userHome: {
        title: "Direktori home pengguna",
      },
      listAll: {
        title: "Tampilkan semua Guard",
        description: "Tampilkan semua lingkungan Guard",
      },
      success: {
        title: "Berhasil",
      },
      output: {
        title: "Keluaran",
      },
      guards: {
        title: "Lingkungan Guard",
      },
      totalGuards: {
        title: "Total lingkungan Guard",
      },
      activeGuards: {
        title: "Lingkungan Guard yang aktif",
      },
    },
    form: {
      title: "Konfigurasi status",
      description: "Atur parameter status",
    },
    response: {
      title: "Respons",
      description: "Data respons status",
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
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal server",
      },
      statusFailed:
        "Terjadi kesalahan internal saat memeriksa status Guard ({{detail}})",
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
  },
};
