import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "payment",
    invoice: "invoice",
    ar: "ar",
  },
  post: {
    title: "Salin faktur",
    titleShort: "Salin faktur",
    description:
      "Salin faktur yang ada menjadi draf baru. Semua item, pelanggan, perusahaan, dan mata uang ikut disalin. Faktur baru memakai nomor baru dan tanggal hari ini.",
    form: {
      title: "Salin faktur",
      description: "Buat draf faktur baru dari faktur ini",
    },
    response: {
      success: "Faktur berhasil disalin",
      message: "Pesan status",
      invoice: {
        title: "Faktur baru",
        subtitle: "Salinan draf faktur",
        id: "Faktur",
        companyId: "Perusahaan",
        customerId: "Pelanggan",
        invoiceSequenceNumber: "Nomor faktur",
        currency: "Mata uang",
        status: "Status",
        dueDate: "Jatuh tempo",
        notes: "Catatan",
        amount: "Jumlah",
        createdAt: "Dibuat",
        updatedAt: "Diperbarui",
      },
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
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
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Faktur berhasil disalin sebagai draf baru",
    },
  },
  invoiceId: {
    label: "Faktur",
    description: "ID faktur yang ingin disalin",
    placeholder: "Masukkan ID faktur",
  },
  widget: {
    duplicate: "Salin",
    cancel: "Batal",
    loading: "Memuat faktur…",
    total: "Total",
    duplicateNote:
      "Draf baru memakai pelanggan, mata uang, dan rincian yang sama. Draf mendapat nomor sendiri saat Anda menerbitkannya.",
    back: "Kembali",
    submit: "Salin faktur",
    duplicated: "Faktur berhasil disalin",
    invoiceNumber: "Nomor faktur",
    viewDuplicate: "Buka salinan",
  },
};
