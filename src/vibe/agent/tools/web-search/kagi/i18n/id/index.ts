import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informasi",
  get: {
    title: "Cari dengan Kagi",
    titleShort: "Kagi Search",
    dynamicTitle: "Kagi: {{query}}",
    description:
      "Cari di internet atau dapatkan jawaban berbasis AI menggunakan Kagi. Mode FastGPT memberi jawaban menyeluruh beserta sumbernya, sedangkan mode pencarian mengembalikan hasil langsung.",
    form: {
      title: "Parameter pencarian",
      description: "Atur kata kunci pencarian Kagi Anda",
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
        description: "Kata kunci atau pertanyaan yang jelas dan spesifik.",
        placeholder: "Masukkan kata kunci pencarian...",
      },
      mode: {
        title: "Mode pencarian",
        description:
          "Pilih antara jawaban berbasis AI (FastGPT) atau hasil pencarian langsung",
        options: {
          fastgpt: "FastGPT (Jawaban berbasis AI)",
          search: "Pencarian (Hasil langsung)",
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
      output: {
        title: "Jawaban",
        description: "Jawaban yang dihasilkan AI dari FastGPT",
      },
      query: {
        title: "Kata kunci",
        description: "Kata kunci pencarian yang dijalankan",
      },
      references: {
        title: "Referensi",
        description: "Referensi sumber dan sitasi",
        reference: "Referensi",
        item: {
          title: "Referensi",
          description: "Referensi sumber beserta sitasi",
          url: "URL",
          snippet: "Cuplikan",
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
        description: "Atur {{label}} untuk mengaktifkan pencarian Kagi",
      },
    },
    success: {
      title: "Pencarian berhasil",
      description: "Pencarian Kagi selesai dengan baik",
    },
  },
  tags: {
    search: "Pencarian",
    web: "Web",
    ai: "AI",
  },
};
