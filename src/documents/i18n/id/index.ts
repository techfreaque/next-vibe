import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Dokumen",
  tags: {
    documents: "Dokumen",
    attachments: "Lampiran",
  },
  enums: {
    recordType: {
      company: "File umum perusahaan",
      privateCompany: "File privat perusahaan",
      invoice: "Faktur",
      estimate: "Penawaran",
      bill: "Tagihan pemasok",
      salesOrder: "Pesanan penjualan",
      purchaseOrder: "Pesanan pembelian",
      journalEntry: "Entri jurnal",
      product: "Produk",
      contact: "Kontak",
      bankStatementLine: "Baris rekening koran",
      expenseReport: "Laporan pengeluaran",
      vendorCredit: "Nota kredit pemasok",
    },
  },
  linkCustomer: {
    pick: "Pilih pelanggan",
    search: "Cari pelanggan berdasarkan nama",
    title: "Tautkan ke pelanggan",
    description: "Pilih pelanggan yang terkait dengan berkas ini.",
    done: "{{filename}} kini terlampir pada {{customerName}}.",
    conflict:
      "Berkas sudah ditautkan atau pelanggan sudah memiliki salinannya.",
    customerMissing: "Pilih pelanggan dari perusahaan ini.",
  },
  filing: {
    copyAddress: "Salin alamat berkas",
    duplicateNext:
      "Pilih berkas lain atau kembali ke dokumen dan cari nama berkas yang disebutkan.",
    fileFormat: "Format berkas",
    technicalDetails: "Informasi teknis",
    formatCode: "Kode format",
    checkValue: "Nilai pemeriksaan berkas (SHA-256)",
    folder: "Folder",
    folderHelp: "Ketik nama folder yang sudah ada atau nama folder baru.",
    withoutFolder: "Tanpa folder",
    inFolder: "Di folder “{{folder}}”",
    save: "Simpan berkas",
    saved: "Berkas “{{filename}}” sudah tersimpan.",
    back: "Kembali ke dokumen",
    linkRecord: "Tautkan ke pelanggan atau catatan lain",
    extras: "Catatan dan kata kunci",
    share: "Salin tautan untuk rekan kerja",
    copied: "Tautan disalin",
    shareAccess:
      "Rekan yang sudah punya akses ke berkas ini dapat membuka alamatnya.",
    afterCopy:
      "Tempel tautan di pesan untuk rekan yang sudah punya akses ke berkas ini.",
    copyError: "Coba salin tautan sekali lagi.",
    keepExtension: "Pertahankan ekstensi asli berkas.",
    open: "Lihat berkas",
  },
  errors: {
    recordRequired: "Pilih data yang akan dilampiri file.",
    validation: {
      title: "Periksa data file",
      description: "Ada kolom yang kosong atau formatnya salah.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Masuk untuk mengelola file perusahaan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "File atau data ini tidak ada di perusahaan.",
    },
    conflict: {
      title: "Sudah dilampirkan",
      description: "File yang sama persis sudah terlampir di data ini.",
    },
    server: {
      title: "Gagal menyimpan",
      description: "Terjadi gangguan server. Coba lagi sebentar lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda, lalu coba lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Ada kesalahan yang tidak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Unggah atau batalkan file yang dipilih terlebih dahulu.",
    },
    tooLarge: "Ukuran file lebih dari {{size}}.",
    badType:
      "Format yang diizinkan: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT, dan ODS. Isi file harus sesuai dengan ekstensinya.",
    invalidContent: "Isi file tidak dapat dibaca.",
    duplicate: "File yang sama persis sudah dilampirkan sebagai {{filename}}.",
    evidence:
      "File ini disimpan sebagai bukti transaksi dan tidak dapat dihapus. Unggah versi yang lebih baru sebagai gantinya.",
    recordClosed:
      "Laporan biaya ini sudah diposting, dibayar, atau dibatalkan, jadi tidak bisa menerima file baru.",
    deleteRole:
      "Hanya pengunggah, pemilik, atau admin yang dapat menghapus file ini.",
    includeDeleted:
      "Hanya pemilik dan admin yang dapat melihat file yang dihapus.",
  },
  fields: {
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik file.",
    },
    recordType: {
      label: "Jenis data",
      description: "Jenis data tempat file ini dilampirkan.",
    },
    recordId: {
      label: "Data",
      description: "ID faktur, pesanan, entri jurnal, produk, atau kontak.",
    },
    filename: {
      label: "Nama file",
      description:
        "Nama beserta ekstensi, misalnya pesanan-ditandatangani.pdf.",
    },
    mimeType: {
      label: "Jenis file",
      description: "Tipe MIME file, misalnya application/pdf.",
    },
    contentBase64: {
      label: "File",
      description: "Isi file dalam encoding Base64. Maksimal 10 MB.",
    },
    note: {
      label: "Catatan",
      description:
        "Opsional: keterangan file, misalnya sudah ditandatangani pelanggan.",
    },
    tags: {
      label: "Tag",
      description: "Label opsional agar file mudah dicari nanti.",
    },
    tag: {
      label: "Tag",
      description: "Tampilkan hanya file dengan tag ini.",
    },
    search: {
      label: "Cari",
      description:
        "Cari berkas berdasarkan nama, catatan, atau nama maupun nomor catatan yang ditautkan.",
      placeholder: "Cari file",
    },
    includeDeleted: {
      label: "Tampilkan yang dihapus",
      description: "Sertakan file yang dihapus (pemilik dan admin).",
    },
    page: { label: "Halaman", description: "Nomor halaman." },
    pageSize: { label: "Per halaman", description: "Jumlah file per halaman." },
    attachmentId: {
      label: "File",
      description: "ID file yang dilampirkan.",
    },
    reason: {
      label: "Alasan",
      description: "Alasan file dihapus. Tetap tercatat di jejak audit.",
    },
  },
  response: {
    id: "ID file",
    filename: "Nama file",
    mimeType: "Jenis",
    length: "Ukuran",
    recordType: "Jenis data",
    recordId: "ID data",
    recordLabel: "Data",
    note: "Catatan",
    tags: "Tag",
    uploadedBy: "Diunggah oleh",
    createdAt: "Diunggah",
    deletedAt: "Dihapus",
    sha256: "SHA-256",
    total: "File",
    canWrite: "Boleh mengunggah",
    contentBase64: "Isi",
    bytesNote: "Unduhan",
    isEvidence: "Bukti transaksi",
  },
  upload: {
    title: "Unggah file",
    description: "Unggah file perusahaan atau lampirkan ke data terkait.",
    success: {
      title: "File terlampir",
      description: "File sudah tersimpan di data ini.",
    },
    widget: {
      destination: "Lampirkan ke",
      privateFileHint:
        "Hanya pemilik dan admin perusahaan yang bisa membuka file ini.",
      chooseTypeHint:
        "Unggah file umum perusahaan atau pilih data yang terkait dengan file tersebut.",
      pick: "Pilih file",
      reading: "Membaca file...",
      submit: "Lampirkan",
      attached: "{{filename}} terlampir",
      another: "Lampirkan file lain",
      hint: "PDF, gambar, dokumen kantor, XML, TXT, atau CSV. Ukuran maksimal {{size}}.",
    },
  },
  list: {
    title: "Dokumen",
    titleShort: "Dokumen",
    description: "Dokumen perusahaan dan file yang dilampirkan ke datanya.",
    success: {
      title: "File dimuat",
      description: "Daftar file sudah terbaru.",
    },
    widget: {
      upload: "Unggah file",
      empty: "Belum ada file.",
      emptyHint:
        "Unggah file umum perusahaan atau pilih data yang terkait dengan file tersebut.",
      emptyRecord: "Belum ada file di data ini.",
      count: "{{count}} file",
      countOne: "1 file",
      presetRecent: "Unggahan terbaru",
      presetInvoices: "Faktur",
      presetBills: "Tagihan pemasok",
      presetOrders: "Pesanan penjualan",
      presetEntries: "Entri jurnal",
      download: "Unduh",
      openRecord: "Buka data",
      delete: "Hapus",
      deleted: "Dihapus",
      evidence: "Bukti",
      by: "oleh {{name}}",
      noCompany: "Bergabung atau buat perusahaan untuk menyimpan file.",
      panelTitle: "File",
      attach: "Lampirkan file",
      allTypes: "Semua jenis",
      back: "Kembali",
      retry: "Coba lagi",
      loading: "Memuat file...",
      emptyFiltered: "Tidak ada file yang cocok dengan filter ini.",
      clearFilters: "Hapus filter",
      colFile: "File",
      colRecord: "Data",
      colSize: "Ukuran",
      colUploaded: "Diunggah",
    },
  },
  download: {
    title: "Unduh file",
    description: "Ambil satu file lampiran beserta nama dan jenisnya.",
    success: {
      title: "File siap",
      description: "File siap diunduh.",
    },
    agentNote:
      "Isi file tidak dikirim ke AI atau pemanggil MCP. Buka data di aplikasi web untuk mengunduh atau melihat pratinjaunya.",
    widget: {
      download: "Unduh",
      noPreview:
        "Tidak ada pratinjau untuk jenis file ini. Unduh untuk membukanya.",
      webOnly: "Buka aplikasi web untuk mengunduh file ini.",
      back: "Kembali",
      openPdf: "Buka PDF",
      details: "Detail file",
      previewExcerpt:
        "Pratinjau ini menampilkan bagian awal. Unduh file untuk membaca sisanya.",
      previewAlt: "Pratinjau {{filename}}",
    },
  },
  delete: {
    title: "Hapus file",
    description:
      "Hapus file dari data. File pada catatan akuntansi yang sudah diposting tetap disimpan sebagai bukti transaksi.",
    success: {
      title: "File dihapus",
      description:
        "File disembunyikan dari data dan tetap tercatat di jejak audit.",
    },
    widget: {
      confirm: "Hapus file",
      done: "{{filename}} dihapus",
      warning:
        "File akan hilang dari data. Pemilik dan admin masih dapat melihatnya di daftar file yang dihapus.",
    },
  },
};
