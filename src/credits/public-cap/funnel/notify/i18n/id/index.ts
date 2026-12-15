import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email kapasitas gratis",
  action: "Kirim email yang tertunda",
  description:
    "Mengirim email ke pengunjung yang sudah masuk dan minta diberi tahu saat slot jam berikutnya untuk kredit gratis dibuka.",
  sent: "Email terkirim",
  skipped: "Dilewati",
  mail: {
    subject: "Kredit gratis di {{appName}} sudah kembali",
    preview: "Jam berikutnya untuk kapasitas gratis baru saja dibuka.",
    greeting: "Halo {{name}},",
    body: "Jam berikutnya untuk kapasitas gratis di {{appName}} baru saja dibuka. Chat Anda masih menunggu persis seperti terakhir Anda tinggalkan.",
    button: "Kembali ke chat",
    plan: "Bosan menunggu? Dengan paket, semua batas gratis tidak berlaku: {{planPrice}} per bulan untuk {{planCredits}} kredit.",
    footer: "Email ini hanya dikirim sekali karena Anda memintanya di chat.",
  },
  success: {
    title: "Email terkirim",
    description: "Semua notifikasi yang tertunda sudah dikirim.",
  },
  errors: {
    failed: {
      title: "Pengiriman gagal",
      description: "Cek log server untuk penyebabnya.",
    },
  },
};
