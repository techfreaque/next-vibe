import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aturan pembayaran Whop",
  description:
    "Lihat kapan Whop memblokir pembayaran, meminta verifikasi 3D Secure, atau menahan pembayaran untuk ditinjau.",
  preAuthorizationOnly: "Hanya aturan sebelum otorisasi",
  cardReviewOnly:
    "Hanya aturan peninjauan pembayaran kartu yang memenuhi syarat",
  tag: "Risiko pembayaran",
  apply: "Terapkan di Whop",
  applyHelp:
    "Mati: tampilkan apa yang akan berubah. Nyala: buat atau perbarui aturan.",
  submit: "Periksa aturan",
  environment: "Lingkungan Whop",
  applied: "Diterapkan",
  watchedEmails: "Akun dalam pantauan (kartu tersimpan)",
  rules: "Aturan",
  rule: {
    name: "Aturan",
    action: "Tindakan",
    conditions: "Syarat",
    change: "Perubahan",
    status: "Status di Whop",
    ruleId: "ID aturan",
    error: "Galat",
  },
  change: {
    create: "Buat",
    replace: "Perbarui",
    unchanged: "Sudah terbaru",
  },
  yes: "Ya",
  no: "Tidak",
  done: "Aturan sudah diperiksa.",
  hold: "Pembayaran ditahan untuk ditinjau",
  decision: {
    capture: "Tagih",
    void: "Batalkan",
    review: "Tahan untuk ditinjau",
  },
  reason: {
    highRiskOffer: "Ditolak sebelum pembayaran: risiko tinggi",
    score: "Skor risiko",
    checkoutPolicy: "Kebijakan pembayaran kartu",
    scoringFailed: "Penilaian risiko gagal",
    noCheckout: "Checkout tidak ditemukan",
  },
  outcome: {
    pending: "Menunggu Whop",
    held: "Menunggu tinjauan manual",
    captured: "Ditagih",
    voided: "Dibatalkan, tidak ada tagihan",
    capturedBeforeVoid: "Ditagih sebelum kami batalkan",
    releasedBeforeCapture: "Dilepas sebelum ditagih",
  },
  errors: {
    decision: "Keputusan atas pembayaran yang ditahan gagal: {{error}}",
    unauthorized: "Masuk sebagai administrator.",
    forbidden: "Khusus administrator.",
    notFound: "Akun Whop tidak ditemukan.",
    validation: "Periksa permintaannya.",
    conflict: "Ada perubahan aturan lain yang sedang berjalan. Coba lagi.",
    server: "Aturan Whop tidak bisa diperiksa.",
    network: "Galat jaringan. Coba lagi.",
    unsaved: "Ada perubahan yang belum disimpan.",
    unknown: "Terjadi kesalahan.",
  },
  email: {
    declined:
      "Kami menolak pembayaran sebesar {{amount}} sebelum membebankan biaya ke kartu Anda.",
    paymentOptions: "Lihat opsi pembayaran",
    subject: "Pembayaranmu dibatalkan. Tidak ada dana yang ditagih.",
    cancelled:
      "Kami tidak bisa memverifikasi pembayaran kartu sebesar {{amount}}, jadi kami membatalkannya sebelum ada uang yang berpindah. Kartumu tidak ditagih.",
    free: "Kamu tetap bisa memakai paket gratis.",
    options:
      "Supaya tetap dapat langgananmu: verifikasi identitasmu sekarang, lalu coba lagi dengan kartu. Atau bayar langsung dengan kripto.",
    verifyButton: "Verifikasi identitas saya",
    cryptoButton: "Bayar dengan kripto",
  },
};
