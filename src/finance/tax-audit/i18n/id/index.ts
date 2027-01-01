import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "akuntansi",
  title: "Pemeriksaan pajak",
  titleShort: "Pemeriksaan pajak",
  description:
    "Semua yang diminta kantor pajak saat memeriksa satu tahun buku: data untuk programnya, draf dokumentasi proses, dan hal yang perlu dibereskan dulu.",
  company: "Perusahaan",
  year: "Awal tahun buku",
  from: "Dari",
  to: "Sampai",
  checksTitle: "Bereskan sebelum pemeriksaan",
  checksHint:
    "Hal ini muncul di setiap pemeriksaan. 0 berarti: sudah dicek dan beres.",
  notesTitle: "Perlu diketahui",
  none: "Tidak ada temuan",
  show: "Tampilkan",
  back: "Kembali",
  invoiceGaps: "Nomor faktur yang hilang",
  invoiceGapsHint: "Cari tahu apa yang terjadi dengan tiap nomor dan catat.",
  invoiceRepeats: "Nomor faktur ganda",
  invoiceRepeatsHint:
    "Setiap nomor hanya boleh ada sekali. Batalkan salah satu faktur.",
  entryGaps: "Nomor jurnal yang hilang",
  entryGapsHint: "Catat mengapa nomor itu tidak punya jurnal.",
  unbalanced: "Jurnal yang tidak seimbang",
  unbalancedHint:
    "Debit dan kredit berbeda. Batalkan jurnal itu dan buat lagi.",
  billsWithoutOriginal: "Tagihan terbukukan tanpa berkas",
  billsWithoutOriginalHint: "Unggah faktur yang diterima ke tagihannya.",
  drafts: "Jurnal yang belum dibukukan",
  draftsHint: "Bukukan atau hapus. Jurnal ini tidak ada di data pemeriksaan.",
  openPeriods: "Bulan yang masih terbuka",
  openPeriodsHint:
    "Tutup agar tidak ada yang membukukan ke sana tanpa sengaja.",
  lateEntries: "Dibukukan terlambat",
  lateEntriesHint:
    "Dibukukan setelah akhir bulan berikutnya. Pemeriksa bisa menanyakan alasannya.",
  corrections: "Jurnal yang dibatalkan",
  correctionsHint: "Kedua jurnal tetap ada di pembukuan dan saling merujuk.",
  reopened: "Bulan tertutup yang dibuka lagi",
  reopenedHint: "Data menyebut siapa yang membukanya, kapan, dan mengapa.",
  tillSales: "Jurnal dari kasir",
  tillSalesHint:
    "Kasir di sini tidak punya perangkat keamanan bersertifikat (TSE) dan ekspor DSFinV-K. Pemeriksa juga perlu data dari mesin kasir Anda yang bersertifikat.",
  dataTitle: "Data untuk pemeriksaan",
  dataHint:
    "ZIP berisi akun, jurnal, faktur, tagihan, periode, dan buku kas tahun buku itu. index.xml menjelaskan tiap berkas untuk program kantor pajak. Anda sendiri yang menyerahkannya.",
  dataButton: "Unduh data",
  documentationTitle: "Dokumentasi proses",
  documentationHint:
    "Draf berbahasa Jerman dengan pengaturan perusahaan Anda. Bagian kuning Anda isi sendiri. Minta konsultan pajak Anda membacanya.",
  documentationButton: "Unduh draf",
  preparing: "Menyiapkan …",
  ready: "Berkas ada di unduhan Anda.",
  download: "Unduh lagi",
  filename: "Berkas",
  part: "Yang dibuat",
  exportTitle: "Buat berkas untuk pemeriksaan pajak",
  exportDescription:
    "Membuat data satu tahun buku untuk pemeriksaan pajak Jerman, atau draf dokumentasi proses.",
  unsupported:
    "Kantor pajak di negara ini tidak memakai format Jerman. Serahkan jurnal sebagai berkas.",
  openJournalExport: "Buka ekspor jurnal",
  tooMany:
    "Tahun ini punya terlalu banyak jurnal untuk satu berkas. Hubungi dukungan, kami mengekspornya per bagian.",
  errorInvalid: "Periksa isian Anda.",
  errorForbidden: "Anda perlu peran akuntan di perusahaan ini.",
  errorNotFound: "Perusahaan ini tidak ada.",
  errorServer: "Tidak berhasil. Coba lagi.",
  errorUnsaved: "Ada perubahan yang belum disimpan.",
};
