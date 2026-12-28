import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Aset tetap",
    lifecycle: "Jurnal siklus hidup",
  },
  eventType: {
    ACQUISITION_POST: "Dibeli",
    TECHNICAL_IMPROVEMENT: "Ditingkatkan atau diperluas",
    DISPOSAL_SALE: "Dijual",
    DISPOSAL_SCRAP: "Dibuang atau hilang",
    LOW_VALUE_EXPENSE: "Beban langsung (nilai rendah)",
  },
  lineSide: {
    DEBIT: "Debit",
    CREDIT: "Kredit",
  },
  lineRole: {
    ASSET: "Akun aset tetap",
    CLEARING: "Akun kliring / utang usaha",
    ACCUMULATED_DEPRECIATION: "Akumulasi penyusutan",
    RECEIVABLE_OR_CLEARING: "Piutang / kliring",
    DISPOSAL_GAIN: "Laba pelepasan",
    DISPOSAL_LOSS: "Rugi pelepasan",
  },
  fields: {
    companyId: "Perusahaan",
    assetId: "Aset tetap",
    eventType: "Apa yang terjadi",
    eventDate: "Tanggal",
    currency: "Mata uang",
    amountCents: "Jumlah bruto (sen)",
    accumulatedDepreciationCents: "Akumulasi penyusutan (sen)",
    proceedsCents: "Hasil penjualan (sen)",
    netBookValueCents: "Nilai buku bersih",
    gainOrLossCents: "Laba / rugi",
    assetAccountId: "Akun aset",
    clearingAccountId: "Dibayar dari",
    accumulatedDepAccountId: "Akun akumulasi penyusutan",
    receivableOrClearingAccountId: "Uang diterima di",
    disposalGainAccountId: "Akun untuk laba",
    disposalLossAccountId: "Akun untuk rugi",
    notes: "Catatan",
    idempotencyKey: "Kunci idempotensi",
    journalEntry: "Entri jurnal",
    total: "Total peristiwa",
    events: "Peristiwa siklus hidup",
    idempotentReplay: "Pengulangan idempoten",
    purchasePrice: "Harga beli tanpa PPN",
    improvementCost: "Biaya peningkatan tanpa PPN",
    originalPrice: "Harga beli awal",
    writtenOff: "Sudah disusutkan",
    salePrice: "Harga jual tanpa PPN",
  },
  placeholders: {
    notes: "Referensi opsional, faktur, atau berita acara pelepasan",
    idempotencyKey: "Kunci unik (mis. asset-acq-2026-001)",
    selectAccount: "Pilih akun buku besar",
    selectAsset: "Pilih aset tetap",
  },
  list: {
    title: "Jurnal Siklus Hidup Aset Tetap",
    titleShort: "Siklus hidup",
    description:
      "Tinjau pencatatan perolehan, peningkatan teknis, dan pelepasan yang terhubung ke buku besar.",
    success: "Peristiwa berhasil dimuat",
    back: "Kembali",
    postAction: "Catat peristiwa",
    taxPlanAction: "Jadwal penyusutan pajak",
    allEvents: "Semua jenis peristiwa",
    emptyTitle: "Belum ada jurnal siklus hidup aset",
    emptyDescription:
      "Catat perolehan, peningkatan teknis, penjualan, atau penghapusan aset untuk membuat jurnal seimbang.",
    metrics: {
      totalEvents: "Peristiwa tercatat",
      capitalizedTotal: "Penambahan dikapitalisasi",
      disposalNetGainLoss: "Laba / rugi pelepasan bersih",
    },
    columns: {
      eventDate: "Tanggal",
      asset: "Aset",
      eventType: "Peristiwa",
      amount: "Jumlah bruto",
      nbv: "Nilai buku",
      gainLoss: "Laba / rugi",
      journalEntry: "Entri jurnal",
    },
  },
  post: {
    noAccounts:
      "Tidak ada akun yang bisa dipakai untuk mencatat transaksi. Tambahkan akun aktif di bagan akun.",
    title: "Catat pembelian, penjualan, atau pelepasan aset",
    titleShort: "Catat aset",
    description:
      "Mencatat pembelian, peningkatan, penjualan, atau penghapusan aset tetap di pembukuan Anda.",
    success: "Sudah dicatat",
    submitAction: "Catat",
    viewListAction: "Semua pencatatan aset",
    previewTitle: "Ini yang akan dicatat",
    receiptTitle: "Sudah dicatat",
    replayNotice:
      "Ini sudah pernah dicatat. Anda melihat catatan pertama; tidak ada yang tercatat dua kali.",
    totalDebit: "Total Debit",
    totalCredit: "Total Kredit",
    columns: {
      role: "Peran",
      account: "Akun",
      side: "Sisi",
      amount: "Jumlah",
    },
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description:
        "Periksa akun, jumlah, dan parameter peristiwa yang dipilih.",
    },
    unauthorized: {
      title: "Harus masuk",
      description: "Masuk untuk mengelola jurnal siklus hidup aset tetap.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Diperlukan peran akuntan perusahaan untuk memposting jurnal siklus hidup aset.",
    },
    notFound: {
      title: "Aset tidak ditemukan",
      description: "Aset tetap yang dipilih tidak ditemukan di perusahaan ini.",
    },
    conflict: {
      title: "Periode ditutup atau tidak tersedia",
      description:
        "Tanggal peristiwa berada di tahun buku tertutup atau tanpa periode akuntansi terbuka.",
    },
    server: {
      title: "Posting gagal",
      description: "Tidak dapat memposting entri jurnal ke buku besar.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga saat memproses peristiwa.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki data yang belum disimpan.",
    },
    accountsInvalid:
      "Semua akun yang dipilih harus aktif dan dapat diposting di perusahaan ini.",
    invalidAmount: "Masukkan jumlah lebih dari 0.",
    invalidAccumulatedDep:
      "Akumulasi penyusutan harus berada antara 0 dan biaya perolehan bruto.",
    invalidProceeds: "Hasil penjualan harus nol atau positif.",
    missingClearingAccount:
      "Akun perolehan atau kliring diperlukan untuk jenis peristiwa ini.",
    missingAccumulatedDepAccount:
      "Akun akumulasi penyusutan diperlukan untuk pelepasan.",
    missingReceivableAccount:
      "Akun piutang atau kliring diperlukan untuk pelepasan melalui penjualan.",
    missingDisposalGainAccount:
      "Akun laba pelepasan diperlukan untuk pelepasan melalui penjualan.",
    missingDisposalLossAccount:
      "Akun rugi pelepasan diperlukan untuk pelepasan.",
    unbalancedLines: "Baris jurnal yang dihitung tidak seimbang.",
    lowValueExpensed:
      "Aset ini sudah dibebankan langsung sebagai aset bernilai rendah: tidak ada nilai buku untuk dibukukan.",
    periodClosed:
      "Tidak dapat memposting ke tahun buku tertutup atau periode yang ditutup.",
    journalPostFailed: "Gagal menyimpan entri jurnal seimbang ke buku besar.",
  },
};
