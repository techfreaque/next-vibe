import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pembayaran",
  subCategory: "Syarat pembayaran",
  tags: {
    paymentTerms: "syarat pembayaran",
  },
  defaults: {
    immediate: "Tunai",
    days14: "Net 14 hari",
    days30: "Net 30 hari",
    days30Discount2: "Net 30 hari, diskon 2% jika lunas dalam 10 hari",
    half30: "50% di muka, 50% dalam 30 hari",
  },
  describe: {
    now: "{{percent}}% sekarang",
    days: "{{percent}}% dalam {{days}} hari",
    endOfMonth: "{{percent}}% di akhir bulan setelah {{days}} hari",
    discount: "Diskon {{discount}}% jika dibayar dalam {{days}} hari",
  },
  schedule: {
    heading: "Syarat pembayaran: {{name}}",
    instalment: "{{amount}} jatuh tempo {{date}}",
    discount:
      "Bayar {{amount}} paling lambat {{date}} (diskon pembayaran cepat {{percent}}%)",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik syarat pembayaran ini.",
      placeholder: "Pilih perusahaan",
    },
    termId: {
      label: "Syarat pembayaran",
      description: "Syarat pembayaran yang ingin diubah.",
    },
    name: {
      label: "Nama",
      description: "Tampil di faktur dan daftar pilihan, misalnya Net 30 hari.",
      placeholder: "Net 30 hari",
    },
    note: {
      label: "Teks di dokumen",
      description:
        "Dicetak di faktur. Kosongkan untuk mencetak rincian cicilan.",
      placeholder: "Dibayar penuh tanpa potongan dalam 30 hari.",
    },
    lines: {
      label: "Cicilan",
      description:
        "Setiap cicilan adalah bagian dari total yang jatuh tempo setelah sejumlah hari. Jumlah semua bagian 100%.",
    },
    percent: { label: "Bagian (%)" },
    days: { label: "Hari" },
    endOfMonth: { label: "Akhir bulan" },
    discountPercent: { label: "Diskon (%)" },
    discountDays: { label: "Batas hari diskon" },
  },
  response: {
    id: "ID",
    name: "Nama",
    summary: "Cicilan",
    note: "Teks di dokumen",
    isActive: "Aktif",
    isDefault: "Standar",
    canWrite: "Bisa diubah",
    lineCount: "Cicilan",
  },
  list: {
    title: "Syarat pembayaran",
    titleShort: "Syarat pembayaran",
    description:
      "Jatuh tempo, cicilan, dan diskon pembayaran cepat yang dipakai faktur Anda.",
    success: {
      title: "Syarat pembayaran dimuat",
      description: "Daftar syarat pembayaran perusahaan ditampilkan.",
    },
    widget: {
      add: "Syarat pembayaran baru",
      edit: "Ubah",
      archive: "Arsipkan",
      empty: "Belum ada syarat pembayaran.",
      standardBadge: "Standar",
    },
  },
  create: {
    title: "Syarat pembayaran baru",
    titleShort: "Syarat baru",
    description: "Atur cicilan dan, jika perlu, diskon pembayaran cepat.",
    success: {
      title: "Syarat pembayaran dibuat",
      description: "Pilih di kontak atau faktur.",
    },
  },
  update: {
    title: "Ubah syarat pembayaran",
    titleShort: "Ubah syarat",
    description:
      "Perubahan berlaku untuk faktur baru. Faktur yang sudah terbit tetap memakai jadwalnya.",
    success: {
      title: "Syarat pembayaran disimpan",
      description: "Faktur baru memakai syarat yang sudah diubah.",
    },
  },
  archive: {
    title: "Arsipkan syarat pembayaran",
    titleShort: "Arsipkan",
    description: "Sembunyikan syarat ini dari daftar pilihan.",
    success: {
      title: "Syarat pembayaran diarsipkan",
      description: "Syarat ini tidak lagi tampil di daftar pilihan.",
    },
    widget: {
      consequence:
        "Kontak yang memakai syarat ini tetap memakainya sampai Anda memilih yang lain. Faktur yang sudah terbit tidak berubah.",
    },
  },
  lineEditor: {
    add: "Tambah cicilan",
    remove: "Hapus",
    total: "Total: {{percent}}%",
  },
  widget: {
    back: "Kembali",
    cancel: "Batal",
    create: "Buat",
    save: "Simpan",
  },
  errors: {
    sumNot100: "Jumlah bagian semua cicilan harus tepat 100%.",
    discountDays: "Batas hari diskon tidak boleh melewati jatuh tempo cicilan.",
    termNotFound: "Syarat pembayaran ini tidak ada di perusahaan ini.",
    noCompany: "Anda belum menjadi anggota perusahaan mana pun.",
    validation: {
      title: "Periksa isian Anda",
      description: "Ada nilai yang kosong atau di luar batas.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola syarat pembayaran.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Peran Anda di perusahaan ini tidak boleh mengubah syarat pembayaran.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Syarat pembayaran ini tidak ada di perusahaan ini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Syarat pembayaran tidak dapat diproses.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Syarat pembayaran ini sudah diubah orang lain. Muat ulang lalu coba lagi.",
    },
  },
  missedDiscount: {
    late: "Diskon pembayaran cepat berakhir pada {{date}} dan pembayaran datang setelahnya. Sisanya masih harus dibayar.",
    short:
      "Pembayaran kurang untuk mendapat diskon pembayaran cepat. Sisanya masih harus dibayar.",
  },
};
