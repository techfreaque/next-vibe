import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pindah: impor data Anda",
  titleShort: "Pindah",
  description:
    "Bawa pelanggan, pemasok, dan produk dari lexoffice, sevdesk, atau daftar Excel. Anda melihat setiap baris sebelum disimpan.",
  company: "Perusahaan",
  kind: "Apa isi berkas?",
  file: "Pilih berkas",
  fileHint: "CSV atau Excel, maksimal 2 MB. Baris pertama berisi nama kolom.",
  check: "Periksa berkas",
  apply: "Simpan sekarang",
  saved: "{{count}} disimpan",
  found: "Baris siap disimpan: {{count}}",
  summary: "Sudah ada: {{exists}}. Salah: {{errors}}.",
  ignored: "Tidak diambil: {{columns}}",
  history: "Impor sebelumnya",
  historyDescription: "Setiap impor dan cara membatalkannya.",
  noHistory: "Belum ada yang diimpor.",
  undo: "Batalkan impor",
  undoDescription:
    "Menghapus yang dibuat impor ini. Yang sudah dipakai di dokumen akan diarsipkan.",
  undone: "Dibatalkan",
  undoResult: "Dihapus: {{removed}}. Diarsipkan karena dipakai: {{kept}}.",
  removed: "Dihapus",
  kept: "Diarsipkan",
  kinds: {
    customers: "Pelanggan",
    suppliers: "Pemasok",
    products: "Produk",
  },
  statuses: {
    ready: "siap",
    created: "disimpan",
    exists: "sudah ada",
    error: "salah",
  },
  rows: {
    noName: "Tidak ada nama di baris ini.",
    country: 'Negara tidak dikenal "{{value}}". Pakai kode, misalnya DE.',
    price: '"{{value}}" bukan harga.',
    taxRate: '"{{value}}" bukan tarif pajak.',
    tooLong: "Nama lebih dari 255 karakter.",
  },
  errors: {
    file: "Berkas tidak bisa dibaca. Pilih CSV atau Excel maksimal 2 MB dengan nama kolom di baris pertama, misalnya Firma atau Name.",
    rows: "Berkas harus berisi 1 sampai {{max}} baris.",
    forbidden: "Anda tidak boleh mengimpor untuk perusahaan ini.",
    notFound: "Impor ini sudah tidak ada.",
    conflict: "Impor ini sudah dibatalkan.",
    server: "Impor gagal. Tidak ada lagi yang disimpan.",
  },
};
