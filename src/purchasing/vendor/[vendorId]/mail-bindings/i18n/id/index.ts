import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "pembelian",
    mailBindings: "tagihan via email",
  },
  list: {
    title: "Pengirim tagihan email",
    titleShort: "Pengirim email",
    description:
      "Pengirim mana yang mengirim tagihan pemasok ini dan ke akun mana tagihan itu dibukukan.",
    success: {
      title: "Pengirim dimuat",
      description: "Daftar sudah terbaru.",
    },
  },
  add: {
    title: "Tambah pengirim",
    titleShort: "Pengirim baru",
    description:
      "Tentukan tagihan email mana yang milik pemasok ini dan ke mana dibukukan.",
    success: {
      title: "Pengirim disimpan",
      description:
        "Saat kotak surat dibaca berikutnya, tagihan dari pengirim ini ikut diambil.",
    },
  },
  edit: {
    title: "Ubah pengirim",
    titleShort: "Ubah",
    description: "Ubah pengirim, akun pembukuan, atau cara draf dibuat.",
    success: {
      title: "Pengirim diperbarui",
      description: "Pembacaan kotak surat berikutnya memakai pengaturan baru.",
    },
  },
  remove: {
    title: "Hapus pengirim",
    titleShort: "Hapus",
    description:
      "Berhenti membaca tagihan dari pengirim ini untuk pemasok ini.",
    consequence:
      "Draf yang sudah dibuat tetap ada. Email baru dari pengirim ini tidak lagi dibaca untuk pemasok ini.",
    success: {
      title: "Pengirim dihapus",
      description: "Email baru dari pengirim ini diabaikan untuk pemasok ini.",
    },
  },
  fields: {
    vendorId: {
      label: "Pemasok",
      description: "Pemasok yang tagihannya datang lewat email.",
    },
    bindingId: {
      label: "Pengirim",
      description: "Pengirim yang akan diubah.",
    },
    sender: {
      label: "Alamat pengirim",
      description:
        "Alamat asal email tagihan. Untuk email yang diteruskan, alamat penerusan Anda sendiri.",
      placeholder: "tagihan@pemasok.example",
    },
    recipient: {
      label: "Masuk ke",
      description:
        "Hanya email ke alamat ini yang dihitung. Kosong berarti alamat mana pun di kotak surat.",
      placeholder: "tagihan@perusahaananda.example",
    },
    debitAccountId: {
      label: "Bukukan ke akun",
      description:
        "Akun beban untuk tagihan ini, atau akun saldo prabayar untuk isi ulang.",
      placeholder: "Pilih akun",
    },
    nativeCurrency: {
      label: "Mata uang tagihan",
      description:
        "Mata uang pemasok bila dokumen tidak menyebutkannya. Kosong berarti dibaca dari dokumen.",
      placeholder: "Dari dokumen",
    },
    costDocument: {
      label: "Jenis dokumen",
      description:
        "Bukti isi ulang menambah saldo prabayar, beban pemasok dibukukan sebagai biaya. Dibutuhkan oleh perhitungan biaya pemasok.",
      placeholder: "Belum diatur",
    },
    autoDraft: {
      label: "Buat draf tagihan otomatis",
      description:
        "Jadwal otomatis menyimpan tagihan lengkap sebagai draf. Perlu alamat masuk, pengirim asli, dan awal subjek.",
    },
    providerSender: {
      label: "Pengirim asli",
      description:
        "Untuk email yang diteruskan: alamat pemasok di dalam pesan yang diteruskan.",
      placeholder: "kwitansi@pemasok.example",
    },
    providerSubjectPrefix: {
      label: "Subjek diawali",
      description:
        "Hanya email dengan subjek asli berawalan teks ini yang dijadikan draf otomatis.",
      placeholder: "Kwitansi Anda dari",
    },
    allowAiReview: {
      label: "Izinkan pemeriksaan berbantuan",
      description:
        "Dokumen yang belum lengkap boleh masuk pemeriksaan berbantuan alih-alih menunggu Anda.",
    },
    isActive: {
      label: "Aktif",
      description: "Pengirim nonaktif tetap tersimpan, tetapi tidak dibaca.",
    },
    bindings: {
      label: "Pengirim email",
    },
    binding: {
      label: "Pengirim email",
    },
    vendorName: {
      label: "Pemasok",
    },
    companyId: {
      label: "Perusahaan",
    },
    canWrite: {
      label: "Boleh mengubah",
    },
    accounts: {
      label: "Akun untuk pembukuan",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Isi ulang prabayar",
      supplierExpense: "Beban pemasok",
    },
  },
  widget: {
    matchingSection: "Pencocokan email",
    bookingSection: "Pencatatan",
    chooseAccount: "Pilih akun",
    panelTitle: "Tagihan via email",
    panelHint:
      "Email dari pengirim ini dibaca dari kotak surat tagihan dan disimpan sebagai draf untuk pemasok ini.",
    empty:
      "Belum ada pengirim. Tambahkan alamat yang dipakai pemasok ini untuk mengirim tagihan.",
    add: "Tambah pengirim",
    edit: "Ubah",
    remove: "Hapus",
    active: "Aktif",
    inactive: "Nonaktif",
    anyRecipient: "Alamat mana pun",
    automatic: "Draf otomatis",
    reviewFirst: "Periksa dulu",
    back: "Kembali",
    cancel: "Batal",
    save: "Simpan pengirim",
    saveChanges: "Simpan perubahan",
    loading: "Memuat pengirim",
    loadFailed: "Pengirim gagal dimuat",
    retry: "Coba lagi",
    account: "Akun",
    arrivesAt: "Masuk ke",
    mode: "Draf",
  },
  errors: {
    validation: {
      title: "Periksa pengirim",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengelola pengirim.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda perlu hak mengelola dokumen perusahaan ini.",
    },
    notFound: {
      title: "Pengirim tidak ditemukan",
      description: "Pengirim ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Pengirim gagal disimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Ada yang salah. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Sudah diatur",
      description:
        "Pemasok ini sudah punya pengirim ini dengan pengaturan yang sama.",
    },
    autoDraftIncomplete:
      "Draf otomatis perlu alamat masuk, pengirim asli, dan awal subjek.",
    accountUnusable:
      "Pilih akun beban yang aktif, atau akun saldo prabayar untuk isi ulang.",
    vendorNotFound: "Pemasok ini tidak ada atau milik perusahaan lain.",
  },
};
