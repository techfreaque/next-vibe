import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produk",
    catalog: "Katalog",
    get: "Ambil",
  },
  get: {
    title: "Lihat produk",
    titleShort: "Detail produk",
    description: "Ambil satu produk dari katalog berdasarkan ID.",
    productId: {
      label: "ID produk",
      description: "ID produk yang ingin dilihat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa ID produk, lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat detail produk",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat produk ini",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan di server. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi, lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Produk tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Produk berhasil dimuat",
      description: "Detail produk tersedia.",
    },
    response: {
      id: "ID produk",
      companyId: "Perusahaan",
      name: "Nama produk",
      description: "Deskripsi",
      sku: "Kode barang",
      type: "Jenis",
      unit: "Satuan",
      basePrice: "Harga bersih",
      currency: "Mata uang",
      defaultTaxRate: "PPN",
      categoryId: "Kategori",
      imageUrl: "URL gambar",
      isActive: "Aktif",
      isSubscription: "Langganan",
      billingInterval: "Interval penagihan",
      createdAt: "Dibuat",
      updatedAt: "Diperbarui",
    },
    widget: {
      inStock: "Stok tersedia",
      reserved: "{{quantity}} dipesan",
      sales: "Penjualan",
      organization: "Pengelolaan",
      perUnit: "per {{unit}}",
      unavailable: "Produk tidak tersedia",
      prices: "Tingkat harga aktif",
      stock: "Inventaris",
      viewStock: "Lihat stok gudang",
      offers: "Penawaran penyedia pembayaran",
      noOffers:
        "Belum ada penawaran aktif dari penyedia pembayaran yang terhubung ke produk ini.",
      configureOffer: "Atur penawaran penyedia pembayaran",
      offerNeedsSku:
        "Aktifkan produk dan isi kode barang untuk menautkan penawaran.",
      revenueAccount: "Akun pendapatan",
      liabilityAccount: "Akun pendapatan diterima di muka",
      edit: "Edit",
      deactivate: "Nonaktifkan",
      activate: "Aktifkan",
      active: "Aktif",
      inactive: "Tidak aktif",
      back: "Kembali",
      loading: "Memuat produk...",
      typeService: "Layanan",
      typePhysical: "Fisik",
      typeDigital: "Digital",
      recurring: "Berulang",
      billingMonthly: "Bulanan",
      billingYearly: "Tahunan",
      addToInvoice: "Tambahkan ke faktur",
      details: "Detail",
      select: "Pilih produk",
    },
  },
};
