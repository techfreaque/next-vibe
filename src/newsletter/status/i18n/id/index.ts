import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Status langganan buletin",
  titleShort: "Status langganan buletin",
  description:
    "Menampilkan apakah Anda menerima buletin dan apakah alamat Anda sudah dikonfirmasi",
  category: "Buletin",
  tags: {
    status: "Status",
  },
  response: {
    subscribed: "Status langganan",
    status: "Status saat ini",
    confirmed: "Terkonfirmasi",
    confirmsAtOnce: "Terkonfirmasi tanpa tautan email",
    email: "Alamat email",
  },
  errors: {
    validation: {
      title: "Email tidak valid",
      description: "Masukkan alamat email yang valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan saat mengecek status langganan",
      detail: "Gagal mengecek status langganan: {{error}}",
    },
    unauthorized: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk mengecek status langganan ini",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada informasi langganan untuk alamat email ini",
    },
  },
  success: {
    title: "Status tersedia",
    description: "Status langganan buletin berhasil dimuat",
  },
};
