import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "AND",
    titleShort: "AND",
    description:
      "Aktif hanya jika semua sinyal masukan aktif pada waktu yang sama",
    fields: {
      signals: {
        label: "Aliran sinyal",
        description: "Daftar aliran sinyal yang digabungkan dengan AND",
      },
      result: { label: "Hasil", description: "Peristiwa sinyal keluaran" },
    },
    success: {
      title: "Evaluasi AND selesai",
      description: "Peristiwa sinyal tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses admin diperlukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Evaluasi AND gagal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
