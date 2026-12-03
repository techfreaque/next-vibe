import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Privasi rekening bank",
  description: "Pilah transaksi pribadi dan bisnis sebelum masuk ke pembukuan.",
  connection: "Koneksi bank",
  empty: "Tidak ada transaksi yang perlu diperiksa pada koneksi ini.",
  selectConnection: "Pilih koneksi bank untuk melihat pengaturan privasinya.",
  policy: "Pengaturan privasi",
  policyDescription:
    "Tentukan transaksi bank mana yang boleh masuk ke pembukuan.",
  mode: "Mode",
  retention: "Masa simpan (hari)",
  rules: "Aturan",
  suggestions: "Saran pemasok",
  inbox: "Transaksi untuk diperiksa",
  decision: "Keputusan untuk transaksi ini",
  decisionDescription:
    "Pilih Bisnis untuk mengimpor transaksi, atau Pribadi untuk menghapus rinciannya.",
  operation: "Tindakan aturan",
  ruleField: "Kolom yang dicocokkan",
  ruleMatch: "Jenis pencocokan",
  literal: "Teks yang dicari",
  outcome: "Hasil",
  ruleSupplier: "Pemasok untuk perhitungan total (opsional)",
  chooseSupplier: "Pilih pemasok",
  clearSupplier: "Hapus pilihan pemasok",
  identity: "Identitas transaksi",
  always: "Selalu terapkan keputusan ini untuk pihak yang sama",
  apply: "Terapkan",
  saved: "Tersimpan",
  ruleSaved: "Aturan tersimpan",
  ruleFailed: "Keputusan transaksi tersimpan. Aturannya gagal disimpan.",
  addSuggestion: "Tambahkan sebagai aturan bisnis",
  editPolicy: "Ubah pengaturan privasi",
  editRule: "Tambah atau ubah aturan",
  approving: "Menunggu impor ke pembukuan",
  privateAction: "Tandai transaksi ini sebagai pribadi",
  businessAction: "Masukkan ke pembukuan",
  expires: "Kedaluwarsa pada {{date}}",
  businessExplanation:
    "Dalam mode khusus bisnis, transaksi baru yang tidak cocok dengan aturan langsung masuk ke pembukuan.",
  modes: {
    mixed: "Rekening campuran",
    business: "Rekening khusus bisnis",
  },
  outcomes: {
    business: "Bisnis",
    private: "Pribadi",
  },
  ruleFields: {
    counterparty: "Pihak lawan transaksi",
    iban: "IBAN",
    description: "Deskripsi",
  },
  matches: {
    equals: "Sama persis",
    contains: "Memuat teks",
    startsWith: "Diawali dengan",
  },
  operations: {
    policy: "Ubah pengaturan",
    set: "Tambah atau ganti aturan",
    remove: "Hapus aturan",
  },
  errors: {
    forbidden: "Koneksi bank ini bukan milik Anda.",
    invalid: "Periksa isian lalu coba lagi.",
    conflict:
      "Transaksi ini sudah berubah atau masa berlaku buktinya telah habis.",
    unavailable: "Proses pengaturan privasi bank gagal diselesaikan.",
    import: "Transaksi yang disetujui gagal diimpor.",
  },
  firstSetupHint:
    "Penyaringan privasi aktif sejak awal. Hanya transaksi yang sesuai dengan aturan bisnis Anda yang masuk ke buku besar. Sistem membuang transaksi pribadi dan transaksi yang tidak dikenali. Selanjutnya, pilih pemasok yang ingin disertakan.",
};
