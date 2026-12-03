import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { pos: "POS", fiscal: "Struk fiskal" },
  enums: {
    adapter: {
      sandbox: "Sandbox (khusus pengujian, tidak tersertifikasi)",
    },
    deviceKind: {
      orp: "ORP (mesin kasir dengan penyimpanan perangkat keras)",
      sorp: "SORP (mesin kasir perangkat lunak, penyimpanan di vendor)",
      vrp: "VRP (mesin kasir virtual gratis dari Finančná správa)",
    },
    receiptStatus: {
      pending: "Menunggu pendaftaran",
      registered: "Terdaftar",
      offline: "Diterbitkan offline",
      failed: "Gagal",
    },
  },
  block: {
    ekasaRequired:
      "Hukum Slovakia mewajibkan setiap penjualan tunai dan kartu didaftarkan di eKasa. Hubungkan mesin kasir eKasa tersertifikasi di pengaturan fiskal POS sebelum berjualan.",
  },
  title: "Struk fiskal",
  description:
    "Lihat apakah negara Anda mewajibkan struk fiskal online dan mesin kasir mana yang mendaftarkan penjualan POS Anda.",
  saveTitle: "Mesin kasir fiskal",
  saveDescription:
    "Hubungkan mesin kasir yang mendaftarkan penjualan POS Anda ke otoritas pajak.",
  company: "Perusahaan",
  adapter: "Penyedia",
  adapterPlaceholder: "Pilih penyedia",
  adapterDescription:
    "Hanya penyedia tersertifikasi yang dapat mendaftarkan penjualan nyata. Sandbox hanya untuk pengujian dan tidak membuka izin berjualan.",
  deviceKind: "Jenis mesin kasir",
  deviceKindDescription:
    "ORP menyimpan struk di perangkat keras CHDÚ. SORP menyimpan penyimpanan terlindungi di server vendor. VRP adalah layanan gratis dari Finančná správa.",
  cashRegisterCode: "Kode mesin kasir",
  cashRegisterCodeDescription:
    "Kode yang diberikan otoritas pajak untuk mesin kasir ini (kód pokladnice).",
  cashRegisterCodePlaceholder: "mis. 88812345678900001",
  isEnabled: "Daftarkan penjualan dengan penyedia ini",
  isEnabledDescription:
    "Saat aktif, setiap penjualan POS yang selesai masuk antrean pendaftaran.",
  certifiedUntil: "Sertifikat berlaku hingga",
  certifiedUntilDescription:
    "Hari terakhir masa berlaku sertifikat mesin kasir. Penjualan diblokir setelah kedaluwarsa.",
  credentialRef: "Referensi kredensial",
  credentialRefDescription:
    "Nama kunci atau sertifikat yang tersimpan. Jangan pernah menempelkan kunci privat atau kata sandi di sini.",
  offlineDeadlineHours: "Batas waktu kirim offline (jam)",
  offlineDeadlineHoursDescription:
    "Struk yang diterbitkan secara offline harus sampai ke otoritas pajak dalam batas waktu ini.",
  response: {
    required: "Struk fiskal wajib",
    blocked: "Penjualan diblokir",
    provider: "Mesin kasir",
    counts: "Antrean struk",
    adapters: "Penyedia tersedia",
    companyName: "Perusahaan",
    country: "Negara",
    saved: "Tersimpan",
  },
  widget: {
    requiredTitle: "eKasa wajib untuk perusahaan ini",
    requiredMessage:
      "Setiap penjualan tunai dan kartu harus didaftarkan online di eKasa (zákon 384/2025 Z. z.). Struk yang tidak terkonfirmasi dalam 5 detik disimpan secara offline dan harus dikirim dalam 96 jam.",
    notRequiredTitle: "Struk fiskal online tidak diwajibkan",
    notRequiredMessage:
      "Negara perusahaan ini tidak memiliki sistem struk fiskal online di pustaka kami. Penjualan POS berjalan seperti biasa.",
    blockedTitle: "Penjualan POS diblokir",
    blockedMessage:
      "Hubungkan dan aktifkan mesin kasir eKasa tersertifikasi. Sebelum itu, kasir tidak dapat menyelesaikan penjualan.",
    readyTitle: "Penjualan terdaftar",
    readyMessage:
      "Penjualan yang selesai masuk antrean dan didaftarkan lewat mesin kasir yang terhubung.",
    noCertifiedProvider:
      "Belum ada penyedia eKasa tersertifikasi di instalasi ini.",
    noProvider: "Belum ada mesin kasir terhubung",
    configure: "Hubungkan mesin kasir",
    edit: "Ganti mesin kasir",
    certified: "Tersertifikasi",
    notCertified: "Tidak tersertifikasi",
    enabled: "Aktif",
    disabled: "Nonaktif",
    certifiedUntilValue: "Sertifikat berlaku hingga {{date}}",
    pending: "Menunggu",
    offline: "Offline",
    failed: "Gagal",
    overdue: "Lewat tenggat",
    queueHint: "Struk yang belum dikonfirmasi oleh otoritas pajak.",
    disclaimer: "Kami menyediakan perangkat lunak, bukan nasihat pajak.",
    pickCompany: {
      title: "Pilih perusahaan",
      message: "Aturan fiskal bergantung pada negara perusahaan.",
    },
    savedTitle: "Mesin kasir disimpan",
    savedBlocked:
      "Penjualan tetap diblokir: penyedia ini belum tersertifikasi untuk eKasa.",
    savedReady:
      "Penjualan yang selesai akan didaftarkan dengan mesin kasir ini.",
    back: "Kembali",
    save: "Simpan mesin kasir",
    sectionProvider: "Penyedia",
    sectionDevice: "Mesin kasir",
  },
  errors: {
    validation: {
      title: "Periksa detail mesin kasir",
      description: "Beberapa nilai masih kosong atau tidak valid.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola struk fiskal.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Hanya pemilik dan admin perusahaan yang dapat mengubah pengaturan fiskal.",
    },
    notFound: {
      title: "Perusahaan tidak ditemukan",
      description: "Perusahaan tidak ada atau Anda bukan anggotanya.",
    },
    conflict: {
      title: "Pengaturan berubah",
      description: "Muat ulang halaman lalu coba lagi.",
    },
    server: {
      title: "Pengaturan fiskal tidak tersedia",
      description: "Coba lagi sebentar lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Coba lagi sebentar lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda terlebih dahulu.",
    },
    deviceKindUnsupported:
      "Penyedia ini tidak mendukung jenis mesin kasir yang dipilih.",
    adapterUnknown: "Penyedia ini tidak ditemukan.",
    sandboxProduction:
      "Penyedia sandbox tidak dapat digunakan di produksi. Pilih penyedia tersertifikasi.",
  },
  success: {
    title: "Pengaturan fiskal dimuat",
    description: "Status struk fiskal untuk perusahaan.",
    savedTitle: "Mesin kasir disimpan",
    savedDescription: "Pengaturan mesin kasir fiskal berhasil disimpan.",
  },
};
