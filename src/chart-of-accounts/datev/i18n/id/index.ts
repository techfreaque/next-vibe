import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Serahkan ke konsultan pajak",
  titleShort: "Konsultan pajak",
  description:
    "Satu unduhan berisi semua pembukuan, pelanggan, pemasok, dan dokumen dalam format DATEV.",
  company: "Perusahaan",
  from: "Dari",
  to: "Sampai",
  unsupported:
    "DATEV memakai bagan akun Jerman SKR03 dan SKR04. Perusahaan ini memakai bagan lain, jadi serahkan ekspor jurnal.",
  openJournalExport: "Buka ekspor jurnal",
  back: "Kembali",
  tag: "DATEV",
  numbersTitle: "Nomor dari konsultanmu",
  numbersHint: "Minta kedua nomor ke konsultan pajakmu. Cukup diisi sekali.",
  consultantNumber: "Nomor konsultan (Beraternummer)",
  clientNumber: "Nomor klien (Mandantennummer)",
  accountLength: "Jumlah digit akun",
  accountLengthHint:
    "Biasanya 4. Pilih lebih banyak hanya jika konsultanmu meminta.",
  save: "Simpan",
  saved: "Tersimpan",
  accountsTitle: "Akun yang tidak dikenal konsultanmu",
  accountsHint:
    "Pembukuanmu punya beberapa akun sendiri. Tentukan sekali akun DATEV untuk masing-masing. Kalau ragu, tanya konsultanmu.",
  datevAccount: "Akun DATEV",
  missingTitle: "Sebelum dikirim",
  complete: "Tidak ada yang kurang.",
  show: "Lihat",
  missingNumbers: "Kedua nomor dari konsultanmu belum ada.",
  missingAccounts: "Akun tanpa akun DATEV: {{count}}",
  missingEuro: "Entri tanpa jumlah dalam euro: {{count}}. Isi kurs dulu.",
  missingEntries: "Tidak ada entri terposting pada periode ini.",
  missingTooMany:
    "Entri terlalu banyak untuk satu file. Pilih periode yang lebih pendek.",
  draftEntries: "Entri masih draf: {{count}}. Tidak ikut dalam unduhan.",
  openBills: "Tagihan belum disetujui: {{count}}. Tidak ikut dalam unduhan.",
  draftInvoices: "Faktur masih draf: {{count}}. Tidak ikut dalam unduhan.",
  billsWithoutFile:
    "Tagihan tanpa dokumen: {{count}}. Konsultanmu akan memintanya.",
  withoutPartner:
    'Entri tanpa pelanggan atau pemasok: {{count}}. Masuk ke akun gabungan "Diverse".',
  separateTax:
    "Entri yang pajaknya tidak cocok dengan jumlahnya: {{count}}. Diserahkan baris demi baris. Beri tahu konsultanmu.",
  rounding:
    "DATEV menghitung pajak sendiri. Karena pembulatan, selisihnya bisa {{amount}} secara total.",
  postedSince:
    "Entri yang ditambahkan sejak penyerahan terakhir periode ini: {{count}}",
  contentsTitle: "Isi unduhan",
  bookings: "Entri",
  partners: "Pelanggan dan pemasok",
  documents: "Dokumen",
  contentsHint:
    "ZIP berisi tiga file DATEV (entri, pelanggan dan pemasok, nama akun) dan satu ZIP lagi dengan dokumen untuk DATEV Belege online.",
  prepare: "Buat unduhan",
  preparing: "Membuat unduhan",
  download: "Simpan file",
  ready: "File sudah siap. Simpan lalu kirim ke konsultan pajakmu.",
  blocked: "Lengkapi dulu yang kurang di atas.",
  historyTitle: "Sudah diserahkan",
  exportTitle: "Buat file DATEV",
  exportDescription:
    "Membuat file DATEV untuk satu periode dan mencatat penyerahannya.",
  settingsTitle: "Simpan nomor konsultan",
  settingsDescription:
    "Menyimpan nomor konsultan dan akun DATEV untuk akun milik perusahaan.",
  filename: "Nama file",
  contents: "File",
  invalidRange:
    "Periode harus berada dalam satu tahun buku dan berakhir setelah dimulai.",
  wrongAccount: "{{account}} bukan akun DATEV. Isi empat digit.",
  numbersFull: "Nomor akun untuk pelanggan atau pemasok sudah habis.",
  documentFailed:
    "Dokumen {{number}} tidak bisa dibaca, jadi tidak ada file yang dibuat. Buka dan periksa.",
  tooLarge:
    "Dokumen periode ini lebih dari 60 MB. Pilih periode yang lebih pendek.",
  errorInvalid: "Periksa isianmu.",
  errorForbidden: "Kamu perlu hak akuntan di perusahaan ini.",
  errorNotFound: "Perusahaan ini tidak ditemukan.",
  errorServer: "Belum berhasil. Coba lagi.",
  errorUnsaved: "Perubahanmu belum disimpan.",
};
