import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posisi",
    section: "Bagian",
    unit: "Satuan",
  },
  category: "Pembayaran",
  tags: { payment: "payment", invoice: "invoice" },
  get: {
    title: "Lihat faktur",
    titleShort: "Lihat faktur",
    description:
      "Buka tampilan publik faktur lewat tautan dengan token akses aman",
    form: {
      title: "Faktur",
      description: "Lihat rincian faktur Anda",
    },
    response: {
      id: "ID faktur",
      invoiceNumber: "Nomor faktur",
      currency: "Mata uang",
      status: "Status",
      amount: "Jumlah",
      dueDate: "Jatuh tempo",
      notes: "Catatan",
      createdAt: "Tanggal terbit",
      companyName: "Perusahaan",
      companyEmail: "Email perusahaan",
      paymentUrl: "Tautan pembayaran online",
      bankIban: "IBAN",
      bankBic: "BIC",
      qrKind: "Standar pembayaran QR",
      qrSvg: "Kode QR pembayaran",
      lineId: "ID baris",
      lineDescription: "Deskripsi",
      productId: "Produk",
      quantity: "Kuantitas",
      unitPrice: "Harga satuan",
      taxRate: "Tarif pajak",
      taxAmount: "Pajak",
      lineTotal: "Total baris",
      sortOrder: "Urutan",
      lineCreatedAt: "Dibuat",
      lineUpdatedAt: "Diperbarui",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Tautan tidak valid",
        description: "Tautan faktur tidak valid atau formatnya salah",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Tautan faktur tidak valid atau sudah kedaluwarsa",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik status faktur" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: { title: "Faktur", description: "Rincian faktur Anda" },
  },
  invoiceId: { label: "ID faktur", description: "Faktur yang ingin dilihat" },
  token: {
    label: "Token untuk melihat faktur",
    description: "Token akses aman dari email faktur Anda",
  },
  widget: {
    submit: "Lihat faktur",
    payOnline: "Bayar online",
    noLongerValid: "Faktur ini sudah tidak berlaku",
    noLongerValidHint:
      "Pengirim sudah membatalkannya. Jangan dibayar. Ada pertanyaan? Hubungi perusahaan yang mengirimnya.",
    bankTransfer: "Transfer bank",
    scanToPay: "Pindai dengan aplikasi bank Anda",
    epcQr: "SEPA GiroCode (EPC)",
    payBySquareQr: "PAY by square",
  },
};
