import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "OR",
    titleShort: "OR",
    description:
      "Aktif jika setidaknya satu sinyal masukan aktif pada waktu tersebut",
    fields: {
      signals: {
        label: "Aliran sinyal",
        description: "Daftar aliran sinyal yang digabungkan dengan OR",
      },
      result: { label: "Hasil", description: "Peristiwa sinyal keluaran" },
    },
    success: {
      title: "Evaluasi OR selesai",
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
        description: "Evaluasi OR gagal",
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
