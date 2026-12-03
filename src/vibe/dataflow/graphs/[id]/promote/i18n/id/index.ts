import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Jadikan graf sistem",
    titleShort: "Jadikan graf sistem",
    description:
      "Jadikan graf admin sebagai graf sistem yang bisa dilihat semua pengguna dan hanya bisa dibaca",
    fields: {
      id: { label: "ID graf", description: "UUID graf" },
    },
    response: {
      promotedId: "ID graf",
    },
    widget: {
      confirmDescription:
        "Graf ini akan menjadi milik sistem dan tersedia untuk semua pengguna. Versi sistem yang saat ini memakai slug ini akan dinonaktifkan. Untuk membatalkan perubahan, jadikan versi lain sebagai graf sistem.",
      promotedIdLabel: "ID graf sistem:",
      viewButton: "Lihat",
    },
    success: {
      title: "Graf kini milik sistem",
      description: "Graf ini sekarang menjadi graf sistem",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menjadikan graf ini sebagai graf sistem",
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
