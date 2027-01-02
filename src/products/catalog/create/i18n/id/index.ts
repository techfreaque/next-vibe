import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Jasa",
      physical: "Barang",
      digital: "Digital",
    },
  },
  variants: {
    title: "Ukuran dan harga",
    add: "Tambah ukuran",
    name: "Ukuran",
    price: "Harga per barang",
    addMore: "Tambah ukuran lain",
    remove: "Hapus ukuran",
    single: "Gunakan satu harga",
    nameError: "Beri nama yang berbeda untuk setiap ukuran.",
    priceError: "Masukkan harga nol atau lebih.",
    saved:
      "{{count}} ukuran tersimpan dengan harga jual masing-masing. Sekarang kamu bisa mengisi stok setiap ukuran.",
  },
  tags: {
    products: "Produk",
    catalog: "Katalog",
    create: "Buat",
  },
  opening: {
    piece: "buah",
    quantity: "Stok awal",
    warehouse: "Gudang untuk stok awal",
    more: "Rincian lainnya",
    saved: "Stok tersedia: {{quantity}}. Produk telah disimpan.",
    viewStock: "Lihat stok",
    warehouseError: "Stok awal memerlukan gudang aktif milik perusahaan Anda.",
    quantityError:
      "Masukkan jumlah mulai dari 0 dengan paling banyak empat angka desimal.",
    priceHint: "Per buah, sebelum pajak",
    nameExample: "mis. Cangkir keramik",
  },
  post: {
    title: "Produk baru",
    titleShort: "Produk baru",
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
      description: "Apakah ini jasa, barang fisik, atau item digital",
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
      description: "Kode mata uang ISO 3 huruf",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "PPN",
      description:
        "Dipakai pada penawaran dan faktur baru. Dalam desimal: 0,19 untuk 19%",
      placeholder: "0.19",
    },
    companyId: {
      label: "Perusahaan",
      description: "Tautkan produk ini ke suatu perusahaan",
    },
    categoryId: {
      label: "Kategori",
      description: "Mengelompokkan produk Anda di daftar",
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
      save: "Simpan produk",
      otherRate: "Tarif lain",
      viewProduct: "Lihat produk",
      backToList: "Kembali ke produk",
      back: "Kembali",
    },
  },
};
