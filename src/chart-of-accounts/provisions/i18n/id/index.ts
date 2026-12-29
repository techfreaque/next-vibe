import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    provisions: "provisi",
    impairment: "penurunan-nilai",
    accounting: "akuntansi",
  },
  list: {
    title: "Provisi",
    titleShort: "Provisi",
    description:
      "Uang yang disisihkan di pembukuan untuk biaya yang diperkirakan: faktur tak terbayar, garansi, pajak, cuti, sengketa hukum.",
    success: "Daftar provisi berhasil dimuat",
    empty: "Belum ada yang disisihkan",
    createAction: "Provisi baru",
    reconciliationTitle: "Apakah daftar ini cocok dengan pembukuan?",
    registerRemaining: "Di daftar ini",
    glNetCredit: "Di pembukuan",
    variance: "Selisih",
    agingDisclaimer:
      "Makin lama faktur tertunggak, makin besar yang disisihkan. Tanyakan kepada akuntan Anda apa yang diterima kantor pajak.",
    createFromAgingAction: "Sisihkan jumlah ini",
    eventsHistoryTitle: "Riwayat",
    noEvents: "Draf. Belum masuk pembukuan.",
    actionPost: "Posting",
    actionIncrease: "Tambah",
    actionUtilize: "Gunakan",
    actionRelease: "Lepas",
    effectiveDateLabel: "Dibukukan pada",
  },
  get: {
    title: "Provisi",
    titleShort: "Provisi",
    description:
      "Berapa yang disisihkan, alasannya, dan apa yang terjadi sesudahnya.",
  },
  badDebt: {
    title: "Saran dari faktur tak terbayar",
    titleShort: "Sarankan dari faktur tak terbayar",
    description:
      "Berapa yang perlu disisihkan jika pelanggan tidak membayar. Makin lama fakturnya, makin besar jumlahnya.",
    empty: "Tidak ada faktur yang lama tertunggak",
    emptyHint:
      "Tidak ada faktur yang lewat jatuh tempo lebih dari 90 hari. Tidak perlu menyisihkan apa pun.",
    otherCurrencies: "Faktur dalam mata uang lain",
    tier: "{{rate}}% dari {{overdue}} adalah {{amount}}",
  },
  create: {
    title: "Provisi baru",
    titleShort: "Provisi baru",
    description:
      "Sisihkan uang untuk biaya yang diperkirakan. Ini tetap draf sampai Anda membukukannya.",
    success: "Draf provisi berhasil dibuat",
    createdNotice: "{{provisionNumber}} masih draf. Periksa, lalu bukukan.",
    submitAction: "Simpan draf",
    detailsSection: "Detail provisi",
    accountsSection: "Akun",
    datesSection: "Jumlah dan tanggal",
    selectAccount: "Pilih akun",
    viewProvisions: "Semua provisi",
    postNowAction: "Bukukan sekarang",
    readOnlyNotice:
      "Anda hanya memiliki akses baca terhadap buku besar perusahaan ini.",
    back: "Kembali",
  },
  action: {
    title: "Bukukan atau ubah provisi",
    titleShort: "Aksi provisi",
    description:
      "Perubahan langsung dibukukan: biayanya terjadi, Anda menambah, atau tidak memerlukannya lagi.",
    success: "Dibukukan",
    idempotentNotice:
      "{{eventType}} sudah dibukukan sebagai {{journalEntryNumber}}. Tidak ada yang dibukukan dua kali.",
    appliedNotice:
      "{{provisionNumber}}: {{eventType}}, dibukukan sebagai {{journalEntryNumber}}.",
    submitAction: "Bukukan",
    detailsSection: "Apa yang terjadi",
    accountingSection: "Akun",
    selectCounterAccount: "Pilih akun lawan",
    counterAccountHint:
      "Ke mana jumlahnya. Wajib saat provisi dipakai. Saat dilepas, kosong berarti akun beban semula.",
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
    POST: "Sisihkan pertama kali",
    INCREASE: "Sisihkan lebih banyak",
    UTILIZE: "Biaya terjadi, pakai",
    RELEASE: "Tidak diperlukan lagi, lepaskan",
  },
  fields: {
    companyId: "Perusahaan",
    provisionId: "ID Provisi",
    provisionNumber: "Nomor provisi",
    kind: "Jenis",
    status: "Status",
    title: "Judul",
    description: "Deskripsi",
    basisSummary: "Cara menghitungnya",
    counterpartyName: "Pelanggan atau pemasok",
    sourceDocumentRef: "Nomor dokumen",
    currency: "Mata uang",
    originalAmountCents: "Jumlah awal (sen)",
    releasedAmountCents: "Dilepas (sen)",
    utilizedAmountCents: "Digunakan (sen)",
    remainingAmountCents: "Sisa (sen)",
    expenseAccountId: "Akun beban",
    provisionAccountId: "Akun provisi / cadangan",
    effectiveDate: "Bukukan pada",
    reviewDate: "Periksa lagi pada",
    asOfDate: "Per tanggal",
    tier91To180RatePercent: "Terlambat 91 sampai 180 hari (%)",
    tier181To365RatePercent: "Terlambat 181 sampai 365 hari (%)",
    tierOver365RatePercent: "Terlambat lebih dari 365 hari (%)",
    eventType: "Apa yang terjadi",
    eventDate: "Tanggal",
    amountCents: "Jumlah (sen)",
    counterAccountId: "Akun lawan",
    notes: "Catatan",
    idempotencyKey: "Kunci idempotensi",
    journalEntryNumber: "Nomor jurnal",
    total: "Total",
    provisions: "Provisi",
    reconciliationByCurrency: "Rekonsiliasi per mata uang",
    agingTier: "Lewat jatuh tempo",
    daysOverdue: "Hari terlambat",
    ratePercent: "Porsi",
    overdueAmount: "Jumlah jatuh tempo",
    suggestedAllowance: "Disisihkan",
    invoiceNumber: "Faktur",
    dueDate: "Jatuh tempo",
    invoiceCount: "Faktur",
    actions: "Aksi",
    originalAmount: "Jumlah",
    amount: "Jumlah",
    releasedAmount: "Dilepas",
    utilizedAmount: "Digunakan",
    remainingAmount: "Masih disisihkan",
    dayRange: "{{from}} sampai {{to}} hari",
    daysOver: "lebih dari {{days}} hari",
    agingBasis: "Faktur lewat jatuh tempo per {{date}}: {{count}}",
  },
  placeholders: {
    title: "mis. Faktur tak terbayar 2026",
    description: "Catatan opsional",
    basisSummary: "mis. separuh faktur yang lebih lama dari 180 hari",
    counterpartyName: "mis. PT Contoh Industri",
    sourceDocumentRef: "mis. INV-2026-042",
    effectiveDate: "2026-01-31",
    reviewDate: "2026-06-30",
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
    invalidAmount: "Masukkan jumlah lebih dari 0.",
    amountRequired: "Masukkan jumlah lebih dari 0.",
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
