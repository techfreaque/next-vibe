import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",

  tag: "seed",
  post: {
    title: "Isi basis data",
    titleShort: "Isi basis data",
    description: "Isi basis data dengan data awal",
    form: {
      title: "Pengaturan pengisian data awal",
      description: "Atur parameter pengisian data awal",
    },
    response: {
      title: "Respons pengisian data awal",
      description: "Hasil pengisian data awal ke basis data",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan untuk mengisi basis data",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pengisian data awal tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal saat mengisi data awal",
        detail: "Gagal mengisi data awal ke basis data: {{error}}",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Pengisian data awal ke basis data gagal",
      },
      database: {
        title: "Kesalahan basis data",
        description: "Terjadi kesalahan basis data saat mengisi data awal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description:
          "Terjadi kesalahan yang tidak diketahui saat mengisi data awal",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan saat mengisi data awal",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin untuk mengisi basis data tidak memadai",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber data awal tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data terdeteksi saat mengisi data awal",
      },
    },
    success: {
      title: "Data awal berhasil dimasukkan",
      description: "Pengisian data awal ke basis data selesai",
    },
  },
  fields: {
    environment: {
      title: "Lingkungan",
      description: "Lingkungan tujuan pengisian data awal (dev, test, prod)",
    },
    success: {
      title: "Status keberhasilan",
    },
    seedsExecuted: {
      title: "Seed yang dijalankan",
    },
    collections: {
      title: "Koleksi data awal",
      item: {
        title: "Koleksi",
      },
      name: {
        title: "Nama koleksi",
      },
      status: {
        title: "Status",
      },
      recordsCreated: {
        title: "Entri yang dibuat",
      },
    },
    totalRecords: {
      title: "Total entri",
    },
    duration: {
      title: "Durasi (ms)",
    },
  },
};
