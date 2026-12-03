import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Buletin",
  tags: {
    newsletter: "Buletin",
    credits: "Kredit",
  },
  enum: {
    offer: {
      available: "Tersedia",
      pendingConfirmation: "Menunggu konfirmasi email",
      active: "Bonus aktif",
      notEligible: "Tidak tersedia",
      networkLimit: "Sudah diklaim di jaringan Anda bulan ini",
    },
  },
  response: {
    offer: "Bonus buletin",
    email: "Email akun",
    bonusCredits: "Kredit bonus per bulan",
    freeRefillAt: "Tanggal isi ulang kredit gratis",
  },
  get: {
    title: "Bonus kredit buletin",
    titleShort: "Bonus buletin",
    description:
      "Periksa apakah akun Anda masih bisa mendapat bonus kredit bulanan dari buletin. Khusus pemilik akun.",
  },
  post: {
    title: "Klaim bonus kredit buletin",
    titleShort: "Klaim bonus buletin",
    description:
      "Daftarkan email akun Anda ke buletin untuk mendapat kredit gratis tambahan setiap bulan. Bonus ini khusus pemilik akun dan dapat diklaim sekali per akun.",
  },
  errors: {
    validation: {
      title: "Permintaan tidak valid",
      description: "Permintaan gagal diproses",
    },
    unauthorized: {
      title: "Perlu akun",
      description:
        "Bonus kredit buletin hanya untuk pemilik akun. Buat akun gratis atau masuk terlebih dahulu.",
    },
    forbidden: {
      title: "Tindakan tidak diizinkan",
      description: "Anda tidak dapat mengklaim bonus ini",
    },
    notFound: {
      title: "Akun tidak ditemukan",
      description: "Akun Anda tidak ditemukan",
    },
    internal: {
      title: "Terjadi kesalahan",
      description: "Bonus buletin gagal diperiksa. Coba lagi.",
    },
  },
  success: {
    title: "Selesai",
    description: "Status bonus buletin berhasil dimuat",
  },
  widget: {
    available: "+{{bonusCredits}} kredit gratis setiap bulan",
    availableHint:
      "Daftarkan {{email}} ke buletin. Kami akan mengirim tautan konfirmasi terlebih dahulu.",
    claim: "Dapatkan +{{bonusCredits}} kredit per bulan",
    pending:
      "Periksa {{email}}. Klik tautan konfirmasi untuk mendapat +{{bonusCredits}} kredit per bulan.",
    active: "Bonus buletin aktif: +{{bonusCredits}} kredit per bulan.",
    notEligible: "Bonus buletin tidak tersedia untuk akun ini.",
    networkLimit:
      "Langganan buletin sudah dikonfirmasi. Akun lain di jaringan Anda sudah mendapat bonus +{{bonusCredits}} bulan ini. Bonus Anda mulai bulan depan.",
    refill: "Kredit gratis diisi ulang pada {{date}}.",
  },
};
