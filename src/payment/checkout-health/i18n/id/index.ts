import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Kesehatan checkout",
    titleShort: "Kesehatan checkout",
    description:
      "Mengirim peringatan jika jumlah pembayaran yang belum selesai lebih tinggi dari biasanya untuk penyedia dan waktu tersebut.",
    tag: "Pembayaran",
    container: {
      title: "Kesehatan checkout",
      description: "Checkout yang dimulai dan dibayar, tanpa perpanjangan",
    },
    fields: {
      dryRun: {
        label: "Uji coba",
        description: "Tampilkan yang akan dikirim, tanpa email",
      },
    },
    response: {
      checkoutsStarted: "Checkout dimulai (12 jam)",
      checkoutsPaid: "Checkout dibayar (12 jam)",
      hoursSinceLastPaid: "Jam sejak checkout terakhir dibayar",
      alertDelivery: "Peringatan",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk sebagai admin untuk menjalankannya",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya admin yang bisa menjalankan pemeriksaan checkout",
      },
      server: {
        title: "Kesalahan server",
        description: "Pemeriksaan tidak bisa membaca pembayaran",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan",
      },
      validation: {
        title: "Input tidak valid",
        description: "Periksa nilai uji coba",
      },
    },
    success: {
      title: "Checkout diperiksa",
      description: "Checkout yang dimulai dan dibayar dibandingkan",
    },
  },
  task: {
    name: "Kesehatan checkout",
    description: "Setiap 30 menit: peringatan saat checkout berhenti dibayar",
  },
};
