import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  saleType: "Penjualan",
  feeType: "Biaya pemrosesan",
  refundType: "Pengembalian dana",
  chargebackType: "Pembalikan pembayaran",

  title: "Akuntansi pemrosesan pembayaran",
  review: "Tinjau atau bukukan pembayaran terverifikasi",
  configure: "Atur penawaran katalog",
  company: "Perusahaan",
  product: "Produk katalog",
  providerStripe: "Stripe",
  providerNow: "NOWPayments",
  providerWhop: "Whop",
  currencyEur: "EUR",
  currencyUsd: "USD",
  currencyPln: "PLN",
  currencyGbp: "GBP",
  provider: "Penyedia",
  merchant: "Identitas merchant terverifikasi",
  offer: "ID penawaran atau harga dari penyedia",
  currency: "Mata uang",
  recognition: "Pengakuan pendapatan",
  immediate: "Akui saat penjualan",
  deferred: "Catat sebagai liabilitas terlebih dahulu",
  receivable: "Akun piutang",
  clearing: "Akun kliring pemroses pembayaran",
  consideration: "Akun pendapatan atau liabilitas",
  vat: "Akun PPN keluaran",
  expense: "Akun beban biaya pemrosesan",
  zeroTax: "Bukukan penjualan tanpa rincian PPN dengan tarif PPN 0 %",
  ids: "ID bukti terverifikasi",
  dryRun: "Pratinjau saja",
  submit: "Jalankan",
  findEvidence: "Cari bukti transaksi",
  evidencePage: "Halaman bukti transaksi",
  moreEvidence: "Halaman berikutnya",
  previousEvidence: "Halaman sebelumnya",
  evidencePageNumber: "Halaman {{page}}",
  evidenceEmpty:
    "Tautkan penawaran ke perusahaan ini agar pembayaran terverifikasi muncul di sini.",
  evidenceSearchEmpty: "Periksa referensi atau hapus pencarian.",
  clearEvidenceSearch: "Hapus pencarian",
  searchReference: "Cari berdasarkan referensi pembayaran",
  salesOnly: "Hanya penjualan",
  selectEvidence: "Pilih bukti pembayaran",
  selectedEvidence: "Pembayaran terpilih {{number}}",
  removeEvidence: "Hapus dari pilihan",
  openEvidence: "Buka bukti pembayaran terverifikasi",
  sources: "Bukti terverifikasi",
  gross: "Jumlah bruto",
  tax: "Jumlah pajak",
  fee: "Biaya penyedia",
  receipt: "Referensi faktur dan jurnal",
  posted: "Sudah dibukukan",
  ready: "Siap dibukukan",
  saved: "Penawaran ditautkan",
  alreadyPosted: "Sudah dibukukan sebelumnya",
  forbidden: "Anda tidak punya izin untuk mengakses perusahaan ini.",
  missingEvidence: "Bukti terverifikasi tidak tersedia.",
  missingMapping: "Atur penawaran merchant dan produk katalog yang sesuai.",
  unsupportedCurrency:
    "Periksa mata uang, lalu rekonsiliasi konversinya secara terpisah.",
  unmatchedTransaction:
    "Tautkan ke pembayaran lokal yang terverifikasi sebelum membukukan.",
  unverifiedTax:
    "Dapatkan rincian pajak yang terverifikasi atau tetapkan tarif 0% pada penawaran yang memenuhi syarat.",
  invalidAccounts:
    "Pastikan akun perusahaan aktif dan sesuai dengan fungsinya.",
  periodMissing:
    "Tidak ada periode akuntansi untuk tanggal ini. Buka periodenya dulu.",
  periodClosed:
    "Buka periode akuntansi atau rekonsiliasi tanggal pada sumber transaksi.",
  unverifiedRefundAllocation:
    "Dapatkan alokasi pengembalian dana yang terverifikasi atau cocokkan pengembalian dana dengan penjualan awal.",
  creditsGranted: "Kredit diberikan",
  creditsConsumed: "Kredit terpakai",
  deferredRefundNeedsReview:
    "Periksa berapa banyak layanan atau paket kredit awal yang telah dipakai. Rekonsiliasi pengembalian dana dengan sisa liabilitas dan pendapatan yang sudah diakui.",
  feeBillLinked: "Tagihan pemasok ditautkan",
  openFeeEntry: "Rekonsiliasi faktur biaya",
  openJournal: "Buka entri jurnal",
  openInvoice: "Buka faktur",
  openFeeBill: "Buka tagihan pemasok",
  feeNeedsBill:
    "Catat faktur biaya penyedia lewat tagihan pemasok. Verifikasi pajaknya sebelum membukukan.",
  taxRegimeConflict:
    "Sumber transaksi memungut PPN saat perusahaan dibebaskan dari PPN. Rekonsiliasi sumber tersebut.",
  inconsistentEvidence:
    "Rincian pada bukti tidak cocok dengan pembayaran lokal.",
  postingFailed: "Entri gagal dibukukan. Periksa sumbernya, lalu coba lagi.",
  missingProduct:
    "Pilih produk aktif dari katalog perusahaan yang memiliki SKU dan tarif pajak yang benar.",
  conflict: "Penawaran merchant ini sudah ditautkan.",
  empty: "Tidak ditemukan bukti terverifikasi yang sesuai.",
  intro:
    "Tautkan produk katalog ke penawaran merchant terverifikasi, lalu lihat pratinjau bukti penjualannya.",
  stripeTest: "Merchant uji Stripe",
  stripeLive: "Merchant produksi Stripe",
  nowMerchant: "Merchant NOWPayments",
  listError: "Gagal memuat bukti akuntansi",
  detail: "Periksa perusahaan dan data yang dimasukkan, lalu coba lagi.",
  recognizedRevenue: "Pendapatan yang diakui",
  remainingLiability: "Sisa liabilitas",
  recognitionTitle: "Akui pendapatan dari pembayaran di muka",
  recognitionDescription:
    "Tambahkan kebijakan pengakuan pendapatan dengan tanggal berlaku untuk penawaran ini. Kosongkan kolom kebijakan untuk melihat pratinjau pemakaian kredit terverifikasi.",
  recognitionFrom: "Tanggal mulai berlaku kebijakan (YYYY-MM-DD)",
  recognitionAccount: "Akun untuk pendapatan yang diakui",
  recognitionServicePeriods:
    "Akui pendapatan atas periode layanan langganan terverifikasi",
  recognitionExpiry:
    "Akui pendapatan atas kredit kedaluwarsa yang memenuhi syarat",
  recognitionEntries: "Mutasi buku besar kredit",
  recognitionPreview: "Pratinjau pengakuan pendapatan siap",
  recognitionPosted: "Pendapatan dibukukan",
  recognitionCurrent: "Tidak ada mutasi baru yang memenuhi syarat",
  recognitionPolicySaved: "Kebijakan pengakuan pendapatan tersimpan",
  recognitionPolicyConflict:
    "Tanggal ini bertumpang tindih dengan kebijakan yang sudah ada atau alokasi yang sudah dibukukan.",
  recognitionPolicyMissing:
    "Tambahkan kebijakan yang berlaku pada tanggal mutasi.",
  recognitionEvidenceMissing:
    "Periksa penjualan awal, bukti pembayaran, dan mutasi kredit.",
  recognitionExpiryReview:
    "Verifikasi kedaluwarsa dan kebijakan yang berlaku untuk kredit yang tidak terpakai.",
  recognitionServiceConflict:
    "Pemroses pembayaran mengirim tanggal layanan atau jumlah yang tidak cocok. Verifikasi faktur asli sebelum mengakui pendapatan.",
  recognitionSubscriptionReview:
    "Pendapatan langganan memerlukan alokasi periode layanan yang terverifikasi.",
  recognitionInvalidAccounts:
    "Pilih akun liabilitas dan pendapatan yang aktif untuk perusahaan ini.",
  recognitionPeriodClosed: "Buka periode akuntansi untuk mutasi ini.",
  recognitionForbidden:
    "Anda tidak punya izin untuk mengakui pendapatan perusahaan ini.",
  recognitionFailed:
    "Gagal mengakui pendapatan. Periksa sumbernya, lalu coba lagi.",
  chooseProvider: "Pilih penyedia",
  chooseCurrency: "Pilih mata uang",
  chooseRecognition: "Pilih waktu pengakuan pendapatan",
  noVatAccount:
    "Tambahkan akun PPN keluaran yang aktif ke bagan akun perusahaan agar dapat dipilih di sini.",
  saveOffer: "Simpan penawaran",
  sectionOffer: "Penawaran",
  sectionBooks: "Pembukuan",
  sectionTax: "Pajak",
  chooseAccount: "Pilih akun",
  chooseProduct: "Pilih produk",
  chooseCompanyFirst: "Pilih perusahaan dulu",
  noMatchingAccount: "Tidak ada akun yang cocok di bagan akun perusahaan ini.",
  noMatchingProduct: "Hanya produk aktif dengan SKU yang muncul di sini.",
  productHint:
    "Produk yang dijual lewat penawaran ini. SKU-nya harus cocok dengan penawaran di sistem pemroses pembayaran.",
  receivableHint:
    "Saldo piutang pelanggan hingga pemroses menyelesaikan pembayaran.",
  clearingHint:
    "Menampung dana yang sudah diterima pemroses dan belum dicairkan.",
  considerationHint:
    "Catat sebagai pendapatan jika diakui saat penjualan, atau sebagai liabilitas jika pengakuannya ditunda.",
  vatHint: "Opsional. Diperlukan jika penyedia melaporkan PPN.",
  expenseHint: "Opsional. Digunakan untuk membukukan biaya pemrosesan.",
  merchantHelp: "ID merchant atau akun dari dasbor penyedia.",
  merchantPlaceholder: "acct_1Nxxxxxxxx",
  offerHelp: "ID harga atau produk untuk penawaran ini di sistem penyedia.",
  offerPlaceholder: "price_1Pxxxxxxxx",
  zeroTaxHelp:
    "Hanya untuk produk bertarif pajak 0%. Jika opsi ini tidak diaktifkan, penjualan perlu ditinjau sampai penyedia mengirim jumlah PPN terverifikasi.",
};
