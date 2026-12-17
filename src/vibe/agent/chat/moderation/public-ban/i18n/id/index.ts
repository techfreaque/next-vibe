import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  historyTitle: "Riwayat moderasi",
  title: "Akses folder publik",
  ban: "Blokir akses ke folder publik",
  lift: "Cabut blokir folder publik",
  historyDescription: "Lihat riwayat pemblokiran akun ini.",
  banDescription:
    "Blokir akses akun ini ke folder publik dan percakapan yang dibagikan orang lain.",
  liftDescription: "Cabut pemblokiran ini untuk semua akun yang terdampak.",
  accountId: "ID akun",
  reason: "Alasan pemblokiran",
  note: "Catatan moderator",
  until: "Berakhir pada",
  linked: "Sertakan akun yang tertaut",
  banId: "ID pemblokiran",
  active: "Aktif",
  expired: "Berakhir",
  lifted: "Dicabut",
  empty: "Belum ada catatan pemblokiran folder publik.",
  notice:
    "Anda tidak dapat lagi menggunakan folder publik karena melanggar aturan.",
  denied: "{{notice}} {{label}} · {{reason}}",
  noticeDetail: "{{label}} · {{reason}}",
  noticeReason: "Alasan",
  privateChats: "Buka percakapan pribadi",
  enums: {
    reason: {
      csam: "Materi pelecehan seksual terhadap anak (CSAM)",
      illegalContent: "Konten ilegal",
      harassment: "Pelecehan",
      spam: "Spam",
      other: "Lainnya",
    },
    actor: {
      admin: "Administrator",
      aiModerator: "Moderator AI",
    },
  },
  historyLoaded: "Riwayat moderasi dimuat.",
  banRecorded: "Pemblokiran folder publik telah dicatat.",
  banLifted: "Pemblokiran folder publik telah dicabut.",
  errors: {
    validation: "Permintaan moderasi tidak valid.",
    unauthorized: "Masuk untuk melanjutkan.",
    forbidden:
      "Anda tidak memiliki izin untuk mengelola pemblokiran folder publik.",
    notFound: "Akun atau pemblokiran tidak ditemukan.",
    server: "Permintaan moderasi tidak dapat diselesaikan.",
    conflict: "Pemblokiran sudah dicabut.",
  },
  accounts: "Akun terdampak",
  bannedBy: "Diblokir oleh",
  liftedBy: "Dicabut oleh",
  bannedAt: "Tanggal pemblokiran",
};
