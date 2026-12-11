import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Pemberitahuan pembayaran yang disengketakan",
    description:
      "Dikirim sekali saat bank penerbit kartu menyengketakan atau menandai pembayaran dan uangnya kembali: kredit dihapus, paket berakhir",
    category: "Pembayaran",
    preview: {
      privateName: {
        label: "Nama",
        description: "Nama depan pelanggan",
      },
      planEnded: {
        label: "Paket berakhir",
        description: "Apakah email menyebut paketnya sudah berakhir",
      },
    },
  },

  email: {
    subject: "Pembayaranmu ke {{appName}} sudah kembali ke kartumu",
    previewText:
      "Bank kartumu menyengketakan sebuah pembayaran. Uangnya sudah kembali dan kredit dari pembayaran itu dihapus.",
    headline: "Pembayaranmu sudah kembali ke kartumu",
    greeting: "Hai {{privateName}},",
    returned:
      "Bank kartumu mengajukan sengketa atas pembayaran ke {{appName}}, jadi uangnya dikembalikan ke kartumu.",
    creditsRemoved: "Kredit dari pembayaran ini sudah kami hapus dari akunmu.",
    planEnded: "Paketmu juga sudah berakhir.",
    notYou:
      "Kalau kamu tidak melakukan pembayaran ini, kamu tidak perlu melakukan apa-apa lagi.",
    wasYou:
      "Kalau memang kamu yang membayar, kamu bisa memilih paket lagi kapan saja dengan akun yang sama.",
    cta: "Lihat paket",
    help: "Ada pertanyaan? Balas saja email ini.",
    signoff: "Tim {{appName}}",
  },
};
