import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    register: "Kasir",
  },
  enums: {
    sessionStatus: {
      open: "Buka",
      closed: "Tutup",
    },
  },
  get: {
    title: "Kasir",
    titleShort: "Kasir",
    description:
      "Catat penjualan di kasir yang aktif. Pindai atau ketuk produk, terima pembayaran, lalu serahkan struk.",
    sessionId: {
      label: "Sesi kasir",
      description: "Sesi kasir aktif untuk mencatat penjualan",
    },
    response: {
      status: "Status kasir",
      terminalName: "Kasir",
      companyName: "Perusahaan",
      currency: "Mata uang",
      openedAt: "Dibuka",
      openingFloat: "Uang modal awal",
      salesCount: "Penjualan",
      salesTotal: "Penerimaan",
      openOrders: "Penjualan yang ditunda",
      orderNumber: "Penjualan",
      itemCount: "Item",
      total: "Total",
      createdAt: "Dimulai",
    },
    errors: {
      validation: {
        title: "Sesi kasir tidak valid",
        description: "Buka kasir dari dasbor POS.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menggunakan kasir.",
      },
      forbidden: {
        title: "Tidak ada akses ke kasir ini",
        description: "Anda bukan anggota perusahaan pemilik kasir ini.",
      },
      conflict: {
        title: "Kasir berubah",
        description:
          "Kasir ini diubah dari tempat lain. Muat ulang, lalu coba lagi.",
      },
      server: {
        title: "Kasir gagal dimuat",
        description:
          "Terjadi kesalahan di sistem kami. Coba lagi sebentar lagi.",
      },
      unknown: {
        title: "Kasir gagal dimuat",
        description: "Terjadi kesalahan yang tidak terduga. Coba lagi.",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Periksa koneksi, lalu coba lagi.",
      },
      notFound: {
        title: "Sesi kasir tidak ditemukan",
        description: "Sesi ini sudah tidak ada.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Selesaikan atau batalkan dulu penjualan saat ini.",
      },
    },
    success: {
      title: "Kasir siap",
      description: "Kasir sudah dimuat.",
    },
  },
  widget: {
    back: "Kembali",
    subtitle: "{{company}} · Buka sejak {{time}}",
    takings: "Penerimaan sif: {{total}} · Penjualan: {{count}}",
    sales: "Penjualan",
    closeTill: "Hitung uang tunai",
    search: {
      label: "Cari produk",
      placeholder: "Pindai kode batang atau cari produk",
      hint: "untuk mencari, tekan Enter untuk menambahkan item",
      clear: "Hapus pencarian",
    },
    products: {
      title: "Produk",
      none: "Tidak ada hasil untuk “{{query}}”.",
      emptyCatalog: "Tidak ada produk aktif dengan harga dalam {{currency}}.",
      addProducts: "Tambahkan produk",
      inCart: "Dalam penjualan: {{count}}",
      loading: "Memuat produk",
    },
    custom: {
      tile: "Item khusus",
      tileHint: "Nominal bebas",
      title: "Item khusus",
      description: "Deskripsi",
      descriptionPlaceholder: "Bungkus kado",
      price: "Harga",
      vat: "PPN %",
      add: "Tambahkan ke penjualan",
      cancel: "Batal",
    },
    cart: {
      title: "Penjualan {{number}}",
      newTitle: "Penjualan baru",
      empty: "Pindai atau ketuk produk untuk memulai penjualan.",
      items: "Item: {{count}}",
      increase: "Tambah satu {{name}}",
      decrease: "Kurangi satu {{name}}",
      remove: "Hapus {{name}}",
      each: "{{price}} per item",
      locked: "Pembayaran sudah diterima. Item tidak bisa diubah.",
      subtotal: "Neto",
      vat: "PPN",
      total: "Total",
      paid: "Dibayar",
      due: "Sisa tagihan",
      change: "Kembalian",
      removePayment: "Hapus pembayaran {{method}}",
      parked: "Penjualan yang ditunda",
      park: "Tunda penjualan",
      resume: "Lanjutkan {{number}}",
    },
    tender: {
      title: "Pembayaran",
      cash: "Tunai",
      card: "Kartu",
      transfer: "Transfer bank",
      other: "Lainnya",
      amount: "Jumlah yang diterima",
      reference: "Referensi (opsional)",
      referencePlaceholder: "Bukti pembayaran kartu atau ID transfer",
      take: "Terima {{amount}}",
      takeShort: "Terima pembayaran",
      changeHint: "Berikan kembalian: {{amount}}",
      complete: "Selesaikan penjualan",
      retryComplete: "Selesaikan penjualan",
      pay: "Terima {{amount}} tunai",
      cashNotes: "Terima salah satu jumlah tunai ini",
      invalidAmount:
        "Masukkan jumlah di atas nol dengan paling banyak dua angka desimal.",
      shortcut: "Ctrl+Enter",
    },
    void: {
      action: "Batalkan penjualan",
      title: "Batalkan penjualan ini?",
      message:
        "Keranjang dikosongkan. Penjualan tetap ada di riwayat dengan status batal.",
      confirm: "Batalkan penjualan",
      cancel: "Pertahankan penjualan",
      blocked:
        "Pembayaran sudah diterima. Hapus pembayarannya sebelum membatalkan penjualan.",
    },
    receipt: {
      title: "Penjualan selesai",
      number: "Struk {{number}}",
      giveChange: "Berikan kembalian",
      newSale: "Penjualan baru",
      refund: "Kembalikan dana",
      open: "Buka struk",
      paidWith: "Dibayar dengan {{method}}",
    },
    closed: {
      title: "Kasir ini sudah ditutup",
      message: "Buka sesi baru dari dasbor POS untuk kembali berjualan.",
      backToPos: "Kembali ke POS",
      sales: "Lihat penjualan sesi ini",
    },
    error: {
      title: "Tindakan gagal",
      dismiss: "Tutup",
    },
  },
};
