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
    "Hingga {{freeCreditsSignedIn}} kredit gratis per bulan dengan akun, atau hingga {{freeCreditsMax}} dengan bonus buletin.",
  bonusGuestLink: "Buat akun gratis",
  bonusAccount:
    "Akun yang memenuhi syarat bisa mendapat {{bonusCredits}} kredit gratis tambahan per bulan setelah mengonfirmasi langganan, dengan total hingga {{freeCreditsMax}} kredit.",
  emailPlaceholder: "you@example.com",
  invalidEmail: "Masukkan alamat email yang valid.",
  subscribe: "Berlangganan",
  success: "Tinggal satu langkah. Cek kotak masuk untuk konfirmasi.",
  error: "Pendaftaran gagal. Coba lagi.",
  privacy: "Berhenti berlangganan kapan saja dengan satu klik.",
  loggedInHint: "Kami akan mengirimnya ke alamat email akun Anda.",
  pending: {
    title: "Cek kotak masuk untuk konfirmasi",
    bodyWithEmail: "Tautan konfirmasi telah dikirim ke {{email}}.",
    body: "Tautan konfirmasi ada di kotak masuk Anda.",
    bonus:
      "Akun yang memenuhi syarat bisa mendapat {{bonusCredits}} kredit gratis tambahan per bulan",
    resend: "Kirim ulang email",
    resending: "Mengirim…",
    resent: "Terkirim. Cek folder spam jika emailnya belum muncul.",
  },
  subscribedNotice: {
    title: "Anda sudah berlangganan",
    body: "Kabar model baru dan rilis produk akan masuk ke email Anda.",
    manage: "Kelola atau hentikan langganan",
  },
};
