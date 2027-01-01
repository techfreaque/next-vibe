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
  importTitle: "Catat pembukuan dari konsultan pajak",
  importDescription:
    "Membaca file pembukuan DATEV (EXTF) dari konsultan pajakmu, menampilkan setiap entri, lalu mencatatnya setelah kamu setuju.",
  importSection: "Pembukuan dari konsultanmu",
  importSectionHint:
    "Konsultanmu mengirim file DATEV berisi jurnal penutup atau gaji? Periksa di sini, lalu catat.",
  importFile: "File DATEV",
  importFileHint:
    "File pembukuan dari konsultanmu dalam base64. Namanya biasanya diawali EXTF_Buchungsstapel.",
  importChoose: "Pilih file",
  importOther: "Pilih file lain",
  importDrop: "Biasanya bernama EXTF_Buchungsstapel….csv",
  importEnter: "Catat entri",
  importEntering: "Entri sedang dicatat",
  importEntered: "Tercatat",
  importKnown: "Sudah ada di pembukuanmu: {{count}}. Entri ini dilewati.",
  importNewAccounts: "Akun ini ditambahkan ke daftar akunmu:",
  importDone: "Entri sudah ada di pembukuanmu: {{count}}",
  importShow: "Lihat entri",
  importCheck: "Pemeriksaan file",
  importRows: "Entri dalam file",
  importMore: "Yang tampil {{count}} entri pertama.",
  importTaxNote:
    "Pajak dari entri ini tidak masuk ke SPT PPN Anda. Sepakati dengan konsultan pajak siapa yang melaporkannya.",
  importOpenItems:
    "Pembayaran dalam file tidak melunasi faktur terbuka. Cocokkan di bank.",
  importDay: "Tanggal",
  importText: "Teks",
  importDebit: "Debit",
  importCredit: "Kredit",
  importAmount: "Jumlah",
  importTax: "Pajak",
  importNotDatev:
    "Ini bukan file DATEV. Minta konsultanmu mengirim pembukuan dalam format DATEV.",
  importOtherKind:
    "File DATEV ini berisi {{kind}}, bukan entri pembukuan. Minta file pembukuannya.",
  importTooMany:
    "Satu file paling banyak berisi {{max}} entri. Minta periode yang lebih pendek.",
  importBlocked:
    "Entri ini belum bisa dicatat. Periksa file untuk melihat alasannya.",
  importTooLarge: "File lebih besar dari 4 MB.",
  issueClient: "File ini milik klien lain ({{values}}). Pastikan ini milikmu.",
  issueChart:
    "File memakai {{values}}, pembukuanmu memakai bagan lain. Minta file dengan bagan akunmu.",
  issueImported: "File ini sudah pernah kamu catat.",
  issueUnreadable:
    "Baris tanpa jumlah, akun, atau tanggal yang benar: {{values}}",
  issueEuro: "Baris dalam mata uang lain tanpa jumlah euro: {{values}}",
  issueAccounts:
    "Akun ini tidak ada di pembukuanmu: {{values}}. Tambahkan di daftar akun, lalu pilih filenya lagi.",
  issueKeys:
    "Kode pajak yang tidak bisa kami catat, baris (kode): {{values}}. Minta baris ini dengan akun pajak terpisah.",
  issuePeriod: "Tidak ada periode terbuka untuk hari ini: {{values}}",
};
