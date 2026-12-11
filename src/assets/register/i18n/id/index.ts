import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "aset tetap",
    lowValue: "aset bernilai rendah",
    transfers: "mutasi aset",
    counts: "stock opname aset",
  },
  enums: {
    countStatus: {
      open: "Sedang dihitung",
      approved: "Disetujui",
    },
    countResult: {
      pending: "Belum dihitung",
      found: "Ada di tempat",
      moved: "Ada di tempat lain",
      damaged: "Rusak",
      missing: "Hilang",
      unregistered: "Tidak tercatat",
    },
    transferSource: {
      transfer: "Mutasi",
      count: "Stock opname",
      edit: "Ubah kartu aset",
    },
    lowValueState: {
      candidate: "Belum dibukukan",
      expensed: "Dibebankan",
      capitalized: "Dikapitalisasi",
    },
  },
  fields: {
    companyId: "Perusahaan",
    assetId: "Aset",
    inventoryNumber: "No. inventaris",
    name: "Aset",
    acquisitionCost: "Harga perolehan",
    currency: "Mata uang",
    acquiredOn: "Diperoleh",
    location: "Lokasi",
    responsiblePerson: "Penanggung jawab",
    department: "Departemen",
    custodian: "Pemegang",
    state: "Status",
    expensedOn: "Dibukukan",
    journalEntry: "Jurnal",
    threshold: "Batas nilai rendah",
    thresholdHelp:
      "Aset sampai nilai ini langsung dibebankan dan tetap dicatat di luar neraca.",
    thresholdSource: "Batas dari",
    legalBasis: "Dasar hukum",
    eventDate: "Tanggal pembukuan",
    expenseAccountId: "Akun beban",
    clearingAccountId: "Akun tempat pembelian dicatat",
    clearingAccountHelp:
      "Biasanya akun perantara perolehan aset tempat tagihan pemasok dibukukan.",
    notes: "Catatan",
    transferDate: "Tanggal mutasi",
    toLocation: "Lokasi baru",
    toResponsible: "Penanggung jawab baru",
    toResponsibleHelp: "Kosongkan untuk memakai nama pemegang baru.",
    toDepartmentId: "Departemen baru",
    toEmployeeId: "Pemegang baru",
    reason: "Alasan",
    source: "Sumber",
    from: "Dari",
    to: "Ke",
    countDate: "Tanggal stock opname",
    countNumber: "Stock opname",
    scopeLocation: "Hanya lokasi ini",
    scopeDepartmentId: "Hanya departemen ini",
    status: "Status",
    lineId: "Baris",
    result: "Hasil",
    observedLocation: "Ditemukan di",
    note: "Catatan",
    description: "Deskripsi barang",
    expected: "Seharusnya",
    found: "Ditemukan",
    moved: "Pindah",
    damaged: "Rusak",
    missing: "Hilang",
    unregistered: "Tidak tercatat",
    pending: "Belum dihitung",
    missingCost: "Harga perolehan aset yang hilang",
    total: "Total",
    items: "Aset",
    transfers: "Mutasi",
    counts: "Stock opname",
    lines: "Baris",
    approvalNote: "Catatan persetujuan",
    approvedBy: "Disetujui",
  },
  lowValue: {
    list: {
      title: "Aset bernilai rendah",
      titleShort: "Nilai rendah",
      description:
        "Aset di bawah batas Anda: langsung dibebankan, tetap tercatat untuk stock opname dan penanggung jawab.",
      success: "Aset bernilai rendah dimuat",
      show: "Tampilkan",
      empty: "Tidak ada aset bernilai rendah",
      emptyMessage:
        "Tidak ada aset dalam mata uang ini di bawah batas. Daftarkan aset baru atau naikkan batasnya.",
      sourceCompany: "Kebijakan akuntansi Anda",
      sourceProfile: "Bawaan negara (draf, cek dengan akuntan Anda)",
      sourceNone: "Belum diatur",
      noThreshold:
        "Perusahaan ini belum punya batas nilai rendah. Atur dulu agar aset bisa digolongkan.",
      otherCurrency:
        "Aset dengan mata uang lain, tidak dibandingkan dengan batas: {{count}}",
      expense: "Bebankan",
      setPolicy: "Atur batas",
    },
    policy: {
      title: "Batas nilai rendah",
      titleShort: "Atur batas",
      description:
        "Kebijakan akuntansi Anda: aset sampai nilai ini dibebankan saat dibeli dan tetap dicatat di luar neraca.",
      success: "Batas disimpan",
      submit: "Simpan batas",
    },
    expense: {
      title: "Bebankan aset bernilai rendah",
      titleShort: "Bebankan",
      description:
        "Membukukan seluruh harga perolehan dalam satu jurnal ke akun beban. Aset tetap tercatat untuk stock opname dan penanggung jawab, tanpa penyusutan.",
      success: "Aset dibebankan",
      submit: "Bukukan beban",
      replay: "Sudah dibukukan sebelumnya",
    },
  },
  transfers: {
    list: {
      title: "Mutasi aset",
      titleShort: "Mutasi",
      description:
        "Siapa memegang aset apa, di mana, dan sejak kapan: setiap perpindahan antar lokasi, orang, dan departemen.",
      success: "Mutasi dimuat",
      show: "Tampilkan",
      empty: "Belum ada mutasi",
      emptyMessage: "Mutasikan aset untuk memulai riwayatnya.",
      newTransfer: "Mutasikan aset",
    },
    create: {
      title: "Mutasikan aset",
      titleShort: "Mutasi",
      description:
        "Memindahkan aset ke lokasi, orang, atau departemen lain. Penempatan lama dan baru tetap ada di riwayat.",
      success: "Aset dimutasikan",
      submit: "Mutasikan",
    },
  },
  counts: {
    list: {
      title: "Stock opname aset",
      titleShort: "Stock opname",
      description:
        "Penghitungan fisik aset tetap: apa yang ditemukan, apa yang pindah, apa yang hilang.",
      success: "Stock opname dimuat",
      show: "Tampilkan",
      empty: "Belum ada stock opname",
      emptyMessage:
        "Mulai stock opname untuk mencocokkan catatan dengan kondisi di lapangan.",
      newCount: "Mulai stock opname",
      open: "Buka",
    },
    create: {
      title: "Mulai stock opname aset",
      titleShort: "Mulai stock opname",
      description:
        "Menampilkan semua aset tercatat per tanggal stock opname (atau satu lokasi atau departemen) untuk dicentang di lapangan.",
      success: "Stock opname dimulai",
      submit: "Mulai stock opname",
    },
    detail: {
      title: "Stock opname aset",
      titleShort: "Stock opname",
      description:
        "Centang setiap aset lalu setujui stock opname setelah semua baris selesai.",
      success: "Stock opname dimuat",
      record: "Catat",
      addFind: "Tambah barang yang tidak tercatat",
      approve: "Setujui stock opname",
      retire: "Hapuskan",
      allCounted:
        "Semua baris sudah dihitung. Setujui stock opname agar perpindahan diterapkan.",
      pendingLeft: "Baris yang belum dihitung: {{count}}",
      missingHint:
        "Aset yang hilang tetap tercatat sampai Anda menghapuskannya dengan alasan.",
      approvedOn: "Disetujui pada {{date}}",
    },
    record: {
      title: "Catat hasil stock opname",
      titleShort: "Catat",
      description:
        "Apa yang Anda temukan untuk aset ini? Untuk barang yang tidak tercatat, kosongkan barisnya dan tulis deskripsinya.",
      success: "Hasil dicatat",
      submit: "Simpan hasil",
    },
    approve: {
      title: "Setujui stock opname aset",
      titleShort: "Setujui",
      description:
        "Menutup stock opname. Aset yang ditemukan di tempat lain pindah ke lokasi yang dicatat, yang hilang didaftar untuk dihapuskan.",
      success: "Stock opname disetujui",
      submit: "Setujui",
      moved: "Aset dipindah ke lokasi baru: {{count}}",
      skipped:
        "Dilewati karena aset dimutasikan setelah stock opname dimulai: {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk bekerja dengan daftar aset.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description:
        "Untuk ini Anda perlu peran akuntan, admin, atau pemilik di perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Aset atau stock opname ini tidak ada di perusahaan ini.",
    },
    server: {
      title: "Terjadi kesalahan",
      description: "Daftar aset tidak bisa diperbarui. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi sesuatu yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description:
        "Data sudah berubah atau statusnya tidak sesuai. Muat ulang lalu coba lagi.",
    },
    noThreshold: "Atur dulu batas nilai rendah untuk perusahaan ini.",
    aboveThreshold: "Harga aset ini di atas batas nilai rendah.",
    currencyMismatch: "Mata uang aset berbeda dengan mata uang batas.",
    notAcquired:
      "Hanya aset yang belum mulai dipakai yang bisa dibebankan sebagai aset bernilai rendah.",
    alreadyPosted: "Aset ini sudah punya kapitalisasi atau jurnal lain.",
    periodClosed: "Tanggal pembukuan ada di periode yang sudah ditutup.",
    accountsInvalid:
      "Pilih dua akun berbeda yang aktif dan bisa dibukukan di perusahaan ini.",
    journalPostFailed: "Jurnal tidak bisa dibukukan.",
    retired: "Aset yang sudah dihapuskan tidak bisa dimutasikan.",
    nothingChanged: "Ubah setidaknya lokasi, orang, atau departemen.",
    dateBeforeAcquired: "Tanggalnya sebelum aset diperoleh.",
    dateBeforeLastTransfer: "Tanggalnya sebelum mutasi terakhir aset ini.",
    dateInFuture: "Tanggal tidak boleh di masa depan.",
    departmentInvalid: "Pilih departemen aktif di perusahaan ini.",
    employeeInvalid: "Pilih karyawan aktif di perusahaan ini.",
    countClosed: "Stock opname ini sudah disetujui.",
    pendingLines: "Hitung semua baris sebelum menyetujui.",
    lineInvalid: "Pilih baris dari stock opname ini.",
    descriptionRequired: "Tulis deskripsi barang yang ditemukan.",
    observedLocationRequired: "Isi lokasi tempat aset ditemukan.",
    unregisteredNoLine:
      "Barang yang tidak tercatat tidak punya baris: kosongkan barisnya.",
    noAssetsInScope:
      "Tidak ada aset tercatat yang cocok dengan stock opname ini.",
  },
};
