import { translations as companyTranslations } from "@/companies/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Pemilik",
      admin: "Admin",
      member: "Anggota",
      accountant: "Akuntan",
      viewer: "Pengamat",
    },
  },
  tags: {
    companies: "Perusahaan",
    get: "Ambil",
  },
  get: {
    title: "Profil perusahaan",
    titleShort: "Profil perusahaan",
    description: "Lihat informasi perusahaan",
    companyId: {
      label: "ID perusahaan",
      description: "Perusahaan yang ingin dilihat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID perusahaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat detail perusahaan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda bukan anggota perusahaan ini",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data",
      },
      server: {
        title: "Kesalahan server",
        description: "Permintaan gagal. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda lalu coba lagi",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ada atau akses Anda sudah dicabut",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Perusahaan dimuat",
      description: "Detail perusahaan berhasil diambil",
    },
    widget: {
      nextInvoiceSequence: "Perkiraan nomor faktur berikutnya",
      address: "Alamat",
      addressMissing: "Belum diisi. Faktur Anda wajib mencantumkannya.",
      taxNumberMissing:
        "Belum diisi. Faktur Anda wajib mencantumkan nomor ini atau nomor PPN.",
      addTaxNumber: "Isi nomor pajak",
      addAddress: "Tambah alamat",
      bankAccount: "Rekening bank",
      bankAccountMissing: "Rekening bank belum diisi",
      addBankAccount: "Isi rekening bank",
      activeMembers: "Anggota aktif",
      backToList: "Perusahaan",
      type: "Jenis pelanggan",
      loadFailed: "Gagal memuat perusahaan ini",
      retry: "Coba lagi",
      related: "Kerja di perusahaan ini",
      setupAccounting: "Atur akuntansi",
      back: "Kembali",
      loading: "Memuat perusahaan...",
      edit: "Ubah",
      members: "Tim",
      invite: "Undang anggota",
      chartOfAccounts: "Bagan akun",
      viewInvoices: "Lihat faktur",
      viewTerminals: "Lihat terminal POS",
      active: "Aktif",
      inactive: "Nonaktif",
      country: "Negara",
      currency: "Mata uang",
      vatNumber: "Nomor PPN",
      taxId: "Nomor pajak",
      registrationNumber: "Nomor registrasi",
      fiscalYearStart: "Awal tahun fiskal",
      email: "Email",
      phone: "Telepon",
      website: "Situs web",
      createdAt: "Dibuat",
      actions: "Tindakan",
      modules: {
        accounting: {
          label: "Akuntansi",
        },
        invoices: {
          label: "Faktur",
        },
        estimates: {
          label: "Penawaran",
        },
        bills: {
          label: "Tagihan pemasok",
        },
        pos: {
          label: "Kasir (POS)",
        },
        purchasing: {
          label: "Pembelian",
        },
        inventory: {
          label: "Persediaan",
        },
        team: {
          label: "Tim",
        },
        tax: {
          label: "Pajak dan PPN",
        },
        bank: {
          label: "Rekonsiliasi bank",
        },
        paymentSettings: {
          label: "Pengaturan pembayaran",
        },
      },
      change: "Ubah",
      changeAddress: "Ubah alamat",
      changeTaxNumber: "Ubah nomor pajak",
      changeBankAccount: "Ubah rekening bank",
    },
  },
};
