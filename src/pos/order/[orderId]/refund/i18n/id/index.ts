import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    order: "Pesanan",
    refund: "Pengembalian dana",
  },
  enums: {
    paymentMethod: {
      cash: "Tunai",
      card: "Kartu",
      transfer: "Transfer bank",
      other: "Lainnya",
    },
  },
  get: {
    title: "Pengembalian dana penjualan",
    titleShort: "Pengembalian dana",
    description:
      "Barang yang terjual, barang yang dikembalikan, dan nominal yang masih bisa dikembalikan.",
    orderId: {
      label: "Penjualan",
      description: "Penjualan yang sudah selesai",
    },
    response: {
      orderId: "Penjualan",
      orderNumber: "Nomor penjualan",
      status: "Status",
      currency: "Mata uang",
      total: "Total penjualan",
      refundedTotal: "Dikembalikan",
      refundableTotal: "Masih bisa dikembalikan",
      journalPosted: "Sudah dibukukan",
      lines: "Item",
      orderItemId: "Baris",
      description: "Item",
      quantity: "Terjual",
      refundedQuantity: "Dikembalikan",
      refundableQuantity: "Bisa dikembalikan",
      unitPrice: "Harga satuan",
      lineTotal: "Total baris",
      taxRate: "Tarif PPN",
      refunds: "Pengembalian dana",
      refundId: "Pengembalian dana",
      refundNumber: "Nomor pengembalian dana",
      method: "Dikembalikan lewat",
      reason: "Alasan",
      createdAt: "Tanggal",
      cashSession: "Laci kas",
      sessionId: "Sesi",
      terminalName: "Kasir",
      available: "Uang tunai di laci",
    },
    widget: {
      back: "Kembali",
      startRefund: "Kembalikan item",
      fullyRefunded: "Semua item pada penjualan ini sudah dikembalikan.",
      notCompleted: "Hanya penjualan yang selesai yang bisa dikembalikan.",
      history: "Riwayat pengembalian dana",
      noRefunds: "Belum ada pengembalian dana untuk penjualan ini.",
      loading: "Memuat penjualan",
    },
    success: {
      title: "Pengembalian dana dimuat",
      description:
        "Data penjualan dan riwayat pengembalian dana sudah terbaru.",
    },
  },
  post: {
    title: "Kembalikan dana penjualan",
    titleShort: "Kembalikan dana",
    description:
      "Kembalikan uang untuk penjualan yang selesai, seluruhnya atau per baris. Stok kembali ke rak dan pembukuan ikut diperbarui.",
    orderId: {
      label: "Penjualan",
      description: "Penjualan selesai yang akan dikembalikan dananya",
    },
    lines: {
      label: "Item yang dikembalikan",
      description:
        "Baris dan jumlah per item. Biarkan kosong untuk mengembalikan seluruh sisa.",
    },
    method: {
      label: "Metode pengembalian",
      description:
        "Cara pengembalian uang. Tunai diambil dari laci kasir yang sedang dibuka.",
      placeholder: "Pilih metode pengembalian",
    },
    sessionId: {
      label: "Laci kas",
      description:
        "Sesi aktif yang mengeluarkan uang tunai. Otomatis memakai sesi aktif Anda di kasir dengan mata uang yang sama.",
    },
    reason: {
      label: "Alasan",
      description:
        "Alasan pengembalian uang. Disimpan bersama catatan pengembalian dana.",
      placeholder: "Misalnya, barang rusak dikembalikan",
    },
    response: {
      refundId: "Pengembalian dana",
      refundNumber: "Nomor pengembalian dana",
      orderId: "Penjualan",
      sessionId: "Sesi",
      method: "Dikembalikan lewat",
      currency: "Mata uang",
      subtotal: "Neto",
      taxAmount: "PPN",
      total: "Dikembalikan sekarang",
      refundedTotal: "Total dikembalikan",
      fullyRefunded: "Dikembalikan penuh",
      journalEntryId: "Entri jurnal",
      stockReturned: "Produk kembali ke stok",
    },
    widget: {
      back: "Kembali ke penjualan",
      items: "Barang yang dikembalikan",
      selectAll: "Kembalikan semua",
      clear: "Bersihkan",
      decrease: "Kurangi satu {{item}}",
      returnOne: "Terima kembali",
      returnSelected: "Dipilih",
      returnOneName: "Terima kembali {{item}}",
      increase: "Tambah satu {{item}}",
      all: "Semua",
      sold: "Terjual {{quantity}}",
      alreadyRefunded: "{{quantity}} sudah dikembalikan",
      nothingLeft: "Dikembalikan penuh",
      summary: "Pengembalian dana",
      net: "Neto",
      vat: "PPN",
      total: "Total pengembalian",
      cashFrom: "Dibayar dari laci kasir {{terminal}}",
      drawerAvailable: "Di laci: {{amount}}",
      noCashSession:
        "Buka sesi di kasir bermata uang {{currency}} untuk pengembalian tunai.",
      drawerShort: "Uang tunai di laci kurang dari nominal pengembalian ini.",
      confirmTitle: "Kembalikan {{amount}}?",
      confirmDescription:
        "Uang dikembalikan lewat {{method}}. Stok dan pembukuan ikut diperbarui. Pengembalian dana tidak bisa dibatalkan.",
      cashPayout:
        "Kembalikan {{amount}} secara tunai. Pengembalian sudah dicatat.",
      moreRefundable: "Barang lain dari penjualan ini masih bisa dikembalikan.",
      checkCash: "Periksa uang tunai di laci",
      refundAmount: "Kembalikan {{amount}}",
      confirm: "Kembalikan dana",
      cancel: "Batal",
      pickItems: "Pilih minimal satu item.",
      reasonMissing: "Tambahkan alasan.",
      loading: "Memuat penjualan",
      viewRefunds: "Lihat pengembalian dana",
      newSale: "Kembali ke penjualan",
    },
    success: {
      title: "Pengembalian dana selesai",
      description:
        "Pengembalian sudah dicatat. Kembalikan uang melalui cara pembayaran yang dipilih.",
    },
  },
  messages: {
    notCompleted: "Hanya penjualan yang selesai yang bisa dikembalikan.",
    invalidLine: "Pilih item dari penjualan ini dengan jumlah lebih dari nol.",
    nothingLeft: "Tidak ada sisa yang bisa dikembalikan pada penjualan ini.",
    overRefund:
      "Jumlah melebihi total terjual dikurangi pengembalian sebelumnya.",
    rounding:
      "Nominal pengembalian ini terlalu kecil untuk dibayarkan. Tambahkan item lagi.",
    cashSessionRequired:
      "Pengembalian tunai memerlukan sesi aktif di kasir dengan mata uang penjualan.",
    sessionInvalid: "Pilih sesi aktif milik perusahaan ini.",
    cashCurrencyMismatch:
      "Mata uang kasir ini berbeda dari mata uang penjualan.",
    drawerShort: "Uang tunai di laci kurang dari nominal pengembalian ini.",
    postingUnavailable:
      "Pengembalian dana gagal dibukukan. Pastikan periode akuntansi sedang terbuka.",
    stockUnavailable:
      "Stok tidak dapat dikembalikan. Pastikan gudang dalam status aktif.",
  },
  errors: {
    validation: {
      title: "Periksa pengembalian dana",
      description: "Pilih item, metode pengembalian, dan alasannya.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk memproses pengembalian dana penjualan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Anda tidak memiliki izin untuk mengembalikan dana penjualan perusahaan ini.",
    },
    notFound: {
      title: "Penjualan tidak ditemukan",
      description: "Penjualan ini tidak ada atau milik perusahaan lain.",
    },
    conflict: {
      title: "Pengembalian dana tidak memungkinkan",
      description:
        "Status penjualan atau laci kas tidak mengizinkan pengembalian ini.",
    },
    server: {
      title: "Pengembalian dana gagal",
      description: "Tidak ada dana yang dikembalikan. Coba lagi.",
    },
    unknown: {
      title: "Pengembalian dana gagal",
      description: "Tidak ada dana yang dikembalikan. Coba lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Selesaikan atau batalkan perubahan Anda terlebih dahulu.",
    },
  },
};
