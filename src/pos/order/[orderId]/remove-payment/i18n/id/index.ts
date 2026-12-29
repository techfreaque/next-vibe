import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    order: "Pesanan",
    removePayment: "Hapus pembayaran",
  },
  enums: {
    paymentMethod: {
      cash: "Tunai",
      card: "Kartu",
      transfer: "Transfer bank",
      other: "Lainnya",
    },
  },
  post: {
    title: "Hapus pembayaran",
    titleShort: "Hapus pembayaran",
    description:
      "Hapus pembayaran dari penjualan yang masih terbuka jika pembayaran itu keliru dicatat.",
    orderId: {
      label: "Penjualan",
      description: "Penjualan terbuka yang memuat pembayaran",
    },
    paymentId: {
      label: "Pembayaran",
      description: "Pembayaran yang akan dihapus dari penjualan",
    },
    response: {
      orderId: "Penjualan",
      paymentId: "Pembayaran yang dihapus",
      sessionId: "Sesi",
      currency: "Mata uang",
      totalPaid: "Sudah dibayar",
      outstanding: "Sisa tagihan",
      remainingPayments: "Pembayaran yang tersisa",
    },
    widget: {
      back: "Kembali ke penjualan",
      pickPayment: "Pilih pembayaran yang akan dihapus",
      noPayments: "Tidak ada pembayaran pada penjualan ini yang bisa dihapus.",
      notOpen:
        "Hanya pembayaran pada penjualan yang masih terbuka yang bisa dihapus.",
      loading: "Memuat penjualan",
      change: "Kembalian {{amount}}",
      selected: "Dipilih",
      amount: "Jumlah",
      confirmTitle: "Hapus pembayaran ini?",
      confirmDescription:
        "Penjualan tetap terbuka. Setelah itu, catat pembayaran yang benar.",
      confirm: "Hapus pembayaran",
      cancel: "Batal",
      stillDue: "Sisa tagihan",
      paidSoFar: "Sudah dibayar",
      nothingPaid: "Tidak ada pembayaran tersisa pada penjualan ini.",
    },
    success: {
      title: "Pembayaran dihapus",
      description: "Penjualan masih terbuka dan bisa menerima pembayaran baru.",
    },
  },
  errors: {
    validation: {
      title: "Periksa pembayaran",
      description: "Pilih pembayaran untuk penjualan ini.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengubah penjualan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda tidak dapat mengubah penjualan perusahaan ini.",
    },
    notFound: {
      title: "Pembayaran tidak ditemukan",
      description: "Pembayaran ini sudah tidak tercatat pada penjualan.",
    },
    conflict: {
      title: "Penjualan sudah tidak terbuka",
      description:
        "Pembayaran hanya bisa dihapus selama penjualan dan sesinya masih terbuka.",
    },
    server: {
      title: "Pembayaran gagal dihapus",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unknown: {
      title: "Pembayaran gagal dihapus",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi, lalu coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Selesaikan atau batalkan perubahan terlebih dahulu.",
    },
  },
};
