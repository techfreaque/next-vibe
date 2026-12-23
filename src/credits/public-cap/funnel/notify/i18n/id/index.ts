import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email kapasitas gratis",
  action: "Kirim email yang tertunda",
  description:
    "Mengirim email ke pengunjung yang sudah masuk dan minta diberi tahu saat slot jam berikutnya untuk kredit gratis dibuka.",
  sent: "Email terkirim",
  skipped: "Dilewati",
  mail: {
    subject: "Anda bisa chat gratis lagi di {{appName}}",
    preview: "Chat Anda menunggu di tempat terakhir Anda berhenti.",
    greeting: "Halo {{name}},",
    body: "Pemakaian gratis {{appName}} tersedia lagi. Anda bisa melanjutkan chat dari tempat Anda berhenti.",
    button: "Lanjut chat gratis",
    plan: "Ingin menentukan sendiri kapan Anda chat, tanpa menunggu pembukaan gratis berikutnya? Dengan langganan {{planPrice}} per bulan, Anda mendapat {{planCredits}} kredit dan bisa chat tanpa bergantung pada waktu tunggu pemakaian gratis. Kredit tetap terpakai; jumlahnya tergantung model.",
    planLink: "Lihat langganan",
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
