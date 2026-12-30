import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "penjualan",
  },
  get: {
    title: "Angka penjualan",
    titleShort: "Angka",
    description:
      "Penawaran terbuka, pesanan, penjualan, dan dokumen yang menunggu, dalam angka untuk dasbor.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang penjualannya ingin Anda lihat.",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      commissionAttribution: "Komisi per sales",
      commissionSummary: "Total",
      productProfit: {
        unknown:
          "Laba kotor tidak dapat dihitung. Tidak ada produk dengan biaya stok tercatat untuk semua penjualan dan pengembalian dana pada periode ini.",
        label: "Laba kotor berdasarkan biaya stok tercatat",
        description:
          "Penjualan sebelum pajak setelah kredit dikurangi biaya stok tercatat. Laba ditampilkan jika setiap penjualan dan pengembalian dana produk memiliki mutasi stok kasir yang cocok dalam mata uang perusahaan. Faktur tidak terhubung langsung ke biaya stok. Biaya umum tidak dihitung.",
        sales: "Penjualan bersih",
        cost: "Biaya stok tercatat",
        missing: "Penjualan atau pengembalian dana tanpa biaya yang cocok",
      },
      productRevenue: {
        label: "Pendapatan penjualan sebelum pajak setelah dikurangi kredit",
        description:
          "Mengurutkan produk per mata uang berdasarkan penjualan faktur dan kasir yang dibukukan pada periode terpilih, dikurangi nota kredit dan pengembalian dana. Biaya tidak dihitung. Kredit tanpa produk ditampilkan terpisah.",
        product: "Produk",
        rank: "Peringkat",
        unallocated: "Kredit tanpa produk",
      },
      openQuotes: {
        label: "Penawaran terbuka",
      },
      quotedAmount: {
        label: "Sudah ditawarkan, belum dipesan",
      },
      ordersToShip: {
        label: "Perlu dikirim",
      },
      ordersToInvoice: {
        label: "Perlu ditagih",
      },
      confirmedOrders: {
        label: "Pesanan",
      },
      soldAmount: {
        label: "Terjual",
      },
      salesByMonth: {
        label: "Penjualan per bulan",
      },
      requestList: {
        label: "Permintaan",
      },
      draftOrderList: {
        label: "Draf pesanan",
      },
      orderToInvoiceList: {
        label: "Perlu ditagih",
      },
      latestDocuments: {
        label: "Pesanan dan penawaran terbaru",
      },
      commission: {
        label: "Komisi",
        description: "Diperoleh tenaga penjual dalam periode ini",
      },
      commissionByPerson: {
        label: "Komisi per tenaga penjual",
        description: "Penjualan dan komisi tiap orang dalam periode ini",
      },
    },
    columns: {
      salesperson: "Tenaga penjual",
      number: "Nomor",
      kind: "Jenis",
      customer: "Pelanggan",
      date: "Tanggal",
      total: "Total",
      sales: "Penjualan",
      request: "Permintaan",
      stage: "Tahap",
      status: "Status",
      value: "Nilai",
    },
    kinds: {
      quote: "Penawaran",
      order: "Pesanan",
    },
    links: {
      quotes: "Semua penawaran",
      orders: "Semua pesanan",
      sales: "Semua penjualan",
      requests: "Semua permintaan",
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
