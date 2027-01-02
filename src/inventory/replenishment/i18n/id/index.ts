import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaris",
    replenishment: "pengisian ulang stok",
    reorderRule: "aturan pemesanan ulang",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang stoknya Anda isi ulang.",
      placeholder: "Pilih perusahaan",
    },
    warehouseId: {
      label: "Gudang",
      description: "Gudang tujuan barang yang dipesan.",
      placeholder: "Pilih gudang",
    },
    productId: {
      label: "Produk",
      description: "Produk yang diatur oleh aturan ini.",
      placeholder: "Pilih produk",
    },
    vendorId: {
      label: "Pemasok",
      description: "Tampilkan hanya produk yang dipesan dari pemasok ini.",
      placeholder: "Pilih pemasok",
    },
    noVendor: {
      label: "Tanpa pemasok",
      description: "Tampilkan hanya produk tanpa harga pemasok yang berlaku.",
    },
    search: {
      label: "Cari",
      description: "Nama produk, SKU, atau gudang.",
      placeholder: "Cari produk",
    },
    reorderPoint: {
      label: "Stok minimum",
      description:
        "Pesan ulang saat stok proyeksi (stok fisik dikurangi dicadangkan ditambah dalam pemesanan) turun di bawah angka ini. Kosongkan untuk menghapus aturan.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Jumlah pesanan",
      description:
        "Jumlah minimal yang dipesan. Jika kekurangan terhadap stok minimum lebih besar, sistem memesan lebih banyak.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Baris yang dipesan",
      description:
        "Baris laporan yang akan dipesan. Jika kosong, semua baris yang punya pemasok ikut dipesan.",
    },
  },
  response: {
    id: "ID",
    productName: "Produk",
    sku: "SKU",
    warehouseName: "Gudang",
    onHand: "Stok fisik",
    reserved: "Dicadangkan",
    onOrder: "Dipesan atau dalam perjalanan",
    projected: "Setelah pengiriman tiba",
    reorderPoint: "Stok minimum",
    reorderQuantity: "Jumlah pesanan",
    suggestedQuantity: "Perlu dipesan",
    vendorName: "Pemasok",
    unitPrice: "Harga satuan",
    currency: "Mata uang",
    leadTimeDays: "Lead time (hari)",
    expectedDate: "Perkiraan tiba",
    noVendor: "Tanpa pemasok",
    canWrite: "Bisa diedit",
    hasRule: "Ada aturan",
  },
  report: {
    title: "Yang perlu dipesan ulang",
    titleShort: "Yang perlu dipesan ulang",
    description:
      "Produk di bawah minimum, berapa yang dipesan, dan dari siapa.",
    success: {
      title: "Laporan pengisian ulang dimuat",
      description: "Produk berikut perlu dipesan.",
    },
    widget: {
      configuredQuantity: "Jumlah pesanan yang ditetapkan: {{quantity}}",
      orderAll: "Pesan semua",
      order: "Pesan",
      empty:
        "Tidak ada yang perlu dipesan ulang. Semua produk yang punya aturan berada di atas minimum.",
      noVendor: "Tanpa pemasok",
      noCompany: "Anda belum tergabung di perusahaan mana pun.",
      onOrderNote:
        '"Dalam pemesanan" menghitung pesanan pembelian terbuka termasuk draf, jadi memesan dua kali tidak menggandakan jumlahnya.',
      presetNoVendor: "Tanpa pemasok",
      rules: "Aturan pemesanan ulang",
      vendorPrices: "Harga pemasok",
      leadTime: "{{days}} hari",
      addPrice: "Tambah harga pemasok",
    },
  },
  order: {
    title: "Pesan produk ini",
    titleShort: "Pesan",
    description: "Anda mendapat satu draf pesanan per pemasok dan gudang.",
    consequence:
      "Draf pesanan tidak dikirim. Periksa dan kirim dari menu Pembelian.",
    success: {
      title: "Draf pesanan pembelian dibuat",
      description: "Periksa dan kirim dari menu Pembelian.",
    },
    response: {
      orders: "Draf pesanan pembelian",
      poId: "Pesanan pembelian",
      poNumber: "Nomor pesanan",
      vendorName: "Pemasok",
      warehouseName: "Gudang",
      lineCount: "produk",
      total: "Total",
      currency: "Mata uang",
      withoutVendor: "Tidak dipesan: tanpa pemasok",
    },
    widget: {
      net: "{{amount}} sebelum pajak",
      gross: "{{amount}} termasuk pajak",
      createdOne: "Satu draf pesanan sudah siap",
      created: "Draf pesanan dibuat: {{count}}",
      none: "Tidak ada yang perlu dipesan. Semua produk yang punya aturan sudah tercukupi.",
      open: "Buka",
      skipped: "Dilewati, tambahkan harga pemasok dulu:",
      submit: "Buat draf pesanan",
      submitOne: "Buat draf pesanan",
      products: {
        one: "{{count}} produk",
        few: "{{count}} produk",
        many: "{{count}} produk",
        other: "{{count}} produk",
      },
    },
  },
  reorderRuleList: {
    title: "Aturan pemesanan ulang",
    titleShort: "Aturan pesan ulang",
    description:
      "Stok minimum dan jumlah pesanan per produk dan gudang. Pengisian ulang stok menyarankan pesanan berdasarkan aturan ini.",
    success: {
      title: "Aturan pemesanan ulang dimuat",
      description: "Aturan pemesanan ulang sudah terbaru.",
    },
    widget: {
      add: "Tambah aturan",
      edit: "Ubah",
      remove: "Hapus",
      empty:
        "Belum ada aturan pemesanan ulang. Tambahkan satu agar sistem tahu kapan harus memesan.",
      noCompany: "Anda belum tergabung di perusahaan mana pun.",
      below: "Di bawah minimum",
    },
  },
  reorderRuleSet: {
    title: "Atur pemesanan ulang",
    titleShort: "Aturan pesan ulang",
    description:
      "Tetapkan stok minimum dan jumlah pesanan sebuah produk di satu gudang.",
    success: {
      title: "Aturan pemesanan ulang disimpan",
      description:
        "Pengisian ulang stok kini memakai minimum dan jumlah pesanan yang baru.",
    },
  },
  widget: {
    back: "Kembali",
    cancel: "Batal",
    save: "Simpan aturan",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola pengisian ulang stok.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda perlu akses tulis ke inventaris perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Data ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Permintaan gagal. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Data sudah berubah sementara itu. Muat ulang lalu coba lagi.",
    },
    noVendor:
      "Belum ada harga pemasok untuk: {{products}}. Tambahkan harga pemasok dulu, lalu pesan lagi.",
    warehouseNotFound:
      "Gudang ini tidak ada, tidak aktif, atau milik perusahaan lain.",
    productNotFound: "Produk ini tidak ada atau milik perusahaan lain.",
    invalidRule: "Jumlah pesanan memerlukan stok minimum.",
    noCompany: "Anda belum tergabung di perusahaan mana pun.",
    orderFailed: "Gagal membuat draf pesanan untuk {{vendor}}: {{reason}}",
  },
};
