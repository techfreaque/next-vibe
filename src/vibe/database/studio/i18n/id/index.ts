import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",

  tag: "studio",
  post: {
    title: "Studio basis data",
    titleShort: "Studio basis data",
    description: "Buka studio untuk mengelola basis data secara visual",
    form: {
      title: "Setelan studio",
      description: "Atur parameter studio basis data",
    },
    response: {
      title: "Respons studio",
      description: "Hasil menjalankan studio basis data",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan untuk mengakses studio basis data",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter studio tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat menjalankan studio",
        detail:
          "Drizzle Studio gagal berjalan setelah {{seconds}} detik: {{error}}",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Gagal menjalankan studio basis data",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description:
          "Terjadi kesalahan yang tidak diketahui saat menjalankan studio",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan saat menjalankan studio",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin tidak cukup untuk mengakses studio basis data",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya studio tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Port yang akan dipakai studio sudah digunakan",
      },
    },
    success: {
      title: "Studio berjalan",
      description: "Studio basis data berhasil dijalankan",
    },
  },
  fields: {
    port: {
      title: "Port",
      description: "Nomor port untuk studio basis data (1024-65535)",
    },
    openBrowser: {
      title: "Buka di browser",
      description: "Buka studio secara otomatis di browser",
    },
    success: {
      title: "Status keberhasilan",
    },
    url: {
      title: "URL studio",
    },
    portUsed: {
      title: "Port yang digunakan",
    },
    output: {
      title: "Keluaran saat studio dijalankan",
    },
    duration: {
      title: "Waktu untuk memulai",
    },
  },
};
