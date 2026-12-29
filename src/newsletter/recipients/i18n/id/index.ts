import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Penerima buletin",
  description:
    "Ini daftar pelanggan bersama di platform. Daftar ini berisi alamat terverifikasi yang setuju menerima buletin.",
  search: "Cari alamat email",
  loading: "Memuat penerima…",
  total: "Alamat yang menyetujui: {{total}}",
  matches: "{{matches}} dari {{total}} alamat yang menyetujui",
  empty: "Belum ada alamat yang menyetujui.",
  noMatches: "Tidak ada alamat yang cocok",
  failed: "Daftar penerima gagal dimuat. Coba lagi.",
};
