import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Selesaikan pembayaran",
  back: "Kembali ke paket",
  loading: "Memuat formulir pembayaran",
  failed: "Formulir pembayaran gagal dimuat.",
  openHosted: "Bayar di halaman Whop",
  pay: "Bayar {{price}}",
  paying: "Memproses pembayaran…",
  perMonth: "{{price}} per bulan, diperpanjang sampai kamu berhenti",
  perYear: "{{price}} per tahun, diperpanjang sampai kamu berhenti",
  once: "{{price}} sekali bayar",
  declined: "Pembayaran gagal. Periksa datamu atau coba kartu lain.",
  endpointTitle: "Pembayaran kartu",
  description:
    "Membayar pesanan yang masih terbuka dengan data dari formulir pembayaran",
  closed: "Pesanan ini sudah ditutup. Pilih paketmu lagi.",
  signIn: "Masuk untuk membayar.",
  notStarted:
    "Pembayaran tidak bisa dimulai. Kamu tidak dikenai biaya. Coba lagi.",
  paid: "Lunas",
};
