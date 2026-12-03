import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    notConfigured: "Pembayaran dengan kartu lewat Whop belum disiapkan.",
    productNotFound:
      "Untuk saat ini, produk ini tidak bisa dibayar dengan kartu.",
    userNotFound: "Akun tidak ditemukan.",
    checkoutFailed: "Gagal membuka halaman pembayaran kartu: {{error}}",
    webhookInvalidSignature: "Tanda tangan webhook Whop tidak valid.",
    webhookInvalidPayload: "Gagal membaca muatan webhook Whop: {{error}}",
    membershipFailed: "Gagal memuat keanggotaan Whop: {{error}}",
    cancelFailed: "Gagal membatalkan keanggotaan Whop: {{error}}",
    catalogFailed: "Gagal menyinkronkan katalog Whop: {{error}}",
  },
};
