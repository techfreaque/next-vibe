import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Jasa",
      physical: "Fisik",
      digital: "Digital",
    },
  },
  tags: {
    products: "Produk",
    catalog: "Katalog",
    create: "Buat",
  },
  post: {
    title: "Buat produk",
    titleShort: "Buat produk",
    description: "Tambahkan produk atau jasa ke katalog Anda.",
    name: {
      label: "Nama produk",
      description: "Nama produk atau jasa",
      placeholder: "Paket desain web",
    },
    productDescription: {
      label: "Deskripsi",
      description: "Ringkasan singkat isi produk atau jasa",
      placeholder: "Desain situs web lengkap hingga 5 halaman",
    },
    sku: {
      label: "SKU",
      description: "Unit penyimpanan stok: kode produk internal Anda",
      placeholder: "WD-001",
    },
    type: {
      label: "Jenis produk",
      description: "Apakah ini jasa, barang fisik, atau item digital",
      placeholder: "Pilih jenis",
    },
    unit: {
      label: "Satuan",
      description: "Satuan penagihan (mis. jam, buah, lisensi)",
      placeholder: "jam",
    },
    basePrice: {
      label: "Harga dasar",
      description: "Harga bawaan dalam mata uang terpilih",
      placeholder: "150.00",
    },
    currency: {
      label: "Mata uang",
      description: "Kode mata uang ISO 3 huruf",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "Tarif pajak bawaan",
      description: "Tarif PPN/pajak bawaan dalam desimal (mis. 0.19 untuk 19%)",
      placeholder: "0.19",
    },
    companyId: {
      label: "Perusahaan",
      description: "Tautkan produk ini ke suatu perusahaan",
    },
    categoryId: {
      label: "Kategori",
      description: "Kategori produk",
    },
    imageUrl: {
      label: "URL gambar",
      description: "URL ke gambar produk",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Produk langganan",
      description: "Tagih pelanggan secara berulang",
    },
    billingInterval: {
      label: "Interval penagihan",
      description: "Seberapa sering pelanggan ditagih",
      placeholder: "Pilih interval",
      monthly: "Bulanan",
      yearly: "Tahunan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa kolom formulir lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membuat produk",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membuat produk ini",
      },
      conflict: {
        title: "Sudah ada",
        description: "Produk dengan SKU ini sudah ada",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kendala di sistem kami. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Produk dibuat",
      description: "Produk Anda sudah masuk ke katalog.",
    },
    response: {
      id: "ID produk",
      name: "Nama produk",
    },
    widget: {
      viewProduct: "Lihat produk",
      backToList: "Kembali ke produk",
      back: "Kembali",
    },
  },
};
