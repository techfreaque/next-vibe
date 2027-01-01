import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Sedang terlalu ramai saat ini",
    today: "Hari ini terlalu ramai",
    share: "Jatah gratis Anda hari ini sudah terpakai",
    shareSmall: "Sisa jatah gratis hari ini tidak cukup",
    running: "Pesan terakhir Anda masih dijawab",
    open: "Obrolan gratis sudah dibuka lagi",
    openShare: "Anda mendapat jatah gratis baru",
  },
  reason: {
    now: "Pengguna gratis saat ini lebih banyak daripada yang bisa kami layani.",
    day: "Hari ini pengunjung lebih banyak daripada yang bisa kami layani gratis.",
    sameForAll: "Ini berlaku untuk semua orang.",
    sameForReturning: "Semua yang pernah ke sini juga menunggu.",
    sameForOthers: "Bukan karena Anda: yang lain juga menunggu.",
    modelsChat: "Obrolan gratis dengan model besar dijeda untuk semua orang.",
    modelsAny: "Pemakaian gratis model besar dijeda untuk semua orang.",
    shareWhy:
      "Pemakaian gratis punya jatah per hari, supaya cukup untuk banyak orang.",
    deviceWhy:
      "Obrolan gratis punya jatah harian untuk tiap perangkat dan jaringan.",
    runningWhy:
      "Jawaban itu memakai sisa kredit gratis Anda. Setelah selesai, Anda bisa mengirim pesan ini.",
    wasPaused: "Tadi dijeda karena terlalu ramai.",
  },
  credits: {
    none: "Selain itu, kredit gratis Anda bulan ini sudah habis.",
    renewed: "Kredit gratis Anda diperbarui pada saat yang sama.",
    keep: "{{balance}} kredit gratis Anda tetap ada untuk hari-hari berikutnya.",
    keepUnknown:
      "Sisa kredit gratis Anda tetap ada untuk hari-hari berikutnya.",
  },
  when: {
    again: "Dibuka lagi {{when}}.",
    latest: "Anda bisa lanjut paling lambat {{when}}.",
    soon: "kurang dari semenit lagi",
    todayAt: "hari ini pukul {{time}}",
    tomorrowAt: "besok pukul {{time}}",
    dateAt: "{{date}} pukul {{time}}",
  },
  action: {
    sendNow: "Kirim pesan saya",
    autoSend: "Kirim pesan saya saat dibuka",
    keepOpen: "Biarkan halaman ini tetap terbuka",
    sending: "Pesan Anda sedang dikirim.",
    skip: "Tanpa menunggu: {{plan}}, {{price}}/bulan",
    signUp: "Buat akun gratis",
    account: "{{credits}} kredit per bulan, obrolan tetap ada",
    tryModel: "Lanjut dengan {{model}}",
    notify: "Kabari saya lewat email",
    booked: "Beres. Kami akan mengirim email {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Sedang ramai: dijeda",
};
