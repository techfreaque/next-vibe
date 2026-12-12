import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Akhiri langganan sekarang",
  action: "Akhiri sekarang",
  description:
    "Akhiri langganan setelah pengembalian dana penuh atau sengketa pembayaran.",
  confirm:
    "Akses pelanggan langsung berakhir. Tagihan berulang untuk langganan ini akan dihentikan.",
  subscriptionId: "ID langganan",
  paymentId: "ID pembayaran",
  endedAt: "Waktu berakhir",
  ended: "Langganan berakhir",
  errors: {
    unauthorized: "Masuk untuk melanjutkan.",
    forbidden: "Hanya admin yang dapat mengakhiri langganan ini.",
    validation: "Masukkan ID langganan dan ID pembayaran yang valid.",
    notFound: "Langganan tidak ditemukan.",
    conflict:
      "Pembayaran ini tidak lagi memenuhi syarat untuk mengakhiri langganan. Muat ulang daftar dan periksa pembayaran terakhir.",
    server: "Langganan gagal diakhiri.",
    provider: "Penyedia pembayaran belum dapat mengonfirmasi pembatalan.",
    unsaved: "Perubahan belum disimpan.",
  },
};
