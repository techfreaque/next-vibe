import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informasi",
  get: {
    title: "Cari di web",
    titleShort: "Brave Search",
    dynamicTitle: "Cari: {{query}}",
    description:
      "Cari informasi terkini, berita, fakta, atau peristiwa terbaru di internet. Gunakan saat Anda butuh informasi mutakhir atau ingin memverifikasi fakta.",
    form: {
      title: "Parameter pencarian",
      description: "Atur kata kunci pencarian web Anda",
    },
    submitButton: {
      label: "Cari",
      loadingText: "Mencari...",
    },
    backButton: {
      label: "Kembali",
    },
    fields: {
      query: {
        title: "Kata kunci pencarian",
        description:
          "Kata kunci pencarian yang jelas dan spesifik. Gunakan kata kunci daripada kalimat pertanyaan.",
        placeholder: "Masukkan kata kunci pencarian...",
      },
      maxResults: {
        title: "Batas hasil",
        description: "Jumlah hasil yang ditampilkan (1-10)",
      },
      includeNews: {
        title: "Sertakan berita",
        description: "Sertakan hasil berita untuk peristiwa terkini",
      },
      freshness: {
        title: "Rentang waktu",
        description: "Filter hasil berdasarkan waktu terbitnya",
        options: {
          day: "Sehari terakhir",
          week: "Sepekan terakhir",
          month: "Sebulan terakhir",
          year: "Setahun terakhir",
        },
      },
    },
    response: {
      success: {
        title: "Berhasil",
        description: "Apakah pencarian berhasil dijalankan",
      },
      message: {
        title: "Pesan",
        description: "Pesan status tentang pencarian",
      },
      query: {
        title: "Kata kunci",
        description: "Kata kunci pencarian yang dijalankan",
      },
      results: {
        title: "Hasil",
        description: "Daftar hasil pencarian",
        result: "Hasil",
        item: {
          title: "Hasil pencarian",
          description: "Satu hasil pencarian",
          url: "URL",
          snippet: "Cuplikan",
          age: "Usia",
          source: "Sumber",
        },
      },
      cached: {
        title: "Dari cache",
        description: "Apakah hasil diambil dari cache",
      },
      timestamp: {
        title: "Waktu pencarian",
        description: "Kapan pencarian dijalankan",
      },
    },
    errors: {
      queryEmpty: {
        title: "Kata kunci pencarian wajib diisi",
        description: "Masukkan kata kunci pencarian",
      },
      queryTooLong: {
        title: "Kata kunci terlalu panjang (maks. {{maxLength}} karakter)",
        description: "Kata kunci maksimal 400 karakter",
      },
      timeout: {
        title: "Waktu pencarian habis",
        description: "Pencarian memakan waktu terlalu lama",
      },
      searchFailed: {
        title: "Pencarian gagal",
        description: "Terjadi kesalahan saat mencari",
      },
      validation: {
        title: "Pencarian tidak valid",
        description: "Periksa parameter pencarian Anda lalu coba lagi",
      },
      internal: {
        title: "Terjadi kesalahan",
        description: "Pencarian Anda tidak dapat diselesaikan. Coba lagi",
      },
      notConfigured: {
        title:
          "Kunci API {{label}} belum dikonfigurasi. Tambahkan {{envKey}}=<your-key> ke file .env Anda. Dapatkan kuncinya di {{url}}",
        description: "Atur {{label}} untuk mengaktifkan pencarian web",
      },
    },
    success: {
      title: "Pencarian berhasil",
      description: "Pencarian web selesai dengan baik",
    },
  },
  tags: {
    search: "Pencarian",
    web: "Web",
    internet: "Internet",
  },
};
