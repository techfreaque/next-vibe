import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "buah",
    box: "kotak",
    hour: "jam",
    pack: "pak",
    license: "lisensi",
    month: "bulan",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Posisi",
    section: "Bagian",
    unit: "Satuan",
    noUnit: "Tanpa satuan",
    shape: "Posisi, satuan, dan bagian",
    units: {
      H87: "bh",
      HUR: "jam",
      DAY: "hari",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "set",
      LS: "borongan",
      C62: "unit",
    },
    counted: {
      DAY: { one: "hari", few: "hari", many: "hari", other: "hari" },
      HUR: { one: "jam", few: "jam", many: "jam", other: "jam" },
      SET: { one: "set", few: "set", many: "set", other: "set" },
      C62: { one: "unit", few: "unit", many: "unit", other: "unit" },
    },
    searchProduct: "Nama atau nomor barang",
    noProduct: "Produk tidak ditemukan.",
    supplierPrice: "Harga pemasok",
    supplierPricesOnSave: "Harga pemasok terisi saat disimpan",
    item: "Barang atau jasa",
    itemExample: "Apa ini?",
    quantity: "Jumlah",
    unitPrice: "Harga satuan sebelum pajak",
    discount: "Diskon %",
    taxRate: "PPN",
    otherRate: "Tarif lain",
    total: "Total",
    net: "Sebelum pajak",
    add: "Tambah baris",
    remove: "Hapus baris",
    empty: "Belum ada baris. Bisa juga ditambahkan nanti.",
    invalid: {
      description: "Tulis ini untuk apa.",
      quantity: "Jumlah harus di atas 0.",
      unitPrice: "Isi harganya.",
      discount: "Periksa diskonnya.",
      taxRate: "Periksa tarif pajaknya.",
    },
    pick: "Pilih produk",
    linked: "Dari daftar produk",
    unlink: "Lepas tautan",
    listPrice: "Harga daftar",
    noListPrice: "Belum ada harga daftar: ketik harganya",
    pricesLoading: "Memuat harga…",
    pricesOnSave: "Harga daftar terisi saat disimpan",
  },

  // Product category
  category: "Produk",

  // Enums
  enums: {
    productType: {
      service: "Jasa",
      physical: "Barang",
      digital: "Digital",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Paket gratis memberi {{freeCredits}} kredit per bulan tanpa akun, {{freeCreditsSignedIn}} dengan akun gratis, dan {{freeCreditsMax}} dengan akun dan langganan buletin. Ada empat paket bulanan: {{subPrice}} untuk {{subCredits}} kredit, {{plusPrice}} untuk {{plusCredits}}, {{proPrice}} untuk {{proCredits}}, dan {{ultraPrice}} untuk {{ultraCredits}}. Pelanggan bisa menambah kredit kapan saja dengan paket kredit seharga {{packPrice}} untuk {{packCredits}} kredit. Kredit dari paket ini berlaku tanpa batas waktu.",

  // Free tier product
  free: {
    name: "Paket gratis",
    description: "Mulai dengan kredit gratis tanpa perlu kartu",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} kredit per bulan untuk semua {{modelCount}} model chat",
    longDescription:
      "Langganan bulanan dengan {{subCredits}} kredit untuk semua {{modelCount}} model chat",
    price: "Harga langganan bulanan",
    cta: "Mulai berlangganan",
    features: {
      credits: "{{subCredits}} kredit per bulan",
      allModels: "Semua {{modelCount}} model chat",
      allFeatures: "Termasuk semua fitur",
      cancel: "Batalkan kapan saja",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Paket kredit",
    description:
      "Hanya tersedia untuk pelanggan dengan langganan aktif. Kredit dari paket tidak kedaluwarsa.",
    longDescription:
      "Kredit hampir habis sebelum paket diperpanjang? Tambah paket kredit. Kredit ini menambah jatah bulanan Anda dan berlaku tanpa batas waktu.",
    features: {
      credits: "{{packCredits}} kredit per paket",
      allModels: "Akses ke semua {{modelCount}} model chat",
      allFeatures: "Termasuk semua fitur",
      multiple: "Bisa beli beberapa paket",
      permanent: "Kredit berlaku tanpa batas waktu",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Paket kredit besar (sudah tidak dijual)",
    description:
      "Paket ini sudah tidak dijual. Kredit yang sudah dibeli tetap berlaku.",
  },
};
