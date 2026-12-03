import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Jika Anda berusia di bawah 16 tahun, Anda perlu izin orang tua atau wali sah untuk berlangganan buletin.",
  heading: "Berlangganan buletin",
  subheadingPublic:
    "Model baru tanpa sensor dan kabar rilis produk. Bebas spam.",
  subheadingLoggedIn:
    "Model baru tanpa sensor dan kabar rilis produk. Bebas spam.",
  bonusGuest:
    "Akun gratis mendapat {{freeCreditsSignedIn}} kredit per bulan. Langganan buletin menambahnya jadi {{freeCreditsMax}}.",
  bonusGuestLink: "Buat akun gratis",
  bonusAccount:
    "Konfirmasi email untuk mendapat +{{bonusCredits}} kredit gratis. Totalnya {{freeCreditsMax}} kredit per bulan.",
  emailPlaceholder: "you@example.com",
  invalidEmail: "Masukkan alamat email yang valid.",
  subscribe: "Berlangganan",
  alreadyIn: "Anda sudah terdaftar. Nantikan kabar di kotak masuk.",
  success: "Tinggal satu langkah. Cek kotak masuk untuk konfirmasi.",
  error: "Pendaftaran gagal. Coba lagi.",
  privacy: "Berhenti berlangganan kapan saja dengan satu klik.",
  loggedInHint: "Kami akan mengirimnya ke alamat email akun Anda.",
  pending: {
    title: "Cek kotak masuk untuk konfirmasi",
    bodyWithEmail: "Tautan konfirmasi telah dikirim ke {{email}}.",
    body: "Tautan konfirmasi ada di kotak masuk Anda.",
    bonus:
      "Klik tautannya untuk mendapat +{{bonusCredits}} kredit gratis per bulan.",
    resend: "Kirim ulang email",
    resending: "Mengirim…",
    resent: "Terkirim. Cek folder spam jika emailnya belum muncul.",
  },
  subscribedNotice: {
    title: "Anda sudah berlangganan",
    bonus: "Akun Anda kini mendapat +{{bonusCredits}} kredit gratis per bulan.",
    body: "Kabar model baru dan rilis produk akan masuk ke email Anda.",
    manage: "Kelola atau hentikan langganan",
  },
};
