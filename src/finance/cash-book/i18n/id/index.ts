import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Buku kas",
  description: "Uang tunai di kas, dengan setiap uang masuk dan keluar.",
  company: "Perusahaan",
  desk: "Nama singkat kas",
  deskHelp:
    "Gunakan hingga 24 huruf, angka, atau tanda hubung. Setiap kas memiliki seri nomor tersendiri untuk tiap mata uang.",
  desks: "Daftar kas",
  currency: "Mata uang kas",
  account: "Kode akun buku besar",
  cashAccount: "Akun kas",
  counterAccount: "Dibukukan ke",
  openedOn: "Tanggal pembukaan",
  openingAmount: "Saldo awal",
  balance: "Uang tunai tersedia",
  balanceAfter: "Saldo setelah pencatatan",
  vouchers: "Bukti kas",
  voucher: "Bukti kas",
  page: "Halaman",
  previous: "Halaman sebelumnya",
  next: "Halaman berikutnya",
  number: "Nomor bukti kas",
  date: "Tanggal",
  recordedAt: "Waktu pencatatan (UTC)",
  amount: "Jumlah",
  reason: "Untuk apa",
  counterparty: "Dari siapa atau kepada siapa",
  evidence: "Nomor bukti",
  evidenceHelp:
    "Saat membuka kas, isi referensi penghitungan uang tunai. Untuk tiap pembayaran, masukkan referensi bukti yang berbeda.",
  accountant: "Akuntan eksternal yang menyetujui pembukaan",
  acceptedOn: "Tanggal persetujuan",
  acceptance: "Referensi persetujuan eksternal",
  acceptanceTitle: "Persetujuan akuntan eksternal",
  relationship: "Kontrak atau pesanan",
  relationshipHelp:
    "Gunakan referensi yang sama untuk semua cicilan dari kontrak atau kewajiban yang sama, meskipun kas atau mata uangnya berbeda.",
  relationshipTotal: "Jumlah total yang disepakati (EUR)",
  relationshipTotalHelp:
    "Masukkan seluruh jumlah terutang, termasuk cicilan dan jumlah yang diproses di luar buku kas ini.",
  statutoryAmount: "Jumlah yang diperhitungkan dalam batas (EUR)",
  statutoryRule: "Aturan batas pembayaran tunai",
  statutoryRateDate: "Tanggal kurs resmi",
  statutoryQuote: "Satuan mata uang kas per EUR",
  document: "Nomor faktur",
  documentHelp:
    "Untuk kas masuk, masukkan nomor faktur pelanggan. Untuk kas keluar, masukkan nomor tagihan pemasok. Jika tidak ada tagihan, biarkan kosong.",
  fiscalReceipt: "ID struk fiskal eksternal",
  fiscalHelp:
    "Masukkan ID struk fiskal yang sudah diterbitkan. Wajib untuk penerimaan pembayaran faktur dan penerimaan yang dibukukan ke akun pendapatan.",
  journal: "Entri jurnal",
  postedBy: "Dicatat oleh",
  record: "Catat transaksi kas",
  recordDescription: "Catat uang tunai yang diterima atau dibayar.",
  openHelp:
    "Masukkan jumlah uang tunai yang dihitung pada awal hari yang dipilih. Jumlah harus sesuai dengan saldo sebelumnya di akun khusus kas tersebut. Masukkan nol jika kas kosong.",
  confirm:
    "Saya telah memeriksa hasil penghitungan uang tunai dan mencatat persetujuan akuntan eksternal.",
  confirmVoucher:
    "Saya telah memeriksa bukti dan jumlah penuh perjanjian. Pembayaran dan transaksinya berlangsung di Slowakia. Jika diwajibkan, struk fiskal sudah diterbitkan.",
  saved: "Transaksi kas tersimpan",
  replayed: "Sudah dicatat",
  emptyDesks: "Belum ada kas",
  emptyVouchers: "Kas ini belum memiliki bukti transaksi",
  chooseAccount: "Pilih akun",
  review: "Periksa bukti kas",
  submit: "Konfirmasi dan catat",
  actions: {
    open: "Buka kas",
    in: "Kas masuk",
    out: "Kas keluar",
  },
  errors: {
    unauthorized: "Masuk untuk membuka buku kas.",
    validation:
      "Periksa tanggal, mata uang, jumlah, dan bukti yang diwajibkan.",
    forbidden:
      "Buku kas hanya dapat diakses oleh pemilik, administrator, atau akuntan aktif di perusahaan ini.",
    server: "Transaksi kas tidak dapat diselesaikan.",
    unknown: "Buku kas mengembalikan hasil yang tidak terduga.",
    conflict: "Transaksi kas bertentangan dengan catatan yang sudah ada.",
    network: "Koneksi gagal. Coba lagi dengan referensi bukti yang sama.",
    notFound: "Kas untuk perusahaan dan mata uang ini tidak ditemukan.",
    unsaved: "Ada perubahan transaksi kas yang belum disimpan.",
    duplicate: "Referensi atau kas ini sudah dicatat dengan rincian berbeda.",
    chronology:
      "Gunakan tanggal pembukaan, tanggal bukti terakhir, atau tanggal yang lebih baru.",
    period:
      "Buka periode akuntansi untuk tanggal tersebut sebelum mencatat transaksi.",
    balance: "Pembayaran akan membuat saldo kas menjadi negatif.",
    account:
      "Pilih akun aktif perusahaan dengan jenis yang sesuai dan dapat digunakan untuk penjurnalan.",
    accountInUse: "Akun ini sudah terhubung ke kas lain. Pilih akun khusus.",
    carry:
      "Hasil penghitungan harus sesuai dengan saldo sebelum pembukaan. Selesaikan dulu entri sejak tanggal pembukaan dan entri dalam mata uang lain.",
    acceptance:
      "Catat nama akuntan eksternal, tanggal persetujuan, dan referensi buktinya.",
    rule: "Aturan terverifikasi atau kurs resmi untuk pembayaran ini tidak tersedia. Penjurnalan diblokir.",
    limit:
      "Nilai kontrak atau jumlah pembayaran melebihi batas, atau total yang dilaporkan telah berubah.",
    document:
      "Periksa nomor faktur, mata uang, saldo, dan akun kontrol. Dalam mata uang fungsional, pelanggan dapat membayar sebagian dan tagihan pemasok harus dibayar penuh.",
    fiscal:
      "Masukkan ID struk fiskal yang telah diterbitkan untuk pembayaran ini sebelum mencatatnya.",
    posting:
      "Entri jurnal tidak dapat dibukukan. Periksa akun, periode, dan kurs.",
  },
  emptyDesksHint:
    "Hitung uang tunai lalu buka kas dengan jumlah itu. Setelah itu catat setiap pembayaran di sini.",
  whichDesk: "Kas",
  payment: "Pembayaran",
  openingSection: "Kas",
  moreSection: "Terkait faktur atau tagihan",
  wholeAmount: "Ini jumlah penuh transaksi, bukan cicilan",
  wholeHint:
    "Batas tunai menghitung semua yang disepakati dengan pihak yang sama, juga yang dibayar dengan cara lain.",
};
