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
  accountant: "Diperiksa oleh",
  acceptedOn: "Tanggal pemeriksaan",
  acceptance: "Bukti, misalnya lembar bertanda tangan",
  acceptanceTitle: "Orang lain memeriksa penghitungan",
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
  confirm: "Saya sudah menghitung uang tunainya dan jumlahnya cocok.",
  confirmVoucher: "Buktinya ada dan jumlahnya benar.",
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
      "Isi siapa yang memeriksa penghitungan, kapan, dan apa buktinya. Atau kosongkan ketiganya.",
    rule: "Kurs resmi untuk hari ini tidak ada, jadi pembayaran tidak bisa dibukukan.",
    limit:
      "Paling banyak {{amount}} tunai per transaksi. Pembayaran ini melebihinya, atau total transaksi sebelumnya berbeda.",
    document:
      "Pembayaran ini tidak cocok dengan dokumennya. Pilih tagihan pemasok yang sudah disetujui dan bayar persis sisanya, atau faktur pelanggan yang terbuka dan terima paling banyak sisanya.",
    fiscal:
      "Masukkan ID struk fiskal yang telah diterbitkan untuk pembayaran ini sebelum mencatatnya.",
    posting:
      "Entri jurnal tidak dapat dibukukan. Periksa akun, periode, dan kurs.",
    wholeAmount: "Isi jumlah penuh transaksi. Batas tunai dihitung dari situ.",
  },
  emptyDesksHint:
    "Hitung uang tunai lalu buka kas dengan jumlah itu. Setelah itu catat setiap pembayaran di sini.",
  whichDesk: "Kas",
  payment: "Pembayaran",
  openingSection: "Kas",
  wholeAmount: "Ini jumlah penuh transaksi, bukan cicilan",
  wholeHint:
    "Paling banyak {{amount}} tunai per transaksi. Bagian yang dibayar dengan cara lain juga dihitung.",
  confirmFiscal:
    "Buktinya ada dan jumlahnya benar. Jika struk eKasa wajib, struk itu sudah diterbitkan.",
  cashLimit: "Batas tunai per transaksi (EUR)",
  bill: "Tagihan pemasok",
  invoice: "Faktur pelanggan",
};
