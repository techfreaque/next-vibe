import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Catat pengeluaran",
  description:
    "Tulis untuk apa dan berapa yang kamu bayar. Pembukuannya jalan sendiri.",
  fields: {
    company: "Perusahaan",
    amount: "Berapa?",
    amountHelp: "Total yang kamu bayar, termasuk pajak.",
    purpose: "Untuk apa?",
    purposePlaceholder: "Misalnya parkir, perangko, kopi",
    account: "Jenis biaya",
    accountHelp: "Kalau kosong, teks pengeluaran yang menentukan.",
    paidFrom: "Dibayar dari",
    paidFromHelp: "Kas atau rekening bank. Kalau kosong, kas.",
    date: "Kapan?",
    dateHelp: "Kalau kosong, hari ini.",
    taxRate: "Pajak di struk",
    taxRateHelp: "Tarif di struk, 0,11 untuk 11 %. Kalau tidak ada, biarkan 0.",
    taxUnclaimed: "Tanpa pengembalian pajak",
    taxOther: "Tarif lain",
    receipt: "Struk (opsional)",
    receiptHelp: "Foto atau PDF struk.",
    receiptName: "Nama file struk",
    receiptType: "Jenis file struk",
    corrects: "Memperbaiki entri",
    correctsHelp:
      "Entri yang salah. Entri itu dibatalkan dan diganti dengan yang ini.",
  },
  account: {
    fits: "“{{purpose}}” masuk ke kelompok biaya ini. Kamu bisa memilih kelompok lain.",
    general: "Ragu? Ini cocok untuk kebanyakan pengeluaran kecil.",
  },
  paidFrom: {
    cash: "Kas",
    bank: "Bank",
    bankTitle: "Apakah pembayaran ini muncul di rekening koran?",
    bankHint: "Kalau ya, cocokkan di Bank. Kalau tidak, terhitung dua kali.",
    openBank: "Buka Bank",
  },
  booking: {
    title: "Begini pembukuannya",
    tax: "Pajak yang bisa kamu klaim kembali",
    full: "Beberapa biaya atau akun sekaligus? Buka entri lengkap",
  },
  submit: "Catat pengeluaran",
  saved: "Pengeluaran tercatat",
  savedMessage: "{{amount}} untuk {{purpose}}, dibayar dari {{account}}.",
  view: "Lihat entri",
  another: "Catat lagi",
  correct: {
    title: "Koreksi pengeluaran",
    description:
      "Ubah yang salah lalu simpan. Entri lama dibatalkan dan tetap terlihat.",
    submit: "Simpan perbaikan",
    saved: "Dikoreksi menjadi {{amount}}",
    savedMessage:
      "Jumlah lama tidak dihitung lagi. Buka pengeluaran untuk melihat kedua jumlahnya.",
    oldReceipt:
      "Struk tetap di entri lama. Tambahkan di sini hanya jika ada yang baru.",
  },
  result: {
    entryNumber: "Nomor entri",
    currency: "Mata uang",
    receiptProblem: "Struk tidak tersimpan",
  },
  receipt: {
    tooLarge: "File terlalu besar. Batasnya {{size}}.",
    unreadable: "File tidak bisa dibaca. Pilih lagi.",
  },
  errors: {
    amount: "Isi jumlah yang kamu bayar, misalnya 12,50.",
    purpose: "Tulis dalam satu dua kata untuk apa.",
    account: "Pilih jenis biayanya.",
    paidFrom: "Pilih kas atau bank.",
    period:
      "Tidak ada periode akuntansi terbuka untuk hari ini. Pilih hari di bulan yang terbuka.",
    cashBook:
      "Kas {{desk}} punya buku kas sendiri. Catat pembayarannya di sana.",
    noTaxAccount:
      "Pembukuanmu belum punya akun untuk pajak yang bisa diklaim kembali. Atur tarif ke 0 % atau tambahkan akunnya.",
    noCash: "Pembukuanmu belum punya kas atau rekening bank.",
    unauthorized: "Masuk untuk mencatat pengeluaran.",
    validation: "Periksa kolom yang ditandai.",
    forbidden:
      "Hanya pemilik, admin, atau bagian akuntansi yang bisa mencatat pengeluaran.",
    server: "Tidak berhasil. Tidak ada yang dibukukan.",
    conflict: "Entri ini tidak bisa diperbaiki di sini.",
    network: "Tidak ada koneksi. Tidak ada yang dibukukan.",
    notFound: "Tidak ditemukan.",
    unsaved: "Ada perubahan yang belum disimpan.",
  },
};
