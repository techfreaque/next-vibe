import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sales: {
    title: "Penjualan dan laba produk",
    period: "Periode",
    description:
      "Bandingkan penjualan dan lihat sisanya setelah dikurangi biaya produk yang tercatat.",
    noCompany: "Pilih perusahaan untuk melihat hasil penjualan setiap produk.",
  },
  tags: {
    products: "Produk",
    catalog: "Katalog",
    list: "Daftar",
  },
  enums: {
    productType: {
      service: "Jasa",
      physical: "Barang",
      digital: "Digital",
    },
  },
  get: {
    title: "Produk",
    titleShort: "Produk",
    description:
      "Tampilkan semua produk di katalog. Saring berdasarkan perusahaan, kategori, jenis, atau status aktif.",
    companyId: {
      label: "Perusahaan",
      description: "Tampilkan produk dari perusahaan ini saja",
    },
    categoryId: {
      label: "Kategori",
      description: "Tampilkan produk dari kategori ini saja",
    },
    type: {
      label: "Jenis produk",
      description:
        "Saring berdasarkan jenis jasa, produk fisik, atau produk digital",
      placeholder: "Semua jenis",
    },
    isActive: {
      label: "Hanya yang aktif",
      description: "Tampilkan hanya produk aktif",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman (mulai dari 1)",
    },
    pageSize: {
      label: "Per halaman",
      description: "Hasil per halaman (maks. 100)",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa parameter filter lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat katalog Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat katalog ini",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan di sistem kami. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada produk yang ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Produk dimuat",
      description: "Produk dari katalog Anda tampil di bawah.",
    },
    customFilters: "Filter kolom khusus",
    response: {
      defaultTaxRate: "Tarif pajak produk",
      custom: "Kolom khusus",
      customFields: "Definisi kolom khusus",
      id: "ID produk",
      name: "Nama produk",
      type: "Jenis",
      sku: "SKU",
      basePrice: "Harga dasar",
      currency: "Mata uang",
      unit: "Satuan",
      isActive: "Aktif",
      isSubscription: "Langganan",
      billingInterval: "Interval penagihan",
      categoryId: "Kategori",
      createdAt: "Dibuat",
      total: "Total",
    },
    widget: {
      checkout: "Penawaran di halaman pembayaran platform",
      checkoutHint:
        "Lihat harga langganan dan paket yang dijual di pasar ini lewat halaman pembayaran platform. Untuk mencatat penjualan di pembukuan, pilih produk perusahaan di bawah lalu atur penawarannya di penyedia pembayaran.",
      checkoutReference: "Referensi pembayaran",
      checkoutCredits: "Kredit yang disertakan",
      oneTime: "Harga sekali bayar",
      searchPage: "Nama, SKU, atau harga dasar",
      noMatches: "Tidak ada produk yang cocok di halaman ini",
      retry: "Coba lagi",
      previous: "Sebelumnya",
      next: "Berikutnya",
      status: "Status",
      import: "Impor",
      addProduct: "Tambah produk",
      active: "Aktif",
      inactive: "Nonaktif",
      empty:
        "Tidak ada produk yang ditemukan. Ubah filter atau tambahkan produk baru.",
      columnProduct: "Produk",
      columnTypePrice: "Jenis / Harga / Status",
      filterLoad: "Muat",
      filterAllTypes: "Semua jenis",
      filterActiveOnly: "Hanya yang aktif",
      filterAllStatus: "Semua status",
      recurring: "Berulang",
      billingMonthly: "Bulanan",
      billingYearly: "Tahunan",
      navCategories: "Kategori",
      navTaxRates: "Tarif pajak",
      back: "Kembali",
      count: "{{count}} produk",
      countOne: "1 produk",
      columnSku: "SKU",
      columnPrice: "Harga",
      emptyTitle: "Belum ada produk",
      emptyMessage:
        "Produk dan jasa yang Anda jual tampil di sini. Faktur, POS, dan pembelian memakai harga, satuan, serta PPN dari katalog ini.",
      clearFilters: "Hapus filter",
    },
  },
};
