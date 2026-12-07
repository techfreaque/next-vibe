import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Impor pembukuan",
  description:
    "Periksa faktur pembelian dari ekspor POHODA XML 2.0 dan buat draf tagihan pemasok.",
  company: "Perusahaan",
  currency: "Mata uang pembukuan sumber",
  currencyHelp:
    "Masukkan mata uang yang digunakan untuk nilai domestik dalam ekspor, misalnya EUR atau CZK.",
  file: "Berkas XML POHODA",
  base64: "Berkas XML berkode Base64",
  preview: "Lihat pratinjau impor",
  review: "Tinjau impor",
  reviewHelp:
    "Total mencakup dokumen dengan rincian yang cocok dengan ringkasannya. Periksa tiap dokumen sebelum membuat draf.",
  sourceUnit: "Nomor registrasi perusahaan sumber",
  pack: "ID paket ekspor",
  sourceCount: "Dokumen sumber",
  reconciledCount: "Dokumen yang sudah cocok",
  readyCount: "Siap diimpor",
  appliedCount: "Draf yang dibuat",
  bookNumber: "Nomor dokumen POHODA",
  date: "Tanggal faktur",
  dueDate: "Jatuh tempo",
  vendor: "Pemasok yang cocok",
  kind: "Jenis dokumen",
  receivedInvoice: "Faktur pembelian",
  sourceId: "ID dokumen sumber",
  net: "Nilai sebelum pajak",
  tax: "Pajak",
  gross: "Total",
  apply: "Buat draf tagihan",
  applyHelp:
    "Buat draf faktur ini di perusahaan yang dipilih. Pencatatan dan pembayaran dilakukan secara terpisah.",
  confirm: "Konfirmasi pembuatan draf",
  cancel: "Batal",
  applied: "Draf dibuat",
  appliedHelp:
    "Draf ditautkan ke dokumen sumber dan total yang sudah diperiksa.",
  openBill: "Buka tagihan",
  token: "Token peninjauan",
  buyer: "Pembeli",
  supplierTaxId: "Pengenal pajak pemasok",
  taxDate: "Tanggal pajak",
  accountingDate: "Tanggal pembukuan",
  lineItems: "Rincian faktur",
  issues: {
    fields:
      "Data wajib pada faktur atau identitas pihak tidak lengkap atau tidak konsisten.",
    kind: "Impor faktur pembelian tidak mencakup jenis dokumen ini.",
    date: "Periksa tanggal faktur, tanggal pajak, tanggal pembukuan, dan jatuh tempo.",
    amount: "Nilai per baris, pajak, atau total dokumen tidak cocok.",
    mapping:
      "Faktur ini memuat kolom, referensi, atau aturan pajak yang belum didukung.",
    duplicate:
      "Ekspor ini memuat dokumen lain dengan pengenal faktur yang sama.",
    vendor:
      "Pengenal pajak harus cocok dengan tepat satu pemasok aktif di perusahaan ini.",
    currency:
      "Mata uang draf harus didukung dan sama dengan mata uang perusahaan.",
    conflict:
      "Faktur ini berbenturan dengan draf atau hasil impor yang sudah ada.",
  },
  errors: {
    format:
      "Pilih ekspor faktur POHODA 2.0 yang didukung dalam UTF-8 atau Windows-1250.",
    company:
      "Nomor registrasi dalam ekspor harus cocok dengan perusahaan yang dipilih.",
    file: "Pilih berkas XML berukuran maksimal 512 KiB.",
    review:
      "Buka pratinjau kembali dan konfirmasi draf berdasarkan hasil peninjauan terbaru.",
    conflict:
      "Faktur ini berbenturan dengan tagihan atau dokumen sumber yang sudah ada.",
    forbidden: "Anda memerlukan akses pembukuan di perusahaan ini.",
    server: "Impor pembukuan tidak dapat diselesaikan.",
  },
  band: {
    none: "Tanpa PPN",
    low: "Tarif rendah",
    high: "Tarif standar",
    third: "Tarif ketiga",
  },
};
