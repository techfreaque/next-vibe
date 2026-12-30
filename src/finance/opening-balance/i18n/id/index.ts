import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Saldo awal",
  title: "Saldo awal",
  description:
    "Pindahkan saldo dan faktur belum lunas dari sistem lama. Satu jurnal pembuka pada tanggal mulai, faktur siap dibayar.",
  bank: {
    title: "Catat saldo awal bank",
    help: "Masukkan uang yang sudah kamu setorkan ke rekening usaha. Kalau kamu memindahkan pembukuan lama, gunakan impor lengkap.",
    account: "Rekening bank",
    funding: "Dari mana uangnya berasal?",
    fundingHelp:
      "Pilih apakah uang ini sudah kamu janjikan saat mendirikan usaha atau kamu setorkan sebagai tambahan.",
    foundingMoney: "Uang yang dijanjikan saat mendirikan usaha ({{account}})",
    additionalMoney: "Uang pribadi yang kamu tambahkan ({{account}})",
    ownerFunds: "Uang pribadi yang kamu setorkan ({{account}})",
    chooseFunding: "Pilih jenis setoran",
    chooseAccount: "Pilih rekening bank",
    amount: "Jumlah uang di bank",
    amountError: "Masukkan jumlah di atas nol, misalnya 125,50.",
    date: "Saldo per tanggal",
    dateError: "Masukkan tanggal saldo ini berlaku.",
    save: "Simpan saldo awal",
    saved: "Saldo bank tersimpan: {{amount}}",
    next: "Berikutnya, catat barang yang sudah ada, lalu buat faktur pertamamu.",
    stock: "Catat stok barang",
    loadError: "Rekening bank tidak dapat dimuat",
    retry: "Coba lagi",
    unavailable: "Rekening bank belum disiapkan",
    unavailableHint: "Siapkan pembukuan dulu, lalu catat jumlah uang di bank.",
    fullImport: "Impor saldo dan faktur yang belum dibayar",
  },
  previewTitle: "Periksa saldo awal",
  previewDescription:
    "Mencocokkan neraca saldo dan faktur belum lunas dengan bagan akun Anda. Tidak ada yang disimpan.",
  applyTitle: "Posting saldo awal",
  applyDescription:
    "Memposting jurnal pembuka sekaligus membuat faktur penjualan dan tagihan pembelian yang belum lunas.",
  reverseTitle: "Batalkan saldo awal",
  reverseDescription:
    "Membuat jurnal balik atas jurnal pembuka dan membatalkan faktur serta tagihan hasil impor. Hanya bisa selama belum ada pembayaran pada salah satunya.",
  company: "Perusahaan",
  goLiveDate: "Tanggal mulai",
  goLiveHelp:
    "Hari pertama pencatatan di sistem ini. Neraca saldo berisi saldo per akhir hari sebelumnya.",
  trialBalance: "Neraca saldo",
  trialBalanceHelp:
    "Satu baris per akun: accountCode, debit, credit. CSV dengan pemisah koma, titik koma atau tab, atau array JSON.",
  openItems: "Faktur dan tagihan belum lunas",
  openItemsHelp:
    "Faktur pelanggan dan tagihan pemasok yang belum dibayar per hari sebelum tanggal mulai. Kosongkan jika tidak ada.",
  acceptDifference: "Terima selisih rekonsiliasi",
  acceptDifferenceHelp:
    "Tetap posting walaupun total faktur belum lunas tidak sama dengan saldo piutang atau utang usaha.",
  differenceReason: "Alasan selisih",
  confirmed: "Saya sudah memeriksa pratinjau",
  confirm: "Posting saldo awal",
  check: "Periksa",
  cancel: "Batal",
  file: "Unggah file",
  editor: {
    manual: "Isi saldo",
    paste: "Tempel atau unggah file",
    help: "Isi saldo setiap akun pada hari sebelum mulai. Bank, piutang, dan aset lain biasanya di Debit; pinjaman, utang usaha, dan ekuitas di Kredit. Kedua kolom harus berjumlah sama.",
    account: "Akun",
    chooseAccount: "Pilih akun",
    noAccounts:
      "Belum ada akun yang bisa diposting. Siapkan bagan akun terlebih dahulu.",
    addRow: "Tambah akun",
    remove: "Hapus baris",
    balanced: "Debit dan kredit seimbang",
  },
  template: {
    title: "Format file",
    help: "Gunakan . atau , sebagai pemisah desimal, tanpa pemisah ribuan. Tanggal dalam format YYYY-MM-DD. Nama kolom tetap dalam bahasa Inggris.",
    trialBalance: "Unduh templat neraca saldo",
    openItems: "Unduh templat faktur belum lunas",
  },
  preview: {
    label: "Hasil pemeriksaan",
    ready: "Siap diposting",
    notReady: "Perbaiki masalah di bawah sebelum posting",
    alreadyApplied:
      "Impor yang sama persis sudah diposting. Posting ulang akan mengembalikan impor yang sudah ada.",
    accounts: "Akun",
    items: "Faktur belum lunas",
    totals: "Total",
    debit: "Debit",
    credit: "Kredit",
    difference: "Selisih",
    accountCode: "Akun",
    accountName: "Nama",
    type: "Jenis",
    partner: "Mitra",
    partnerMatched: "Cocok dengan kontak yang sudah ada",
    partnerNew: "Tidak ada kontak yang cocok: nama tetap tercantum di dokumen",
    documentNumber: "Nomor",
    issueDate: "Tanggal terbit",
    dueDate: "Jatuh tempo",
    openAmount: "Sisa",
    functionalAmount: "Dalam mata uang perusahaan",
    exchangeRate: "Kurs",
    receivable: "Piutang usaha",
    payable: "Utang usaha",
    ledger: "Neraca saldo",
    itemsTotal: "Faktur belum lunas",
    row: "Baris",
    importKey: "Kunci impor",
  },
  itemType: {
    INVOICE: "Faktur pelanggan",
    BILL: "Tagihan pemasok",
  },
  receipt: {
    label: "Saldo awal sudah diposting",
    help: "Jurnal pembuka sudah diposting. Faktur belum lunas bisa dibayar, dicocokkan dan diingatkan seperti dokumen lainnya.",
    entry: "Jurnal pembuka",
    invoices: "Faktur pelanggan",
    bills: "Tagihan pemasok",
    alreadyApplied: "Sudah diposting: ini impor yang sudah ada.",
  },
  imports: {
    label: "Impor",
    empty: "Belum ada saldo awal yang diposting untuk perusahaan ini.",
    goLive: "Tanggal mulai",
    entry: "Jurnal pembuka",
    reversal: "Jurnal balik",
    documents: "Dokumen",
    debitTotal: "Total debit",
    reason: "Selisih yang diterima",
  },
  status: {
    posted: "Diposting",
    reversed: "Dibatalkan",
  },
  result: {
    label: "Pembalikan",
    help: "Jurnal pembuka sudah dibalik dan dokumen hasil impor sudah dibatalkan. Anda bisa mengimpor lagi.",
    entry: "Jurnal balik",
    voidedInvoices: "Faktur dibatalkan",
    removedBills: "Tagihan dibatalkan",
  },
  importId: "Impor",
  reverseConfirm: "Batalkan impor ini",
  reverseWarning:
    "Tindakan ini membalik jurnal pembuka dan membatalkan semua faktur dan tagihan hasil impor.",
  issues: {
    amount:
      "Jumlah tidak valid. Isi angka nol atau lebih dengan paling banyak dua desimal.",
    unknownAccount: "Kode akun ini tidak ada di bagan akun.",
    notPostable:
      "Akun ini adalah akun induk atau akun nonaktif. Catat di akun yang bisa diposting.",
    emptyTrialBalance:
      "Neraca saldo harus berisi minimal dua akun yang bersaldo.",
    unbalanced: "Total debit dan total kredit tidak seimbang.",
    itemType: "Jenis harus INVOICE atau BILL.",
    itemFields: "Nama mitra dan nomor dokumen wajib diisi.",
    itemDate:
      "Tanggal terbit harus valid dan sebelum tanggal mulai. Jatuh tempo harus valid atau dikosongkan.",
    itemCurrency: "Mata uang ini tidak didukung.",
    itemRate:
      "Tidak ada kurs untuk mata uang ini pada hari sebelum tanggal mulai. Tambahkan kolom exchangeRate.",
    itemDuplicate: "Dokumen yang sama muncul dua kali dalam file.",
    itemAccount:
      "accountCode bukan akun piutang (faktur) atau akun utang (tagihan) yang bisa dibukukan.",
    itemAccountRequired:
      "Neraca saldo mencatat piutang atau utang di lebih dari satu akun. Tambahkan kolom accountCode dan isi akun untuk setiap pos.",
    itemExists: "Dokumen dengan nomor ini sudah ada di perusahaan.",
    receivableMismatch:
      "Total faktur pelanggan belum lunas tidak sama dengan saldo piutang usaha di neraca saldo.",
    payableMismatch:
      "Total tagihan pemasok belum lunas tidak sama dengan saldo utang usaha di neraca saldo.",
    reasonRequired: "Isi alasan jika Anda menerima selisih.",
    noReceivableAccount:
      "Bagan akun tidak memiliki akun piutang usaha yang bisa diposting.",
    noPayableAccount:
      "Bagan akun tidak memiliki akun utang usaha yang bisa diposting.",
    noOpenPeriod:
      "Tidak ada periode akuntansi yang terbuka pada tanggal mulai. Buka periode terlebih dahulu.",
    alreadyImported:
      "Saldo awal perusahaan ini sudah diposting. Batalkan impor tersebut terlebih dahulu.",
  },
  errors: {
    validation: "Periksa kolom yang ditandai.",
    format: "Tabel tidak dapat dibaca. Periksa baris judul dan pemisahnya.",
    forbidden:
      "Hanya pemilik, admin dan akuntan perusahaan ini yang bisa memposting saldo awal.",
    notFound: "Impor saldo awal ini tidak ditemukan.",
    conflict: "Saldo awal sudah berubah sementara itu. Periksa lagi.",
    server: "Saldo awal tidak dapat diproses. Coba lagi.",
    confirm: "Pastikan Anda sudah memeriksa pratinjau.",
    notReady: "Impor masih bermasalah. Periksa lagi dan perbaiki.",
    posting:
      "Jurnal tidak dapat diposting. Periksa akun dan periode akuntansinya.",
    alreadyReversed: "Impor ini sudah dibatalkan.",
    hasPayments:
      "Setidaknya satu dokumen hasil impor sudah memiliki pembayaran atau kredit. Batalkan itu terlebih dahulu.",
    unsaved: "Ada perubahan yang belum disimpan.",
  },
};
