import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    bill: "tagihan pemasok",
    lines: "item",
  },
  post: {
    title: "Hapus item tagihan pemasok",
    titleShort: "Hapus item",
    description: "Hapus satu item dari draf tagihan pemasok",
    form: {
      title: "Hapus item",
      description: "Item ini akan dihapus dari draf.",
    },
    response: {
      success: "Item dihapus",
      message: "Pesan status",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Item tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description:
          "Item ini hanya bisa dihapus dari draf tagihan pemasok yang masih bisa diedit.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Item tagihan pemasok sudah dihapus.",
    },
  },
  billId: {
    label: "Tagihan pemasok",
    description: "Tagihan yang itemnya akan dihapus",
  },
  lineId: {
    label: "ID item",
    description: "ID item yang akan dihapus",
    placeholder: "Masukkan ID item",
  },
  widget: {
    verifying: "Memeriksa item yang dipilih…",
    unavailable:
      "Item ini sudah tidak bisa dihapus. Buka kembali draf dan periksa daftar itemnya.",
    lineGross: "Jumlah bruto item: {{amount}}",

    back: "Kembali",
    submit: "Hapus item",
    warning: "Item akan dihapus permanen dan total draf akan dihitung ulang.",
    confirm: "Hapus item",
    removed: "Item sudah dihapus",
  },
};
