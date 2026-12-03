import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",

  post: {
    title: "Pembersihan sesi",
    titleShort: "Bersihkan sesi",
    description: "Bersihkan sesi pengguna dan token yang sudah kedaluwarsa",
    tag: "Pembersihan sesi",
    container: {
      title: "Pembersihan sesi",
      description: "Atur dan jalankan pembersihan sesi",
    },
    fields: {
      sessionRetentionDays: {
        label: "Hari retensi sesi",
        description: "Jumlah hari penyimpanan sesi",
      },
      tokenRetentionDays: {
        label: "Hari retensi token",
        description: "Jumlah hari penyimpanan token",
      },
      batchSize: {
        label: "Ukuran batch",
        description: "Jumlah data yang diproses per batch",
      },
      dryRun: {
        label: "Uji coba",
        description: "Jalankan tanpa benar-benar menghapus data",
      },
    },
    response: {
      sessionsDeleted: "Sesi dihapus",
      tokensDeleted: "Token dihapus",
      totalProcessed: "Total diproses",
      executionTimeMs: "Waktu eksekusi (md)",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description:
          "Anda harus menjadi admin untuk menjalankan pembersihan sesi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server saat pembersihan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Konfigurasi pembersihan tidak valid",
      },
    },
    success: {
      title: "Pembersihan sesi selesai",
      description: "Sesi dan token berhasil dibersihkan",
    },
  },
  task: {
    name: "Pembersihan sesi",
    description:
      "Bersihkan sesi pengguna yang kedaluwarsa untuk menjaga keamanan sistem",
    purpose: "Menghapus sesi kedaluwarsa demi menjaga keamanan dan performa",
    impact:
      "Meningkatkan performa dan keamanan sistem dengan menghapus data sesi usang",
    rollback: "Rollback tidak berlaku untuk operasi pembersihan",
  },
  errors: {
    default: "Terjadi kesalahan saat membersihkan sesi",
    execution_failed: {
      title: "Pembersihan sesi gagal: {{error}}",
      description: "Gagal membersihkan sesi yang kedaluwarsa",
    },
    partial_failure: {
      title: "Sebagian pembersihan sesi gagal: {{errors}}",
      description: "Beberapa sesi tidak dapat dibersihkan",
    },
    unknown_error: {
      title: "Kesalahan pembersihan sesi tak dikenal",
      description:
        "Terjadi kesalahan yang tidak diketahui saat membersihkan sesi",
    },
    invalid_session_retention: {
      title: "Retensi sesi tidak valid",
      description: "Periode retensi sesi yang ditentukan tidak valid",
    },
    invalid_token_retention: {
      title: "Retensi token tidak valid",
      description: "Periode retensi token yang ditentukan tidak valid",
    },
    invalid_batch_size: {
      title: "Ukuran batch tidak valid",
      description: "Ukuran batch untuk pembersihan tidak valid",
    },
    validation_failed: {
      title: "Validasi gagal",
      description: "Validasi konfigurasi pembersihan sesi gagal",
    },
  },
  success: {
    title: "Pembersihan sesi selesai",
    description: "Sesi yang kedaluwarsa berhasil dibersihkan",
  },
  monitoring: {
    alertTrigger: "Tugas pembersihan sesi gagal",
  },
  documentation: {
    overview:
      "Tugas ini menghapus sesi pengguna yang sudah kedaluwarsa dari sistem demi menjaga keamanan dan performa",
  },
};
