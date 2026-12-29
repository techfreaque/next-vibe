import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ekspor jurnal ke CSV",
  description:
    "Ekspor baris jurnal yang sudah diposting untuk satu perusahaan dan satu mata uang, termasuk jurnal pembalik.",
  search: "Nomor entri, deskripsi, atau referensi",
  company: "Perusahaan",
  currency: "Mata uang",
  currencyHint: "Masukkan kode mata uang tiga huruf, misalnya EUR.",
  otherCurrency: "Mata uang lain",
  debitCount: "Baris debit",
  creditCount: "Baris kredit",
  invalidLine:
    "Ada baris jurnal tersimpan dengan penanda debit atau kredit yang tidak valid.",
  from: "Dari",
  to: "Sampai",
  prepare: "Siapkan CSV",
  preparing: "Menyiapkan CSV…",
  download: "Unduh CSV",
  copy: "Salin CSV",
  copied: "CSV tersalin",
  copyFailed: "Gagal menyalin CSV. Coba lagi.",
  filename: "Nama file",
  rowCount: "Baris jurnal",
  invalidDates:
    "Pilih rentang tanggal yang valid. Tanggal akhir harus sama dengan atau sesudah tanggal awal.",
  tooLarge:
    "Hasil ekspor melebihi 10.000 baris jurnal atau 5 MiB. Perpendek rentang tanggal, lalu coba lagi.",
  ready: "CSV siap",
  back: "Kembali",
  selectCompany: "Pilih perusahaan untuk menyiapkan ekspor jurnal ke CSV.",
  readyToPrepare: "Siapkan CSV jurnal",
  readyToPrepareHint:
    "Pilih mata uang dan rentang tanggal di atas, lalu siapkan CSV untuk mengunduh atau menyalin baris jurnal yang sudah diposting.",
  emptyTitle: "Tidak ada baris jurnal yang diposting dalam rentang ini",
  emptyMessage:
    "Tidak ada entri yang sudah diposting untuk perusahaan, mata uang, dan tanggal pilihan. Buka jurnal untuk memeriksa draf atau pilih rentang tanggal lain.",
  openJournal: "Buka jurnal",
  headerEntry: "Nomor entri",
  headerDate: "Tanggal pembukuan",
  headerPosted: "Waktu posting (UTC)",
  headerSource: "Sumber",
  headerAccountCode: "Kode akun",
  headerAccountName: "Nama akun",
  headerDescription: "Deskripsi entri",
  headerLineDescription: "Deskripsi baris",
  headerCurrency: "Mata uang",
  headerDebit: "Debit",
  headerCredit: "Kredit",
  errors: {
    unauthorized: { title: "Akses ditolak", description: "Perlu masuk" },
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa semua kolom",
    },
    forbidden: { title: "Akses ditolak", description: "Izin tidak memadai" },
    server: {
      title: "Kesalahan server",
      description: "Operasi gagal. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    conflict: { title: "Konflik", description: "Konflik data" },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dijangkau",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  tags: { journal: "jurnal", export: "ekspor" },
};
