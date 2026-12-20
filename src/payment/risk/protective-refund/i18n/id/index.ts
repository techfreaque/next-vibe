import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pengembalian dana untuk perlindungan kartu",
  description:
    "Kembalikan pembayaran untuk satu akun atau pembayaran yang dipilih. Akhiri langganan terkait dan tarik sisa kredit dari pembelian tersebut.",
  account: "ID akun",
  payments: "ID pembayaran",
  resume: "ID kasus yang akan dilanjutkan",
  validation:
    "Masukkan satu akun, daftar pembayaran, atau kasus yang akan dilanjutkan.",
  confirm: "Konfirmasi pengembalian dana",
  case: "Kasus pengembalian dana",
  complete: "Pengembalian dana selesai",
  pending: "Ada tindakan yang masih tertunda",
  mailSent: "Email ke pelanggan terkirim",
  mailPending: "Email ke pelanggan tertunda",
  mailUnconfirmed: "Pengiriman email ke pelanggan belum terkonfirmasi",
  email: {
    subject: "Kami telah mengembalikan pembayaran kartu Anda",
    refunded:
      "Kami memeriksa setiap pembayaran kartu untuk melindungi pemilik kartu dari penipuan. Karena kami tidak dapat memastikan bahwa pembayaran ini dilakukan oleh pemilik kartu, kami mengembalikan seluruh dana sebesar {{amount}}.",
    refundedAndEnded:
      "Kami memeriksa setiap pembayaran kartu untuk melindungi pemilik kartu dari penipuan. Karena kami tidak dapat memastikan bahwa pembayaran ini dilakukan oleh pemilik kartu, kami mengembalikan seluruh dana sebesar {{amount}} dan menghentikan langganan yang dibayar dengan kartu tersebut.",
    options:
      "Ini bukan tuduhan. Jika kartu itu milik Anda, ajukan keberatan lewat akun Anda dengan memverifikasi identitas. Anda bisa langsung membayar dengan kripto dan tetap menggunakan paket gratis.",
    crypto: "Bayar dengan kripto",
    appeal: "Ajukan keberatan dengan verifikasi identitas",
  },
};
