import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran",
  tags: {
    payment: "pembayaran",
    estimate: "penawaran",
    list: "daftar",
  },
  get: {
    title: "Penawaran",
    titleShort: "Penawaran",
    description:
      "Cari penawaran berdasarkan referensi, pelanggan, email, judul, atau ID penawaran, lalu saring menurut perusahaan atau status.",
    form: {
      title: "Filter penawaran",
      description: "Saring dan atur halaman penawaran",
    },
    response: {
      totalCount: "Total jumlah",
      id: "ID penawaran",
      estimateNumber: "Nomor penawaran",
      status: "Status",
      customerId: "ID pelanggan",
      customerName: "Nama pelanggan",
      currency: "Mata uang",
      total: "Total",
      validUntil: "Berlaku hingga",
      lineCount: "Jumlah baris",
      createdAt: "Dibuat pada",
      updatedAt: "Diperbarui pada",
    },
    errors: {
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
        description: "Kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Daftar penawaran berhasil diambil",
    },
  },
  enums: {
    estimateStatus: {
      DRAFT: "Draf",
      SENT: "Terkirim",
      ACCEPTED: "Diterima",
      DECLINED: "Ditolak",
      EXPIRED: "Kedaluwarsa",
      CONVERTED: "Dikonversi",
    },
  },
  companyId: {
    label: "ID perusahaan",
    description: "Saring menurut perusahaan",
    placeholder: "Masukkan ID perusahaan",
  },
  search: {
    label: "Cari dokumen",
    description:
      "Cari penawaran berdasarkan referensi, pelanggan, email, judul, atau ID penawaran, lalu saring menurut perusahaan atau status.",
    placeholder: "Nomor penawaran, pelanggan, atau judul",
  },
  status: {
    label: "Status",
    description: "Saring menurut status",
    placeholder: "Semua status",
  },
  partnerId: {
    label: "Kontak",
    description: "Tampilkan hanya dokumen pelanggan ini.",
  },
  customerId: {
    label: "ID pelanggan",
    description: "Saring menurut pelanggan",
    placeholder: "Masukkan ID pelanggan",
  },
  page: {
    label: "Halaman",
    description: "Nomor halaman",
  },
  pageSize: {
    label: "Jumlah per halaman",
    description: "Item per halaman",
  },
  widget: {
    presetWaiting: "Menunggu jawaban",
    presetToInvoice: "Disetujui, belum ditagih",
    filters: "Filter",
    pageCount: "Total halaman",
    back: "Kembali",
    title: "Penawaran",
    newEstimate: "Penawaran baru",
    loading: "Memuat penawaran...",
    noEstimates: "Belum ada penawaran.",
    noEstimatesHint: "Buat penawaran pertama Anda untuk mulai.",
    empty: {
      title: "Belum ada penawaran.",
      hint: "Buat penawaran pertama Anda untuk mulai.",
      cta: "Penawaran baru",
    },
    valid: "Berlaku",
    lines: "baris",
    line: "baris",
    view: "Lihat",
    status: {
      draft: "Draf",
      sent: "Terkirim",
      accepted: "Diterima",
      declined: "Ditolak",
      expired: "Kedaluwarsa",
      converted: "Dikonversi",
    },
  },
};
