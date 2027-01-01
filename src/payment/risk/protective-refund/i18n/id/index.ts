import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pengembalian dana untuk perlindungan kartu",
  description:
    "Kembalikan pembayaran untuk satu akun atau pembayaran yang dipilih. Akhiri langganan terkait dan tarik sisa kredit dari pembelian tersebut.",
  account: "ID akun",
  payments: "ID pembayaran",
  reason: "Alasan",
  reasonHint: "Mengapa uangnya dikembalikan. Alasan ini tersimpan di kasus.",
  reasonMissing: "Tulis mengapa uangnya dikembalikan.",
  reasons: {
    threeCountries:
      "Kartu, alamat tagihan, dan IP berasal dari tiga negara, tanpa 3D Secure.",
    newBuyerAccounts:
      "Setelah pembelian ini, seseorang mencoba kartu lain lewat profil Whop lain.",
    cardTesting:
      "Setelah pembelian ini, akun mencoba beberapa kartu lain dengan nama berbeda.",
    unusedPlanPack:
      "Paket kredit dibeli pada langganan baru yang hampir belum dipakai.",
    blockedCard: "Kartu ini milik akun yang pembayaran kartunya diblokir.",
    issuerFlag: "Bank atau pemilik kartu melaporkan pembayaran dari akun ini.",
  },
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
  byHand: {
    title: "Dikembalikan secara manual",
    description:
      "Catat pengembalian kripto yang sudah Anda kirim dari dompet. Pengembalian dibukukan, kredit dicabut, dan kasus ditutup. Tidak ada uang yang dikirim dari sini.",
    payment: "ID pembayaran",
    amount: "Jumlah yang dikirim kembali",
    amountHint: "Dalam mata uang pembayaran.",
    reference: "ID transaksi",
    referenceHint: "ID transfer Anda di blockchain.",
    submit: "Catat pengembalian",
    saved: "Pengembalian tercatat",
    recordedBy: "Dicatat oleh",
    errorTitle: "Pengembalian tidak tercatat",
    notOpen:
      "Tidak ada pembayaran kripto yang menunggu pengembalian pencegahan dengan ID ini.",
    tooMuch: "Jumlahnya lebih besar dari pembayaran.",
    referenceUsed: "ID transaksi ini sudah dipakai pengembalian lain.",
    notSaved:
      "Pengembalian tidak dapat dicatat. Coba lagi dengan ID transaksi yang sama.",
  },
  email: {
    paymentSubject: "Kami telah mengembalikan pembayaran Anda",
    paymentRefunded: "Kami telah mengirim kembali {{amount}} kepada Anda.",
    paymentRefundedAndEnded:
      "Kami telah mengirim kembali {{amount}} kepada Anda dan menghentikan langganan yang dibayar dengannya.",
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
