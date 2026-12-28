import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inventaris",
  shared: {
    search: "Cari",
    clearFilters: "Hapus filter",
    errors: {
      failedToRecordMovement: "Gagal mencatat pergerakan stok",
      failedToApplyMovement: "Gagal menerapkan pergerakan stok",
    },
  },
  tags: {
    cancel: "Batal",
    inventory: "Inventaris",
    warehouse: "Gudang",
    stock: "Stok",
    transfer: "Transfer",
    create: "Buat",
    list: "Daftar",
    get: "Detail",
    update: "Perbarui",
    adjust: "Sesuaikan",
    receive: "Terima",
    issue: "Keluarkan",
    dispatch: "Kirim",
  },
  endpointCategories: {
    inventory: "Inventaris",
    warehouses: "Gudang",
    stock: "Level stok",
    transfers: "Transfer",
  },
  enums: {
    stockStatus: {
      inStock: "Tersedia",
      low: "Hampir habis",
      out: "Habis",
    },
    movementType: {
      receipt: "Penerimaan",
      issue: "Pengeluaran",
      transferIn: "Transfer masuk",
      transferOut: "Transfer keluar",
      adjustment: "Penyesuaian",
      sale: "Penjualan",
      return: "Retur",
    },
    transferStatus: {
      draft: "Draf",
      inTransit: "Dalam pengiriman",
      received: "Diterima",
      cancelled: "Dibatalkan",
    },
    valuationSkipReason: {
      missingAccounts:
        "Bagan akun Anda tidak punya akun Persediaan atau akun lawannya.",
      noValue: "Pergerakan ini tidak bernilai, jadi tidak ada yang dijurnal.",
      noOpenPeriod: "Tidak ada periode akuntansi untuk tanggal ini.",
    },
    negativeStockPolicy: {
      block: "Tolak stok negatif",
      warn: "Izinkan dengan peringatan",
      allow: "Izinkan stok negatif",
    },
  },

  // Warehouse create
  warehouseCreate: {
    post: {
      title: "Buat gudang",
      titleShort: "Gudang baru",
      description: "Daftarkan gudang baru untuk perusahaan.",
      widget: {
        openWarehouse: "Buka gudang",
        createAnother: "Buat lagi",
        backToList: "Kembali ke daftar gudang",
        active: "Aktif",
        inactive: "Nonaktif",
        default: "Utama",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pemilik gudang ini",
      },
      name: {
        label: "Nama gudang",
        description: "Nama lengkap gudang",
        placeholder: "Gudang utama",
      },
      code: {
        label: "Kode",
        description: "Kode singkat gudang (mis. WH-01)",
        placeholder: "WH-01",
      },
      address: {
        label: "Alamat",
        description: "Alamat fisik gudang",
        placeholder: "Jl. Gudang No. 123",
      },
      isActive: {
        label: "Aktif",
        description: "Menentukan apakah gudang ini beroperasi",
      },
      isDefault: {
        label: "Gudang utama",
        description: "Jadikan gudang utama untuk perusahaan ini",
      },
      negativeStockPolicy: {
        label: "Kebijakan stok negatif",
        description:
          "Aturan saat penjualan kasir dan pengeluaran stok melebihi stok fisik yang ada",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk membuat gudang",
        },
        forbidden: {
          title: "Perlu akses admin",
          description: "Hanya admin yang dapat membuat gudang",
        },
        conflict: {
          title: "Kode sudah digunakan",
          description: "Gudang dengan kode ini sudah terdaftar",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal membuat gudang. Coba lagi.",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Gudang dibuat",
        description: "Gudang berhasil didaftarkan",
      },
      response: {
        id: "ID gudang",
        name: "Nama gudang",
        code: "Kode",
        companyId: "ID perusahaan",
        isActive: "Aktif",
        isDefault: "Utama",
        negativeStockPolicy: "Kebijakan stok negatif",
      },
    },
  },

  // Warehouse list
  warehouseList: {
    get: {
      title: "Gudang",
      titleShort: "Gudang",
      description: "Tampilkan semua gudang milik perusahaan.",
      widget: {
        subtitle:
          "Tempat semua stok disimpan. Buka gudang untuk melihat jumlah dan nilainya.",
        status: "Status",
        active: "Aktif",
        inactive: "Nonaktif",
        default: "Utama",
        total: "gudang",
        createWarehouse: "Gudang baru",
        empty: "Belum ada gudang.",
        emptyHint: "Buat gudang pertama untuk mulai melacak inventaris.",
        emptyIcon: "🏭",
        back: "Kembali",
        loading: "Memuat daftar gudang…",
        load: "Muat",
        viewStock: "Lihat stok",
        selectCompany: "Masukkan ID perusahaan untuk memuat daftar gudang.",
      },
      search: {
        placeholder: "Cari dengan nama, kode, atau alamat",
        empty: "Tidak ada gudang yang sesuai dengan pencarian.",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang daftar gudangnya ditampilkan",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk melihat daftar gudang",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke perusahaan ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat daftar gudang",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Daftar gudang dimuat",
        description: "Daftar gudang berhasil dimuat",
      },
      response: {
        id: "ID gudang",
        name: "Nama",
        code: "Kode",
        address: "Alamat",
        isActive: "Aktif",
        isDefault: "Utama",
        createdAt: "Dibuat pada",
      },
    },
  },

  // Warehouse get
  warehouseGet: {
    get: {
      title: "Detail gudang",
      titleShort: "Gudang",
      description: "Ambil informasi lengkap untuk gudang tertentu.",
      widget: {
        companyName: "Perusahaan",
        stockedProducts: "Produk dalam stok",
        companyInventory: "Ringkasan inventaris perusahaan",
        missingValuation: "Biaya belum diatur",
        details: "Detail gudang",
        related: "Inventaris",
        backToList: "Kembali ke daftar gudang",
        back: "Kembali",
        edit: "Ubah gudang",
        viewStock: "Lihat stok",
        select: "Pilih gudang",
      },
      warehouseId: {
        label: "Gudang",
        description: "Gudang yang ingin dilihat",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID gudang tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk melihat gudang",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke gudang ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat gudang",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Gudang tidak ditemukan",
          description: "Gudang tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Gudang dimuat",
        description: "Detail gudang berhasil dimuat",
      },
      response: {
        id: "ID gudang",
        companyId: "ID perusahaan",
        name: "Nama",
        code: "Kode",
        address: "Alamat",
        isActive: "Aktif",
        isDefault: "Utama",
        negativeStockPolicy: "Kebijakan stok negatif",
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
      },
    },
  },

  // Warehouse update
  warehouseUpdate: {
    patch: {
      title: "Perbarui gudang",
      titleShort: "Ubah gudang",
      description: "Perbarui detail gudang.",
      widget: {
        backToWarehouse: "Kembali ke gudang",
        active: "Aktif",
        inactive: "Nonaktif",
      },
      warehouseId: {
        label: "Gudang",
        description: "Gudang yang ingin diperbarui",
      },
      name: {
        label: "Nama gudang",
        description: "Nama lengkap gudang",
        placeholder: "Gudang utama",
      },
      code: {
        label: "Kode",
        description: "Kode singkat gudang",
        placeholder: "WH-01",
      },
      address: {
        label: "Alamat",
        description: "Alamat fisik gudang",
        placeholder: "Jl. Gudang No. 123",
      },
      isActive: {
        label: "Aktif",
        description: "Menentukan apakah gudang ini beroperasi",
      },
      isDefault: {
        label: "Gudang utama",
        description: "Jadikan gudang utama",
      },
      negativeStockPolicy: {
        label: "Kebijakan stok negatif",
        description:
          "Aturan saat penjualan kasir dan pengeluaran stok melebihi stok fisik yang ada",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk memperbarui gudang",
        },
        forbidden: {
          title: "Perlu akses admin",
          description: "Hanya admin yang dapat memperbarui gudang",
        },
        conflict: {
          title: "Konflik kode",
          description: "Kode gudang tersebut sudah dipakai",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memperbarui gudang",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Gudang tidak ditemukan",
          description: "Gudang tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Gudang diperbarui",
        description: "Detail gudang berhasil diperbarui",
      },
      response: {
        id: "ID gudang",
        name: "Nama",
        code: "Kode",
        isActive: "Aktif",
        isDefault: "Utama",
        negativeStockPolicy: "Kebijakan stok negatif",
      },
    },
  },

  // Stock list
  stockList: {
    get: {
      search: {
        label: "Cari",
        description: "Produk, SKU, gudang, atau biaya per unit",
        placeholder: "Produk, SKU, gudang, atau biaya per unit",
      },
      status: {
        label: "Status stok",
        description: "Tampilkan hanya stok dengan status ini",
      },
      title: "Level stok",
      titleShort: "Level stok",
      description:
        "Lihat level stok di suatu gudang beserta ketersediaan dan indikator stok menipis.",
      widget: {
        unnamedProduct: "Nama produk tidak tersedia",
        search: "Produk, SKU, gudang, atau biaya per unit",
        stockStatus: "Status stok",
        actions: "Aksi",
        noMatches: "Tidak ada data stok yang cocok",
        loadMore: "Tampilkan lebih banyak",

        back: "Kembali",
        defaultLowStockRule: "Menipis jika tersedia kurang dari {{threshold}}",
        reorderPointRule: "Menipis jika tersedia {{threshold}} atau kurang",
        stockValuePrecision:
          "Nilai stok dihitung dari stok fisik × biaya per unit sebelum pembulatan. Biaya yang ditampilkan dibulatkan hingga dua desimal.",
        lowStock: "Stok menipis",
        available: "Tersedia",
        onHand: "Stok fisik",
        reserved: "Dicadangkan",
        onOrder: "Dalam pemesanan",
        reorderPoint: "Batas pesan ulang",
        empty: "Belum ada catatan stok.",
        emptyHint:
          "Terima stok ke gudang untuk mulai melihat level stok di sini.",
        emptyIcon: "📦",
        loading: "Memuat level stok…",
        filterProduct: "Filter berdasarkan produk",
        load: "Muat",
        selectWarehouse: "Masukkan ID gudang untuk melihat level stok.",
        total: "item",
        adjust: "Sesuaikan",
        transfer: "Transfer",
        outOfStock: "stok habis",
        belowReorderPoint: "di bawah batas pesan ulang",
        bulletSeparator: "·",
        stockValue: "Nilai stok",
        statusOk: "Tersedia",
      },
      warehouseId: {
        label: "Gudang",
        description: "Gudang yang stoknya ingin dilihat",
      },
      productId: {
        label: "Produk",
        description: "Filter untuk produk tertentu (opsional)",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk melihat stok",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke gudang ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat level stok",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Gudang tidak ditemukan",
          description: "Gudang tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Stok dimuat",
        description: "Level stok berhasil dimuat",
      },
      response: {
        sku: "SKU",
        currency: "Mata uang",
        id: "ID stok",
        warehouseId: "ID gudang",
        warehouseName: "Gudang",
        productId: "ID produk",
        productName: "Produk",
        quantityOnHand: "Stok fisik",
        quantityReserved: "Dicadangkan",
        quantityOnOrder: "Dalam pemesanan",
        quantityAvailable: "Tersedia",
        reorderPoint: "Batas pesan ulang",
        reorderQuantity: "Jumlah pesan ulang",
        unitCost: "Biaya per unit",
        isLowStock: "Stok menipis",
        updatedAt: "Diperbarui pada",
      },
    },
  },

  // Stock adjust
  valuation: {
    shortfallCatchUp:
      "Penyesuaian biaya unit yang dikeluarkan sebelum stok masuk",
    booked: "Sudah dijurnal ke buku besar",
    notBooked: "Stok berubah, tidak ada jurnal",
    openChart: "Buka bagan akun",
    fields: {
      counterAccountId: {
        label: "Akun lawan",
        description:
          "Akun yang dijurnal berlawanan dengan Persediaan. Kosongkan untuk memakai akun harga pokok penjualan.",
      },
      posted: "Dijurnal",
      journalEntryId: "Entri jurnal",
      reason: "Tidak dijurnal karena",
    },
    errors: {
      noPeriod:
        "Tidak ada periode akuntansi untuk tanggal ini. Buat periodenya dulu, lalu catat pergerakan stok.",
      periodClosed:
        "Periode akuntansi untuk tanggal ini sudah ditutup. Buka kembali atau pilih tanggal lain.",
      invalidAccount:
        "Akun lawan bukan milik perusahaan ini atau tidak bisa menerima jurnal.",
      postingFailed:
        "Nilai persediaan gagal dijurnal. Tidak ada yang disimpan.",
      missingRate:
        "Kurs untuk mata uang dan tanggal ini belum ada. Tambahkan kurs lalu coba lagi.",
    },
  },
  stockWrite: {
    onHandNow: "Stok fisik saat ini:",
    viewStock: "Lihat level stok",
    again: "Catat lagi",
  },
  stockAdjust: {
    post: {
      title: "Sesuaikan stok",
      titleShort: "Sesuaikan stok",
      description: "Perbaiki jumlah yang benar-benar ada.",
      widget: {
        backToStock: "Kembali ke stok",
        reserved: "Dicadangkan",
        preview: "Pratinjau",
        quantityChange: "Perubahan jumlah",
        positiveHint: "Nilai positif menambah stok",
        negativeHint: "Nilai negatif mengurangi stok",
      },
      warehouseId: {
        label: "Gudang",
        description: "Gudang tempat penyesuaian stok",
      },
      productId: { label: "Produk", description: "Produk yang disesuaikan" },
      quantity: {
        label: "Lebih atau kurang",
        description: "5 menambah lima, -5 mengurangi lima.",
        placeholder: "10",
      },
      reason: {
        label: "Alasan",
        description: "Alasan penyesuaian stok ini dilakukan",
        placeholder: "Koreksi stok opname",
      },
      unitCost: {
        label: "Biaya per unit",
        description: "Biaya per unit (opsional)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk menyesuaikan stok",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke gudang ini",
        },
        conflict: {
          title: "Stok tidak mencukupi",
          description: "Stok tersedia tidak cukup untuk penyesuaian ini",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal menyesuaikan stok",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Gudang atau produk tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Stok disesuaikan",
        description: "Penyesuaian stok berhasil dicatat",
      },
      response: {
        movementId: "ID pergerakan",
        productId: "ID produk",
        warehouseId: "ID gudang",
        quantityOnHand: "Stok fisik baru",
        quantityAvailable: "Tersedia",
      },
    },
  },

  // Stock receive
  stockReceive: {
    post: {
      title: "Terima stok",
      titleShort: "Terima stok",
      description: "Barang masuk. Isi jumlah dan biaya per unit.",
      widget: {
        backToStock: "Kembali ke stok",
      },
      warehouseId: {
        label: "Gudang",
        description: "Gudang yang menerima stok",
      },
      productId: { label: "Produk", description: "Produk yang diterima" },
      quantity: {
        label: "Jumlah",
        description: "Jumlah unit yang diterima",
        placeholder: "100",
      },
      unitCost: {
        label: "Biaya per unit",
        description: "Biaya per unit yang diterima",
        placeholder: "0.00",
      },
      reference: {
        label: "Referensi",
        description: "Nomor pesanan pembelian atau surat jalan",
        placeholder: "PO-2024-001",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk menerima stok",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke gudang ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal menerima stok",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Gudang atau produk tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Stok diterima",
        description: "Penerimaan stok berhasil dicatat",
      },
      response: {
        movementId: "ID pergerakan",
        productId: "ID produk",
        warehouseId: "ID gudang",
        quantityOnHand: "Stok fisik baru",
        unitCost: "Biaya per unit baru",
      },
    },
  },

  // Stock issue
  stockIssue: {
    post: {
      title: "Keluarkan stok",
      titleShort: "Keluarkan stok",
      description:
        "Keluarkan stok dari gudang. Sistem memeriksa apakah jumlah tersedia mencukupi.",
      widget: {
        backToStock: "Kembali ke stok",
      },
      warehouseId: {
        label: "Gudang",
        description: "Gudang asal pengeluaran stok",
      },
      productId: { label: "Produk", description: "Produk yang dikeluarkan" },
      quantity: {
        label: "Jumlah",
        description: "Jumlah unit yang dikeluarkan",
        placeholder: "10",
      },
      reference: {
        label: "Referensi",
        description: "Perintah kerja, nomor pekerjaan, atau referensi lain",
        placeholder: "WO-2024-001",
      },
      unitCost: {
        label: "Biaya per unit",
        description: "Biaya per unit (bawaan: rata-rata tertimbang saat ini)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk mengeluarkan stok",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke gudang ini",
        },
        conflict: {
          title: "Stok tidak mencukupi",
          description: "Stok tersedia tidak cukup untuk dikeluarkan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal mengeluarkan stok",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Gudang atau produk tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Stok dikeluarkan",
        description: "Stok berhasil dikeluarkan",
      },
      response: {
        movementId: "ID pergerakan",
        productId: "ID produk",
        warehouseId: "ID gudang",
        quantityOnHand: "Stok fisik baru",
        quantityAvailable: "Tersedia",
      },
    },
  },

  // Transfer create
  transferCreate: {
    post: {
      title: "Buat transfer",
      titleShort: "Transfer baru",
      description:
        "Buat permintaan transfer antargudang. Dimulai dengan status draf.",
      widget: {
        itemsTitle: "Item yang dipindahkan",
        pickSource: "Pilih gudang asal untuk melihat stok yang tersedia.",
        noStock: "Gudang ini belum memiliki stok untuk dipindahkan.",
        available: "{{quantity}} tersedia",
        itemsRequired: "Masukkan jumlah untuk minimal satu produk.",
        backToList: "Kembali ke daftar transfer",
        viewTransfer: "Lihat transfer",
        browseWarehouses: "Lihat daftar gudang",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pemilik transfer ini",
      },
      fromWarehouseId: {
        label: "Dari gudang",
        description: "Gudang yang mengirim stok",
      },
      toWarehouseId: {
        label: "Ke gudang",
        description: "Gudang yang menerima stok",
      },
      reference: {
        label: "Referensi",
        description: "Nomor referensi transfer",
        placeholder: "TR-2024-001",
      },
      notes: {
        label: "Catatan",
        description: "Catatan tambahan untuk transfer ini",
        placeholder: "Pengisian ulang musiman",
      },
      items: {
        label: "Item",
        description: "Daftar produk dan jumlah yang ditransfer",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk membuat transfer",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke perusahaan ini",
        },
        conflict: {
          invalidWarehouses:
            "Kedua gudang harus aktif dan milik perusahaan ini.",
          invalidItems:
            "Cantumkan setiap produk sekali saja dengan jumlah lebih dari nol (maksimal 4 desimal).",
          title: "Gudang sama",
          description: "Gudang asal dan tujuan harus berbeda",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal membuat transfer",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Gudang tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Transfer dibuat",
        description: "Draf transfer berhasil dibuat",
      },
      response: {
        id: "ID transfer",
        status: "Status",
        reference: "Referensi",
        fromWarehouseId: "Dari gudang",
        toWarehouseId: "Ke gudang",
      },
    },
  },

  // Transfer list
  transferList: {
    get: {
      title: "Transfer",
      titleShort: "Transfer",
      description: "Tampilkan daftar transfer gudang untuk perusahaan.",
      widget: {
        back: "Kembali",
        newTransfer: "Transfer baru",
        empty: "Belum ada transfer.",
        emptyHint: "Buat transfer untuk memindahkan stok antargudang.",
        emptyIcon: "🔄",
        loading: "Memuat daftar transfer…",
        load: "Muat",
        selectCompany: "Masukkan ID perusahaan untuk memuat daftar transfer.",
        total: "transfer",
        view: "Lihat",
        draft: "Draf",
        inTransit: "Dalam pengiriman",
        viewTransfer: "Lihat transfer",
        tabAll: "Semua",
        tabDraft: "Tertunda",
        tabInTransit: "Dalam pengiriman",
        tabReceived: "Selesai",
        tabCancelled: "Dibatalkan",
        arrowSeparator: "→",
      },
      search: {
        placeholder: "Cari dengan referensi, nama, atau kode gudang",
        empty: "Tidak ada transfer yang sesuai dengan filter.",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang daftar transfernya ditampilkan",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk melihat daftar transfer",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke perusahaan ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat daftar transfer",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Daftar transfer dimuat",
        description: "Daftar transfer berhasil dimuat",
      },
      response: {
        id: "ID transfer",
        fromWarehouseId: "ID gudang asal",
        fromWarehouseName: "Dari",
        toWarehouseId: "ID gudang tujuan",
        toWarehouseName: "Ke",
        status: "Status",
        reference: "Referensi",
        createdAt: "Dibuat pada",
        completedAt: "Selesai pada",
      },
    },
  },

  // Transfer get
  transferGet: {
    get: {
      title: "Detail transfer",
      titleShort: "Transfer",
      description: "Ambil detail transfer beserta seluruh daftar itemnya.",
      widget: {
        cancel: "Batalkan transfer",
        retry: "Coba lagi",
        noItems: "Transfer ini belum memiliki item.",
        noItemsHint:
          "Tambahkan produk yang akan dipindahkan saat membuat transfer. Transfer tanpa item tidak dapat dikirim.",
        receivedOf: "{{received}} dari {{requested}} diterima",
        newTransfer: "Transfer baru",
        back: "Kembali",
        dispatch: "Kirim transfer",
        receive: "Tandai diterima",
        status: "Status",
        select: "Pilih transfer",
      },
      transferId: {
        label: "Transfer",
        description: "Transfer yang ingin dilihat",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID transfer tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk melihat transfer",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke transfer ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat transfer",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Transfer tidak ditemukan",
          description: "Transfer tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Transfer dimuat",
        description: "Detail transfer berhasil dimuat",
      },
      response: {
        id: "ID transfer",
        companyId: "ID perusahaan",
        fromWarehouseId: "Dari gudang",
        fromWarehouseName: "Dari gudang",
        toWarehouseId: "Ke gudang",
        toWarehouseName: "Ke gudang",
        status: "Status",
        reference: "Referensi",
        notes: "Catatan",
        createdAt: "Dibuat",
        completedAt: "Selesai",
        items: "Item",
        itemId: "ID item",
        productId: "ID produk",
        productName: "Produk",
        quantityRequested: "Diminta",
        quantityReceived: "Diterima",
      },
    },
  },

  // Transfer dispatch
  transferCancel: {
    post: {
      title: "Batalkan transfer",
      titleShort: "Batalkan transfer",
      description:
        "Hentikan transfer ini. Jika sudah dikirim, stoknya akan dikembalikan ke gudang asal.",
      widget: {
        backToTransfer: "Kembali ke transfer",
      },
      transferId: {
        label: "Transfer",
        description: "Transfer yang ingin dibatalkan",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Transfer tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk membatalkan transfer",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke transfer ini",
        },
        conflict: {
          title: "Tidak dapat dibatalkan",
          description:
            "Hanya transfer berstatus draf atau dalam pengiriman yang dapat dibatalkan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal membatalkan transfer",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Transfer tidak ditemukan",
          description: "Transfer tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Transfer dibatalkan",
        description:
          "Tidak ada lagi barang dari transfer ini yang masih dalam pengiriman.",
      },
      response: {
        id: "Transfer",
        status: "Status",
      },
    },
  },
  transferDispatch: {
    post: {
      title: "Kirim transfer",
      titleShort: "Kirim",
      description:
        "Tandai transfer sedang dalam pengiriman. Stok keluar dari gudang asal.",
      widget: {
        backToTransfer: "Kembali ke transfer",
      },
      transferId: {
        label: "Transfer",
        description: "Transfer yang ingin dikirim",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID transfer tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk mengirim transfer",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke transfer ini",
        },
        conflict: {
          insufficientStock:
            "Stok di gudang asal tidak mencukupi untuk semua item.",
          title: "Bukan draf",
          description: "Hanya transfer berstatus draf yang dapat dikirim",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal mengirim transfer",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Transfer tidak ditemukan",
          description: "Transfer tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Transfer dikirim",
        description: "Transfer kini sedang dalam pengiriman",
      },
      response: {
        id: "ID transfer",
        status: "Status",
      },
    },
  },

  // Transfer receive
  transferReceive: {
    post: {
      title: "Terima transfer",
      titleShort: "Terima transfer",
      description:
        "Tandai transfer telah diterima. Mencatat pergerakan stok dan memperbarui inventaris di kedua gudang.",
      widget: {
        backToTransfer: "Kembali ke transfer",
      },
      transferId: {
        label: "Transfer",
        description: "Transfer yang ingin diterima",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID transfer tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk terlebih dahulu untuk menerima transfer",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke transfer ini",
        },
        conflict: {
          title: "Tidak dalam pengiriman",
          description:
            "Hanya transfer yang sedang dalam pengiriman yang dapat diterima",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal menerima transfer",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Transfer tidak ditemukan",
          description: "Transfer tidak tersedia",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Transfer diterima",
        description: "Pergerakan stok tercatat dan inventaris diperbarui",
      },
      response: {
        id: "ID transfer",
        status: "Status",
        completedAt: "Selesai pada",
      },
    },
  },

  // Inventory Dashboard
  dashboard: {
    get: {
      title: "Ringkasan inventaris",
      titleShort: "Ringkasan",
      description:
        "Gambaran langsung kondisi stok, transfer tertunda, dan jumlah gudang.",
      widget: {
        noWarehousesHint:
          "Buat gudang untuk mulai menerima dan memindahkan stok.",
        navStockLevelsHint: "Jumlah, nilai, dan batas pesan ulang",
        navTransfersHint: "Dalam pengiriman: {{count}}",
        navWarehousesHint: "Lokasi: {{count}}",
        noWarehouses: "Belum ada gudang",
        kpiInStock: "Tersedia",
        kpiOutOfStock: "Stok habis",
        kpiLowStock: "Stok menipis",
        kpiWarehouses: "Gudang",
        attention: "Stok perlu perhatian",
        noAttention: "Semua produk masih di atas batas stok minimum.",
        newPurchaseOrder: "Pesanan pembelian baru",
        kpiTransfersInTransit: "Transfer dalam pengiriman",
        alertOutOfStock: "{{count}} produk habis",
        alertOutOfStockPlural: "{{count}} produk habis",
        navStockLevels: "Level stok",
        navTransfers: "Transfer",
        navWarehouses: "Gudang",
        loading: "Memuat…",
        pendingTransfers: "{{count}} transfer dalam pengiriman",
        pendingTransfersPlural: "{{count}} transfer dalam pengiriman",
        openReorder: "Yang perlu dipesan ulang",
      },
      companyId: {
        label: "Perusahaan",
        description:
          "Perusahaan yang statistik inventarisnya ditampilkan (opsional)",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa kolom yang wajib diisi",
        },
        unauthorized: {
          title: "Belum masuk",
          description:
            "Masuk terlebih dahulu untuk melihat ringkasan inventaris",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Tidak ada akses ke perusahaan ini",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat ringkasan inventaris",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Periksa koneksi Anda lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Ringkasan dimuat",
        description: "Ringkasan inventaris berhasil dimuat",
      },
      response: {
        inStockCount: "Tersedia",
        outOfStockCount: "Stok habis",
        lowStockCount: "Stok menipis",
        pendingTransferCount: "Transfer tertunda",
        warehouseCount: "Gudang",
      },
    },
  },
};
