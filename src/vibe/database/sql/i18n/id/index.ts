import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",

  tag: "sql",
  post: {
    title: "Jalankan SQL",
    titleShort: "Jalankan SQL",
    description: "Jalankan kueri SQL pada basis data",
    form: {
      title: "Pengaturan kueri SQL",
      description: "Atur parameter kueri SQL",
    },
    response: {
      title: "Respons kueri",
      description: "Hasil eksekusi kueri SQL",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan untuk menjalankan SQL",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Kueri atau parameter SQL tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal saat menjalankan SQL",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Gagal menjalankan kueri SQL",
      },
      database: {
        title: "Kesalahan basis data",
        description: "Terjadi kesalahan basis data saat menjalankan kueri",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description:
          "Terjadi kesalahan yang tidak diketahui saat menjalankan SQL",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan saat menjalankan SQL",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin untuk menjalankan SQL tidak memadai",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya SQL tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik SQL terdeteksi",
      },
    },
    success: {
      title: "Kueri berhasil dijalankan",
      description: "Kueri SQL selesai dijalankan",
    },
  },
  fields: {
    query: {
      title: "Kueri SQL",
      description: "Kueri SQL yang akan dijalankan",
    },
    queryFile: {
      title: "Jalur berkas kueri",
      description: "Jalur berkas SQL yang akan dijalankan",
      placeholder: "/path/to/query.sql",
    },
    dryRun: {
      title: "Simulasi",
      description: "Lihat pratinjau kueri tanpa menjalankannya",
    },
    verbose: {
      title: "Keluaran terperinci",
      description: "Tampilkan rincian kueri",
    },
    limit: {
      title: "Batas baris",
      description: "Jumlah maksimum baris yang ditampilkan (1–1000)",
    },
    success: {
      title: "Status keberhasilan",
    },
    output: {
      title: "Keluaran",
    },
    results: {
      title: "Hasil kueri",
    },
    rowCount: {
      title: "Jumlah baris",
    },
    hasMore: {
      title: "Masih ada baris lain",
      note: "Hanya {{limit}} baris pertama yang ditampilkan. Masih ada lagi: naikkan batas baris (--limit) atau hitung di dalam kueri.",
    },
    queryType: {
      title: "Jenis kueri",
    },
  },
};
