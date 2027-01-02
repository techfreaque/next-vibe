import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pembayaran",
    pdf: "pdf",
    email: "email",
  },
  pdf: {
    invoiceTitle: "PDF faktur",
    invoiceDescription:
      "Unduh faktur PDF/A-3 bermerek lengkap dengan kolom legal, kode QR pembayaran, dan ZUGFeRD XML tertanam.",
    estimateTitle: "PDF penawaran",
    estimateDescription: "Unduh penawaran PDF bermerek.",
    success: "PDF dibuat",
    downloadAction: "Unduh PDF",
    zugferdBadge: "ZUGFeRD / Factur-X EN 16931 tertanam",
    qrBadgeEpc: "Termasuk QR EPC / GiroCode SEPA",
    qrBadgePayBySquare: "Termasuk QR PAY by square",
    filename: "Nama file",
    documentNumber: "Nomor dokumen",
    paymentUrl: "Tautan pembayaran online",
    qrSection: "Kode QR pembayaran",
    back: "Kembali",
  },
  deliver: {
    notSent: "Email belum terkirim",
    retryAction: "Kirim lagi",
    checkOriginal:
      "Kami belum bisa memastikan server menerima email ini. Periksa pengiriman pertama sebelum mengirim salinan lain.",
    retryUnavailable: "Email ini belum bisa dikirim lagi.",
    logTitle: "Log pengiriman email",
    logDescription:
      "Tinjau email faktur yang sudah dikirim dan kirim ulang lampiran PDF lewat pengirim email platform.",
    logSuccess: "Log pengiriman dimuat",
    sendTitle: "Kirim faktur lewat email",
    sendCreditTitle: "Kirim nota kredit lewat email",
    sendCreditDescription:
      "Pelanggan menerima nota kredit sebagai lampiran PDF.",
    sendCreditSuccess: "Nota kredit terkirim",
    sendDescription: "Pelanggan menerima faktur sebagai lampiran PDF.",
    sendEInvoice:
      "Pelanggan menerima faktur elektronik (ZUGFeRD): PDF yang juga bisa dibaca programnya.",
    sendSuccess: "Email terkirim dengan lampiran PDF",
    recipientEmail: "Email penerima",
    recipientName: "Nama penerima",
    customMessage: "Pesan pribadi (opsional)",
    isResend: "Kirim ulang",
    sendAction: "Kirim email dengan PDF",
    resendAction: "Kirim ulang PDF",
    emptyLog: "Belum ada email terkirim",
    emptyLogHint: "Kirim PDF di atas untuk mencatat pengirimannya di sini.",
    sentAt: "Dikirim pada",
    sender: "Dari",
    status: "Status",
    attachment: "Lampiran",
    statusSent: "Terkirim",
    statusFailed: "Gagal",
    resendBadge: "Dikirim ulang",
    subjectInvoice: "Faktur {{number}} dari {{company}}",
    subjectCreditNote: "Nota kredit {{number}} dari {{company}}",
    subjectEstimate: "Penawaran {{number}} dari {{company}}",
    bodyIntro: "Terlampir {{document}} dalam format PDF.",
    bodyPayOnline: "Bayar online:",
    bodyViewLink: "Lihat dokumen:",
    theaBlocked: "Email ERP harus memakai pengirim hi@ platform, bukan thea@.",
    mailerUnavailable:
      "Pengirim email platform belum dikonfigurasi. Periksa akun SMTP bawaan.",
    providerIssued:
      "Stripe sudah menerbitkan faktur untuk pembayaran ini ({{number}}). Catatan ini hanya untuk pembukuan dan tidak dikirim.",
    recipientNotCustomer:
      "{{email}} bukan kontak pelanggan ini. Dokumen hanya dikirim ke alamat email yang tersimpan di data pelanggan.",
    dailyLimitReached:
      "Batas harian tercapai: perusahaan Anda sudah mengirim {{limit}} email dokumen hari ini. Pengiriman bisa lagi setelah tengah malam UTC.",
  },
  fields: {
    invoiceId: "Faktur",
    estimateId: "Penawaran",
    documentType: "Jenis dokumen",
    pdfBase64: "Data PDF",
    contentType: "Tipe konten",
    hasZugferd: "ZUGFeRD tertanam",
    eInvoice: "Dikirim sebagai faktur elektronik",
    qrKind: "Format QR",
    qrSvg: "Pratinjau QR",
    deliveries: "Pengiriman",
    deliveryId: "Pengiriman",
    messageId: "ID pesan",
  },
  errors: {
    validation: {
      title: "Periksa input Anda",
      description: "Masukkan dokumen dan alamat email penerima yang valid.",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses dokumen PDF dan pengiriman email.",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Peran perusahaan Anda tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Dokumen tidak ditemukan",
      description:
        "Faktur, nota kredit, atau penawaran yang diminta tidak ada.",
    },
    server: {
      title: "Pengiriman dokumen gagal",
      description: "Gagal membuat PDF atau mengirim email. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda masih ada di formulir ini.",
    },
    conflict: {
      title: "Dokumen belum siap",
      description:
        "Terbitkan dokumen terlebih dahulu sebelum mengirim via email.",
    },
  },
};
