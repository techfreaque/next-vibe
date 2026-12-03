import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vibe Stage",
  titleShort: "Vibe Stage",
  description:
    "Masukkan otomatis file boilerplate (route.ts, i18n/*/index.ts) yang lolos pemeriksaan pola ke staging Git. Alat ini juga memasukkan perubahan yang hanya menyentuh impor, atau hanya bagian impor dari file yang memuat perubahan campuran.",

  fields: {
    dryRun: {
      label: "Simulasi",
      description:
        "Lihat file yang akan masuk staging tanpa menjalankan git add",
    },
    paths: {
      label: "Batasi menurut path",
      description:
        "Hanya periksa kandidat di bawah path ini. Kosongkan untuk memeriksa semua perubahan di luar staging.",
      placeholder: "Misalnya src",
    },
  },

  response: {
    staged: "Masuk staging",
    partiallyStaged: "Masuk staging sebagian (khusus bagian impor)",
    skipped: "Dilewati (pelanggaran)",
    renamed: "Berganti nama (dipindahkan)",
    deleted: "Dihapus (generated/fixtures)",
    noChanges: "Tidak ada file di working tree yang bisa masuk staging",
    dryRunNote: "Simulasi selesai. Tidak ada file yang masuk staging.",
  },

  errors: {
    validation: {
      title: "Parameter tidak valid",
      description: "Parameter vibe stage tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan saat menjalankan vibe stage",
    },
    unauthorized: {
      title: "Akses ditolak",
      description: "Masuk untuk menjalankan vibe stage",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ke vibe stage ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Repositori Git tidak ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan server saat menjalankan vibe stage",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description:
        "Terjadi kesalahan yang tidak diketahui saat menjalankan vibe stage",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik saat menjalankan vibe stage",
    },
  },

  success: {
    title: "Staging selesai",
    description: "File boilerplate berhasil masuk staging",
  },

  widget: {
    title: "Vibe Stage",
    subtitle:
      "Masukkan otomatis file boilerplate yang lolos pemeriksaan pola ke staging",
    submit: "Jalankan staging",
    dryRun: "Simulasi",
    staged: "Masuk staging",
    partiallyStaged: "Masuk staging sebagian",
    skipped: "Dilewati",
    renamed: "Berganti nama",
    deleted: "Dihapus",
    stagedCount: "file masuk staging",
    partiallyStaged_count: "file masuk staging sebagian (khusus bagian impor)",
    skippedCount: "file dilewati (pelanggaran)",
    renamedCount: "pemindahan masuk staging",
    deletedCount: "penghapusan masuk staging",
    renameFile: "dipindahkan",
    deleteFile: "dihapus",
    noChanges: "Tidak ada file yang bisa masuk staging",
    noChangesHint:
      "File boilerplate dan perubahan yang memuat bagian impor akan muncul di sini.",
    dryRunBadge: "Simulasi",
    dryRunNote: "Ini pratinjau. Tidak ada file yang masuk staging.",
    cleanFile: "bersih",
    partialFile: "khusus impor",
    violationsFile: "pelanggaran",
    loading: "Memeriksa working tree...",
  },
};
