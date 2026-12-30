import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kirim newsletter yang disetujui",
  description:
    "Mengirim newsletter yang sudah kamu setujui, merata dan di siang hari menurut zona waktu pembaca. Tugas ini berjalan tiap menit.",
  dryRun: "Tampilkan rencana saja",
  dryRunHint:
    "Menunjukkan berapa email yang keluar di jam mana. Tidak mengirim apa pun.",
  maxPerHour: "Maksimal email per jam",
  firstHour: "Email di jam pertama",
  checkAfter: "Periksa email mental dan keluhan setelah sejumlah ini",
  maxBouncePercent: "Hentikan jika email mental melebihi (%)",
  maxComplaintPercent: "Hentikan jika keluhan melebihi (%)",
  sent: "Terkirim sekarang",
  waiting: "Masih menunggu",
  paused: "Dihentikan",
  plan: "Rencana",
  hour: "Jam (UTC)",
  active: "Paket aktif",
  churned: "Pernah punya paket",
  never: "Belum pernah punya paket",
  total: "Total",
  done: "Selesai.",
  failed: "Newsletter gagal dikirim. Coba lagi.",
  pausedTitle: "Newsletter dihentikan",
  pausedMail:
    "“{{subject}}” berhenti setelah {{sent}} email: {{bounced}} mental, {{complained}} keluhan. Sisanya menunggu. Untuk melanjutkan, naikkan batasnya di tugas “newsletter-send”.",
};
