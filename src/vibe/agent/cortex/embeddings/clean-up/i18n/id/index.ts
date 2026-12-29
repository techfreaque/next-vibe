import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Bersihkan entri pencarian",
    titleShort: "Bersihkan",
    description:
      "Hitung atau hapus entri pencarian Cortex yang chat, file, skill, atau tugasnya sudah tidak ada.",
    status: { loading: "Berjalan...", done: "Selesai" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Hanya hitung",
        description:
          "Menampilkan apa yang akan dihapus tanpa mengubah apa pun. Matikan untuk menghapus.",
      },
    },
    submitButton: { label: "Mulai", loadingText: "Berjalan..." },
    response: {
      done: "Dihapus",
      counted: "Dihitung, tidak ada yang dihapus",
      chats: "Chat yang dihapus",
      uploads: "File yang dihapus",
      results: "Pesan pencarian dan pembuatan yang dihapus",
      skills: "Skill yang dihapus",
      tasks: "Tugas yang dihapus",
      renamed: "Diganti ke nama chat saat ini",
      earlierNames: "Entri ganda dengan nama lama",
      unsure: "Dibiarkan: belum pasti atau masih diperlukan",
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
        description: "Pembersihan sedang berjalan",
      },
    },
    success: {
      title: "Selesai",
      description:
        "Hitung atau hapus entri pencarian Cortex yang chat, file, skill, atau tugasnya sudah tidak ada.",
    },
  },
};
