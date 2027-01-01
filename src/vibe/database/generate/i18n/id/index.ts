import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",
  tag: "Migrasi",
  post: {
    title: "Buat migrasi",
    titleShort: "Buat migrasi",
    description: "Buat file migrasi Drizzle berdasarkan perubahan skema",
    form: {
      title: "Konfigurasi pembuatan migrasi",
      description: "Atur opsi pembuatan migrasi",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      network: {
        title: "Gagal membuat migrasi",
        description: "Perintah drizzle-kit generate gagal",
        detail: "Perintah drizzle-kit generate gagal: {{error}}",
        exitCode: "Perintah drizzle-kit generate berhenti dengan kode {{code}}",
        unanswered:
          'drizzle-kit berhenti di sebuah pertanyaan (kolom baru atau ganti nama?) dan tidak menulis apa pun. Jalankan vibe dgen di terminal lalu jawab. Kolom yang ganti nama tetap memakai nama lamanya di database: text("old_name").',
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin tidak mencukupi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik terdeteksi",
        versionBefore:
          "Migrasi sudah ditulis, tetapi versi sebelumnya tidak bisa berjalan dengannya:\n{{problems}}\nSaat rilis dan setelah kembali ke versi lama, kedua versi memakai database yang sama. Pertahankan kolom dan kunci lama, dan beri nilai bawaan pada kolom wajib yang baru. Hapus sesuatu hanya jika tidak ada server atau image tersimpan yang memakainya, lalu tulis di berkasnya: -- contract: <alasan>",
      },
    },
    success: {
      title: "Migrasi berhasil dibuat",
      description: "File migrasi berhasil dibuat",
    },
  },
  fields: {
    success: { title: "Status keberhasilan" },
    output: { title: "Keluaran" },
    duration: { title: "Durasi (ms)" },
  },
};
