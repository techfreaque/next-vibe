import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (konsumen dan bisnis)",
      b2b: "B2B (khusus bisnis)",
    },
    mandateStatus: {
      active: "Aktif",
      revoked: "Dicabut",
      expired: "Kedaluwarsa",
    },
    sequence: {
      first: "Penarikan pertama",
      recurring: "Berulang",
    },
    itemStatus: {
      submitted: "Menunggu uang masuk",
      returned: "Dikembalikan",
    },
    mandateAction: {
      save: "Simpan mandat",
      revoke: "Cabut mandat",
    },
    skip: {
      noMandate: "Tidak ada mandat aktif",
      mandateExpired: "Mandat kedaluwarsa: 36 bulan tidak dipakai",
      notEur: "Bukan dalam euro",
      preNotification:
        "Faktur terlalu baru: pelanggan harus diberi tahu tepat waktu",
      alreadySubmitted: "Sudah masuk penarikan",
      nothingOpen: "Tidak ada tagihan terbuka",
    },
  },
  tags: {
    directDebit: "debit langsung",
    sepa: "SEPA",
  },
  overview: {
    title: "Debit langsung",
    titleShort: "Debit langsung",
    description:
      "Tarik pembayaran faktur terbuka dari pelanggan yang sudah menandatangani mandat SEPA. Buat file penarikan di sini lalu unggah ke bank Anda. Uangnya dijurnal saat baris mutasi rekening dicocokkan.",
    success: "Debit langsung dimuat",
    addMandate: "Tambah mandat",
    notAvailableTitle: "Debit langsung tidak tersedia",
    setupTitle: "Pengaturan belum lengkap",
    setupMessage:
      "Bank hanya menerima file penarikan yang memuat ID kreditur dan rekening bank Anda.",
    rules:
      "Beri tahu pelanggan {{notice}} hari sebelumnya. Bank perlu file lebih awal, dalam hari kerja: {{lead}}. Mandat kedaluwarsa setelah {{months}} bulan tidak dipakai.",
    markReturned: "Tandai dikembalikan",
    enterCreditorId: "Isi ID kreditur",
    enterIban: "Tambahkan rekening bank",
    empty: "Belum ada file penarikan",
    emptyHint:
      "Pelanggan menandatangani mandat, Anda memasukkannya di sini. Setelah itu satu file menarik semua fakturnya yang jatuh tempo.",
    readyFor: "Siap ditarik pada {{date}}",
    nothingReady: "Belum ada",
    setupOthers:
      "ID kreditur atau rekening bank belum ada. Pemilik atau admin perusahaan bisa mengisinya.",
  },
  mandate: {
    title: "Mandat SEPA",
    titleShort: "Mandat",
    description:
      "Izin tertulis dari pelanggan untuk menarik dana dari rekeningnya. Simpan formulir yang sudah ditandatangani: bank bisa memintanya.",
    success: "Mandat disimpan",
    submit: "Simpan mandat",
    revokeTitle: "Cabut mandat",
    revokeDescription:
      "Tidak ada lagi penarikan dengan mandat ini. Faktur terbuka tetap terbuka.",
    revokeSubmit: "Cabut",
    errors: {
      notFound: "Mandat ini tidak ada.",
      pickMandate: "Pilih mandat yang akan dicabut.",
      notActive: "Mandat ini sudah tidak aktif.",
      pickCustomer: "Pilih pelanggan yang menandatangani mandat.",
      customerNotFound: "Pelanggan ini tidak ada di perusahaan.",
      badIban: "IBAN kosong atau salah. Isi di sini atau di kontak pelanggan.",
      badBic: "BIC tidak valid. Kosongkan saja kalau tidak tahu.",
      signedInFuture: "Tanggal tanda tangan tidak boleh di masa depan.",
      referenceTaken:
        "Referensi mandat {{reference}} sudah dipakai. Setiap mandat perlu referensinya sendiri.",
      alreadyActive:
        "Pelanggan ini sudah punya mandat aktif untuk skema ini. Ubah atau cabut mandat itu.",
    },
    more: "Referensi, pemilik rekening, dan catatan",
    loaded: "Mandat dimuat",
    recordDescription:
      "Satu mandat dengan data rekening, status, dan semua penarikannya.",
    change: "Ubah",
    changeTitle: "Ubah mandat",
    signAgain: "Tambah mandat baru",
    lapsedTitle: "Mandat ini sudah kedaluwarsa",
    lapsedHint:
      "Sudah terlalu lama tidak dipakai. Minta pelanggan menandatangani yang baru.",
    revokedOn: "Dicabut pada {{date}}",
    nothingCollected: "Belum ada penarikan",
    nothingCollectedHint:
      "Faktur pelanggan yang jatuh tempo masuk ke file penarikan berikutnya.",
  },
  settings: {
    title: "ID kreditur SEPA",
    titleShort: "ID kreditur",
    description:
      "ID kreditur dari bank sentral atau kantor pajak. ID ini masuk ke setiap file penarikan.",
    success: "Disimpan",
    submit: "Simpan",
    ibanFrom: "Dana masuk ke {{iban}} dari pengaturan pembayaran.",
    noIban:
      "Perusahaan belum punya IBAN. Tambahkan di pengaturan pembayaran, lalu buat file penarikan.",
    errors: {
      badCreditorId:
        "ID kreditur ini tidak valid. Diawali kode negara dan dua digit pemeriksa, misalnya DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "File penarikan",
    titleShort: "Penarikan",
    description:
      "Mengambil semua faktur terbuka milik pelanggan dengan mandat aktif yang jatuh tempo sampai tanggal penarikan. Periksa pratinjau dulu, lalu matikan pratinjau untuk membuat file.",
    success: "Selesai",
    submit: "Hitung",
    download: "Unduh file",
    copy: "Salin XML",
    copied: "Tersalin",
    copyFailed: "Gagal menyalin",
    created: "Penarikan {{number}} dibuat",
    previewTitle: "Pratinjau: file belum dibuat",
    summary: "Faktur: {{count}} · {{total}}",
    errors: {
      tooEarly:
        "Bank perlu file ini lebih awal. Tanggal penarikan paling cepat adalah {{date}}.",
      noCreditorId: "Isi dulu ID kreditur SEPA Anda.",
      noCompanyIban:
        "IBAN atau BIC perusahaan di pengaturan pembayaran kosong atau salah.",
      nothingToCollect: "Tidak ada yang bisa ditarik pada {{date}}.",
      notFound: "File penarikan ini tidak ada.",
    },
    create: "Buat file penarikan",
    uploadHint:
      "Unduh lalu unggah di perbankan online Anda. Sebelum itu tidak ada uang yang berpindah.",
    nothing: "Tidak ada faktur yang bisa ditarik pada hari ini",
    nothingHint:
      "Pelanggan perlu mandat aktif dan faktur harus sudah jatuh tempo pada tanggal penarikan.",
    leftOut: "Tidak disertakan: {{count}}",
    intro:
      "Pilih hari dan fakturnya. File dikirim ke bank Anda, yang menarik uang dari rekening pelanggan.",
    loaded: "File penarikan dimuat",
    recordDescription:
      "Satu file penarikan beserta fakturnya. Unduh untuk bank dan catat pengembaliannya.",
    uploadTitle: "File ini untuk bank Anda",
    moneyReceived: "Uang diterima",
  },
  returned: {
    title: "Debit langsung dikembalikan",
    titleShort: "Pengembalian",
    description:
      "Bank mengembalikan sebuah penarikan. Pilih alasannya dari mutasi rekening.",
    success: "Pengembalian dicatat",
    submit: "Catat pengembalian",
    done: "Pengembalian untuk {{invoice}} dicatat",
    mandateRevoked:
      "Mandat sudah dicabut: minta data rekening baru ke pelanggan.",
    invoiceOpenAgain: "Faktur ini bisa masuk ke penarikan berikutnya.",
    revokeReason: "Dikembalikan oleh bank ({{code}})",
    errors: {
      notFound: "Baris penarikan ini tidak ada.",
      alreadyReturned: "Penarikan ini sudah ditandai dikembalikan.",
    },
    question: "Apa kata bank?",
    endsMandate:
      "Alasan ini mengakhiri mandat. Pelanggan harus menandatangani yang baru.",
    pickTitle: "Faktur mana yang dikembalikan?",
    pickHint:
      "Buka file penarikan lalu tekan “Tandai dikembalikan” di sebelah fakturnya.",
    stillPaid:
      "Faktur masih tercatat lunas. Batalkan pembayarannya di sana, lalu bisa ditarik lagi.",
    reasons: {
      am04: "Saldo tidak cukup",
      md06: "Pelanggan minta uangnya kembali",
      ms02: "Pelanggan menolak",
      ac04: "Rekening ditutup",
      md01: "Tidak ada mandat yang sah",
      ac01: "IBAN salah",
      ac06: "Rekening diblokir",
      ac13: "Rekening pribadi, tidak boleh untuk B2B",
      md07: "Pemilik rekening meninggal",
      ms03: "Bank tidak memberi alasan",
      sl01: "Bank pelanggan memblokir penarikan Anda",
    },
  },
  fields: {
    companyId: "Perusahaan",
    collectionDate: "Tanggal penarikan",
    collectionDateHint:
      "Hari dana ditarik (YYYY-MM-DD). Kosong berarti hari paling cepat.",
    datePlaceholder: "2026-12-31",
    rules: "Aturan",
    creditorId: "ID kreditur",
    creditorIdHint:
      "Kode negara, digit pemeriksa, kode bisnis, dan ID nasional.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Masuk ke",
    candidates: "Faktur untuk tanggal ini",
    collections: "File penarikan",
    items: "Faktur yang ditarik",
    action: "Tindakan",
    mandateId: "Mandat",
    mandateIdHint: "Kosong berarti membuat mandat baru.",
    partnerId: "Pelanggan",
    partnerIdHint: "Kontak yang menandatangani mandat.",
    scheme: "Skema",
    schemeHint:
      "CORE berlaku untuk semua. B2B khusus bisnis, tanpa hak pengembalian dana.",
    reference: "Referensi mandat",
    referenceHint:
      "Tercetak di formulir yang ditandatangani. Kosong berarti dibuatkan.",
    signedOn: "Ditandatangani pada",
    signedOnHint:
      "Tanggal di formulir yang ditandatangani (YYYY-MM-DD). Kosong berarti hari ini.",
    iban: "IBAN",
    ibanHint: "Kosong berarti IBAN diambil dari kontak pelanggan.",
    bic: "BIC",
    debtorName: "Pemilik rekening",
    debtorNameHint: "Kosong berarti nama pelanggan.",
    revokeReason: "Alasan",
    note: "Catatan",
    mandate: "Mandat",
    excludeInvoices: "Kecualikan",
    excludeInvoicesHint:
      "Nomor faktur yang dikecualikan, pisahkan dengan koma.",
    preview: "Pratinjau saja",
    previewHint: "Menampilkan faktur tanpa membuat file.",
    collectionNumber: "Penarikan",
    total: "Total",
    itemCount: "Faktur",
    included: "Masuk file",
    skipped: "Dikecualikan",
    fileName: "File",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Baris penarikan",
    itemIdHint: "Faktur yang sudah ditarik lalu dikembalikan bank.",
    reasonCode: "Kode alasan",
    reasonCodeHint: "Empat karakter dari mutasi rekening, jika alasannya lain.",
    reasonCodePlaceholder: "AM04",
    status: "Status",
    invoiceNumber: "Faktur",
    dueDate: "Jatuh tempo",
    amount: "Jumlah",
    mandateRevoked: "Mandat dicabut",
    lastCollection: "Penarikan terakhir",
    sequence: "Jenis penarikan",
    createdAt: "Dibuat pada",
    currency: "Mata uang",
    returnedCount: "Dikembalikan",
    revokedOn: "Dicabut pada",
    withReturns: "Ada pengembalian",
    withReturnsHint: "Hanya file yang sebagian penarikannya dikembalikan bank.",
    collectionIdHint: "File penarikan yang memuat faktur ini.",
    invoicePaid: "Faktur lunas",
  },
  errors: {
    validation: {
      title: "Periksa isian Anda",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk debit langsung, Anda perlu hak akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan ini tidak ada.",
    },
    server: {
      title: "Terjadi kesalahan",
      description: "Tidak ada yang tersimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description: "Datanya sudah berubah. Muat ulang dan coba lagi.",
    },
    notAvailable:
      "Debit langsung SEPA tidak tersedia untuk perusahaan di {{country}}. Perlu perusahaan di negara SEPA dan faktur dalam euro.",
    noCountry:
      "Negara perusahaan ini belum diisi. Isi di data perusahaan: debit langsung berlaku di semua negara SEPA.",
  },
  mandates: {
    title: "Mandat",
    description:
      "Pelanggan yang mengizinkan Anda menarik dana dari rekeningnya, dan apakah izinnya masih berlaku.",
    success: "Mandat dimuat",
    empty: "Belum ada mandat",
    emptyHint:
      "Minta pelanggan menandatangani formulir mandat, lalu isi tanggal dan IBAN di sini.",
  },
};
