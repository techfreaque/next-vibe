import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Arsipkan graf",
    titleShort: "Arsipkan graf",
    description: "Nonaktifkan graf dan pindahkan ke arsip",
    fields: {
      id: { label: "ID graf", description: "UUID graf yang akan diarsipkan" },
    },
    response: {
      archivedId: "ID graf yang diarsipkan",
    },
    widget: {
      confirmDescription:
        "Mengarsipkan graf akan menonaktifkannya dan menghentikan jadwalnya. Anda bisa membatalkan pengarsipan.",
      archivedIdLabel: "ID graf yang diarsipkan:",
      backToList: "Kembali ke daftar graf",
    },
    success: {
      title: "Graf diarsipkan",
      description: "Graf berhasil diarsipkan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Graf sistem tidak bisa diarsipkan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengarsipkan graf",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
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
      conflict: { title: "Konflik", description: "Konflik sumber daya" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan gagal karena gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
