import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState:
      "Pembayaran kartu dengan dana ditahan sebesar {{amount}}: {{state}}.",
    state: "Pembayaran kartu dengan dana ditahan: {{state}}.",
    failed: "Keputusan tidak dapat dikonfirmasi",
    age: "Lama otorisasi",
    risk: "Skor risiko",
    account: "Akun",
    plan: "Paket",
    why: "Alasan",
    needs: "Perlu ditangani",
    review:
      "Periksa risiko pembayaran dan pastikan apakah Whop sudah menagih atau masih menahan dana.",
    done: "Tidak perlu tindakan lanjutan",
    voidNext:
      "Otorisasi dibatalkan. Tidak ada tagihan yang perlu dikembalikan.",
    handled: "Otorisasi sudah ditangani.",
  },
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
