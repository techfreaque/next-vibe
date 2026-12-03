import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  get: {
    title: "Riwayat versi graf",
    titleShort: "Versi graf",
    description:
      "Lihat rantai versi graf dengan menelusuri induk melalui parentVersionId",
    fields: {
      id: { label: "ID graf", description: "UUID graf" },
      versions: {
        label: "Versi",
        description: "Daftar versi pendahulu, mulai dari yang paling lama",
        id: { label: "ID versi", description: "UUID versi" },
        name: { label: "Nama", description: "Nama graf di versi ini" },
        createdAt: {
          label: "Dibuat pada",
          description: "Waktu pembuatan versi ini",
        },
        isActive: {
          label: "Aktif",
          description: "Menunjukkan apakah versi ini sedang aktif",
        },
      },
    },
    success: {
      title: "Riwayat versi dimuat",
      description: "Rantai versi berhasil dimuat",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Graf ini tidak bisa diakses",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat riwayat versi",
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
      conflict: { title: "Konflik", description: "Konflik sumber daya" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
