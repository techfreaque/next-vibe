import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Perbaiki tanda pada pesan",
  description:
    "Memori melewati pesan yang ditulis oleh proses otomatis. Alat ini menghapus tanda dari pesan yang diketik orang, untuk rentang waktu saat tanda itu terpasang karena kesalahan.",
  failed: "Tanda tidak dapat diperiksa.",
  complete: "Tanda sudah diperiksa.",
  dryRun: "Hitung saja",
  dryRunHelp: "Menghitung tanpa mengubah apa pun.",
  from: "Dari",
  fromHelp: "Awal rentang waktu, misalnya 2026-01-01T00:00:00Z.",
  to: "Sampai",
  toHelp: "Akhir rentang waktu. Pilih saat tanda mulai benar kembali.",
  marked: "Pesan bertanda",
  typed: "Diketik orang",
  people: "Orang",
  byRun: "Ditulis proses otomatis, tanda tetap",
  unclear: "Tidak jelas, tanda tetap",
  cleared: "Tanda dihapus",
};
