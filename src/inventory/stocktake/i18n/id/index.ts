import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaris",
    stocktake: "stok-opname",
    accounting: "akuntansi",
  },
  status: {
    DRAFT: "Draf",
    COUNTING: "Menghitung",
    POSTED: "Diposting",
    CANCELLED: "Dibatalkan",
  },
  list: {
    title: "Stok opname",
    titleShort: "Stok opname",
    description:
      "Hitung barang yang benar-benar ada di rak, lalu perbaiki stok dan pembukuan.",
    success: "Sesi stok opname dimuat",
    empty: "Belum ada stok opname.",
    pickCompany: "Pilih perusahaan untuk melihat sesi stok opname.",
    createAction: "Stok opname baru",
    postAction: "Perbaiki stok dan pembukuan",
    openJournal: "Buka jurnal",
    allStatuses: "Semua status",
    back: "Kembali",
    totalLabel: "Stok opname",
    postedLabel: "Sesi diposting",
    openLabel: "Sesi terbuka",
  },
  create: {
    title: "Stok opname baru",
    titleShort: "Stok opname baru",
    description: "Hitung satu gudang. Produk yang dikosongkan tidak berubah.",
    success: "Hitungan disimpan",
    createdNotice:
      "{{sessionNumber}}: {{lineCount}} produk dihitung, nilai selisih {{netVariance}}. Stok baru berubah setelah diperbaiki.",
    submitAction: "Simpan hitungan",
    postNowAction: "Perbaiki stok dan pembukuan",
    backToList: "Semua stok opname",
    accountsSection: "Tanggal, akun, dan catatan",
    addLine: "Tambah produk lain",
    removeLine: "Hapus",
    countHint:
      "Isi jumlah yang Anda hitung. Kosongkan produk yang tidak dihitung.",
    allMatch: "Semua cocok",
    summary: "{{count}} dari {{total}} produk dihitung, selisih {{value}}",
    pickWarehouse: "Pilih gudang untuk melihat produknya.",
    noStock: "Gudang ini belum punya stok. Tambahkan produk yang Anda temukan.",
    defaultAccount: "Akun standar",
    uncountedOnly: "Hanya produk yang belum dihitung",
    noMatchingRows: "Tidak ada produk yang cocok dengan filter ini.",
    searchProducts: "Cari produk atau SKU",
  },
  post: {
    accountsSection: "Akun",
    title: "Perbaiki stok dan pembukuan",
    titleShort: "Perbaiki stok dan pembukuan",
    description:
      "Stok disesuaikan dengan jumlah hitungan dan selisihnya dibukukan.",
    success: "Stok dan pembukuan diperbaiki",
    postedNotice:
      "{{sessionNumber}}: {{adjustedLineCount}} produk diperbaiki, nilai selisih {{netVariance}}.",
    replayNotice:
      "Pengulangan idempoten: mengembalikan hasil posting yang sudah ada untuk sesi {{sessionNumber}}.",
    submitAction: "Perbaiki stok dan pembukuan",
    openJournal: "Lihat entri jurnal",
    backToList: "Semua stok opname",
    consequence:
      "Stok berubah menjadi jumlah hitungan dan selisih nilainya dibukukan. Ini tidak bisa dibatalkan.",
  },
  fields: {
    id: "ID sesi",
    sessionId: "Sesi stok opname",
    companyId: "Perusahaan",
    warehouseId: "Gudang",
    warehouseName: "Gudang",
    sessionNumber: "Nomor",
    asOfDate: "Tanggal",
    currency: "Mata uang",
    status: "Status",
    inventoryAssetAccountId: "Akun persediaan",
    varianceAccountId: "Akun untuk selisih",
    varianceJournalEntryId: "Entri jurnal selisih",
    varianceJournalEntryNumber: "Entri jurnal",
    notes: "Catatan",
    idempotencyKey: "Kunci idempotensi",
    lines: "Baris hitungan",
    productId: "Produk",
    productName: "Produk",
    binId: "Lokasi rak",
    lotId: "Lot biaya",
    systemQty: "Seharusnya",
    countedQty: "Dihitung",
    varianceQty: "Selisih",
    unitCostCents: "Biaya satuan (sen)",
    varianceValueCents: "Nilai selisih (sen)",
    netVarianceValue: "Nilai selisih",
    reason: "Alasan",
    lineCount: "Produk",
    varianceLineCount: "Produk dengan selisih",
    adjustedLineCount: "Produk yang diperbaiki",
    idempotentReplay: "Pengulangan idempoten",
    postedAt: "Diposting pada",
    createdAt: "Dibuat pada",
    sessions: "Sesi",
    total: "Total",
    actions: "Tindakan",
  },
  placeholders: {
    asOfDate: "TTTT-BB-HH",
    notes: "Catatan penghitungan siklus atau cakupan audit fisik",
    idempotencyKey: "Kunci unik untuk mencegah posting ganda",
    reason: "mis. Unit rusak, kekurangan, kelebihan",
    currency: "Mata uang perusahaan",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses sesi stok opname.",
    },
    validation: {
      title: "Detail stok opname tidak valid",
      description:
        "Periksa gudang, per tanggal, kuantitas hitungan, dan akun buku besar.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk mengelola stok opname perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Sesi stok opname, gudang, produk, atau lot tidak ditemukan.",
    },
    conflict: {
      title: "Konflik stok opname",
      description:
        "Sesi tidak dapat diposting karena sudah diposting, dibatalkan, melanggar batas stok, atau berada di periode tertutup.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses operasi stok opname saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga selama stok opname.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus selama stok opname.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
    invalidDate: "Masukkan tanggal kalender yang valid (TTTT-BB-HH).",
    invalidAccount:
      "Akun aset inventaris dan akun selisih harus merupakan akun aktif yang dapat diposting milik perusahaan ini.",
    missingAccounts:
      "Perusahaan belum punya akun persediaan atau harga pokok penjualan. Pilih kedua akun atau tambahkan di bagan akun.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka yang mencakup tanggal stok opname.",
    alreadyPosted: "Sesi stok opname ini sudah diposting.",
    sessionCancelled: "Sesi stok opname yang dibatalkan tidak dapat diposting.",
    invalidLot:
      "Lot biaya yang dirujuk tidak termasuk dalam gudang dan produk ini.",
    lotUnderflow:
      "Penyesuaian selisih akan mengurangi lot biaya terkait di bawah nol.",
    insufficientStock:
      "Penyesuaian stok akan melanggar kebijakan stok negatif gudang.",
    duplicateIdempotencyKey:
      "Kunci idempotensi ini sudah digunakan oleh sesi stok opname lain.",
    lotCurrencyMismatch:
      "Mata uang lot biaya yang dirujuk tidak cocok dengan mata uang sesi stok opname.",
    missingExchangeRate:
      "Tidak ada kurs yang tersedia untuk mengonversi mata uang stok opname ke mata uang fungsional perusahaan.",
    invalidSerialQty:
      "Lot bernomor seri harus memiliki kuantitas hitungan 0 atau 1.",
    unbalancedJournal:
      "Baris jurnal selisih stok opname yang dihitung tidak valid atau tidak seimbang.",
  },
};
