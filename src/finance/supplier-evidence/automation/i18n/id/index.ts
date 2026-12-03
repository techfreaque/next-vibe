import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pemrosesan biaya pemasok",
  description:
    "Pindai dokumen pemasok dan bukukan tagihan masuk yang pajaknya sudah diperiksa.",
  company: "Perusahaan",
  preview: "Hanya pratinjau",
  from: "Tanggal awal (YYYY-MM-DD)",
  through: "Tanggal akhir (YYYY-MM-DD)",
  scanMailbox: "Pindai kotak masuk tagihan",
  mailLimit: "Batas pemindaian kotak masuk",
  reviewedBills: "Persetujuan tagihan yang sudah ditinjau",
  result: "Ringkasan proses",
  providerBindings: "Kaitan dengan penyedia",
  monitoringReadings: "Data pemantauan yang dikecualikan",
  providerDocuments: "Dokumen penyedia yang tersimpan",
  prepaidFunding: "Catatan pengisian saldo prabayar",
  processorFeeSources: "Biaya pemrosesan terverifikasi",
  processorFeesWithoutBill: "Biaya pemrosesan tanpa dokumen pemasok",
  processorFeesWithAmbiguousOwner:
    "Biaya pemrosesan tanpa kecocokan perusahaan yang jelas",
  mailbox: "Kotak masuk",
  scanned: "Pesan dipindai",
  newDrafts: "Draf baru",
  existing: "Draf yang sudah ada",
  review: "Dokumen yang perlu ditinjau",
  skipped: "Pesan dilewati",
  limitReached: "Batas pemindaian tercapai",
  eligible: "Persetujuan yang memenuhi syarat",
  posted: "Tagihan yang dibukukan",
  replayed: "Sudah dibukukan",
  blocked: "Diblokir",
  disabled: "Nonaktif",
  errors: {
    fields:
      "Pilih perusahaan dan tanggal yang valid. Untuk memproses periode lampau, cantumkan tagihan yang sudah ditinjau dan nonaktifkan pemindaian kotak masuk.",
    forbidden: "Hanya pemilik perusahaan yang dapat menjalankan proses ini.",
    read: "Pemrosesan biaya pemasok gagal diselesaikan.",
    conflict: "Bukti akuntansi bertentangan dengan dokumen yang sudah ada.",
  },
};
