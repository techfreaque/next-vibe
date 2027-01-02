import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Baris bank yang dicocokkan sejauh ini",
    total: "Semua baris bank",
    matched: "Baris bank yang sudah dicocokkan",
    open: "Baris bank yang belum dicocokkan",
  },
  workList: {
    start: "Periksa pembayaran ({{count}})",
    process: "Periksa atau catat",
    accepted: "Diterima: {{count}}",
    overview:
      "{{open}} belum dicocokkan · {{done}} sudah dicocokkan · {{total}} total",
    check: "Periksa",
    none: "Belum ada yang cocok",
    maybe: "Mungkin: {{target}}",
    suggestion: "Usulan pencocokan",
    accept: "Terima",
    acceptMany: "Terima {{count}} usulan",
    review: "Periksa saran",
    reviewDetails: "Lihat rincian pencocokan",
    confirmOne:
      "Periksa transaksi dan saran pencocokannya. Jika catatannya sudah ada, transaksi akan ditautkan ke catatan itu.",
    confirmSummary:
      "Setiap transaksi yang dicentang dihubungkan dengan jurnal yang tertera. Yang sudah dibukukan tidak dibukukan lagi. Hapus centang yang salah. Setelah itu Anda bisa langsung mengurungkannya.",
    partial:
      "{{count}} diterima. {{remaining}} berubah dan masih perlu ditinjau.",
    target: {
      journal_line: "Catatan yang sudah ada: {{target}}",
      invoice: "Pembayaran faktur {{target}}",
      bill: "Pembayaran tagihan pemasok {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Konfirmasikan untuk menautkan transaksi bank dan membukukan penyesuaian di atas.",
    autoMatch:
      "Cocokkan pembayaran pemasok yang sudah diverifikasi secara otomatis",
    autoMatched: "Dicocokkan otomatis",
    followup: "Tindak lanjut rekening koran",
    followupHint:
      "Tinjau tagihan sementara dari pemasok atau batalkan pencocokan yang sudah dikonfirmasi.",
    vendor: "Pemasok",
    expenseAccount: "Akun beban",
    reversalDate: "Tanggal pembalikan (YYYY-MM-DD)",
    reason: "Alasan pembatalan pencocokan",
    openDraft: "Buka tagihan pemasok",
    settings: "Aturan pencocokan",
    settingsHint:
      "Tentukan kapan transaksi bank dan faktur dianggap pembayaran yang sama.",
    settingsSaved: "Aturan disimpan",
    save: "Simpan pengaturan",
    foreignCurrency: "Mata uang faktur",
    absTolerance: "Selisih terbesar dalam nominal",
    bpsTolerance: "Selisih terbesar dalam perseratus persen (100 = 1%)",
    days: "Hari antara faktur dan pembayaran",
    gainAccount: "Bukukan laba kurs ke",
    lossAccount: "Bukukan rugi kurs ke",
    feeAccount: "Bukukan biaya bank ke",
    invalidSettings:
      "Periksa pasangan mata uang, batas selisih, dan akun aktif perusahaan ini.",
    description: "Penyesuaian rekonsiliasi bank {{reference}}",
    unavailable:
      "Penyesuaian gagal dibukukan. Periksa tanggal pembukuan, periode yang masih terbuka, dan akun yang dipilih.",
    journal: "Jurnal penyesuaian",
    kind: "Jenis pencocokan",
    fxDifference: "Laba atau rugi selisih kurs",
    release: "Batalkan pencocokan",
    releaseHint:
      "Hapus tautan ini dan balik penyesuaian yang sudah dibukukan pada periode yang masih terbuka.",
    releaseSuccess: "Pencocokan bank dibatalkan",
    draft: "Buat tagihan pemasok untuk ini",
    draftHint:
      "Gunakan nominal yang dibukukan sebagai bukti sementara. Tambahkan faktur asli sebelum mengajukan klaim pajak.",
    draftReady: "Draf tagihan pemasok siap",
    confirmDraft: "Buat tagihan sementara dari pemasok",
    sourceMemo:
      "Bukti rekening koran {{reference}}. Faktur asli dari pemasok masih ditunggu.",
    otherCurrency: "Pembayaran dalam mata uang lain",
    otherCurrencyHint:
      "Hanya perlu jika faktur memakai mata uang yang berbeda dari rekening Anda.",
  },
  statement: {
    textColumnHint:
      "Pilih kolom yang berisi nama pembayar atau keterangan. Tanpa itu, pembayaran tidak bisa dicocokkan dengan faktur.",
    changeFormat: "Ubah format",
    readAs: "File dikenali. Tanggal atau jumlahnya salah?",
    otherFile: "Pilih file lain",
    dropHint:
      "Letakkan rekening koran di sini: CSV, CAMT.053, MT940, atau PDF dari bank. Formatnya dikenali otomatis.",
    projected: "Siap diimpor",
    localPreview:
      "Pratinjau ini menampilkan tanggal dan nominal sebelum penyaringan data pribadi.",
    screenedOut: "Dikecualikan saat penyaringan data pribadi",
    screenedOutCount:
      "Penyaringan data pribadi mengecualikan {{count}} transaksi dari buku besar bank.",
    format: "Format rekening koran",
    mapping: "Pemetaan kolom rekening koran",
    preview: "Pratinjau impor",
    previewSuccess: "Pratinjau impor",
    invalid:
      "Rekening koran gagal dibaca dengan format pilihan (baris {{row}}).",
    decimal: "Pemisah desimal",
    dotDecimal: "Titik desimal",
    commaDecimal: "Koma desimal",
    unmapped: "Tanpa kolom",
    overlap:
      "Beberapa transaksi mungkin juga tercatat di sumber lain. Periksa referensi bank asli.",
    columns: {
      counterpartyIban: "IBAN pihak lawan transaksi",
      id: "Referensi bank",
      date: "Tanggal pembukuan",
      valueDate: "Tanggal valuta",
      amount: "Nominal yang dibukukan",
      currency: "Mata uang pembukuan",
      nativeAmount: "Nominal asli",
      nativeCurrency: "Mata uang asli",
      feeAmount: "Biaya terdokumentasi",
      feeCurrency: "Mata uang biaya",
      description: "Keterangan",
      counterparty: "Lawan transaksi",
      status: "Status",
    },
    formats: {
      normalized: "CSV standar",
      c24: "CSV C24",
      revolut: "CSV Revolut pribadi",
      revolutBusiness: "CSV Revolut Business",
      mapped: "CSV kustom",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "Rekening koran PDF",
    },
    pdfFile: "Rekening koran bank PDF",
    pdfSummary: "Hasil ekstraksi rekening koran PDF",
    pdfPages: "Halaman",
    pdfAccount: "Rekening pada dokumen",
    pdfRows: "Transaksi terekstrak",
    pdfReadyHint:
      "PDF dimuat. Tinjau halaman, saldo, dan transaksi yang diekstrak pada pratinjau sebelum mengimpor.",
  },
  tags: {
    bank: "bank",
    reconciliation: "rekonsiliasi",
  },
  fields: {
    exactAmount: "Nominal persis",
    status: "Status",
    company: "Perusahaan",
    account: "Rekening bank",
    csv: "Rekening koran",
    line: "Transaksi bank",
    transactionId: "ID transaksi",
    bookedDate: "Tanggal pembukuan",
    amount: "Nominal",
    currency: "Mata uang",
    journalLine: "Baris jurnal",
    entryNumber: "Entri jurnal",
    description: "Keterangan",
    journalDate: "Tanggal jurnal",
    confirm: "Konfirmasi pencocokan ini",
    confirmDescription: "Tidak ada yang disimpan sampai nilainya true.",
    imported: "Diimpor",
    skipped: "Duplikat dilewati",
    matchedAt: "Waktu pencocokan",
    page: "Halaman",
    pageSize: "Jumlah per halaman",
    visibleTotal: "Transaksi yang cocok",
    total: "Total",
  },
  ui: {
    exactMatch: "Cocok persis",
    csvFormat: "Pemisah kolom",
    commaFormat: "Koma",
    semicolonFormat: "Titik koma",
    sameDay: "Nominal dan tanggal sama",
    upload: "Pilih file rekening koran",
    pasteCsv: "Tempel teks rekening koran",
    supportedFormat: "Format yang didukung",
    mapping: "Petakan kolom",
    chooseColumn: "Pilih kolom CSV",
    preview: "Pratinjau (5 transaksi pertama)",
    matchRow: "Tetapkan",
    unmatched: "Belum cocok",
    matched: "Sudah cocok",
    allLines: "Semua",
    splitMatched: "Dibagi",
    selectAccount: "Buka rekening",
    csvHelp:
      "Pilih file ekspor bank atau petakan kolom CSV. Isi tanggal pembukuan dan nominal bertanda plus atau minus.",
    pdfHelp:
      "Impor PDF mendukung rekening koran multihalaman berlapisan teks dengan saldo awal dan akhir, periode, mata uang, serta baris transaksi bertanggal.",
    unsupported:
      "Gunakan CSV, CAMT.053 XML, teks MT940, atau rekening koran PDF berlapisan teks. PDF hasil pindai gambar dan spreadsheet tidak didukung.",
    chooseBankAccount: "Pilih rekening bank",
    chooseBankAccountHint:
      "Buka rekening untuk melihat transaksi yang belum dicocokkan.",
    chooseScope: "Pilih perusahaan dan rekening bank aktif.",
    chooseScopeHint:
      "Pilih perusahaan dan rekening bank di atas, atau hubungkan bank untuk mengimpor rekening koran.",
    chooseScopeHintImport:
      "Halaman ini menampilkan transaksi satu rekening bank agar bisa dicocokkan dengan faktur penjualan dan tagihan pemasok. Pilih rekening di atas, lalu impor rekening koran dari bank Anda: CSV, CAMT.053, MT940, atau PDF.",
    allMatchedTitle: "Semua transaksi sudah dicocokkan",
    allMatchedHint:
      "Semua transaksi yang diimpor ke rekening ini sudah direkonsiliasi. Pilih Semua untuk meninjau hasil pencocokan.",
    showAllLines: "Tampilkan semua transaksi",
    pickLineTitle: "Pilih transaksi bank untuk dicocokkan",
    pickLineHint:
      "Buka Transaksi bank, lalu pilih transaksi yang belum dicocokkan.",
    search: "Cari",
    searchPlaceholder: "Nama, catatan, referensi, atau nilai",
    noMatchedLines:
      "Belum ada transaksi yang dicocokkan pada rekening koran ini",
    noSearchResults: "Tidak ada transaksi yang cocok",
    downloadPage: "Unduh halaman ini sebagai CSV",
    clearSearch: "Hapus pencarian",
    noAccounts: "Belum ada rekening bank di pembukuan",
    noAccountsHint:
      "Siapkan pembukuan atau tambahkan rekening bank di sana sebelum mengimpor mutasi rekening.",
    openAccounting: "Buka Pembukuan",
    noTransactions: "Belum ada transaksi bank",
    empty: "Tidak ada transaksi yang belum dicocokkan",
    emptyHint: "Impor rekening koran untuk mulai mencocokkan transaksi.",
    review: "Tinjau pencocokan",
    noCandidates: "Tidak ada baris jurnal yang cocok",
    noCandidatesHint:
      "Periksa rekening bank, mata uang, dan nominal pada entri yang sudah dibukukan.",
    alreadyMatched: "Transaksi ini sudah dicocokkan.",
    importShort: "Impor",
    importAction: "Impor rekening koran",
    connectionsAction: "Bank terhubung",
    listAction: "Tampilkan transaksi bank",
    back: "Kembali",
    previous: "Sebelumnya",
    next: "Berikutnya",
    matchAction: "Cocokkan entri ini",
    confirmHint:
      "Sistem mencatat siapa yang mengonfirmasi pencocokan. Penautan ini tidak membuat pembukuan atau memindahkan dana.",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description:
        "Pilih perusahaan dan rekening bank aktif yang mengizinkan pembukuan dalam mata uang rekening.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Periksa koneksi, lalu coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk merekonsiliasi transaksi bank.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Peran Anda di perusahaan tidak memiliki izin untuk tindakan ini.",
    },
    notFound: {
      title: "Transaksi atau rekening bank tidak tersedia",
      description: "Periksa perusahaan dan rekening bank yang dipilih.",
    },
    server: {
      title: "Operasi bank gagal",
      description: "Coba lagi. Data tetap sama jika operasi gagal.",
    },
    unknown: {
      title: "Kesalahan tak terduga pada operasi bank",
      description: "Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda masih ada di formulir ini.",
    },
    conflict: {
      title: "Konflik rekonsiliasi bank",
      description: "Muat ulang rekening koran dan tinjau entri yang dipilih.",
    },
  },
  balances: {
    overview: "Rekening dan jumlah total",
    title: "Saldo rekening koran",
    ledgerComparison: "Perbandingan dengan buku besar",
    period: "Periode rekening koran",
    allImports: "Semua rekening koran",
    verified: "Saldo rekening koran telah diperiksa",
    unverifiedHint:
      "Impor ini tidak memiliki saldo awal dan akhir yang terverifikasi. Transaksinya tetap bisa dicocokkan.",
    bankOpening: "Saldo awal di bank",
    ledgerOpening: "Saldo awal di buku besar",
    openingDifference: "Selisih awal",
    bankClosing: "Saldo akhir di bank",
    ledgerClosing: "Saldo akhir di buku besar",
    closingDifference: "Selisih akhir",
    openingLedger: "Periksa jurnal sebelumnya",
    periodLedger: "Periksa jurnal periode ini",
    reviewUnmatched: "Periksa transaksi yang belum cocok",
    differenceHint:
      "Selisih dihitung dari saldo bank dikurangi saldo buku besar. Jika saldo awal berbeda, periksa jurnal sebelumnya.",
  },
  check: {
    balanceDetails:
      "Periksa tanggal dan mata uang pada rekening koran. Pemeriksaan saldo memerlukan hari pembukuan yang utuh.",
    balanceMismatch:
      "Saldo awal ditambah transaksi yang dibukukan tidak sama dengan saldo akhir. Periksa transaksi yang terlewat atau ganda pada rekening koran asli.",
    balanceOverlap:
      "Periode ini bertumpang tindih dengan rekening koran yang sudah diperiksa. Bandingkan tanggal, saldo, dan transaksi sebelum mengimpor ulang.",
    balanceContinuity:
      "Saldo akhir berbeda dari saldo awal rekening koran berikutnya. Periksa kedua rekening koran.",
    duplicateStatementLines:
      "Ada ID transaksi yang berulang. Periksa berkas sumber sebelum mengimpor.",
    pdfFormat: "Unggah file rekening koran bank PDF yang valid.",
    pdfSize:
      "Gunakan rekening koran PDF berukuran maksimal 4 MB dan 100 halaman.",
    pdfScanned:
      "PDF tidak dapat dibaca atau hasil pindai: diperlukan lapisan teks yang dapat dicari.",
    pdfIncompletePages:
      "Rekening koran PDF kehilangan satu atau beberapa halaman. Unggah dokumen multihalaman yang lengkap.",
    pdfUnsupportedLayout:
      "Saldo dan transaksi tidak dapat diekstrak dari tata letak PDF ini. Periksa saldo awal, saldo akhir, tanggal, dan nominal bertanda.",
    encoding: "Simpan file sebagai CSV berformat UTF-8.",
    mappingHeader:
      "Pilih pemisah dan beri nama setidaknya empat kolom pada baris tajuk.",
    mapping: "Pilih kolom CSV yang berbeda untuk setiap bidang wajib.",
    columns: "Kolom pada baris {{row}} harus sama dengan kolom di tajuk.",
    value: "Nilai {{field}} pada baris {{row}} tidak valid.",
    size: "Gunakan CSV berukuran maksimal 256 KB dengan paling banyak 1.000 baris data.",
    header:
      "Gunakan tajuk CSV persis seperti ini: transactionId,date,amount,currency.",
    empty: "Tambahkan setidaknya satu baris transaksi.",
    row: "Periksa ID transaksi, tanggal, nominal bertanda plus atau minus, dan mata uang pada baris {{row}}.",
    duplicate:
      "Baris {{row}} memakai kembali ID transaksi dengan data yang berbeda.",
    storedDuplicate:
      "ID transaksi ini sudah tercatat dengan data yang berbeda.",
    currency: "Semua baris harus menggunakan mata uang perusahaan.",
    journalTaken: "Baris jurnal yang dipilih sudah dicocokkan.",
    journalMatch:
      "Pilih baris jurnal yang sudah dibukukan dan belum dicocokkan, dengan rekening, nominal, dan mata uang yang sama.",
    confirmation:
      "Belum ada yang disimpan. Kirim panggilan yang sama lagi dengan confirm bernilai true.",
    splitTotalMismatch:
      "Jumlah semua alokasi harus sama persis dengan nominal transaksi bank.",
    discountAccount:
      "Akun {{code}} untuk potongan yang diterima dinonaktifkan. Aktifkan di bagan akun, lalu cocokkan baris ini lagi.",
    splitMissingRate:
      "Tidak ada kurs {{from}} ke {{to}} untuk {{date}}. Tambahkan di kurs mata uang, lalu bagi baris ini lagi.",
    splitTargetInvalid:
      "Pastikan setiap faktur, tagihan, atau akun pilihan milik perusahaan ini dan sesuai dengan arah transaksi.",
  },
  reconciliation: {
    statusTitle: "Status rekonsiliasi",
    accountsTitle: "Status rekening bank",
    unmatchedLines: "Belum cocok",
    matchedLines: "Sudah cocok",
    statementNet: "Nilai bersih rekening koran",
    ledgerBalance: "Saldo buku besar",
    difference: "Selisih",
  },
  autoMatch: {
    withDiscount: "Potongan {{amount}} dikurangkan",
    blocked: {
      discount:
        "Akun {{code}} untuk potongan yang diterima dinonaktifkan. Aktifkan di bagan akun, lalu terima pencocokannya.",
      fee: "Akun {{code}} untuk biaya bank dinonaktifkan. Aktifkan di bagan akun, lalu terima pencocokannya.",
      gain: "Akun {{code}} untuk laba selisih kurs dinonaktifkan. Aktifkan di bagan akun, lalu terima pencocokannya.",
      loss: "Akun {{code}} untuk rugi selisih kurs dinonaktifkan. Aktifkan di bagan akun, lalu terima pencocokannya.",
    },
    undoReason: "Saran yang diterima diurungkan",
    undoChanged:
      "Salah satu transaksi ini sudah berubah. Tidak ada yang diurungkan. Buka transaksi itu dan lepaskan kecocokannya di sana.",
    undone: "Diurungkan: {{count}}. Transaksi kembali terbuka.",
    undo: "Urungkan",
    title: "Pencocokan yang disarankan",
    description:
      "Transaksi bank yang jelas milik suatu faktur, tagihan, atau pembukuan. Periksa daftarnya, lalu terima sekaligus.",
    success: "Pencocokan otomatis selesai",
    action: "Cocokkan otomatis",
    dryRun: "Hanya pratinjau",
    previewAction: "Pratinjau pencocokan",
    applyAction: "Terapkan pencocokan",
    previewBanner: "Pratinjau menemukan {{count}} pasangan yang pasti.",
    appliedBanner: "{{count}} transaksi bank dicocokkan otomatis.",
    skippedHint:
      "{{count}} transaksi dengan lebih dari satu kemungkinan dilewati agar bisa ditinjau manual.",
    matchedCount: "Sudah cocok",
    invoiceMatches: "Faktur",
    billMatches: "Tagihan",
    journalMatches: "Baris jurnal",
    skippedAmbiguous: "Dilewati karena tidak pasti",
    items: "Transaksi yang cocok",
    targetType: "Jenis",
    targetLabel: "Dokumen atau entri yang cocok",
    basisLabel: "Dasar pencocokan",
    emptyTitle: "Tidak ada pasangan yang ditemukan otomatis",
    emptyHint:
      "Cocokkan transaksi terbuka secara manual, atau beri jarak hari lebih panjang antara faktur dan pembayaran di aturan pencocokan.",
    targets: {
      journal_line: "Baris jurnal",
      invoice: "Faktur",
      bill: "Tagihan",
    },
    basis: {
      reference: "Referensi sama",
      iban: "Nomor rekening bank yang sama",
      amount_date: "Jumlah sama, tanggal berdekatan",
      fx_tolerance: "Selisih kecil biaya atau kurs",
    },
  },
  split: {
    title: "Bagi pembayaran",
    description:
      "Satu pembayaran untuk beberapa faktur? Isi bagian mana untuk apa.",
    success: "Pembayaran sudah dicocokkan",
    openAction: "Bagi atau alokasikan",
    allocations: "Uang ini untuk apa?",
    count: "Alokasi",
    remaining: "Belum dibagi",
    selectTarget: "Pilih",
    nothingOpen: "Tidak ada yang terbuka",
    addRow: "Tambah faktur atau akun lain",
    removeRow: "Hapus",
    confirmAction: "Simpan pembagian",
    documentCandidates: "Faktur dan tagihan yang belum lunas",
    types: {
      journal_line: "Jurnal yang sudah ada",
      invoice: "Faktur pelanggan",
      bill: "Tagihan pemasok",
      account: "Akun",
    },
    missing: {
      target: "Pilih di setiap baris uang itu untuk apa.",
      amount: "Isi jumlah di setiap baris.",
      rest: "{{amount}} belum dibagi.",
      tooMuch: "Pembagian kelebihan {{amount}}.",
    },
  },
  import: {
    title: "Impor rekening koran",
    description: "Ambil transaksi satu rekening bank dari file.",
    success: "Rekening koran selesai diproses",
  },
  list: {
    title: "Transaksi bank",
    description:
      "Tinjau transaksi bank yang diimpor, lalu tautkan ke entri jurnal yang sudah dibukukan.",
    success: "Transaksi bank dimuat",
  },
  candidates: {
    title: "Cocokkan transaksi bank",
    description: "Konfirmasi saran atau bukukan transaksi dengan cara lain.",
    success: "Hasil pencocokan dimuat",
  },
  match: {
    title: "Konfirmasi pencocokan bank",
    description:
      "Tautkan transaksi bank ini ke entri jurnalnya yang sudah dibukukan.",
    success: "Transaksi bank sudah dicocokkan",
  },
  reconcile: {
    linkDocument: "Tautkan faktur",
    undoBooking: "Batalkan pencatatan",
    chooseDocument: "Pilih faktur atau bagi pembayaran",
    moreOptions: "Lainnya",
    others: "Tampilkan dokumen terbuka lain ({{count}})",
    progress: "{{done}} dari {{total}} cocok",
    list: "Kembali ke pembayaran yang belum ditangani",
    linkedEntry: "Jurnal terkait",
    moneyIn: "{{amount}} dari {{name}} cocok dengan {{target}}.",
    moneyOut: "{{amount}} ke {{name}} cocok dengan {{target}}.",
    linked: "Ditautkan ke {{target}}",
    booked: "Dicatat sebagai {{target}}",
    show: "Lihat",
    open: "Buka",
    openEntry: "Lihat catatan tersimpan",
    linkedTo: "Ditautkan ke catatan {{entry}}",
    undoHint:
      "Pembayaran ini perlu ditinjau lagi. Entri yang dibuat saat menyimpannya akan dibatalkan dengan tanggal hari ini.",
    undoReason: "Salah dicocokkan",
    undone: "Pembayaran ini kembali menunggu peninjauan.",
    linksOnly:
      "Jurnal ini sudah ada. Konfirmasi hanya menautkannya, tidak ada yang dibukukan dua kali.",
    undoOtherDate: "Batalkan dengan tanggal lain",
    nextLine: "Transaksi berikutnya",
    allDone: "Semua transaksi di akun ini sudah cocok.",
    splitWhy:
      "Ini tidak bisa dicocokkan dalam satu langkah. Saat dibagi, kecocokan ini sudah terisi; Anda menambahkan sisanya.",
    suggested: "Kemungkinan cocok",
    noSuggestionHint:
      "Belum ada catatan yang cocok dengan transaksi ini. Ini transaksi apa?",
    confirm: "Konfirmasi kecocokan",
    skip: "Lewati",
    otherwise: "Tanpa kuitansi atau faktur",
    backToList: "Kembali ke transaksi",
    undoing: "Membatalkan pencocokan…",
    chooseCategory: "Pilih tujuan pembayaran agar bisa dibukukan.",
    suggestedCategory:
      "Deskripsi pembayaran sesuai dengan kategori ini. Kamu bisa mengubahnya.",
    bookTo: "Pilih untuk apa",
    book: "Catat pembayaran",
    private: "Pribadi ({{account}})",
    createDrawing: "Uang pribadi? Buat akun untuk itu",
    ownerDrawings: "Prive pemilik",
    privateDescription: "Penggunaan pribadi",
    enterKey: "Enter",
    keys: "Tombol: Enter mengonfirmasi, panah mengganti kecocokan, P membukukan sebagai pribadi, S memecah, N melewati.",
    reasons: {
      amount: "Jumlah sama",
      date: "Tanggal dalam 3 hari",
      counterparty: "Pihak lawan cocok",
      reference: "Referensi di teks",
    },
  },
};
