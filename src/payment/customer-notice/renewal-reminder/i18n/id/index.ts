import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "pembayaran",
  },
  run: {
    title: "Pengingat perpanjangan",
    titleShort: "Pengingat perpanjangan",
    description:
      "Mengirim email ke pelanggan Whop 3 hari sebelum paket diperpanjang, sekali per periode tagihan. Uji coba menampilkan siapa yang jatuh tempo tanpa mengirim apa pun.",
    taskDescription:
      "Tiap jam: kirim email ke pelanggan Whop 3 hari sebelum perpanjangan",
    endingPlans: "Paket sekali bayar",
    endingPlansHint:
      "Kirim juga ke pemilik paket yang berakhir tanpa diperpanjang (UPI), dengan tautan untuk bayar lagi",
    dryRun: "Uji coba",
    dryRunHint: "Tampilkan siapa yang jatuh tempo tanpa mengirim",
    due: "Jatuh tempo",
    sent: "Terkirim",
    steps: "Paket",
    submit: "Jalankan pengingat",
    success: "Pengingat perpanjangan diperiksa",
    nothing: "Tidak ada paket yang diperpanjang dalam 3 hari",
    nothingHint:
      "Paket yang diperpanjang otomatis dalam 3 hari muncul di sini.",
    subscription: "Langganan",
    renewsAt: "Diperpanjang pada",
    outcomeLabel: "Hasil",
    outcome: {
      due: "Jatuh tempo (uji coba)",
      sent: "Terkirim",
      alreadySent: "Sudah dikirim untuk periode ini",
      failed: "Gagal dikirim, dicoba lagi di putaran berikutnya",
      noPayment: "Tidak ada pembayaran lunas",
    },
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa input lalu coba lagi",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk sebagai admin",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Khusus admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada yang perlu diingatkan",
      },
      server: {
        title: "Kesalahan server",
        description: "Putaran pengingat gagal",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak terjangkau",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi masalah",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan dulu",
      },
      conflict: {
        title: "Konflik",
        description: "Putaran lain sedang berjalan",
      },
    },
  },
};
