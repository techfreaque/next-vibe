import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Yang dilakukan proses memori terakhir",
    titleShort: "Proses memori terakhir",
    description:
      "Apa yang terakhir dibaca dan diubah AI di memori Anda. Semuanya bisa dibatalkan.",
    tags: { cortex: "Cortex" },
    status: { loading: "Memuat...", done: "Dimuat" },
    response: { last: { content: "Proses terakhir" } },
    none: "Belum ada proses memori yang membaca apa pun.",
    errors: {
      validation: {
        title: "Kesalahan Validasi",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      network: {
        title: "Kesalahan Jaringan",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      unauthorized: {
        title: "Tidak Diizinkan",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      forbidden: {
        title: "Dilarang",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      notFound: {
        title: "Tidak Ditemukan",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      server: {
        title: "Kesalahan Server",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      unknown: {
        title: "Kesalahan Tidak Diketahui",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      unsavedChanges: {
        title: "Perubahan Belum Disimpan",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
      conflict: {
        title: "Konflik",
        description: "Proses memori terakhir tidak bisa dimuat.",
      },
    },
    success: {
      title: "Dimuat",
      description:
        "Apa yang terakhir dibaca dan diubah AI di memori Anda. Semuanya bisa dibatalkan.",
    },
  },
  post: {
    title: "Rapikan memori",
    titleShort: "Proses memori",
    description:
      "Membaca hal baru di chat dan file orang tersebut lalu memperbarui memorinya. Berjalan sebagai tugas terjadwalnya.",
    favoriteId: "Favorit dengan modelnya",
    subFolderId: "Folder untuk chat proses ini",
    text: "Yang disampaikan",
    creditCost: "Kredit terpakai",
    memoryRun: "Yang dibaca dan diubah",
    failed: "Proses memori tidak selesai.",
    taskOnly:
      "Proses memori hanya dimulai dari tugasnya: sesuai jadwal, atau saat Anda menjalankan tugas itu sendiri.",
    done: "Proses memori selesai",
  },
};
