import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Otorisasi pembayaran Whop",
  description:
    "Temukan pembayaran kartu yang masih ditahan, lalu tagih atau batalkan.",
  dryRun: "Hanya pratinjau",
  submit: "Periksa otorisasi",
  matched: "Otorisasi terbuka",
  handled: "Keputusan terkirim",
  overdue: "Otorisasi lewat batas waktu",
  overdueAlert:
    "Otorisasi pembayaran kartu di Whop telah terbuka lebih dari {{minutes}} menit.",
  error: "Otorisasi Whop tidak dapat diperiksa.",
};
