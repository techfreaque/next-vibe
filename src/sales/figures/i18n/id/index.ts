import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Komisi: yang perlu diperiksa",
    commission: "Komisi yang diperoleh",
  },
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
      commissionAttribution: "Penjualan di balik komisi",
      commissionSummary: "Komisi per mata uang",
      productProfit: {
        label: "Sisa setelah biaya beli",
        unknown:
          "Belum ada produk yang bisa diperingkat. Isi harga beli yang masih kosong di bawah.",
        description:
          "Lihat produk dengan sisa terbesar setelah biaya beli, untuk tiap mata uang. Biaya tercatat dipakai lebih dulu. Jika belum ada, perkiraan memakai harga beli per unit. Produk yang belum bisa dihitung ada di bawah. Sewa dan gaji belum dikurangi.",
        sales: "Penjualan sebelum pajak",
        cost: "Biaya beli tercatat",
        missing: "Harga beli belum diisi",
        amount: "Sisa hasil penjualan",
        basis: "Dasar hitungan",
        estimated: "Perkiraan",
        recorded: "Biaya tercatat",
        foreignCurrency: "Penjualan dalam mata uang lain",
        addPrice: "Isi harga beli",
        editPrice: "Ubah harga beli",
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
        label: "Pesanan penjualan yang perlu ditagih",
      },
      confirmedOrders: {
        label: "Pesanan penjualan terkonfirmasi",
      },
      soldAmount: {
        label: "Nilai terjual",
      },
      salesByMonth: {
        label: "Penjualan per bulan",
      },
      requestList: {
        label: "Permintaan pelanggan",
      },
      draftOrderList: {
        label: "Draf pesanan penjualan",
      },
      orderToInvoiceList: {
        label: "Pesanan penjualan mana yang perlu ditagih",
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
