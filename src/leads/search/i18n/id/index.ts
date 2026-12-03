import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengelolaan prospek",
  tags: {
    leads: "Prospek",
    search: "Cari",
  },
  get: {
    title: "Cari prospek",
    titleShort: "Cari lewat email atau nama",
    description: "Cari prospek dengan filter dan lihat hasilnya per halaman",
    form: {
      title: "Formulir pencarian prospek",
      description: "Masukkan kriteria untuk mencari prospek",
    },
    search: {
      label: "Kata kunci",
      description:
        "Cari berdasarkan alamat email, nama bisnis, ID prospek, alamat IP, atau catatan.",
      placeholder: "Masukkan kata kunci...",
    },
    status: {
      label: "Filter status",
      description: "Saring prospek berdasarkan status",
    },
    limit: {
      label: "Batas hasil",
      description: "Jumlah maksimum hasil yang ditampilkan (1-100)",
    },
    offset: {
      label: "Jumlah hasil yang dilewati",
      description: "Jumlah hasil yang dilewati saat berpindah halaman",
    },
    response: {
      title: "Hasil pencarian",
      description: "Hasil pencarian per halaman, beserta data prospek",
      leads: {
        title: "Prospek",
        item: "Prospek",
      },
      total: "Total hasil",
      hasMore: "Ada hasil lainnya",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mencari prospek",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pencarian tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server saat mencari prospek",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat mencari prospek",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mencari prospek",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mencari prospek",
      },
      notFound: {
        title: "Tidak ada hasil",
        description: "Tidak ada prospek yang cocok dengan kriteria pencarian",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description:
          "Masih ada perubahan yang belum disimpan di formulir pencarian",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data saat mencari prospek",
      },
    },
    success: {
      title: "Pencarian selesai",
      description: "Pencarian prospek berhasil",
    },
  },
  widget: {
    unnamedLead: "Prospek tanpa nama",
    previous: "Sebelumnya",
    next: "Berikutnya",
    page: "Halaman {{page}} dari {{pages}}",
    title: "Cari prospek",
    filterLabel: "Filter:",
    clearFilter: "Hapus",
    noResultsTitle: "Tidak ada hasil",
    noResultsSubtitle:
      "Coba alamat email, nama bisnis, ID prospek, alamat IP, atau kata dari catatan.",
    createLead: "Tambah prospek",
    noLeadsMatchFilter: "Tidak ada prospek yang cocok dengan filter pilihan.",
    clearFilters: "Hapus filter",
    loadMore: "Muat lagi",
    openRateSuffix: "% dibuka",
    noEmails: "belum ada email",
    converted: "Sudah menjadi pelanggan",
    emailsSentSuffix: "terkirim",
    copyEmailTitle: "Salin email",
    editLeadTitle: "Edit prospek",
    deleteLeadTitle: "Hapus prospek",
    statusNew: "Baru",
    statusPending: "Menunggu",
    statusCampaign: "Kampanye",
    statusWebUser: "Pengguna situs",
    statusNewsletter: "Buletin",
    statusInContact: "Sedang dihubungi",
    statusSignedUp: "Sudah mendaftar",
    statusSubscribed: "Berlangganan",
    statusUnsub: "Berhenti berlangganan",
    statusBounced: "Gagal kirim",
    statusInvalid: "Tidak valid",
  },
  enums: {
    leadStatus: {
      new: "Baru",
      pending: "Menunggu",
      campaignRunning: "Kampanye berjalan",
      websiteUser: "Pengguna situs",
      newsletterSubscriber: "Pelanggan buletin",
      inContact: "Sedang dihubungi",
      signedUp: "Sudah mendaftar",
      subscriptionConfirmed: "Langganan dikonfirmasi",
      unsubscribed: "Berhenti berlangganan",
      bounced: "Gagal kirim",
      invalid: "Tidak valid",
    },
  },
};
