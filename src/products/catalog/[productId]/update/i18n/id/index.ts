import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Jasa",
      physical: "Barang",
      digital: "Digital",
    },
  },
  tags: {
    products: "Produk",
    catalog: "Katalog",
    update: "Perbarui",
  },
  patch: {
    title: "Ubah produk",
    titleShort: "Ubah produk",
    description: "Perbarui kolom pada produk katalog yang sudah ada.",
    purchasePrice: {
      title: "Harga beli",
      label: "Harga beli per unit",
      description:
        "Isi jumlah yang kamu bayar per unit sebelum pajak. Harga ini dipakai untuk memperkirakan biaya yang belum tercatat.",
      invalid: "Masukkan harga beli yang valid, nol atau lebih.",
      currencyChanged:
        "Mata uang produk berubah. Buka kembali laporan dan masukkan lagi harganya.",
      save: "Simpan harga beli",
      saved: "Harga beli tersimpan",
      next: "Lihat peringkat terbaru. Lengkapi harga beli produk lain yang masih kosong bila perlu.",
      back: "Lihat peringkat",
    },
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
      label: "Kode barang",
      description: "Kode Anda sendiri untuk produk ini",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "Nomor barcode pada barang (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Jenis produk",
      description: "Jenis produk yang diperbarui",
      placeholder: "Pilih jenis",
    },
    unit: {
      label: "Satuan",
      description: "Satuan harga: jam, buah, lisensi",
      placeholder: "jam",
    },
    basePrice: {
      label: "Harga bersih",
      description: "Tanpa PPN, per satuan",
      placeholder: "150.00",
    },
    currency: {
      label: "Mata uang",
      description: "Kode mata uang ISO 3 huruf yang diperbarui",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "PPN",
      description:
        "Dipakai pada penawaran dan faktur baru. Dalam desimal: 0,19 untuk 19%",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Kategori",
      description: "Mengelompokkan produk Anda di daftar",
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
      title: "Perubahan sudah disimpan.",
      description: "Detail produk sudah disimpan.",
    },
    response: {
      id: "ID produk",
      name: "Nama produk",
    },
    widget: {
      save: "Simpan perubahan",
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
