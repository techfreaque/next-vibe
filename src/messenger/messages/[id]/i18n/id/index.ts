import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Email",
  tags: {
    emails: "Email",
  },
  title: "Detail email",
  titleShort: "Detail email",
  description: "Ambil satu email berdasarkan ID uniknya",
  container: {
    title: "Detail email",
    description: "Lihat detail email tertentu",
  },
  fields: {
    id: {
      label: "ID email",
      description: "ID unik email yang ingin diambil",
    },
  },
  response: {
    email: {
      title: "Detail email",
      description: "Informasi lengkap email yang diminta",
      id: "ID email",
      subject: "Subjek",
      recipientEmail: "Email penerima",
      recipientName: "Nama penerima",
      senderEmail: "Email pengirim",
      senderName: "Nama pengirim",
      type: "Jenis email",
      status: "Status",
      templateName: "Nama templat",
      emailProvider: "Penyedia email",
      externalId: "ID eksternal",
      sentAt: "Waktu pengiriman",
      deliveredAt: "Waktu diterima",
      openedAt: "Waktu dibuka",
      clickedAt: "Waktu diklik",
      retryCount: "Jumlah percobaan ulang",
      error: "Pesan kesalahan",
      userId: "ID pengguna",
      leadId: "ID prospek",
      createdAt: "Waktu dibuat",
      updatedAt: "Waktu diperbarui",
    },
  },
  get: {
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID email yang dimasukkan tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melihat detail email",
      },
      not_found: {
        title: "Email tidak ditemukan",
        description: "Tidak ada email dengan ID tersebut",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melihat email ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal server saat mengambil email",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
    },
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "ID email yang dimasukkan tidak valid",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Masuk untuk melihat detail email",
    },
    notFound: {
      title: "Email tidak ditemukan",
      description: "Tidak ada email dengan ID tersebut",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk melihat email ini",
    },
    server: {
      title: "Kesalahan server",
      description: "Kesalahan internal server saat mengambil email",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik saat memproses permintaan email",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Gangguan jaringan saat mengambil email",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
  },
  success: {
    title: "Email berhasil dimuat",
    description: "Detail email berhasil dimuat",
  },
  widget: {
    parties: "Pengirim dan penerima",
    to: "Kepada",
    from: "Dari",
    timestamps: "Waktu aktivitas",
    sentAt: "Waktu pengiriman",
    deliveredAt: "Waktu diterima",
    openedAt: "Waktu dibuka",
    clickedAt: "Waktu diklik",
    technical: "Detail teknis",
    template: "Templat",
    provider: "Penyedia",
    externalId: "ID eksternal",
    retryCount: "Jumlah percobaan ulang",
    error: "Kesalahan",
    associations: "Kaitan",
    lead: "Prospek",
    user: "Pengguna",
    notFound: "Email tidak ditemukan",
  },
  enums: {
    status: {
      pending: "Menunggu",
      sent: "Terkirim",
      delivered: "Diterima",
      opened: "Dibuka",
      clicked: "Diklik",
      bounced: "Ditolak server email",
      failed: "Gagal",
      unsubscribed: "Berhenti berlangganan",
    },
    type: {
      transactional: "Transaksional",
      marketing: "Pemasaran",
      notification: "Notifikasi",
      system: "Sistem",
      leadCampaign: "Kampanye prospek",
      userCommunication: "Komunikasi pengguna",
    },
    provider: {
      resend: "Resend",
      sendgrid: "SendGrid",
      mailgun: "Mailgun",
      ses: "Amazon SES",
      smtp: "SMTP",
      mailjet: "Mailjet",
      postmark: "Postmark",
      other: "Lainnya",
    },
  },
};
