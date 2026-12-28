import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Perbarui data pengunjung",
  description:
    "Menjaga angka laporan akuisisi tetap terbaru agar langsung terbuka",
  tag: "Pengunjung",
  rebuild: "Hitung ulang semua",
  rebuildHint:
    "Memeriksa ulang semua pengunjung, bukan hanya yang baru dan berubah",
  written: "Pengunjung diperbarui",
  removed: "Pengunjung dihapus",
  done: "Data pengunjung sudah terbaru",
  errors: {
    title: "Pembaruan berhenti",
    admin: "Masuk sebagai admin untuk menjalankannya",
    input: "Periksa nilai hitung ulang penuh",
    server:
      "Data pengunjung tidak bisa dibaca. Laporan tetap menampilkan angka yang benar, hanya lebih lambat.",
  },
};
