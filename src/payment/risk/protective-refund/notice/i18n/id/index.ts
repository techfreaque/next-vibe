import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Masalah pengiriman",
    since: "Tanggal kasus dibuka",
    title: "Pemberitahuan refund bermasalah",
    description:
      "Pelanggan yang uangnya kami kembalikan demi perlindungan dari penipuan tetapi belum menerima kabar: email terpental, pengiriman terputus, atau tidak pernah dikirim.",
    empty: "Semua pelanggan yang menerima refund sudah diberi tahu.",
  },
  settle: {
    title: "Selesaikan pemberitahuan refund",
    description:
      "Catat email yang Anda kirim sendiri, atau kirim ulang pemberitahuan standar. Pemberitahuan yang sudah terkirim tidak pernah dikirim dua kali.",
    caseId: "Kasus refund",
    action: "Tindakan",
    actionHelp:
      "Untuk mencatat, Anda perlu ID pesan dari email yang dikirim. Kirim ulang memakai teks standar dalam bahasa pelanggan.",
    messageId: "ID pesan",
    messageIdHelp:
      "Ada di jawaban alat email. Email harus dikirim ke pelanggan ini dan tidak terpental.",
    submit: "Selesaikan",
    done: "Pemberitahuan sudah beres.",
    queued:
      "Batas penyedia email tercapai. Pemberitahuan dikirim pada proses berikutnya, paling lama 30 menit lagi.",
  },
  problem: {
    bounced: "Email terpental",
    abandoned: "Pengiriman terputus",
    notSent: "Belum pernah dikirim",
    unfinished: "Refund belum selesai",
  },
  action: {
    record: "Catat email yang dikirim sendiri",
    resend: "Kirim ulang pemberitahuan standar",
  },
  errors: {
    forbidden: "Perlu akses administrator.",
    missing: "Kasus ini tidak punya masalah pemberitahuan.",
    noMail: "Tidak ada email dengan ID pesan ini yang sampai ke pelanggan ini.",
    conflict: "Pemberitahuan ini sudah dikirim atau diselesaikan.",
    alreadySent: "Email ini tercatat sudah terkirim. Catat dengan ID pesannya.",
    ownText:
      "Teks standar tidak cocok: tidak semua pembayaran dalam kasus ini kami kembalikan. Tulis sendiri ke pelanggan, lalu catat email itu.",
    unconfirmed:
      "Server email tidak mengonfirmasi pengiriman. Periksa log error sebelum mencoba lagi.",
    failed: "Pemberitahuan refund tidak dapat diproses.",
  },
};
