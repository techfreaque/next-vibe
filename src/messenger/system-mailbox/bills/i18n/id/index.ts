import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  taxPending:
    "Pajak dari pemasok belum diketahui. Konfirmasi nominal yang tertera di dokumen sebelum menerima atau membukukan tagihan ini.",
  confirmTax: "Konfirmasi pajak pemasok",
  confirmTaxHint:
    "Masukkan nol hanya jika dokumen pemasok menyatakan pajaknya nol.",
  title: "Tagihan pemasok dari email",
  description:
    "Periksa faktur dan kuitansi, lalu buka tagihan pemasok yang tertaut.",
  tag: "Faktur dari email",
  company: "Perusahaan",
  selectCompany: "Pilih perusahaan",
  empty: "Tidak ada kuitansi yang perlu diperiksa.",
  vendor: "Pemasok",
  reference: "Nomor dokumen",
  date: "Tanggal dokumen",
  currency: "Mata uang",
  gross: "Jumlah bruto",
  tax: "Jumlah pajak",
  ready: "Siap dicatat",
  review: "Perlu diperiksa",
  posted: "Tagihan tertaut",
  missingFields: "Beberapa kolom wajib tidak dapat dikenali",
  conflictingDocuments:
    "Rincian dokumen bertentangan dengan dokumen atau tagihan lain.",
  unsupportedContent: "Lampiran tidak didukung atau tidak lengkap",
  aiReviewRequested: "Pemeriksaan dengan bantuan telah diminta",
  evidence: "Lihat bukti",
  file: "Berkas",
  approve: "Simpan draf tagihan",
  approveTitle: "Periksa kuitansi",
  manual:
    "Masukkan nomor dokumen pemasok, tanggal, mata uang, dan total sesuai lampiran.",
  openBill: "Buka tagihan",
  createBill: "Catat tagihan",
  back: "Kembali",
  syncTitle: "Baca kotak surat pemasok",
  syncDescription:
    "Pindai folder yang telah diatur dan buat draf tagihan dari dokumen lengkap yang tepercaya.",
  previewScan: "Pratinjau kotak surat",
  applyScan: "Pindai dan simpan draf",
  newDraftCount: "Kandidat draf baru",
  existingCount: "Sudah ditautkan atau dicatat",
  dryRun: "Hanya pratinjau",
  limit: "Jumlah pesan maksimum",
  scanned: "Dipindai",
  readyCount: "Kandidat draf",
  linkedCount: "Tagihan tertaut",
  reviewCount: "Perlu diperiksa",
  persisted: "Tersimpan",
  skipped: "Dilewati",
  flagged: "Ditandai",
  attachmentDescription:
    "Unduh faktur atau kuitansi asli pemasok yang terlampir di email yang telah diperiksa.",
  attachmentTitle: "Unduh bukti",
  download: "Unduh",
  errors: {
    disabled: "Kotak surat tagihan tidak aktif untuk sesi ini.",
    configuration:
      "Periksa pengaturan kotak surat dan kaitannya dengan pemasok.",
    read: "Permintaan ke kotak surat gagal diselesaikan.",
    forbidden: "Anda tidak dapat mengakses bukti milik perusahaan ini.",
    fields: "Lengkapi isian dokumen yang masih kosong.",
    conflict:
      "Kuitansi sudah berubah atau bertentangan dengan tagihan pemasok.",
  },
  success: {
    title: "Permintaan kotak surat selesai",
    description: "Hasil siap diperiksa.",
  },
  billDescription: "Faktur pemasok yang diterima lewat email",
  fileIndex: "Nomor berkas",
};
