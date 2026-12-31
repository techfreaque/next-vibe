import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Pergerakan saldo prabayar per bulan",
    prepaidDifference: "Saldo prabayar: selisih dengan buku besar",
    prepaidLedger: "Saldo prabayar menurut buku besar",
    stockProductValues: "Nilai stok per produk",
    stockCurrencyTotals: "Nilai stok per mata uang",
  },
  tags: {
    inventory: "Inventaris",
  },
  get: {
    title: "Angka inventaris",
    titleShort: "Angka",
    description:
      "Produk yang tersedia, menipis atau habis, transfer dan gudang, sebagai angka untuk dasbor.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang data pembayarannya ingin ditampilkan",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      productsInStock: {
        label: "Produk tersedia",
      },
      productsOutOfStock: {
        label: "Produk habis",
      },
      productsLowOnStock: {
        label: "Produk hampir habis",
      },
      transfersInTransit: {
        label: "Transfer dalam perjalanan",
      },
      warehouses: {
        label: "Gudang",
      },
      stockToWatch: {
        label: "Stok menipis atau habis hari ini",
      },
      stockValue: {
        label: "Nilai stok",
        description: "Biaya barang di gudang, yang masuk dulu keluar dulu",
      },
      expiringValue: {
        label: "Nilai segera kedaluwarsa",
        description: "Biaya batch yang kedaluwarsa dalam 30 hari",
      },
      expiredValue: {
        label: "Nilai kedaluwarsa",
        description: "Biaya batch yang sudah lewat tanggalnya",
      },
      stockByAge: {
        label: "Stok menurut umur",
        description: "Berapa lama barang sudah berada di gudang",
      },
      prepaidValue: {
        label: "Saldo prabayar di pemasok",
        description: "Sisa saldo akun yang dibayar di muka",
      },
      prepaidLow: {
        label: "Saldo perlu diisi",
        description: "Akun prabayar yang menipis atau kosong",
      },
      prepaidBalances: {
        label: "Saldo prabayar per pemasok",
        description: "Saldo terbesar lebih dulu",
      },
    },
    columns: {
      reorder: "Pemesanan ulang",
      supplier: "Pemasok",
      age: "Umur",
      quantity: "Jumlah",
      value: "Nilai",
      product: "Produk",
      warehouse: "Gudang",
      available: "Tersedia",
    },
    reorder: {
      noRule: "Belum ada batas stok minimum",
      covered: "Stok yang akan tiba menutup kebutuhan minimum",
      needed: "Perlu dipesan ulang",
      inactive: "Produk tidak aktif",
    },
    unnamedProduct: "Produk tanpa nama",
    actions: {
      newOrder: "Buat pesanan manual",
    },
    links: {
      valuation: "Penilaian stok",
      stock: "Level stok",
      transfers: "Pemindahan",
      warehouses: "Gudang",
      reorder: "Yang perlu dipesan ulang",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gangguan koneksi jaringan",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya anggota perusahaan ini yang dapat mengaksesnya",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Data dasbor dimuat",
    },
  },
};
