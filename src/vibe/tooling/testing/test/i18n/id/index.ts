import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Jalankan tes",
  titleShort: "Jalankan tes",
  description: "Jalankan rangkaian tes dengan pengaturan opsional",
  category: "Pengujian",
  tag: "Tes",

  container: {
    title: "Konfigurasi tes",
    description: "Atur parameter untuk menjalankan tes",
  },

  fields: {
    path: {
      label: "Path tes",
      description: "Path ke file atau direktori tes",
      placeholder: "src/",
    },
    verbose: {
      label: "Keluaran terperinci",
      description: "Tampilkan keluaran tes secara terperinci",
    },
    watch: {
      label: "Pantau perubahan",
      description: "Aktifkan mode pemantauan perubahan file",
    },
    coverage: {
      label: "Laporan cakupan",
      description: "Buat laporan cakupan tes",
    },
  },

  response: {
    success: "Status eksekusi tes",
    output: "Keluaran dan hasil tes",
    duration: "Durasi eksekusi tes (ms)",
  },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter konfigurasi tes tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Tes gagal karena kesalahan internal",
    },
    unauthorized: {
      title: "Akses ditolak",
      description: "Tidak memiliki izin untuk menjalankan tes",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Eksekusi tes tidak diizinkan",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "File atau direktori tes tidak ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan server saat menjalankan tes",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description:
        "Ada perubahan yang belum disimpan dan mungkin memengaruhi tes",
    },
    conflict: {
      title: "Konflik",
      description: "Terdeteksi konflik saat menjalankan tes",
    },
    executionFailed:
      "Tes gagal setelah {{duration}} ms ({{detail}})\n{{output}}",
    // The test runner matches the English message under defaultLocale.
    streamingUnsupported: "Tes tidak mendukung respons streaming",
    responseSchemaFailed:
      "Validasi skema respons untuk {{path}} gagal ({{issues}})",
    requestFailed: "Permintaan tes gagal ({{detail}})",
    browser: {
      serverNotRunning:
        "Server dev Atlas belum berjalan. Jalankan dengan vibe dev.",
      openFailed: "Gagal membuka halaman di browser ({{detail}})",
      fillFailed: "Gagal mengisi kolom formulir ({{detail}})",
      submitFailed: "Gagal mengklik tombol kirim ({{detail}})",
      evaluateFailed: "Evaluasi skrip di halaman gagal ({{detail}})",
      resultTimeout: "Hasil mutasi belum tiba dalam {{timeoutMs}} ms",
      parseFailed: "Gagal membaca respons dari cache sebagai JSON ({{raw}})",
      cacheEmpty: "Cache mutasi kosong karena respons tidak pernah dimuat",
      requestFailed: "Tes di browser gagal ({{detail}})",
    },
  },

  success: {
    title: "Tes selesai",
    description: "Tes berhasil dijalankan",
  },
};
