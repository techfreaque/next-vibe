import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Aset tetap",
    lifecycle: "Jurnal siklus hidup",
  },
  eventType: {
    ACQUISITION_POST: "Pencatatan perolehan",
    TECHNICAL_IMPROVEMENT: "Peningkatan teknis",
    DISPOSAL_SALE: "Pelepasan melalui penjualan",
    DISPOSAL_SCRAP: "Pelepasan melalui penghapusan",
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
    eventType: "Peristiwa siklus hidup",
    eventDate: "Tanggal peristiwa",
    currency: "Mata uang",
    amountCents: "Jumlah bruto (sen)",
    accumulatedDepreciationCents: "Akumulasi penyusutan (sen)",
    proceedsCents: "Hasil penjualan (sen)",
    netBookValueCents: "Nilai buku bersih",
    gainOrLossCents: "Laba / rugi",
    assetAccountId: "Akun aset tetap",
    clearingAccountId: "Akun perolehan / kliring",
    accumulatedDepAccountId: "Akun akumulasi penyusutan",
    receivableOrClearingAccountId: "Akun piutang / kliring",
    disposalGainAccountId: "Akun laba pelepasan",
    disposalLossAccountId: "Akun rugi pelepasan",
    notes: "Catatan",
    idempotencyKey: "Kunci idempotensi",
    journalEntry: "Entri jurnal",
    total: "Total peristiwa",
    events: "Peristiwa siklus hidup",
    idempotentReplay: "Pengulangan idempoten",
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
    title: "Catat Peristiwa Siklus Hidup Aset",
    titleShort: "Catat peristiwa",
    description:
      "Buat entri jurnal buku besar yang atomik dan seimbang untuk perolehan, peningkatan teknis, penjualan, atau penghapusan.",
    success: "Peristiwa berhasil dicatat",
    submitAction: "Posting ke buku besar",
    viewListAction: "Lihat daftar peristiwa",
    previewTitle: "Pratinjau jurnal seimbang",
    receiptTitle: "Bukti posting jurnal",
    replayNotice:
      "Pengulangan idempoten: mengembalikan peristiwa dan jurnal yang sudah tercatat.",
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
    invalidAmount:
      "Jumlah bruto harus berupa bilangan bulat positif dalam sen.",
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
