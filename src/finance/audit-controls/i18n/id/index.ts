import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "akuntansi",
    anomalyDetection: "deteksi anomali",
    audit: "audit",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Jurnal tidak biasa",
    SUPPLIER_IBAN_CHANGE: "Rekening bank pemasok berubah",
    UNPUBLISHED_SUPPLIER_IBAN: "Rekening pemasok tidak terdaftar",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Pembayaran pemasok mencurigakan",
    UNRECORDED_LIABILITY: "Kemungkinan utang belum tercatat",
    MARGIN_DETERIORATION: "Margin turun",
    FINANCIAL_WEAKNESS: "Kelemahan keuangan",
    RATIO_ANOMALY: "Lonjakan rasio",
    CONTRACT_PRICE_MISMATCH: "Harga beda dari kontrak",
  },
  severity: {
    HIGH: "Tinggi",
    MEDIUM: "Sedang",
    LOW: "Rendah",
  },
  status: {
    OPEN: "Terbuka",
    INVESTIGATING: "Sedang diperiksa",
    RESOLVED_VALID: "Sudah dicek, aman",
    CONFIRMED_ISSUE: "Masalah terkonfirmasi",
  },
  subKind: {
    WEEKEND_POSTING: "Diposting di akhir pekan",
    ROUND_AMOUNT: "Jumlah bulat besar",
    STATISTICAL_OUTLIER: "Jauh di atas jumlah biasanya",
    UNUSUAL_ACCOUNT_SIDE: "Sisi debit atau kredit tidak biasa",
    IBAN_CHANGED: "Rekening bank baru",
    IBAN_NOT_PUBLISHED: "Rekening tidak ada di daftar resmi",
    SPLIT_BELOW_THRESHOLD: "Dipecah di bawah batas persetujuan",
    RAPID_DUPLICATE_AMOUNT: "Jumlah sama dua kali",
    POST_CUTOFF_BILL: "Tagihan dicatat setelah tutup periode",
    POST_CUTOFF_BANK_OUTFLOW: "Pembayaran setelah tutup periode",
    GROSS_MARGIN_DROP: "Margin kotor turun",
    OPERATING_MARGIN_DROP: "Margin operasi turun",
    NET_MARGIN_DROP: "Margin bersih turun",
    LOW_QUICK_RATIO_L2: "Rasio cepat di bawah 1",
    NEGATIVE_EQUITY: "Ekuitas negatif",
    HIGH_DEBT_RATIO: "Rasio utang tinggi",
    PERIOD_RATIO_SPIKE: "Perubahan rasio tajam",
    CONTRACT_PRICE_ABOVE: "Ditagih di atas harga kontrak",
    CONTRACT_PRICE_BELOW: "Ditagih di bawah harga kontrak",
    CONTRACT_ITEM_MISSING: "Item tidak ada di kontrak",
  },
  metric: {
    GROSS_MARGIN: "Margin kotor",
    OPERATING_MARGIN: "Margin operasi",
    NET_MARGIN: "Margin bersih",
    QUICK_RATIO_L2: "Rasio cepat (L2)",
    TOTAL_EQUITY: "Total ekuitas",
    DEBT_RATIO: "Rasio utang",
    CASH_RATIO: "Rasio kas",
    CURRENT_RATIO: "Rasio lancar",
    EQUITY_RATIO: "Rasio ekuitas",
    ASSET_TURNOVER: "Perputaran aset",
  },
  weekday: {
    SUNDAY: "Minggu",
    MONDAY: "Senin",
    TUESDAY: "Selasa",
    WEDNESDAY: "Rabu",
    THURSDAY: "Kamis",
    FRIDAY: "Jumat",
    SATURDAY: "Sabtu",
  },
  side: {
    DEBIT: "Debit",
    CREDIT: "Kredit",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Jurnal tidak biasa",
      summary:
        "Jurnal {{entryNumber}} tanggal {{entryDate}} senilai {{amount}} memicu {{kindCount}} pemeriksaan.",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Pemasok mengganti rekening bank",
      summary:
        "Tagihan {{billNumber}} dari {{supplierName}} mencantumkan rekening {{newIban}}, tagihan sebelumnya {{previousIban}}. Konfirmasi perubahan lewat telepon ke pemasok sebelum membayar.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "Tagihan menyebut rekening yang tidak terdaftar",
      summary:
        "Tagihan {{billNumber}} dari {{supplierName}} menyebut rekening {{newIban}}, yang tidak ada di daftar rekening resmi pemasok (dicek {{verifiedOn}}). Bayar hanya ke rekening yang terdaftar, atau Anda bisa ikut menanggung PPN pemasok.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Pembayaran pemasok mencurigakan",
      summarySplit:
        "{{billCount}} tagihan dari {{supplierName}} dalam {{windowDays}} hari berjumlah {{combinedAmount}}; masing-masing di bawah batas persetujuan {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} menagih {{amount}} dua kali dalam {{windowDays}} hari ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Kemungkinan utang belum tercatat",
      summaryBill:
        "Tagihan {{billNumber}} dari {{supplierName}} bertanggal {{issueDate}} tetapi baru dicatat {{recordedDate}}, setelah periode berakhir pada {{periodTo}}.",
      summaryBank:
        "Pembayaran {{amount}} ke {{counterparty}} pada {{recordedDate}} mungkin milik periode yang berakhir {{periodTo}}, tanpa tagihan atau akrual yang cocok.",
    },
    MARGIN_DETERIORATION: {
      title: "Margin turun",
      summary:
        "{{metric}} turun dari {{prior}} ke {{current}} ({{deltaBps}} basis poin).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Kelemahan keuangan",
      summaryQuickRatio:
        "Rasio cepat {{current}}, di bawah {{threshold}}: aset jangka pendek tidak menutup utang jangka pendek.",
      summaryNegativeEquity:
        "Ekuitas negatif ({{current}}): utang melebihi aset.",
      summaryDebtRatio: "Rasio utang {{current}}, di atas {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Perubahan rasio tajam",
      summary:
        "{{metric}} berubah dari {{prior}} ke {{current}} ({{deltaPercent}}) dibanding periode sebelumnya.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Harga tidak sesuai kontrak",
      summary:
        "{{documentNumber}} untuk {{counterparty}} menagih {{lineDescription}} seharga {{billedPrice}}, sedangkan kontrak {{contractNumber}} menetapkan {{agreedPrice}}. Dampak {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} untuk {{counterparty}} menagih {{lineDescription}} seharga {{billedPrice}}, padahal item ini tidak ada di kontrak {{contractNumber}}.",
    },
  },
  evidence: {
    agreedPrice: "Harga kontrak",
    billedPrice: "Harga tagihan",
    contractNumber: "Kontrak",
    documentNumber: "Dokumen",
    lineDescription: "Item",
    quantity: "Jumlah",
    account: "Akun",
    amount: "Jumlah",
    billNumber: "Tagihan",
    billNumbers: "Tagihan",
    changeBps: "Perubahan (basis poin)",
    changePercent: "Perubahan",
    combinedAmount: "Jumlah gabungan",
    counterparty: "Lawan transaksi",
    current: "Sekarang",
    dayOfWeek: "Hari",
    entryDate: "Tanggal jurnal",
    entryNumber: "Jurnal",
    historicalCount: "Posting sebelumnya",
    issueDate: "Tanggal tagihan",
    mean: "Rata-rata",
    median: "Median",
    metric: "Indikator",
    newIban: "Rekening bank baru",
    verifiedOn: "Register dicek pada",
    previousBill: "Tagihan sebelumnya",
    previousIban: "Rekening bank sebelumnya",
    prior: "Sebelumnya",
    recordedDate: "Dicatat pada",
    side: "Sisi",
    stddev: "Simpangan baku",
    supplier: "Pemasok",
    supplierTaxId: "NPWP pemasok",
    threshold: "Batas",
    windowDays: "Rentang (hari)",
    zScore: "Skor Z",
  },
  fields: {
    approvalThreshold: "Batas persetujuan",
    companyId: "Perusahaan",
    currency: "Mata uang",
    existingFindings: "Sudah diketahui",
    finding: "Temuan",
    findingId: "Temuan",
    findings: "Temuan",
    newFindings: "Temuan baru",
    periodFrom: "Dari",
    periodTo: "Sampai",
    previousStatus: "Status sebelumnya",
    profileConfigured: "Profil negara sudah diatur",
    profileId: "Profil negara",
    resolutionNote: "Catatan",
    ruleCode: "Pemeriksaan",
    scannedRules: "Pemeriksaan dijalankan",
    severity: "Tingkat",
    skippedRules: "Pemeriksaan dilewati",
    status: "Status",
    summary: "Ringkasan",
    targetStatus: "Status baru",
    total: "Total",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Apa yang Anda cek dan temukan",
  },
  list: {
    title: "Pemeriksaan Akuntansi",
    titleShort: "Pemeriksaan",
    description:
      "Memeriksa pembukuan untuk jurnal akhir pekan, rekening pemasok yang berubah, tagihan yang dipecah, utang yang telat dicatat, dan margin yang turun. Setiap temuan menautkan buktinya.",
    success: "Temuan dimuat",
    pickCompany: "Pilih perusahaan untuk melihat temuannya.",
    scanAction: "Jalankan pemeriksaan",
    reviewAction: "Tinjau",
    back: "Kembali",
    allRules: "Semua pemeriksaan",
    allSeverities: "Semua tingkat",
    allStatuses: "Semua status",
    openHigh: "Terbuka, tinggi",
    openMedium: "Terbuka, sedang",
    openLow: "Terbuka, rendah",
    investigating: "Sedang diperiksa",
    resolvedValid: "Sudah dicek, aman",
    confirmedIssues: "Masalah terkonfirmasi",
    empty: "Tidak ada temuan. Jalankan pemeriksaan untuk suatu periode.",
    truncatedNotice:
      "Menampilkan {{shown}} dari {{total}} temuan. Persempit filter untuk melihat sisanya.",
    draftTitle: "Batas masih draf",
    draftNotice:
      "Batas di balik pemeriksaan ini masih draf untuk negara Anda. Minta akuntan Anda mengonfirmasinya sebelum mengandalkan hasil yang bersih.",
    ibanOnly: "Perubahan rekening bank pemasok tetap bisa diperiksa.",
    notConfiguredTitle: "Belum diatur",
    notConfiguredCountry:
      "Pemeriksaan belum diatur untuk negara perusahaan ini.",
    notConfiguredCurrency:
      "Pemeriksaan belum diatur untuk mata uang perusahaan ini.",
    periodLabel: "Periode",
    detectedLabel: "Ditemukan pada",
    reviewedAtLabel: "Ditinjau pada",
    resolutionNoteLabel: "Catatan tinjauan",
    affectedAccountsTitle: "Akun di balik perubahan",
    deltaLabel: "Perubahan",
  },
  scan: {
    title: "Jalankan pemeriksaan",
    titleShort: "Pemeriksaan",
    description:
      "Menjalankan semua pemeriksaan untuk satu periode. Temuan yang sudah ditinjau tidak pernah dibuka ulang atau digandakan.",
    success: "Pemeriksaan selesai",
  },
  resolve: {
    title: "Tinjau temuan",
    titleShort: "Tinjau temuan",
    description:
      "Tetapkan hasil temuan dengan catatan. Setiap perubahan menyimpan siapa yang mengubah dan kapan.",
    success: "Temuan diperbarui",
  },
  errors: {
    validation: {
      title: "Data tidak valid",
      description: "Periksa isian lalu coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk melihat pemeriksaan.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk pemeriksaan perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Temuan tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Temuan berubah sementara itu. Muat ulang lalu coba lagi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dijangkau. Coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Pemeriksaan gagal secara tak terduga.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum keluar.",
    },
    findingNotFound: "Temuan tidak ditemukan untuk perusahaan ini.",
    invalidPeriod:
      "Tanggal mulai harus sama dengan atau sebelum tanggal akhir.",
    periodTooLong: "Satu pemeriksaan mencakup paling lama 10 tahun.",
    noChange: "Temuan sudah berstatus ini.",
    noteRequired: "Tulis apa yang Anda cek.",
    notConfiguredCountry:
      "Pemeriksaan belum diatur untuk negara perusahaan ini.",
    notConfiguredCurrency:
      "Pemeriksaan belum diatur untuk mata uang perusahaan ini.",
  },
};
