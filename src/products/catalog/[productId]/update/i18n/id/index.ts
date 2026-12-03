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
    update: "Perbarui",
  },
  patch: {
    title: "Perbarui produk",
    titleShort: "Perbarui produk",
    description: "Perbarui kolom pada produk katalog yang sudah ada.",
    productId: {
      label: "ID produk",
      description: "ID produk yang akan diperbarui",
    },
    name: {
      label: "Nama produk",
      description: "Nama baru untuk produk",
      placeholder: "Paket desain web",
    },
    productDescription: {
      label: "Deskripsi",
      description: "Deskripsi produk yang diperbarui",
      placeholder: "Desain situs web lengkap hingga 5 halaman",
    },
    sku: {
      label: "SKU",
      description: "Kode unit penyimpanan stok yang diperbarui",
      placeholder: "WD-001",
    },
    type: {
      label: "Jenis produk",
      description: "Jenis produk yang diperbarui",
      placeholder: "Pilih jenis",
    },
    unit: {
      label: "Satuan",
      description: "Satuan penagihan yang diperbarui",
      placeholder: "jam",
    },
    basePrice: {
      label: "Harga dasar",
      description: "Harga dasar yang diperbarui",
      placeholder: "150.00",
    },
    currency: {
      label: "Mata uang",
      description: "Kode mata uang ISO 3 huruf yang diperbarui",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "Tarif pajak bawaan",
      description: "Tarif pajak bawaan dalam bentuk desimal",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Kategori",
      description: "Kategori produk yang diperbarui",
    },
    imageUrl: {
      label: "URL gambar",
      description: "URL gambar produk yang diperbarui",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "Aktif",
      description: "Apakah produk tersedia di katalog",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa kolom yang diisi lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk memperbarui produk",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui produk ini",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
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
        description: "Produk tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Produk diperbarui",
      description: "Detail produk sudah disimpan.",
    },
    response: {
      id: "ID produk",
      name: "Nama produk",
    },
    widget: {
      catalogCompany: "Perusahaan katalog",
      billingCadence: "Siklus penagihan",
      oneTime: "Pembelian sekali bayar",
      personalCatalog: "Katalog pribadi",
      companyUnavailable: "Nama perusahaan tidak tersedia",
      couldNotLoad: "Gagal memuat produk.",
      retry: "Coba lagi",
      backToList: "Kembali ke produk",
      back: "Kembali",
    },
  },
};
