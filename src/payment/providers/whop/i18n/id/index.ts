import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "Menunggu pembayaran Anda",
    description:
      "Selesaikan pembayaran di tab Whop. Hasilnya akan muncul di sini secara otomatis.",
    open: "Buka checkout Whop",
    failed: "Pembayaran ditolak",
    closed: "Checkout ini telah ditutup",
  },
  errors: {
    notConfigured: "Pembayaran dengan kartu lewat Whop belum disiapkan.",
    productNotFound:
      "Untuk saat ini, produk ini tidak bisa dibayar dengan kartu.",
    userNotFound: "Akun tidak ditemukan.",
    checkoutFailed: "Gagal membuka halaman pembayaran kartu: {{error}}",
    webhookInvalidSignature: "Tanda tangan webhook Whop tidak valid.",
    webhookInvalidPayload: "Gagal membaca muatan webhook Whop: {{error}}",
    membershipFailed: "Gagal memuat keanggotaan Whop: {{error}}",
    cancelFailed:
      "Paketmu belum bisa dibatalkan, jadi masih diperpanjang. Coba lagi sebentar lagi, atau tulis ke kami dan kami yang batalkan.",
    catalogFailed: "Gagal menyinkronkan katalog Whop: {{error}}",
  },
};
