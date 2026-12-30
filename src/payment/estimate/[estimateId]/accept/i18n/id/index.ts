import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran",
  tags: { payment: "pembayaran", estimate: "penawaran" },
  post: {
    title: "Terima estimasi",
    titleShort: "Terima estimasi",
    description: "Tandai estimasi sebagai diterima oleh pelanggan",
    form: {
      title: "Terima estimasi",
      description: "Tandai estimasi sebagai diterima oleh pelanggan",
    },
    response: {
      success: "Berhasil",
      message: "Pesan status",
      orderId: "ID pesanan",
      orderNumber: "Pesanan penjualan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tidak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Estimasi tidak ditemukan",
      },
      partner:
        "Kontak pelanggan diarsipkan atau milik perusahaan lain, atau ada produk yang tidak ada di katalog perusahaan ini. Perbaiki penawaran terlebih dahulu.",
      conflict: {
        title: "Konflik",
        description: "Tindakan tidak dapat dilakukan pada status saat ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Estimasi ditandai sebagai diterima oleh pelanggan",
    },
  },
  estimateId: {
    label: "ID estimasi",
    description: "Estimasi yang akan diproses",
  },
  widget: {
    cancel: "Batal",
    loading: "Memuat estimasi",
    unavailable: "Saat ini kamu belum bisa membuat pesanan dari penawaran ini.",
    total: "Total",
    back: "Kembali",
    submit: "Terima estimasi",
    accepted: "Estimasi ditandai sebagai diterima.",
    orderCreated: "Pesanan {{orderNumber}} sudah dibuat dan dikonfirmasi.",
    openOrder: "Buka pesanan",
    confirmOrder:
      "Catat persetujuan pelanggan dan buat pesanan yang telah dikonfirmasi.",
    createOrder: "Buat pesanan",
    confirmMessage:
      "Tindakan ini akan menandai estimasi sebagai diterima oleh pelanggan.",
  },
};
