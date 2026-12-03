import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",
  tag: "database",
  post: {
    title: "Uji koneksi basis data",
    titleShort: "Ping basis data",
    description: "Periksa koneksi dan kondisi basis data",
    form: {
      title: "Pengaturan ping",
      description: "Atur parameter ping basis data",
    },
    response: {
      title: "Respons",
      description: "Data respons ping",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description:
          "Autentikasi diperlukan untuk menjalankan operasi basis data",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan ping tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan server internal saat menguji koneksi basis data",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description:
          "Terjadi kesalahan yang tidak diketahui saat menguji koneksi basis data",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan saat menyambung ke basis data",
        detail: "Ping basis data gagal: {{error}}",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak karena izin tidak memadai",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya basis data tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data saat operasi berjalan",
      },
    },
    success: {
      title: "Ping basis data berhasil",
      description: "Koneksi ke basis data berhasil",
    },
  },
  fields: {
    silent: {
      title: "Mode senyap",
      description: "Jalankan ping tanpa menampilkan pesan keluaran",
    },
    keepConnectionOpen: {
      title: "Biarkan koneksi terbuka",
      description: "Pertahankan koneksi basis data setelah ping",
    },
    success: {
      title: "Status keberhasilan",
      content: "Berhasil",
    },
    isAccessible: {
      title: "Akses basis data",
      content: "Bisa diakses",
    },
    output: {
      title: "Pesan keluaran",
      content: "Keluaran",
    },
    connectionInfo: {
      title: "Informasi koneksi",
      totalConnections: {
        content: "Total koneksi",
      },
      idleConnections: {
        content: "Koneksi menganggur",
      },
      waitingClients: {
        content: "Klien dalam antrean",
      },
    },
  },
  status: {
    success: "Berhasil",
    failed: "Gagal",
    timeout: "Waktu tunggu habis",
    error: "Kesalahan",
  },
  connectionType: {
    primary: "Utama",
    replica: "Replika",
    cache: "Cache",
  },
};
