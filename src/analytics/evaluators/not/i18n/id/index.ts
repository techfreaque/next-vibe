import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "NOT",
    titleShort: "NOT",
    description:
      "Membalik status sinyal: aktif menjadi nonaktif dan sebaliknya",
    fields: {
      signal: {
        label: "Sinyal",
        description: "Aliran sinyal masukan yang akan dibalik",
      },
      result: {
        label: "Hasil",
        description: "Peristiwa sinyal keluaran setelah pembalikan",
      },
    },
    success: {
      title: "Evaluasi NOT selesai",
      description: "Peristiwa sinyal yang telah dibalik tersedia",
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
        description: "Evaluasi NOT gagal",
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
