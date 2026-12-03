import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Batalkan faktur kripto",
  action: "Batalkan faktur",
  description:
    "Faktur akan kedaluwarsa di aplikasi. NOWPayments masih bisa menerima dana lewat tautan awal. Pembayaran yang terlambat perlu ditinjau sebelum dana dikembalikan.",
  transactionId: "ID transaksi",
  userId: "ID akun",
  success: "Faktur dibatalkan di aplikasi",
  error: "Faktur gagal dibatalkan",
  unavailable:
    "Hanya faktur NOWPayments yang masih tertunda dan belum dibayar yang bisa dibatalkan.",
  adminRequired: "Hanya administrator yang bisa membatalkan faktur ini.",
  retry: "Coba lagi sebentar lagi.",
  refundReview:
    "Pembayaran kripto masuk setelah faktur dibatalkan. Tinjau setoran ini bersama NOWPayments untuk pengembalian dana.",
};
