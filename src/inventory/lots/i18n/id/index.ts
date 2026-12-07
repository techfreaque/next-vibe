import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaris",
    lots: "lot",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Batch / Lot",
    SERIAL: "Nomor seri",
  },
  status: {
    OPEN: "Terbuka",
    DEPLETED: "Habis",
    EXPIRED: "Kedaluwarsa",
    QUARANTINED: "Karantina",
  },
  expiryStatus: {
    EXPIRED: "Kedaluwarsa",
    EXPIRING_SOON: "Segera kedaluwarsa",
    OK: "Berlaku",
    NONE: "Tanpa kedaluwarsa",
  },
  list: {
    title: "Lot & nomor seri",
    titleShort: "Lot & seri",
    description:
      "Periksa batch lot, unit bernomor seri, lokasi rak, lapisan biaya FIFO tersisa, dan tanggal kedaluwarsa.",
    success: "Lot inventaris dimuat",
    empty: "Tidak ada lapisan biaya yang cocok dengan filter terpilih.",
    receiveAction: "Terima lot",
    consumeAction: "Konsumsi FIFO",
    back: "Kembali",
    allStatuses: "Semua status",
    allTrackingTypes: "Semua jenis pelacakan",
    totalLabel: "Total lot",
    openLabel: "Lot terbuka",
    expiringLabel: "Segera kedaluwarsa",
    expiredLabel: "Kedaluwarsa",
  },
  receive: {
    title: "Terima lapisan lot / seri",
    titleShort: "Terima lot",
    description:
      "Catat lapisan biaya masuk untuk batch lot atau item bernomor seri dengan lokasi rak dan kedaluwarsa opsional.",
    success: "Lapisan lot diterima",
    receivedNotice:
      "Lot {{lotNumber}} ({{quantity}} unit) diterima di {{warehouseName}}.",
    submitAction: "Terima lot",
    sectionTitle: "Detail lot & biaya",
    backToList: "Semua lot",
    receiveAnother: "Terima lagi",
  },
  consume: {
    title: "Konsumsi stok (FIFO)",
    titleShort: "Konsumsi FIFO",
    description:
      "Konsumsi lapisan biaya terbuka tertua secara deterministik dalam urutan FIFO dan catat alokasi HPP.",
    success: "Konsumsi FIFO tercatat",
    consumedNotice:
      "Mengeluarkan {{quantity}} unit dari {{sliceCount}} lapisan lot senilai {{totalCost}}.",
    replayNotice:
      "Pengulangan idempoten: mengembalikan alokasi FIFO yang sudah ada untuk kunci {{idempotencyKey}}.",
    submitAction: "Konsumsi FIFO",
    sectionTitle: "Detail pengeluaran",
    slicesTitle: "Lapisan FIFO teralokasi",
    backToList: "Semua lot",
    consumeAnother: "Pengeluaran FIFO baru",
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
    trackingType: "Jenis pelacakan",
    lotNumber: "Nomor lot",
    serialNumber: "Nomor seri",
    receivedAt: "Diterima pada",
    expiresAt: "Kedaluwarsa pada",
    initialQty: "Jml awal",
    remainingQty: "Jml tersisa",
    quantity: "Kuantitas",
    unitCostCents: "Biaya satuan (sen)",
    unitCost: "Biaya satuan",
    totalCostCents: "Total biaya (sen)",
    totalValue: "Nilai lapisan",
    weightedUnitCostCents: "HPP satuan tertimbang (sen)",
    currency: "Mata uang",
    sourceReference: "Referensi sumber",
    movementReference: "Referensi pergerakan",
    idempotencyKey: "Kunci idempotensi",
    issuedAt: "Dikeluarkan pada",
    includeExpired: "Sertakan lot kedaluwarsa",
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
    slices: "Irisan FIFO",
    total: "Total",
    createdAt: "Dibuat pada",
  },
  placeholders: {
    lotNumber: "mis. LOT-2026-001",
    serialNumber: "Wajib untuk SERIAL (unik per produk)",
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
      title: "Konflik inventaris",
      description:
        "Lapisan FIFO yang memenuhi syarat tidak mencukupi atau nomor seri duplikat.",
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
      "Lapisan biaya FIFO terbuka tidak mencukupi untuk kuantitas yang diminta.",
    mixedCurrency:
      "Lapisan FIFO yang memenuhi syarat memiliki mata uang campuran dan tidak dapat digabungkan.",
  },
};
