import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penjualan",
  tags: {
    sales: "penjualan",
    pricelist: "daftar harga",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik daftar harga ini.",
      placeholder: "Pilih perusahaan",
    },
    pricelistId: {
      label: "Daftar harga",
      description: "Daftar harga yang ingin dibuka atau diubah.",
    },
    itemId: {
      label: "Aturan harga",
      description: "Aturan harga yang akan dihapus.",
    },
    name: {
      label: "Nama",
      description: "Misalnya Grosir atau Pelanggan VIP.",
      placeholder: "Grosir",
    },
    currency: {
      label: "Mata uang",
      description:
        "Hanya berlaku untuk penawaran, pesanan, dan faktur dalam mata uang ini.",
      placeholder: "IDR",
    },
    isDefault: {
      label: "Default perusahaan",
      description:
        "Dipakai untuk pelanggan yang tidak punya daftar harga sendiri. Satu default per mata uang.",
    },
    productId: {
      label: "Produk",
      description: "Kosongkan agar aturan berlaku untuk semua produk.",
      placeholder: "Semua produk",
    },
    minQuantity: {
      label: "Mulai jumlah",
      description: "Aturan berlaku mulai jumlah ini per baris.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Harga satuan tetap",
      description:
        "Harga bersih per unit. Isi harga ini atau diskon, pilih salah satu.",
      placeholder: "80.000",
    },
    discountPercent: {
      label: "Diskon dari harga daftar (%)",
      description: "Persentase potongan dari harga daftar produk.",
      placeholder: "10",
    },
    validFrom: {
      label: "Berlaku mulai",
      description:
        "Hari pertama aturan berlaku. Tanpa tanggal, langsung berlaku.",
      placeholder: "Pilih tanggal",
    },
    validTo: {
      label: "Berlaku sampai",
      description:
        "Hari terakhir aturan berlaku. Tanpa tanggal, berlaku seterusnya.",
      placeholder: "Pilih tanggal",
    },
    sortOrder: {
      label: "Urutan",
      description:
        "Penentu jika ada aturan yang setara: angka terkecil didahulukan.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Nama",
    currency: "Mata uang",
    isDefault: "Default",
    isActive: "Aktif",
    itemCount: "Aturan",
    canWrite: "Bisa diubah",
    items: "Aturan harga",
    product: "Produk",
    allProducts: "Semua produk",
    minQuantity: "Mulai jml",
    price: "Harga",
    validity: "Masa berlaku",
    always: "Selalu",
  },
  prices: {
    title: "Harga untuk pelanggan",
    titleShort: "Cek harga",
    description:
      "Harga yang dipakai baris penawaran, pesanan, atau faktur, termasuk daftar harga pelanggan dan diskon jumlah.",
    customer: "Pelanggan",
    customerHint: "Kosong = harga tanpa pelanggan.",
    items: "Produk",
    itemsHint: "Produk dan jumlah tiap baris.",
    quantity: "Jumlah",
    none: "Belum ada harga",
  },
  list: {
    title: "Daftar harga",
    titleShort: "Daftar harga",
    description:
      "Harga khusus pelanggan dan harga grosir. Baris baru di penawaran, pesanan, dan faktur mengambil harga dari daftar harga pelanggan.",
    success: {
      title: "Daftar harga dimuat",
      description: "Ini daftar harga milik perusahaan.",
    },
    widget: {
      add: "Daftar harga baru",
      empty: "Belum ada daftar harga. Baris memakai harga daftar produk.",
      defaultBadge: "Default",
    },
  },
  get: {
    title: "Daftar harga",
    titleShort: "Daftar harga",
    description: "Aturan harga dalam satu daftar harga.",
    success: {
      title: "Daftar harga dimuat",
      description: "Ini daftar harga beserta aturannya.",
    },
    widget: {
      addItem: "Tambah aturan harga",
      edit: "Ubah",
      archive: "Arsipkan",
      remove: "Hapus",
      noItems: "Belum ada aturan harga.",
      discount: "Diskon {{percent}}% dari harga daftar",
      fromTo: "{{from}} sampai {{to}}",
      from: "mulai {{date}}",
      until: "sampai {{date}}",
      archived: "Diarsipkan",
    },
  },
  create: {
    title: "Daftar harga baru",
    titleShort: "Daftar harga baru",
    description:
      "Beri nama dan pilih mata uang. Aturan harga ditambahkan setelahnya.",
    success: {
      title: "Daftar harga dibuat",
      description:
        "Tambahkan aturan harga, lalu tetapkan daftar ini ke pelanggan.",
    },
    widget: {
      openPricelist: "Buka daftar harga",
    },
  },
  update: {
    title: "Ubah daftar harga",
    titleShort: "Ubah",
    description: "Ganti namanya atau jadikan default perusahaan.",
    success: {
      title: "Daftar harga disimpan",
      description: "Baris baru memakai daftar harga yang sudah diubah.",
    },
  },
  archive: {
    title: "Arsipkan daftar harga",
    titleShort: "Arsipkan",
    description: "Baris baru tidak lagi memakai daftar harga ini.",
    success: {
      title: "Daftar harga diarsipkan",
      description:
        "Baris baru memakai harga daftar produk atau daftar harga default perusahaan.",
    },
    widget: {
      consequence:
        "Penawaran, pesanan, dan faktur yang sudah ada tetap memakai harganya. Pelanggan dengan daftar harga ini beralih ke daftar harga default perusahaan.",
    },
  },
  itemAdd: {
    title: "Tambah aturan harga",
    titleShort: "Tambah aturan",
    description:
      "Harga tetap atau diskon dari harga daftar, untuk satu produk atau semua produk.",
    success: {
      title: "Aturan harga ditambahkan",
      description: "Mulai sekarang berlaku untuk baris baru.",
    },
  },
  itemRemove: {
    title: "Hapus aturan harga",
    titleShort: "Hapus aturan",
    description: "Menghapus aturan ini dari daftar harga.",
    success: {
      title: "Aturan harga dihapus",
      description: "Dokumen yang sudah ada tetap memakai harganya.",
    },
    widget: {
      consequence:
        "Penawaran, pesanan, dan faktur yang sudah ada tetap memakai harganya.",
    },
  },
  widget: {
    back: "Kembali",
    cancel: "Batal",
    create: "Buat",
    save: "Simpan",
  },
  errors: {
    noCompany: "Anda belum tergabung di perusahaan mana pun.",
    pricelistNotFound: "Daftar harga ini tidak ada di perusahaan ini.",
    itemNotFound: "Aturan harga ini tidak ada di daftar harga ini.",
    priceOrDiscount: "Isi harga tetap atau diskon, jangan keduanya.",
    validity: "Tanggal akhir tidak boleh sebelum tanggal mulai.",
    productNotFound: "Produk ini tidak ada di perusahaan ini.",
    archived: "Daftar harga yang diarsipkan tidak bisa diubah.",
    invalidCurrency: "Mata uang ini tidak didukung.",
    validation: {
      title: "Periksa isian Anda",
      description: "Ada nilai yang kosong atau di luar batas.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola daftar harga.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Peran Anda di perusahaan ini tidak mengizinkan perubahan daftar harga.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Daftar harga ini tidak ada di perusahaan ini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Daftar harga tidak dapat diproses.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi masalah. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda terlebih dahulu.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Daftar harga ini sudah diubah orang lain. Muat ulang lalu coba lagi.",
    },
  },
};
