import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produk",
    catalog: "Katalog",
    deactivate: "Nonaktifkan",
  },
  post: {
    title: "Nonaktifkan produk",
    titleShort: "Nonaktifkan",
    description:
      "Hapus sementara produk katalog dengan menandainya nonaktif. Data produk tetap disimpan.",
    productId: {
      label: "Produk",
      description: "ID produk yang akan dinonaktifkan",
    },
    errors: {
      validation: {
        title: "Periksa permintaan",
        description: "Periksa ID produk lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk menonaktifkan produk",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menonaktifkan produk ini",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan di sisi kami. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda lalu coba lagi",
      },
      notFound: {
        title: "Produk tidak ditemukan",
        description: "Produk tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Produk dinonaktifkan",
      description: "Produk telah dikeluarkan dari katalog aktif.",
    },
    response: {
      id: "Produk",
      isActive: "Aktif",
    },
    widget: {
      backToList: "Kembali ke produk",
      cancel: "Batal",
      back: "Kembali",
      warning:
        "Tindakan ini akan menonaktifkan produk dan mengeluarkannya dari katalog aktif. Data produk tetap tersimpan.",
    },
  },
};
