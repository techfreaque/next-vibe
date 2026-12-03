import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  delete: {
    title: "Hapus graf",
    titleShort: "Hapus graf",
    description: "Hapus graf secara permanen. Tidak dapat dikembalikan.",
    fields: {
      id: { label: "ID graf", description: "UUID graf yang akan dihapus" },
    },
    response: {
      deletedId: "ID graf yang dihapus",
    },
    widget: {
      confirmDescription:
        "Permanen. Graf dan konfigurasinya akan terhapus tanpa bisa dikembalikan. Hanya berlaku jika graf tidak memiliki data; jika ada, arsipkan saja.",
      deletedIdLabel: "ID yang dihapus:",
      backToList: "Kembali ke daftar graf",
    },
    success: {
      title: "Graf dihapus",
      description: "Graf berhasil dihapus secara permanen",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak dapat menghapus graf ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus graf",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Graf tidak ditemukan",
      },
      conflict: {
        title: "Memiliki data",
        description:
          "Graf masih menyimpan titik data. Arsipkan saja alih-alih menghapusnya.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
