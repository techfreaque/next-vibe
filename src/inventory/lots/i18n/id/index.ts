import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lotValueByCurrency: "Nilai lot stok",
  },
  tags: {
    inventory: "inventaris",
    lots: "lot",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Lot",
    SERIAL: "Nomor seri",
  },
  status: {
    OPEN: "Tersedia",
    DEPLETED: "Habis",
    EXPIRED: "Kedaluwarsa",
    QUARANTINED: "Diblokir",
  },
  expiryStatus: {
    EXPIRED: "Kedaluwarsa",
    EXPIRING_SOON: "Segera kedaluwarsa",
    OK: "Berlaku",
    NONE: "Tanpa kedaluwarsa",
  },
  list: {
    title: "Batch dan nomor seri",
    titleShort: "Lot",
    description:
      "Setiap kiriman dengan nomor batch-nya: berapa sisanya, berapa biayanya, dan kapan kedaluwarsa.",
    success: "Batch dimuat",
    empty: "Belum ada batch",
    receiveAction: "Terima batch",
    consumeAction: "Keluarkan stok",
    back: "Kembali",
    openLabel: "Tersedia",
    expiringLabel: "Kedaluwarsa atau hampir kedaluwarsa",
    emptyHint:
      "Terima barang dengan nomor batch atau nomor seri. Anda lalu melihat mana yang kedaluwarsa dan berapa sisanya.",
  },
  receive: {
    title: "Terima batch atau nomor seri",
    titleShort: "Terima batch",
    description:
      "Memasukkan batch yang datang atau satu barang bernomor ke stok, lengkap dengan biaya dan tanggal kedaluwarsa.",
    success: "Sudah masuk stok",
    receivedNotice:
      "Lot {{lotNumber}} ({{quantity}} unit) diterima di {{warehouseName}}.",
    submitAction: "Terima lot",
    sectionTitle: "Apa yang datang",
    backToList: "Semua lot",
    receiveAnother: "Terima lagi",
    moreTitle: "Detail lainnya",
  },
  consume: {
    title: "Keluarkan stok terlama dulu",
    titleShort: "Keluarkan stok",
    description: "Mengambil barang dari lot terlama dan membukukan biayanya.",
    success: "Stok dikeluarkan",
    consumedNotice:
      "{{quantity}} diambil dari {{sliceCount}} lot, biaya {{totalCost}}.",
    replayNotice:
      "Pengulangan idempoten: mengembalikan alokasi FIFO yang sudah ada untuk kunci {{idempotencyKey}}.",
    submitAction: "Keluarkan",
    sectionTitle: "Apa yang dikeluarkan?",
    slicesTitle: "Diambil dari lot ini",
    backToList: "Semua lot",
    consumeAnother: "Keluarkan lagi",
  },
  fields: {
    counterAccountId: "Akun lawan",
    counterAccountIdHint:
      "Akun yang dijurnal berlawanan dengan Persediaan. Kosongkan untuk memakai akun harga pokok penjualan.",
    valuation: "Jurnal buku besar",
    valuationPosted: "Dijurnal",
    valuationJournalEntryId: "Entri jurnal",
    valuationReason: "Tidak dijurnal karena",
    id: "ID lot",
    companyId: "Perusahaan",
    warehouseId: "Gudang",
    warehouseName: "Gudang",
    productId: "Produk",
    productName: "Produk",
    productSku: "SKU",
    binId: "Lokasi rak",
    binCode: "Lokasi rak",
    trackingType: "Dilacak menurut",
    lotNumber: "Nomor batch",
    serialNumber: "Nomor seri",
    receivedAt: "Tanggal diterima",
    expiresAt: "Tanggal kedaluwarsa",
    initialQty: "Diterima",
    remainingQty: "Sisa",
    quantity: "Kuantitas",
    unitCostCents: "Biaya satuan (sen)",
    unitCost: "Biaya satuan",
    totalCostCents: "Total biaya (sen)",
    totalValue: "Nilai",
    weightedUnitCostCents: "HPP satuan tertimbang (sen)",
    currency: "Mata uang",
    sourceReference: "Dokumen",
    movementReference: "Referensi",
    idempotencyKey: "Kunci idempotensi",
    issuedAt: "Dikeluarkan pada",
    includeExpired: "Pakai juga lot kedaluwarsa",
    notes: "Catatan",
    status: "Status",
    expiryStatus: "Kedaluwarsa",
    daysUntilExpiry: "Hari hingga kedaluwarsa",
    expiringWithinDays: "Kedaluwarsa dalam (hari)",
    asOfDate: "Per tanggal",
    movementId: "ID pergerakan",
    quantityOnHand: "Stok tersedia",
    idempotentReplay: "Pengulangan idempoten",
    lots: "Lot",
    slices: "Batch yang dipakai",
    total: "Total",
    createdAt: "Dibuat pada",
    search: "Cari",
  },
  placeholders: {
    lotNumber: "mis. LOT-2026-001",
    serialNumber: "Hanya untuk satu barang bernomor",
    expiresAt: "TTTT-BB-HH",
    sourceReference: "mis. PO-2026-0142",
    movementReference: "mis. SO-2026-0388",
    idempotencyKey: "Kunci unik untuk mencegah konsumsi FIFO ganda",
    notes: "Catatan gudang opsional",
  },
  errors: {
    missingRate:
      "Kurs mata uang lot untuk tanggal ini belum ada. Tambahkan kurs lalu coba lagi.",
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses lot inventaris.",
    },
    validation: {
      title: "Parameter lot tidak valid",
      description:
        "Periksa kuantitas, persyaratan nomor seri, biaya, dan tanggal.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk mengelola lot perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Gudang, produk, lokasi rak, atau lot tidak ditemukan.",
    },
    conflict: {
      title: "Tidak bisa",
      description: "Stok tidak cukup atau nomor seri sudah dipakai.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses operasi lot saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga saat memproses lot.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memproses lot.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
    serialRequiresOne:
      "Item bernomor seri harus memiliki kuantitas tepat 1 dan nomor seri tidak kosong.",
    duplicateSerial:
      "Nomor seri ini sudah terdaftar untuk produk terpilih di perusahaan ini.",
    invalidBin: "Lokasi rak yang dipilih tidak termasuk dalam gudang tersebut.",
    invalidDate: "Masukkan tanggal kalender yang valid (TTTT-BB-HH).",
    insufficientFifoStock:
      "Stok produk ini di gudang tidak sebanyak itu. Masukkan jumlah lebih kecil atau terima barang dulu.",
    mixedCurrency:
      "Batch ini dibeli dalam mata uang berbeda. Keluarkan jumlah lebih kecil agar hanya satu mata uang yang terpakai.",
  },
};
