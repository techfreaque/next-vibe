import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Lengkapi embedding",
    titleShort: "Lengkapi embedding",
    description:
      "Buat embedding untuk semua node Cortex yang belum memilikinya.",
    status: {
      loading: "Membuat embedding…",
      done: "Selesai",
    },
    tags: {
      cortex: "Cortex",
    },
    widget: {
      hint: "Buat embedding untuk semua node Cortex yang belum memilikinya. Proses ini bisa memakan waktu.",
    },
    fields: {
      force: {
        label: "Paksa buat ulang embedding",
        description:
          "Hapus semua embedding yang ada, lalu buat lagi dari awal dengan format yang hanya berisi konten. Gunakan jika format embedding berubah.",
      },
    },
    submitButton: {
      label: "Mulai lengkapi embedding",
      loadingText: "Memproses…",
    },
    response: {
      materialized: { text: "Node yang disiapkan" },
      processed: { text: "Node yang sudah diberi embedding" },
      failed: { text: "Gagal" },
      skipped: { text: "Dilewati" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Permintaan tidak valid",
      },
      network: {
        title: "Luring",
        description: "Gagal menghubungi server",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Perlu akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Layanan embedding gagal",
      },
      unknown: {
        title: "Kesalahan",
        description: "Terjadi kesalahan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Sedang berjalan",
        description: "Pengisian embedding sudah berjalan",
      },
    },
    success: {
      title: "Pengisian embedding selesai",
      description: "Semua embedding sudah diproses",
    },
  },
};
