import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Email",
  tags: {
    emails: "Email",
  },
  title: "Daftar email",
  titleShort: "Log email",
  description: "Ambil daftar email per halaman dengan filter",
  container: {
    title: "Daftar email",
    description: "Atur parameter daftar email dan lihat hasilnya",
  },
  filters: {
    title: "Filter",
    description: "Saring dan cari email",
  },
  displayOptions: {
    title: "Opsi tampilan",
  },
  fields: {
    dateRange: {
      title: "Rentang tanggal",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman yang akan ditampilkan",
      placeholder: "Masukkan nomor halaman",
    },
    limit: {
      label: "Batas",
      description: "Jumlah item per halaman",
      placeholder: "Masukkan batas jumlah",
    },
    search: {
      label: "Cari",
      description: "Cari email berdasarkan subjek, penerima, atau pengirim",
      placeholder: "Cari email...",
    },
    status: {
      label: "Status",
      description: "Saring berdasarkan status email",
      placeholder: "Pilih status",
    },
    channel: {
      label: "Saluran",
      description: "Saring berdasarkan saluran pesan",
    },
    type: {
      label: "Jenis",
      description: "Saring berdasarkan jenis email",
      placeholder: "Pilih jenis",
    },
    sortBy: {
      label: "Urutkan menurut",
      description: "Kolom yang menjadi dasar pengurutan",
      placeholder: "Pilih kolom pengurutan",
    },
    sortOrder: {
      label: "Urutan",
      description: "Arah pengurutan",
      placeholder: "Pilih urutan",
    },
    dateFrom: {
      label: "Dari tanggal",
      description: "Tampilkan email sejak tanggal ini",
      placeholder: "Pilih tanggal mulai",
    },
    dateTo: {
      label: "Sampai tanggal",
      description: "Tampilkan email hingga tanggal ini",
      placeholder: "Pilih tanggal akhir",
    },
  },
  response: {
    emails: {
      title: "Email",
      emptyState: {
        title: "Tidak ada email",
        description: "Tidak ada email yang cocok dengan filter saat ini",
      },
      item: {
        title: "Email",
        description: "Detail email",
        id: "ID",
        subject: "Subjek",
        recipientEmail: "Email penerima",
        recipientName: "Nama penerima",
        senderEmail: "Email pengirim",
        senderName: "Nama pengirim",
        type: "Jenis",
        status: "Status",
        channel: "Saluran",
        templateName: "Nama templat",
        emailProvider: "Penyedia email",
        externalId: "ID eksternal",
        sentAt: "Waktu pengiriman",
        deliveredAt: "Waktu email diterima",
        openedAt: "Waktu dibuka",
        clickedAt: "Waktu diklik",
        retryCount: "Jumlah percobaan ulang",
        error: "Kesalahan",
        userId: "ID pengguna",
        leadId: "ID prospek",
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
        emailCore: {
          title: "Informasi utama",
        },
        emailParties: {
          title: "Pengirim dan penerima",
        },
        emailMetadata: {
          title: "Metadata",
        },
        emailEngagement: {
          title: "Pelacakan interaksi",
        },
        technicalDetails: {
          title: "Detail teknis",
        },
        associatedIds: {
          title: "ID terkait",
        },
        timestamps: {
          title: "Catatan waktu",
        },
      },
    },
    pagination: {
      title: "Halaman",
      description: "Informasi pembagian halaman",
      page: "Halaman saat ini",
      limit: "Item per halaman",
      total: "Jumlah item",
      totalPages: "Jumlah halaman",
    },
    filters: {
      title: "Filter yang diterapkan",
      description: "Filter yang sedang digunakan",
      status: "Filter status",
      type: "Filter jenis",
      search: "Kata kunci",
      dateFrom: "Tanggal mulai",
      dateTo: "Tanggal akhir",
    },
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter yang dimasukkan tidak valid",
    },
    unauthorized: {
      title: "Autentikasi diperlukan",
      description: "Autentikasi diperlukan untuk mengakses sumber daya ini",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk mengakses sumber daya ini",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya yang diminta tidak ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
      detail_list: "Gagal memuat pesan: {{error}}",
      detail_get: "Gagal memuat pesan ini: {{error}}",
      detail_create: "Gagal menyimpan pesan: {{error}}",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan yang tidak terduga",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan bertentangan dengan keadaan saat ini",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan",
    },
  },
  success: {
    title: "Berhasil",
    description: "Email berhasil dimuat",
  },
  widget: {
    to: "Kepada",
    retries: "Percobaan ulang",
    opened: "Dibuka",
    clicked: "Diklik",
    stats: "Statistik",
    graphs: "Grafik",
    refresh: "Muat ulang",
    searchPlaceholder: "Cari email...",
    clearSearch: "Hapus pencarian",
    emptyState: "Tidak ada email",
    emptyFiltered: "Tidak ada email yang cocok dengan filter",
    page: "Halaman",
    previousPage: "Halaman sebelumnya",
    nextPage: "Halaman berikutnya",
    tabs: {
      all: "Semua",
      sent: "Terkirim",
      delivered: "Diterima",
      opened: "Dibuka",
      failed: "Gagal",
      bounced: "Email gagal terkirim",
    },
  },
  enums: {
    status: {
      pending: "Menunggu",
      sent: "Terkirim",
      delivered: "Diterima",
      opened: "Dibuka",
      clicked: "Diklik",
      bounced: "Email gagal terkirim",
      failed: "Gagal",
      unsubscribed: "Berhenti berlangganan",
    },
    statusFilter: {
      any: "Semua status",
    },
    type: {
      transactional: "Transaksional",
      marketing: "Pemasaran",
      notification: "Notifikasi",
      system: "Sistem",
      leadCampaign: "Kampanye prospek",
      userCommunication: "Komunikasi pengguna",
    },
    typeFilter: {
      any: "Semua jenis",
    },
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    channelFilter: {
      any: "Semua saluran",
    },
    sortField: {
      subject: "Subjek",
      recipientEmail: "Email penerima",
      recipientName: "Nama penerima",
      type: "Jenis",
      status: "Status",
      sentAt: "Waktu pengiriman",
      createdAt: "Dibuat pada",
    },
    sortOrder: {
      asc: "Menaik",
      desc: "Menurun",
    },
  },
};
