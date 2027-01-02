import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
  },
  post: {
    title: "Terbitkan faktur",
    titleShort: "Terbitkan faktur",
    description:
      "Faktur mendapat nomor resmi dan masuk ke pembukuan. Setelah itu faktur hanya bisa dibatalkan atau dikoreksi dengan nota kredit.",
    form: {
      title: "Terbitkan faktur",
      description: "Buat tautan tampilan pelanggan setelah diterbitkan.",
    },
    response: {
      success: "Faktur diterbitkan",
      message: "Pesan status",
      viewUrl: "URL tampilan pelanggan",
    },
    errors: {
      invoiceLines:
        "Tambahkan baris faktur dengan total positif sebelum menerbitkan.",
      posting:
        "Periksa total faktur, mata uang perusahaan, periode akuntansi, dan akun posting.",
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Faktur tidak berstatus draf",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Faktur diterbitkan",
      description: "Tautan tampilan pelanggan siap dibagikan.",
    },
  },
  invoiceId: {
    label: "ID faktur",
    description: "ID faktur yang akan dikirim",
    placeholder: "Masukkan ID faktur",
  },
  delivery: {
    share: "Bagikan faktur",
    description:
      "Salin tautan tampilan pelanggan atau kirim ke email yang tersimpan di faktur.",
    send: "Kirim lewat email",
    confirmDescription:
      "Kirim tautan faktur ke penerima yang sudah dipastikan.",
    recipient: "Penerima faktur",
    noRecipient:
      "Belum ada penerima yang memenuhi syarat di faktur ini. Anda tetap bisa menyalin tautannya.",
    status: "Status email",
    notIssued: "Hanya faktur yang sudah diterbitkan yang dapat dibagikan.",
    recipientChanged:
      "Penerima faktur telah berubah atau tidak tersedia. Buka kembali Bagikan faktur.",
    emailSubject: "Faktur {{number}}",
    emailText:
      "{{company}} telah menerbitkan faktur {{number}}. Buka faktur di sini:\n{{url}}",
    states: {
      ready: "Siap dikirim",
      pending:
        "Pengiriman email sedang berjalan atau belum terkonfirmasi. Pengiriman dijeda.",
      accepted: "Diterima oleh server email.",
      retryable: "Server email belum terjangkau. Anda dapat mencoba lagi.",
      uncertain:
        "Status pengiriman email belum dapat dipastikan. Konfirmasi dengan penerima sebelum mengirim tautan secara terpisah.",
    },
  },
  widget: {
    customerMissing:
      "Faktur ini tidak punya pelanggan, jadi tidak ada penerimanya. Buat lagi dan pilih pelanggan.",
    emailFailed: "Faktur sudah terbit, tetapi email tidak terkirim: {{reason}}",
    issued: "Faktur {{number}} sudah diterbitkan.",
    sentTo: "Terkirim ke {{email}}.",
    emailTo: "Kirim ke",
    explain:
      "Pelanggan menerima faktur dalam bentuk PDF. Setelah itu faktur tidak bisa diubah.",
    explainEInvoice:
      "Pelanggan menerima faktur elektronik (ZUGFeRD): PDF yang juga bisa dibaca programnya. Setelah itu faktur tidak bisa diubah.",
    issueOnly: "Terbitkan tanpa mengirim",
    issueAndSend: "Terbitkan dan kirim",
    back: "Kembali",
    submit: "Terbitkan faktur",
    sent: "Belum dikirim.",
    copy: "Salin tautan pelanggan",
    copied: "Tautan disalin",
    copyError: "Gagal menyalin tautan. Pilih lalu salin URL di atas.",
    viewUrl: "Tautan tampilan pelanggan",
  },
};
