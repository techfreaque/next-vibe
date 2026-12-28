import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaris",
    valuation: "valuasi",
    ageing: "umur-stok",
  },
  buckets: {
    "0-30": "0–30 hari",
    "31-60": "31–60 hari",
    "61-90": "61–90 hari",
    "91-180": "91–180 hari",
    "180+": "180+ hari",
  },
  expiryStatus: {
    EXPIRED: "Kedaluwarsa",
    EXPIRING_SOON: "Segera kedaluwarsa",
    OK: "Berlaku",
    NONE: "Tanpa kedaluwarsa",
  },
  lotStatus: {
    OPEN: "Terbuka",
    DEPLETED: "Habis",
    EXPIRED: "Kedaluwarsa",
    QUARANTINED: "Karantina",
  },
  report: {
    title: "Valuasi FIFO & umur inventaris",
    titleShort: "Valuasi & umur",
    description:
      "Nilai batch Anda, berapa lama tersimpan, dan mana yang segera kedaluwarsa.",
    success: "Laporan valuasi inventaris dimuat",
    empty: "Belum ada barang yang dicatat per batch",
    pickCompany:
      "Pilih perusahaan untuk melihat valuasi FIFO dan umur inventaris.",
    back: "Kembali",
    receiveLotAction: "Terima lot",
    consumeFifoAction: "Konsumsi FIFO",
    stocktakeAction: "Stok opname",
    totalValueLabel: "Nilai FIFO ({{currency}})",
    openQtyLabel: "Unit terbuka ({{currency}})",
    expiringSoonLabel: "Segera kedaluwarsa (≤ {{days}}h)",
    expiredLabel: "Lot kedaluwarsa",
    ageingSection: "Rincian umur inventaris ({{currency}})",
    expiryAlertSection: "Peringatan kedaluwarsa",
    expiryAlertEmpty:
      "Tidak ada lot yang kedaluwarsa atau segera kedaluwarsa dalam {{days}} hari.",
    warehouseSection: "Valuasi per gudang",
    productSection: "Valuasi per produk",
    lotSection: "Lapisan lot FIFO terbuka",
    daysLeft: "tersisa {{days}}h",
    daysPast: "lewat {{days}}h",
    emptyHint:
      "Laporan ini menunjukkan usia batch dan mana yang akan kedaluwarsa. Nilai stok lainnya ada di tingkat stok.",
    stockLevels: "Tingkat stok",
  },
  fields: {
    companyId: "Perusahaan",
    warehouseId: "Gudang",
    productId: "Produk",
    asOfDate: "Per tanggal",
    expiringWithinDays: "Kedaluwarsa dalam (hari)",
    currency: "Mata uang",
    bucket: "Kelompok umur",
    quantity: "Kuantitas",
    value: "Nilai FIFO",
    share: "Porsi",
    lotCount: "Lot",
    warehouseName: "Gudang",
    productName: "Produk",
    lotNumber: "Nomor lot",
    serialNumber: "Seri",
    binCode: "Lokasi rak",
    receivedAt: "Diterima",
    expiresAt: "Kedaluwarsa",
    ageDays: "Umur (hari)",
    unitCost: "Biaya satuan",
    weightedUnitCost: "Biaya satuan tertimbang",
    expiryStatus: "Status kedaluwarsa",
    status: "Status",
    currencySummaries: "Ringkasan mata uang",
    warehouseSummaries: "Ringkasan gudang",
    productSummaries: "Ringkasan produk",
    lots: "Lapisan lot",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses laporan valuasi inventaris.",
    },
    validation: {
      title: "Filter laporan tidak valid",
      description:
        "Periksa filter perusahaan, per tanggal, dan jendela kedaluwarsa.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk melihat valuasi inventaris perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Gudang atau perusahaan yang dipilih tidak ditemukan.",
    },
    conflict: {
      title: "Konflik valuasi",
      description:
        "Tidak dapat merekonsiliasi valuasi inventaris untuk permintaan ini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat menghitung valuasi inventaris saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga saat menghitung valuasi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memuat laporan valuasi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki perubahan filter yang belum disimpan.",
    },
    invalidDate: "Masukkan tanggal kalender yang valid (TTTT-BB-HH).",
  },
};
