import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Penyusutan pembukuan",
  description:
    "Tinjau satu aset dan satu bulan. Konfirmasi mencatat beban di buku besar. Penyusutan fiskal dan proyeksi tetap terpisah.",
  company: "Perusahaan",
  asset: "Aset tetap",
  month: "Bulan penyusutan",
  monthHelp: "Masukkan bulan dengan format YYYY-MM.",
  from: "Perhitungan mulai",
  through: "Perhitungan sampai",
  bookingDate: "Tanggal jurnal",
  amount: "Beban penyusutan",
  receiptAmount: "Beban penyusutan awal",
  currency: "Mata uang fungsional",
  debit: "Debit · Beban penyusutan",
  credit: "Kredit · Akumulasi penyusutan",
  approvalReference: "Referensi persetujuan akuntan",
  preview: "Tinjau jurnal",
  post: "Catat penyusutan",
  confirmHelp: "Periksa jumlah, akun, dan tanggal jurnal sebelum mencatat.",
  confirm: "Saya menyetujui baris jurnal ini untuk dicatat di buku besar.",
  token: "Referensi peninjauan",
  blocked: "Pencatatan diblokir",
  receipt: "Riwayat jurnal",
  status: "Status",
  posted: "Tercatat",
  reversed: "Dibalik",
  journal: "Jurnal asli",
  reversal: "Jurnal pembalik",
  blockers: {
    currency:
      "Aset dan persetujuan harus menggunakan mata uang fungsional yang ditetapkan untuk perusahaan.",
    precision:
      "Biaya perolehan dan nilai residu harus berupa kelipatan bulat dari satuan terkecil mata uang fungsional.",
    unsupported:
      "Aset yang telah digunakan tidak memiliki jadwal penyusutan pembukuan yang didukung untuk bulan ini.",
    zero: "Setelah pembulatan, beban penyusutan bulan ini menjadi nol.",
    future: "Bulan ini dapat dicatat mulai hari terakhirnya.",
    period:
      "Tanggal jurnal harus masuk dalam periode terbuka dan tidak bertumpang tindih dengan periode tertutup atau terkunci.",
    year: "Tutup buku tahunan mencakup tanggal jurnal ini atau tanggal sesudahnya. Bahas penyesuaiannya dengan akuntan.",
    approval:
      "Akuntan harus menyetujui pasangan akun yang berlaku untuk aset, perusahaan, negara, dan bulan ini.",
    accounts:
      "Akun yang disetujui harus masih aktif, dapat menerima transaksi, dan diklasifikasikan dengan tepat di bagan akun perusahaan.",
  },
  errors: {
    validation: "Periksa bulan, aset, dan konfirmasi.",
    signIn: "Masuk untuk meninjau penyusutan pembukuan.",
    forbidden:
      "Anda harus menjadi akuntan, admin, atau pemilik perusahaan ini.",
    notFound: "Aset tetap tersebut tidak ditemukan di perusahaan ini.",
    stale: "Buka pratinjau baru sebelum mencatat.",
    posted:
      "Jurnal untuk aset dan bulan ini sudah ada. Buka peninjauan untuk melihat riwayatnya.",
    history:
      "Tautan antarjurnal tidak konsisten. Minta akuntan untuk mencocokkannya.",
    server: "Proses penyusutan tidak dapat diselesaikan.",
    network: "Layanan akuntansi tidak dapat diakses.",
    unsaved: "Konfirmasi Anda belum dikirim.",
  },
};
