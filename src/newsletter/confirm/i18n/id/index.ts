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
    alreadyConfirmed: "Tautan sudah digunakan",
    creditBonus: "Status bonus buletin",
    balance: "Saldo kredit tersedia",
    confirmed: "Terkonfirmasi",
    email: "Email",
    bonusCredits: "Bonus kredit per bulan",
  },
  post: {
    title: "Konfirmasi email buletin",
    titleShort: "Konfirmasi email",
    description:
      "Konfirmasi alamat email untuk menyelesaikan pendaftaran buletin.",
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
      description: "Langganan buletin sudah dikonfirmasi",
    },
  },
  widget: {
    bonusActive:
      "Kuota bulananmu mencakup {{bonusCredits}} kredit bonus buletin.",
    bonusUnavailable: "Akunmu tidak bisa menerima bonus buletin bulan ini.",
    bonusGuest:
      "Bonus buletin tersedia untuk akun yang memenuhi syarat. Masuk dengan alamat email ini untuk mengecek kreditmu.",
    bonusOtherAccount:
      "Kamu bisa mengecek bonus buletin dari akun yang terhubung dengan langganan ini.",
    bonusCheckBalance: "Cek kreditmu untuk melihat apakah bonus sudah masuk.",
    availableBalance: "Saldo tersedia: {{balance}} kredit.",
    heroTitle: "Konfirmasi langganan buletinmu",
    heroDescription:
      "Konfirmasi alamat email untuk menyelesaikan pendaftaran buletin.",
    confirmButton: "Konfirmasi email saya",
    confirming: "Mengonfirmasi…",
    confirmedTitle: "Langganan buletin sudah dikonfirmasi",
    confirmedDescription:
      "Tautan ini sudah digunakan untuk mengonfirmasi langganan buletinmu.",
    startChatting: "Mulai mengobrol",
  },
};
