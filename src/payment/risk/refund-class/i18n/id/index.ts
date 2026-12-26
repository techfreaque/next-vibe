import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tandai pengembalian dana sebagai perlindungan",
  description:
    "Pengembalian dana dari dasbor penyedia pembayaran dihitung sebagai perlindungan dari penipuan, bukan pengembalian dana pelanggan.",
  payments: "ID pembayaran",
  reason: "Alasan internal",
  save: "Tandai sebagai perlindungan",
  saved: "Pengembalian dana ditandai sebagai perlindungan.",
  marked: "Baru ditandai",
  alreadyMarked: "Sudah ditandai",
  errors: {
    forbidden: "Perlu akses administrator.",
    missing: "Tidak ada pengembalian dana selesai untuk pembayaran ini.",
    validation:
      "Masukkan 1 sampai 50 ID pembayaran dipisahkan spasi atau koma, dan satu alasan.",
    failed: "Pengembalian dana tidak dapat ditandai.",
  },
};
