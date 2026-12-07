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
    title: "Sesi stok opname",
    titleShort: "Stok opname",
    description:
      "Kelola sesi penghitungan stok fisik, selisih sistem vs hitungan, dan posting jurnal selisih ke buku besar.",
    success: "Sesi stok opname dimuat",
    empty: "Belum ada sesi stok opname yang dicatat untuk perusahaan ini.",
    pickCompany: "Pilih perusahaan untuk melihat sesi stok opname.",
    createAction: "Stok opname baru",
    postAction: "Posting selisih",
    openJournal: "Buka jurnal",
    allStatuses: "Semua status",
    back: "Kembali",
    totalLabel: "Total sesi",
    postedLabel: "Sesi diposting",
    openLabel: "Sesi terbuka",
  },
  create: {
    title: "Buat sesi stok opname",
    titleShort: "Stok opname baru",
    description:
      "Ambil snapshot stok per tanggal, catat hasil hitungan fisik, dan pratinjau selisihnya.",
    success: "Sesi stok opname dibuat",
    createdNotice:
      "Sesi {{sessionNumber}} dibuat dengan {{lineCount}} baris dan selisih bersih {{netVariance}}.",
    submitAction: "Buat stok opname",
    postNowAction: "Posting selisih ke stok & buku besar",
    backToList: "Semua sesi",
    sessionSection: "Parameter sesi",
    accountsSection: "Akun buku besar selisih",
    linesSection: "Baris hitungan",
    addLine: "Tambah baris",
    removeLine: "Hapus",
  },
  post: {
    title: "Posting selisih stok opname",
    titleShort: "Posting opname",
    description:
      "Catat penyesuaian stok secara atomik, perbarui lapisan lot, dan posting jurnal selisih seimbang.",
    success: "Stok opname diposting",
    postedNotice:
      "Sesi {{sessionNumber}} diposting ({{adjustedLineCount}} penyesuaian, selisih bersih {{netVariance}}).",
    replayNotice:
      "Pengulangan idempoten: mengembalikan hasil posting yang sudah ada untuk sesi {{sessionNumber}}.",
    submitAction: "Posting stok opname",
    sectionTitle: "Konfirmasi posting",
    openJournal: "Lihat entri jurnal",
    backToList: "Semua sesi",
  },
  fields: {
    id: "ID sesi",
    sessionId: "Sesi stok opname",
    companyId: "Perusahaan",
    warehouseId: "Gudang",
    warehouseName: "Gudang",
    sessionNumber: "Nomor sesi",
    asOfDate: "Per tanggal",
    currency: "Mata uang",
    status: "Status",
    inventoryAssetAccountId: "Akun aset inventaris",
    varianceAccountId: "Akun selisih inventaris",
    varianceJournalEntryId: "Entri jurnal selisih",
    varianceJournalEntryNumber: "Entri jurnal",
    notes: "Catatan",
    idempotencyKey: "Kunci idempotensi",
    lines: "Baris hitungan",
    productId: "Produk",
    productName: "Produk",
    binId: "Lokasi rak",
    lotId: "Lot biaya",
    systemQty: "Jml sistem",
    countedQty: "Jml hitungan",
    varianceQty: "Selisih jml",
    unitCostCents: "Biaya satuan (sen)",
    varianceValueCents: "Nilai selisih (sen)",
    netVarianceValue: "Selisih bersih",
    reason: "Alasan",
    lineCount: "Baris",
    varianceLineCount: "Baris berselisih",
    adjustedLineCount: "Baris disesuaikan",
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
      "Kedua akun buku besar diperlukan untuk memposting selisih bukan nol.",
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
