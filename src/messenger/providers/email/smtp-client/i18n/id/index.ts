import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Klien SMTP",
  category: "Layanan email",
  components: {
    email: {
      tagline: "Platform AI untuk kebebasan berbicara",
      footer: {
        needHelp: "Perlu bantuan?",
        helpText: "Perlu bantuan? Hubungi kami di",
        unsubscribeText: "Ingin berhenti menerima email ini?",
        unsubscribeLink: "Berhenti berlangganan",
        copyright: "© {{currentYear}} {{appName}}. Semua hak dilindungi.",
        visitWebsite: "Kunjungi situs",
        allRightsReserved:
          "© {{currentYear}} {{appName}}. Semua hak dilindungi.",
        feedbackHook: "Masukan Anda membantu kami meningkatkan {{appName}}.",
        feedbackBody:
          "Menemukan bug, butuh fitur, atau punya saran? Masukan yang membantu bisa mendapat hingga {{credits}} kredit.",
        feedbackLink: "Balas dengan masukan →",
        footerSeparator: " · ",
        legalOperator:
          "Pengelola {{companyName}} adalah {{owner}} yang beralamat di {{address}}.",
        legalContact: "Kontak",
        legalNotice: "Pemberitahuan hukum",
      },
    },
    post: {
      title: "Komponen",
      description: "Endpoint komponen",
      form: {
        title: "Pengaturan komponen",
        description: "Atur parameter komponen",
      },
      response: {
        title: "Respons",
        description: "Data respons komponen",
      },
      errors: {
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melanjutkan",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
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
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi selesai",
      },
    },
  },
  emailSending: {
    email: {
      defaultSenderName: "Sistem",
      errors: {
        sending_failed: "Gagal mengirim email ke {{recipient}}: {{error}}",
        invalid_locale:
          "Email ke {{recipient}} gagal dikirim karena pengaturan bahasa '{{locale}}' tidak valid",
      },
    },
  },
  emailHandling: {
    email: {
      errors: {
        rendering_failed: "Gagal merender templat email: {{error}}",
        send_failed: "Gagal mengirim email: {{error}}",
        email_failed_subject: "Email gagal",
        unknown_recipient: "Penerima tidak dikenal",
        unknown_sender: "Sistem",
        email_render_exception: "Terjadi eksepsi saat merender email",
        batch_send_failed: "Gagal mengirim email secara massal",
        batch_send_failed_item: "Pengiriman massal gagal: {{error}}",
        batch_send_failed_all: "Gagal mengirim email secara massal: {{errors}}",
      },
    },
  },
  sending: {
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan untuk mengirim lewat SMTP",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan pada server SMTP",
        detail: "Gagal mengirim lewat SMTP: {{error}}",
        detail_account:
          "SMTP gagal pada {{accountName}} ({{accountId}}): {{error}}",
        detail_attempt:
          "Akun SMTP {{accountId}} gagal pada percobaan ke-{{attempt}}: {{error}}",
        detail_exhausted:
          "Akun SMTP {{accountId}} sudah mencapai batas percobaan ulang",
      },
      rejected: {
        title: "Email ke {{recipient}} ditolak: {{reason}}",
        defaultReason: "Server menolak email",
      },
      no_recipients: {
        title: "Server menolak semua alamat penerima untuk {{recipient}}",
        defaultReason: "Server menolak semua alamat penerima",
      },
      newsletterOff:
        "Buletin dimatikan, jadi tautan berhenti berlangganan di email ini tidak akan berfungsi",
      inProgress: "Email ini sedang dikirim",
      paced: {
        title:
          "Pengiriman ke {{group}} diatur jaraknya, slot berikutnya dalam {{seconds}} dtk",
      },
      app_hold: {
        title:
          "Email ini tidak terkirim. Terlalu banyak email terkirim dalam satu jam terakhir, dan sisa kuota disimpan untuk kode masuk. Kirim lagi beberapa menit lagi.",
      },
      bulk_hold: {
        title:
          "Terlalu banyak email terkirim dalam satu jam terakhir. Newsletter dan email kampanye menunggu dan dikirim nanti.",
      },
      capacity: {
        title: "Pemeriksaan kapasitas gagal: {{error}}",
      },
      no_account: {
        title: "Akun SMTP tidak tersedia",
        detail_criteria:
          "Tidak ada akun SMTP untuk {{campaignType}} / {{journeyVariant}} / {{campaignStage}} / {{country}} / {{language}}",
        detail_campaign:
          "Tidak ada akun SMTP untuk jenis kampanye {{campaignType}}",
        detail_account: "Akun SMTP {{accountId}} tidak ditemukan",
      },
    },
  },
  emailMetadata: {
    errors: {
      server: {
        title: "Kesalahan server metadata email",
        description: "Gagal menyimpan metadata email",
        detail_store: "Gagal menyimpan metadata untuk {{recipient}}: {{error}}",
        detail_engagement:
          "Gagal memperbarui interaksi untuk pesan {{emailId}}: {{error}}",
      },
    },
  },
  enums: {
    status: {
      active: "Aktif",
      inactive: "Tidak aktif",
      error: "Kesalahan",
      testing: "Sedang diuji",
    },
    securityType: {
      none: "Tanpa enkripsi",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    statusFilter: {
      all: "Semua status",
    },
    healthStatus: {
      healthy: "Sehat",
      degraded: "Kinerja menurun",
      unhealthy: "Bermasalah",
      unknown: "Tidak diketahui",
    },
    healthStatusFilter: {
      all: "Semua status kesehatan",
    },
    sortField: {
      name: "Nama",
      status: "Status",
      createdAt: "Waktu dibuat",
      updatedAt: "Waktu diperbarui",
      priority: "Prioritas",
      totalEmailsSent: "Total email terkirim",
      lastUsedAt: "Terakhir digunakan",
    },
    campaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Pembinaan pengguna baru",
      retention: "Retensi",
      winback: "Aktivasi kembali",
      transactional: "Transaksional",
      notification: "Notifikasi",
      system: "Sistem",
    },
    campaignTypeFilter: {
      all: "Semua jenis kampanye",
    },
    selectionRuleSortField: {
      name: "Nama",
      priority: "Prioritas",
      campaignType: "Jenis kampanye",
      journeyVariant: "Varian alur",
      campaignStage: "Tahap kampanye",
      country: "Negara",
      language: "Bahasa",
      createdAt: "Waktu dibuat",
      updatedAt: "Waktu diperbarui",
      emailsSent: "Email terkirim",
      successRate: "Tingkat keberhasilan",
      lastUsedAt: "Terakhir digunakan",
    },
    selectionRuleStatusFilter: {
      all: "Semua",
      active: "Aktif",
      inactive: "Tidak aktif",
      default: "Bawaan",
      failover: "Cadangan",
    },
    loadBalancingStrategy: {
      roundRobin: "Bergiliran",
      weighted: "Menurut bobot",
      priority: "Prioritas",
      leastUsed: "Paling jarang dipakai",
    },
    testResult: {
      success: "Berhasil",
      authFailed: "Autentikasi gagal",
      connectionFailed: "Koneksi gagal",
      timeout: "Waktu habis",
      unknownError: "Kesalahan tak dikenal",
    },
  },
};
