import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penjualan",
  tags: {
    sales: "penjualan",
    dashboard: "dasbor",
  },
  get: {
    title: "Ringkasan penjualan",
    titleShort: "Ringkasan",
    description:
      "Penawaran terbuka, pesanan yang perlu dikirim dan ditagih, serta penjualan bulan ini.",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang penjualannya ingin Anda lihat.",
    },
    response: {
      selectedCompanyId: "Perusahaan",
      canWrite: "Boleh membuat penawaran dan pesanan",
      openQuoteCount: "Penawaran terbuka",
      toDeliverCount: "Perlu dikirim",
      toInvoiceCount: "Perlu ditagih",
      confirmedThisMonthCount: "Pesanan bulan ini",
      moneyByCurrency: "Jumlah per mata uang",
      salesByMonth: "Penjualan per bulan tahun ini",
      recent: "Pesanan dan penawaran terbaru",
    },
    widget: {
      workQueue: "Antrean penjualan",
      invoiceWork: "{{count}} pesanan perlu ditagih",
      invoiceWorkHelp: "Tinjau pesanan dan buat faktur.",
      reviewOrders: "Tinjau pesanan",
      invoices: "Faktur",
      requests: "Permintaan",
      drafts: "Draf pesanan",
      openRequest: "Buka permintaan",
      allRequests: "Semua permintaan",
      reviewOrder: "Tinjau pesanan",
      loading: "Memuat penjualan...",
      noCompany:
        "Anda belum tergabung di perusahaan mana pun. Buat perusahaan atau minta undangan.",
      kpiOpenQuotes: "Penawaran terbuka",
      kpiToDeliver: "Perlu dikirim",
      kpiToInvoice: "Perlu ditagih",
      kpiConfirmedThisMonth: "Pesanan bulan ini",
      openQuotesValue: "Sudah ditawarkan, belum dipesan",
      salesThisMonth: "Terjual bulan ini",
      recent: "Pesanan dan penawaran terbaru",
      noRecent: "Belum ada penawaran atau pesanan. Mulai dengan penawaran.",
      colNumber: "Nomor",
      colKind: "Jenis",
      colCustomer: "Pelanggan",
      colDate: "Tanggal",
      colTotal: "Total",
      kindQuote: "Penawaran",
      kindOrder: "Pesanan",
      newQuote: "Penawaran baru",
      newOrder: "Pesanan baru",
      allOrders: "Semua pesanan",
      allQuotes: "Semua penawaran",
      salesByMonth: "Penjualan per bulan (tahun ini)",
      noSalesThisYear: "Belum ada penjualan tahun ini.",
      colMonth: "Bulan",
      colSales: "Penjualan",
      allSales: "Semua penjualan",
    },
    errors: {
      validation: {
        title: "Periksa isian Anda",
        description: "ID perusahaan tidak valid.",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk melihat penjualan Anda.",
      },
      forbidden: {
        title: "Tidak ada akses ke perusahaan ini",
        description: "Anda bukan anggota perusahaan ini.",
      },
      conflict: {
        title: "Data berubah",
        description: "Ada perubahan saat memuat. Muat ulang ringkasan.",
      },
      server: {
        title: "Penjualan gagal dimuat",
        description: "Server gagal memuat ringkasan. Coba lagi.",
      },
      unknown: {
        title: "Terjadi kesalahan",
        description: "Ringkasan tidak dapat dimuat. Coba lagi.",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Periksa koneksi internet Anda lalu coba lagi.",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ada atau sudah dihapus.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan Anda terlebih dahulu.",
      },
    },
    success: {
      title: "Ringkasan penjualan dimuat",
      description: "Penawaran dan pesanan Anda saat ini.",
    },
  },
};
