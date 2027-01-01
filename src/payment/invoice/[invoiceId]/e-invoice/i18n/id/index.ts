import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Faktur elektronik",
  titleShort: "Faktur elektronik",
  description:
    "Ekspor faktur atau nota kredit terbit sebagai file Peppol BIS Billing 3.0 (UBL, EN 16931).",
  invoiceId: {
    label: "Faktur",
    description: "Faktur atau nota kredit terbit yang akan diekspor",
  },
  buyerReference: {
    label: "Referensi pembeli",
    description:
      "Gunakan referensi dari pembeli. Untuk instansi publik Jerman, masukkan Leitweg-ID mereka.",
  },
  response: {
    invoiceNumber: "Nomor dokumen",
    isCreditNote: "Nota kredit",
    fileName: "Nama file",
    ready: "Siap dikirim",
    missingFields: "Rincian yang kurang",
    xml: "XML",
  },
  sandbox: {
    unavailable: "Uji coba Peppol tersedia untuk faktur perusahaan.",
    recipientUnavailable: "Penerima uji coba tidak ditemukan.",
    rejected: "Lingkungan uji coba menolak dokumen.",
    failed: "Uji coba Peppol tidak dapat diselesaikan.",
    run: "Jalankan uji coba Peppol",
    description:
      "Uji coba memakai pemeriksaan data yang sama seperti saat ekspor. Pencarian penerima dan pengiriman disimulasikan secara lokal. Pengiriman yang sah memerlukan penyedia Peppol aktif.",
    received: "Diterima di lingkungan uji coba",
    validationFailed: "Dokumen tidak lolos validasi uji coba",
    receipt: "Bukti penerimaan uji coba {{receiptId}}",
    recipient: "Penerima uji coba lokal {{recipient}}",
    sha256: "SHA-256 XML yang diterima {{sha256}}",
  },
  widget: {
    suggested: {
      xrechnung:
        "Pelanggan ini instansi publik dengan Leitweg-ID: kirim XRechnung.",
      zugferd:
        "Pelanggan Jerman: kirim faktur PDF. Faktur elektronik ada di dalamnya (ZUGFeRD).",
      peppol:
        "Pelanggan di luar negeri atau tanpa alamat Jerman: kirim berkas XML di bawah.",
    },
    xrechnungMore: "XRechnung untuk instansi pemerintah Jerman juga memerlukan",
    editCustomer: "Ubah pelanggan",
    editCompany: "Ubah perusahaan",
    groupInvoice: "Faktur",
    groupCustomer: "Pelanggan",
    groupCompany: "Perusahaan Anda",
    frozenHint:
      "Faktur yang sudah terbit tidak berubah lagi. Lengkapi datanya untuk faktur berikutnya. Jika pelanggan memerlukan faktur ini sebagai e-faktur, batalkan lalu terbitkan ulang.",
    missingFrozen: "Faktur ini terbit tanpa data berikut",
    peppol: "Unduh Peppol XML",
    slovak: "Unduh eFaktúra XML",
    xrechnung: "XRechnung XML",
    sendHint: "Kirim XML yang diunduh melalui penyedia e-invoicing Anda.",
    back: "Kembali",
    submit: "Siapkan faktur elektronik",
    invoice: "Faktur {{number}}",
    creditNote: "Nota kredit {{number}}",
    ready: "Siap. Semua rincian wajib EN 16931 sudah lengkap.",
    missing: "Lengkapi rincian berikut sebelum mengirim file:",
    download: "Unduh XML",
    copy: "Salin XML",
    copied: "XML disalin",
    copyFailed: "Gagal menyalin XML",
    preview: "Tampilkan XML",
    disclaimer: "Kami menyediakan alat bantu, bukan nasihat pajak.",
  },
  fields: {
    bt10: "Referensi pembeli",
    bt35: "Alamat jalan penjual",
    bt37: "Kota penjual",
    bt38: "Kode pos penjual",
    bt42: "Telepon penjual",
    bt43: "Email penjual",
    bt50: "Alamat jalan pembeli",
    bt52: "Kota pembeli",
    bt53: "Kode pos pembeli",
    bt1: "Nomor dokumen",
    bt2: "Tanggal terbit",
    bt5: "Mata uang",
    bt9: "Tanggal jatuh tempo",
    bt27: "Nama perusahaan Anda",
    bt31: "Nomor PPN Anda",
    bt34: "Alamat elektronik Anda (Nomor PPN, NPWP, atau nomor perusahaan)",
    bt40: "Negara perusahaan Anda",
    bt44: "Nama pelanggan",
    bt48: "Nomor PPN pelanggan",
    bt49: "Alamat elektronik pelanggan (Nomor PPN, NPWP, atau nomor perusahaan)",
    bt55: "Alamat pelanggan beserta negara",
    bt153: "Deskripsi pada setiap baris",
    bg25: "Minimal satu baris",
  },
  errors: {
    validation: {
      title: "Permintaan tidak valid",
      description: "Periksa referensi faktur.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Faktur elektronik gagal dimuat.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengekspor faktur elektronik.",
    },
    forbidden: {
      title: "Tanpa akses",
      description: "Anda tidak memiliki akses ke dokumen ini.",
    },
    notFound: {
      title: "Dokumen tidak ditemukan",
      description: "Faktur ini tidak ada.",
    },
    server: {
      title: "Ekspor gagal",
      description: "Faktur elektronik tidak dapat dibuat. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan perubahan Anda terlebih dahulu.",
    },
    conflict: {
      title: "Belum diterbitkan",
      description:
        "Terbitkan faktur terlebih dahulu sebelum mengekspornya sebagai faktur elektronik.",
    },
  },
  success: {
    title: "Faktur elektronik siap",
    description: "File Peppol siap digunakan.",
  },
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
    eInvoice: "faktur-elektronik",
  },
};
