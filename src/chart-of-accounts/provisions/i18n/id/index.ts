import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "provisi",
    impairment: "penurunan-nilai",
    accounting: "akuntansi",
  },
  list: {
    title: "Provisi & cadangan penurunan nilai",
    titleShort: "Provisi",
    description:
      "Kelola provisi hukum, garansi, pajak, cuti, dan cadangan penurunan nilai dengan pencatatan buku besar, penggunaan, pembalikan, serta pratinjau umur piutang.",
    success: "Daftar provisi berhasil dimuat",
    empty:
      "Belum ada provisi atau cadangan penurunan nilai yang dicatat untuk perusahaan ini.",
    createAction: "Provisi baru",
    allKinds: "Semua jenis",
    allStatuses: "Semua status",
    back: "Kembali",
    pickCompany:
      "Pilih perusahaan untuk melihat provisi dan cadangan penurunan nilai.",
    showAgingPreview: "Tampilkan pratinjau umur piutang",
    hideAgingPreview: "Sembunyikan pratinjau umur piutang",
    totalProvisions: "Total provisi",
    activeBalance: "Saldo aktif tersisa",
    totalUtilized: "Digunakan",
    totalReleased: "Dilepas",
    reconciliationTitle: "Rekonsiliasi buku besar per mata uang",
    registerRemaining: "Saldo aktif register",
    glNetCredit: "Saldo kredit buku besar",
    variance: "Selisih",
    agingPreviewTitle: "Pratinjau cadangan piutang tak tertagih (umur AR)",
    agingDisclaimer:
      "Hanya saran draf berdasarkan umur piutang: pengurangan pajak atas cadangan dan provisi berbeda di setiap yurisdiksi dan memerlukan tinjauan akuntan.",
    agingTiersTitle: "Tingkat umur piutang",
    agingInvoicesTitle: "Piutang terbuka jatuh tempo",
    agingEmpty:
      "Tidak ada faktur terbuka yang sesuai dengan tingkat umur piutang.",
    createFromAgingAction: "Buat draf dari pratinjau",
    eventsHistoryTitle: "Riwayat peristiwa & jurnal",
    noEvents: "Hanya draf - belum diposting ke buku besar.",
    actionPost: "Posting",
    actionIncrease: "Tambah",
    actionUtilize: "Gunakan",
    actionRelease: "Lepas",
    openJournal: "Buka jurnal",
    basisLabel: "Dasar penilaian",
    counterpartyLabel: "Pihak lawan",
    sourceDocLabel: "Dokumen sumber",
    reviewDateLabel: "Tanggal tinjauan",
    effectiveDateLabel: "Tanggal efektif",
  },
  create: {
    title: "Buat provisi atau cadangan penurunan nilai",
    titleShort: "Provisi baru",
    description:
      "Catat draf provisi atau cadangan penurunan nilai sebelum diposting ke buku besar.",
    success: "Draf provisi berhasil dibuat",
    createdNotice:
      "Draf provisi {{provisionNumber}} telah dibuat. Periksa rincian lalu posting ke buku besar bila siap.",
    submitAction: "Buat draf provisi",
    detailsSection: "Detail provisi",
    accountsSection: "Akun beban & provisi",
    datesSection: "Tanggal & mata uang",
    selectAccount: "Pilih akun",
    viewProvisions: "Semua provisi",
    postNowAction: "Posting ke buku besar",
    readOnlyNotice:
      "Anda hanya memiliki akses baca terhadap buku besar perusahaan ini.",
    back: "Kembali",
    amountHint: "Masukkan jumlah dalam satuan sen, mis. 150000 untuk 1.500,00.",
  },
  action: {
    title: "Posting atau sesuaikan provisi",
    titleShort: "Aksi provisi",
    description:
      "Jalankan posting, penambahan, penggunaan, atau pelepasan provisi secara atomik dan idempoten ke buku besar.",
    success: "Peristiwa provisi tercatat",
    idempotentNotice:
      "Peristiwa {{eventType}} sudah tercatat sebelumnya (replay idempoten, jurnal {{journalEntryNumber}}).",
    appliedNotice:
      "Menerapkan {{eventType}} ke {{provisionNumber}} dan memposting jurnal {{journalEntryNumber}}.",
    submitAction: "Posting peristiwa",
    detailsSection: "Detail peristiwa",
    accountingSection: "Akun lawan & idempotensi",
    selectCounterAccount: "Pilih akun lawan",
    counterAccountHint:
      "Wajib untuk UTILIZE (mis. penghapusan piutang atau penyelesaian). Opsional untuk RELEASE (bawaan akun beban awal).",
    viewProvisions: "Semua provisi",
    openJournal: "Buka jurnal",
    readOnlyNotice:
      "Anda hanya memiliki akses baca terhadap buku besar perusahaan ini.",
    back: "Kembali",
    generateKeyAction: "Kunci baru",
  },
  kind: {
    BAD_DEBT_ALLOWANCE: "Cadangan piutang tak tertagih",
    INVENTORY_IMPAIRMENT: "Penurunan nilai persediaan",
    ASSET_IMPAIRMENT: "Penurunan nilai aset tetap",
    LEGAL_PROVISION: "Provisi hukum",
    WARRANTY_PROVISION: "Provisi garansi",
    TAX_PROVISION: "Provisi pajak",
    UNUSED_VACATION_PROVISION: "Provisi cuti belum terpakai",
    OTHER_PROVISION: "Provisi lainnya",
  },
  status: {
    DRAFT: "Draf",
    POSTED: "Diposting",
    PARTIALLY_RELEASED: "Sebagian dilepas",
    RELEASED: "Dilepas",
    UTILIZED: "Digunakan",
  },
  eventType: {
    POST: "Posting awal",
    INCREASE: "Penambahan",
    UTILIZE: "Penggunaan",
    RELEASE: "Pelepasan / pembalikan",
  },
  fields: {
    companyId: "Perusahaan",
    provisionId: "ID Provisi",
    provisionNumber: "Nomor provisi",
    kind: "Jenis",
    status: "Status",
    title: "Judul",
    description: "Deskripsi",
    basisSummary: "Dasar perhitungan",
    counterpartyName: "Pihak lawan",
    sourceDocumentRef: "Referensi dokumen sumber",
    currency: "Mata uang",
    originalAmountCents: "Jumlah awal (sen)",
    releasedAmountCents: "Dilepas (sen)",
    utilizedAmountCents: "Digunakan (sen)",
    remainingAmountCents: "Sisa (sen)",
    expenseAccountId: "Akun beban",
    provisionAccountId: "Akun provisi / cadangan",
    effectiveDate: "Tanggal efektif (TTTT-BB-HH)",
    reviewDate: "Tanggal tinjauan (TTTT-BB-HH)",
    includeAgingPreview: "Sertakan pratinjau umur piutang",
    asOfDate: "Per tanggal (TTTT-BB-HH)",
    tier91To180RatePercent: "Tarif 91–180 hr (%)",
    tier181To365RatePercent: "Tarif 181–365 hr (%)",
    tierOver365RatePercent: "Tarif >365 hr (%)",
    eventType: "Jenis peristiwa",
    eventDate: "Tanggal peristiwa (TTTT-BB-HH)",
    amountCents: "Jumlah (sen)",
    counterAccountId: "Akun lawan",
    notes: "Catatan",
    idempotencyKey: "Kunci idempotensi",
    journalEntryNumber: "Nomor jurnal",
    total: "Total",
    provisions: "Provisi",
    reconciliationByCurrency: "Rekonsiliasi per mata uang",
    agingPreview: "Pratinjau umur AR",
    agingTier: "Tingkat umur",
    daysOverdue: "Hari jatuh tempo",
    ratePercent: "Tarif (%)",
    overdueAmount: "Jumlah jatuh tempo",
    suggestedAllowance: "Cadangan disarankan",
    invoiceNumber: "Faktur",
    dueDate: "Jatuh tempo",
    invoiceCount: "Faktur",
    actions: "Aksi",
  },
  placeholders: {
    title: "mis. Cadangan piutang jatuh tempo 2026",
    description: "Catatan audit opsional",
    basisSummary: "mis. Umur piutang > 180 hari sebesar 50%",
    counterpartyName: "mis. PT Contoh Industri",
    sourceDocumentRef: "mis. AR-AGING-2026-Q4",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
    asOfDate: "2026-12-31",
    notes: "Memo posting atau referensi penyelesaian",
    idempotencyKey: "mis. prv-post-2026-0001",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description:
        "Masuk untuk mengakses provisi dan cadangan penurunan nilai.",
    },
    validation: {
      title: "Detail provisi tidak valid",
      description:
        "Periksa akun, jumlah, tanggal, dan kolom wajib sebelum mengirim.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk melakukan tindakan ini pada perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Provisi atau perusahaan yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik provisi",
      description:
        "Transisi ini tidak diizinkan pada status atau periode saat ini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses provisi saat ini.",
    },
    unknown: {
      title: "Kesalahan tidak terduga",
      description: "Terjadi kesalahan tidak terduga saat memproses provisi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memproses provisi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Anda memiliki perubahan yang belum disimpan di formulir.",
    },
    sameAccounts: "Akun beban dan akun provisi harus berbeda.",
    invalidAccounts:
      "Semua akun yang dipilih harus aktif, dapat diposting, dan milik perusahaan ini.",
    invalidDate: "Masukkan tanggal valid dengan format TTTT-BB-HH.",
    reviewBeforeEffective:
      "Tanggal tinjauan tidak boleh lebih awal dari tanggal efektif.",
    invalidCurrency: "Mata uang harus berupa kode ISO 3 huruf kapital.",
    currencyMismatch:
      "Mata uang provisi harus sesuai dengan mata uang fungsional perusahaan.",
    invalidAmount: "Jumlah harus bilangan bulat positif dalam sen.",
    amountRequired: "Jumlah dalam sen wajib diisi untuk jenis peristiwa ini.",
    postAmountMismatch:
      "Jumlah posting awal harus sama dengan jumlah awal provisi.",
    exceedsRemaining: "Jumlah yang diminta melebihi sisa saldo aktif provisi.",
    counterAccountRequired:
      "Akun lawan wajib dipilih saat menggunakan provisi.",
    counterAccountSameAsProvision:
      "Akun lawan harus berbeda dari akun provisi.",
    invalidTransition:
      "Peristiwa ini tidak diizinkan untuk status provisi saat ini.",
    idempotencyConflict:
      "Kunci idempotensi ini sudah digunakan untuk provisi atau jenis peristiwa lain.",
    periodClosed:
      "Tidak ada periode akuntansi terbuka untuk tanggal peristiwa yang dipilih.",
    provisionNotFound: "Provisi tidak ditemukan untuk perusahaan ini.",
  },
};
