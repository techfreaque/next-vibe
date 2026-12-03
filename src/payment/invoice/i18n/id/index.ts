import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
    transactions: "transaksi",
  },
  defaultItem: "Item faktur",
  success: {
    created: "Faktur berhasil dibuat",
  },
  post: {
    title: "Buat faktur Stripe",
    titleShort: "Faktur Stripe",
    description: "Buat faktur Stripe untuk pelanggan",
    form: {
      title: "Detail faktur",
      description: "Masukkan jumlah, mata uang, dan tanggal jatuh tempo",
    },
    response: {
      success: "Faktur berhasil dibuat",
      message: "Pesan status",
      invoice: {
        title: "Detail faktur",
        description: "Informasi faktur yang dibuat",
        id: "ID faktur",
        userId: "ID pengguna",
        stripeInvoiceId: "ID faktur Stripe",
        invoiceNumber: "Nomor faktur",
        amount: "Jumlah",
        currency: "Mata uang",
        status: "Status",
        invoiceUrl: "URL faktur",
        invoicePdf: "PDF faktur",
        dueDate: "Jatuh tempo",
        paidAt: "Waktu pembayaran",
        createdAt: "Waktu dibuat",
        updatedAt: "Waktu diperbarui",
      },
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        detail: "Gagal membuat faktur ({{error}})",
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        noStripeCustomer: "Akun Anda belum terhubung ke data pelanggan Stripe",
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
    widget: {
      back: "Kembali",
    },
  },
  customerId: {
    label: "Pelanggan",
    description: "Pilih akun yang terhubung dengan pelanggan Stripe.",
    placeholder: "Cari pelanggan",
  },
  amount: {
    label: "Jumlah",
    description: "Jumlah faktur",
    placeholder: "Masukkan jumlah",
  },
  currency: {
    label: "Mata uang",
    description: "Kode mata uang",
    placeholder: "Pilih mata uang",
    usd: "Dolar AS (USD)",
    eur: "Euro (EUR)",
    pln: "Zloty Polandia (PLN)",
    gbp: "Pound Inggris (GBP)",
  },
  description: {
    label: "Deskripsi",
    description: "Deskripsi faktur",
    placeholder: "Masukkan deskripsi",
  },
  dueDate: {
    label: "Jatuh tempo",
    description: "Tanggal jatuh tempo pembayaran",
    placeholder: "Pilih tanggal jatuh tempo",
  },
  metadata: {
    label: "Metadata",
    description: "Metadata tambahan",
    placeholder: "Masukkan metadata dalam format JSON",
  },
};
