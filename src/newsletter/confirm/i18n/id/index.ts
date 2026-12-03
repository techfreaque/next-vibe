import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Buletin",
  tags: {
    newsletter: "Buletin",
  },
  token: {
    label: "Kode konfirmasi",
    description: "Kode dari tautan di email sambutan",
    placeholder: "Tempel kode dari email",
  },
  response: {
    confirmed: "Terkonfirmasi",
    email: "Email",
    bonusCredits: "Bonus kredit per bulan",
  },
  post: {
    title: "Konfirmasi email buletin",
    titleShort: "Konfirmasi email",
    description:
      "Gunakan kode dari email sambutan untuk mengonfirmasi alamat email buletin dan mendapat bonus kredit gratis setiap bulan.",
    errors: {
      validation: {
        title: "Kode tidak valid",
        description: "Kode konfirmasi tidak ada atau formatnya salah",
      },
      notFound: {
        title: "Tautan kedaluwarsa atau tidak valid",
        description:
          "Tautan konfirmasi ini tidak valid. Daftar lagi untuk mendapat tautan baru.",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      internal: {
        title: "Konfirmasi gagal",
        description: "Ada kendala di pihak kami. Coba buka tautannya lagi.",
      },
    },
    success: {
      title: "Email terkonfirmasi",
      description: "Bonus berlaku untuk akun gratis Anda",
    },
  },
  widget: {
    heroTitle: "Sekali klik, dapat +{{bonusCredits}} kredit tiap bulan.",
    heroDescription:
      "Konfirmasi alamat email. Bonus langsung masuk ke jatah kredit akun gratis Anda.",
    confirmButton: "Konfirmasi email saya",
    confirming: "Mengonfirmasi…",
    confirmedTitle:
      "Email terkonfirmasi. Akun gratis Anda dapat +{{bonusCredits}} kredit tiap bulan.",
    confirmedDescription:
      "Sudah masuk? Bonus sudah masuk ke saldo gratis Anda dan akan bertambah lagi setiap bulan selama masih berlangganan buletin. Belum punya akun? Buat akun gratis di browser ini untuk mendapat bonus.",
    startChatting: "Mulai mengobrol",
  },
};
