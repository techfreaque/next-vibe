import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Email",
  countries: {
    ...regionalCountryNames("id"),
    global: "Global",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
    us: "Amerika Serikat",
  },
  languages: {
    it: "Italia",
    es: "Spanyol",
    sk: "Slowakia",
    hi: "Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
  },
  enums: {
    // SMTP Client Enums
    smtpSecurityType: {
      none: "Tidak ada",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    smtpAccountStatus: {
      active: "Aktif",
      inactive: "Nonaktif",
      error: "Galat",
      testing: "Sedang diuji",
    },
    smtpHealthStatus: {
      healthy: "Normal",
      degraded: "Kinerja menurun",
      unhealthy: "Bermasalah",
      unknown: "Tidak diketahui",
    },
    smtpSortField: {
      name: "Nama",
      status: "Status",
      createdAt: "Dibuat pada",
      updatedAt: "Diperbarui pada",
      priority: "Prioritas",
      totalEmailsSent: "Total email terkirim",
      lastUsedAt: "Terakhir digunakan",
    },
    smtpCampaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Pendampingan pengguna baru",
      retention: "Retensi",
      winback: "Pengaktifan kembali",
      transactional: "Transaksional",
      notification: "Notifikasi",
      system: "Sistem",
    },
    smtpLoadBalancingStrategy: {
      roundRobin: "Bergiliran",
      weighted: "Berbobot",
      priority: "Prioritas",
      leastUsed: "Paling jarang digunakan",
    },
    loadBalancingStrategy: {
      roundRobin: "Bergiliran",
      weighted: "Berbobot",
      priority: "Prioritas",
      leastUsed: "Paling jarang digunakan",
    },
    smtpTestResult: {
      success: "Berhasil",
      authFailed: "Autentikasi gagal",
      connectionFailed: "Koneksi gagal",
      timeout: "Waktu habis",
      unknownError: "Galat tidak diketahui",
    },
    testResult: {
      success: "Berhasil",
      authFailed: "Autentikasi gagal",
      connectionFailed: "Koneksi gagal",
      timeout: "Waktu habis",
      unknownError: "Galat tidak diketahui",
    },
    smtpStatusFilter: {
      any: "Apa saja",
    },
    smtpHealthStatusFilter: {
      any: "Apa saja",
    },
    smtpCampaignTypeFilter: {
      any: "Apa saja",
    },
    smtpSelectionRuleSortField: {
      name: "Nama",
      priority: "Prioritas",
      campaignType: "Jenis kampanye",
      journeyVariant: "Varian alur",
      campaignStage: "Tahap kampanye",
      country: "Negara",
      language: "Bahasa",
      createdAt: "Dibuat pada",
      updatedAt: "Diperbarui pada",
      emailsSent: "Email terkirim",
      successRate: "Tingkat keberhasilan",
      lastUsedAt: "Terakhir digunakan",
    },
    selectionRuleSortField: {
      name: "Nama",
      priority: "Prioritas",
      campaignType: "Jenis kampanye",
      journeyVariant: "Varian alur",
      campaignStage: "Tahap kampanye",
      country: "Negara",
      language: "Bahasa",
      createdAt: "Dibuat pada",
      updatedAt: "Diperbarui pada",
      emailsSent: "Email terkirim",
      successRate: "Tingkat keberhasilan",
      lastUsedAt: "Terakhir digunakan",
    },
    smtpSelectionRuleStatusFilter: {
      any: "Apa saja",
      active: "Aktif",
      inactive: "Nonaktif",
      default: "Bawaan",
      failover: "Cadangan",
    },
    selectionRuleStatusFilter: {
      any: "Apa saja",
      active: "Aktif",
      inactive: "Nonaktif",
      default: "Bawaan",
      failover: "Cadangan",
    },
    // Email Messages Enums
    emailStatus: {
      pending: "Menunggu",
      sent: "Terkirim",
      delivered: "Diterima",
      opened: "Dibuka",
      clicked: "Diklik",
      bounced: "Terpental",
      failed: "Gagal",
      unsubscribed: "Berhenti berlangganan",
    },
    emailType: {
      transactional: "Transaksional",
      marketing: "Pemasaran",
      notification: "Notifikasi",
      system: "Sistem",
      leadCampaign: "Kampanye prospek",
      userCommunication: "Komunikasi pengguna",
    },
    emailProvider: {
      resend: "Resend",
      sendgrid: "SendGrid",
      mailgun: "Mailgun",
      ses: "Amazon SES",
      smtp: "SMTP",
      mailjet: "Mailjet",
      postmark: "Postmark",
      other: "Lainnya",
    },
    emailSortField: {
      subject: "Subjek",
      recipientEmail: "Email penerima",
      recipientName: "Nama penerima",
      type: "Jenis",
      status: "Status",
      sentAt: "Dikirim pada",
      createdAt: "Dibuat pada",
    },
    emailStatusFilter: {
      any: "Apa saja",
    },
    emailTypeFilter: {
      any: "Apa saja",
    },
    emailRetryRange: {
      noRetries: "Tanpa percobaan ulang",
      oneToTwo: "1-2 percobaan ulang",
      threeToFive: "3-5 percobaan ulang",
      sixPlus: "6+ percobaan ulang",
    },
    // IMAP Client Enums
    imapSyncStatus: {
      pending: "Menunggu",
      syncing: "Sedang menyinkronkan",
      synced: "Tersinkron",
      error: "Galat",
    },
    imapOverallSyncStatus: {
      idle: "Siaga",
      running: "Sedang berjalan",
      completed: "Selesai",
      failed: "Gagal",
      cancelled: "Dibatalkan",
    },
    imapSortOrder: {
      asc: "Menaik",
      desc: "Menurun",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    imapSpecialUseType: {
      inbox: "Kotak masuk",
      sent: "Terkirim",
      drafts: "Draf",
      trash: "Sampah",
      junk: "Spam",
      archive: "Arsip",
    },
    imapFolderSortField: {
      name: "Nama",
      displayName: "Nama tampilan",
      messageCount: "Jumlah pesan",
      unseenCount: "Jumlah pesan belum dibaca",
      createdAt: "Dibuat pada",
    },
    imapAccountSortField: {
      name: "Nama",
      email: "Email",
      host: "Host",
      enabled: "Diaktifkan",
      lastSyncAt: "Sinkronisasi terakhir",
      createdAt: "Dibuat pada",
    },
    imapConnectionStatus: {
      disconnected: "Terputus",
      connecting: "Sedang menyambungkan",
      connected: "Terhubung",
      error: "Galat",
      timeout: "Waktu habis",
    },
    imapSyncStatusFilter: {
      all: "Semua",
    },
    imapAccountStatusFilter: {
      all: "Semua",
      enabled: "Diaktifkan",
      disabled: "Dinonaktifkan",
    },
    imapAccountFilter: {
      all: "Semua",
    },
    imapMessageSortField: {
      subject: "Subjek",
      senderName: "Nama pengirim",
      senderEmail: "Email pengirim",
      recipientEmail: "Email penerima",
      recipientName: "Nama penerima",
      isRead: "Status baca",
      isFlagged: "Status tanda",
      messageSize: "Ukuran pesan",
      sentAt: "Dikirim pada",
      createdAt: "Dibuat pada",
    },
    imapMessageStatusFilter: {
      all: "Semua",
      read: "Sudah dibaca",
      unread: "Belum dibaca",
      flagged: "Ditandai",
      unflagged: "Tanpa tanda",
      draft: "Draf",
      deleted: "Dihapus",
      hasAttachments: "Ada lampiran",
      noAttachments: "Tanpa lampiran",
    },
    imapHealthStatus: {
      healthy: "Normal",
      warning: "Peringatan",
      error: "Galat",
      maintenance: "Pemeliharaan",
    },
    imapPerformanceStatus: {
      good: "Baik",
      warning: "Peringatan",
      error: "Galat",
    },
    bulkMessageAction: {
      markRead: "Tandai sudah dibaca",
      markUnread: "Tandai belum dibaca",
      flag: "Tandai",
      unflag: "Hapus tanda",
      delete: "Hapus",
    },
    imapLoggingLevel: {
      error: "Galat",
      warn: "Peringatan",
      info: "Info",
      debug: "Debug",
    },
    // Email Service Enums
    emailServicePriority: {
      low: "Rendah",
      normal: "Normal",
      high: "Tinggi",
      urgent: "Mendesak",
    },
    emailServiceStatus: {
      idle: "Siaga",
      processing: "Sedang diproses",
      completed: "Selesai",
      failed: "Gagal",
      retrying: "Sedang mencoba lagi",
    },
    // SMS Service Enums
    smsProvider: {
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      plivo: "Plivo",
    },
    smsStatus: {
      pending: "Menunggu",
      sent: "Terkirim",
      delivered: "Diterima",
      failed: "Gagal",
      rejected: "Ditolak",
      undelivered: "Tidak sampai",
    },
    smsTemplateType: {
      notification: "Notifikasi",
      verification: "Verifikasi",
      marketing: "Pemasaran",
      alert: "Peringatan",
      reminder: "Pengingat",
    },
  },
  errors: {
    no_email: "Alamat email belum diisi",
    email_generation_failed: "Gagal membuat email",
  },
  email: {
    errors: {
      send: {
        title: "Gagal mengirim email",
      },
    },
  },
  smsService: {
    title: "Layanan SMS",
    description: "Kirim SMS melalui berbagai penyedia",
    category: "Layanan SMS",
    tag: "Layanan SMS",
    errors: {
      unauthorized: {
        title: "Perlu otorisasi",
        description: "Anda tidak memiliki izin untuk mengirim SMS",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki akses ke layanan SMS",
      },
      validation: {
        title: "Galat validasi",
        description: "Data permintaan SMS tidak valid",
      },
      internal: {
        title: "Galat internal",
        description: "Terjadi galat internal pada server",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan SMS bertentangan dengan data yang sudah ada",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya SMS tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Jaringan bermasalah saat mengirim SMS",
      },
      server: {
        title: "Galat server",
        description: "Terjadi galat internal pada server",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi galat tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      invalid_phone: {
        title: "Nomor telepon tidak valid",
      },
      send: {
        title: "Gagal mengirim SMS",
      },
    },
    send: {
      title: "Kirim SMS",
      description: "Kirim SMS ke penerima",
      container: {
        title: "Pengaturan SMS",
        description: "Atur cara pengiriman SMS",
      },
      to: {
        label: "Nomor telepon",
        description: "Nomor telepon penerima",
        placeholder: "+1234567890",
      },
      message: {
        label: "Pesan",
        description: "Isi SMS",
        placeholder: "Tulis pesan di sini...",
      },
      campaignType: {
        label: "Jenis kampanye",
        description: "Pilih jenis kampanye untuk SMS ini",
        placeholder: "Pilih jenis kampanye",
      },
      leadId: {
        label: "ID prospek",
        description: "ID prospek terkait",
        placeholder: "lead-12345",
      },
      templateName: {
        label: "Nama templat",
        description: "Templat SMS yang akan digunakan",
        placeholder: "Pilih templat",
      },
      response: {
        result: {
          title: "Hasil SMS",
          description: "Hasil pengiriman SMS",
          success: "Berhasil",
          messageId: "ID pesan",
          sentAt: "Dikirim pada",
          provider: "Penyedia",
          cost: "Biaya",
        },
      },
      errors: {
        validation: {
          title: "Galat validasi",
          description: "Data permintaan SMS tidak valid",
        },
        unauthorized: {
          title: "Perlu otorisasi",
          description: "Anda tidak memiliki izin untuk mengirim SMS",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki akses ke layanan SMS",
        },
        conflict: {
          title: "Konflik",
          description: "Permintaan SMS bertentangan dengan data yang sudah ada",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya SMS tidak ditemukan",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Jaringan bermasalah saat mengirim SMS",
        },
        server: {
          title: "Galat server",
          description: "Terjadi galat internal pada server",
        },
        unknown: {
          title: "Galat tidak diketahui",
          description: "Terjadi galat tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "SMS berhasil dikirim",
        description: "SMS Anda sudah dikirim",
      },
    },
  },
  sms: {
    errors: {
      invalid_phone: {
        title: "Nomor telepon tidak valid",
      },
      send: {
        title: "Gagal mengirim SMS",
      },
    },
  },
  emailService: {
    tag: "Klien SMTP",
    category: "Layanan email",
    components: {
      email: {
        tagline: "AI untuk kebebasan berbicara",
        footer: {
          needHelp: "Butuh bantuan?",
          helpText: "Butuh bantuan? Hubungi kami di",
          unsubscribeText: "Ingin berhenti menerima email ini?",
          unsubscribeLink: "Berhenti berlangganan",
          copyright:
            "© {{currentYear}} {{appName}}. Hak cipta dilindungi undang-undang.",
          visitWebsite: "Kunjungi situs",
          allRightsReserved:
            "© {{currentYear}} {{appName}}. Hak cipta dilindungi undang-undang.",
          feedbackHook:
            "Ada yang ingin disampaikan? Balas email ini. Kami baca balasan Anda.",
          feedbackBody:
            "Laporkan bug, usulkan fitur, atau beri tahu kami apa yang masih kurang. Masukan yang berguna mendapat {{credits}} kredit, cukup untuk sebulan gratis.",
          feedbackLink: "Balas dengan masukan →",
          footerSeparator: " · ",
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
            title: "Perlu otorisasi",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Galat validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Galat server",
            description: "Terjadi galat internal pada server",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat yang tidak diketahui",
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
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil",
        },
      },
    },
    emailSending: {
      email: {
        defaultSenderName: "Sistem",
        errors: {
          sending_failed: "Gagal mengirim email ke {{recipient}}",
        },
      },
    },
    emailHandling: {
      email: {
        errors: {
          rendering_failed: "Gagal merender templat email",
          send_failed: "Gagal mengirim email",
          email_failed_subject: "Pengiriman email gagal",
          unknown_recipient: "Penerima tidak dikenal",
          unknown_sender: "Sistem",
          email_render_exception: "Terjadi pengecualian saat merender email",
          batch_send_failed: "Gagal mengirim email secara massal",
        },
      },
    },
    sending: {
      errors: {
        unauthorized: {
          title: "Perlu otorisasi",
          description: "Perlu autentikasi untuk mengirim lewat SMTP",
        },
        server: {
          title: "Galat server",
          description: "Terjadi galat pada server SMTP",
        },
        rejected: {
          title: "Email ditolak",
          defaultReason: "Server menolak email",
        },
        no_recipients: {
          title: "Semua penerima ditolak",
          defaultReason: "Tidak ada penerima yang diterima server",
        },
        rate_limit: {
          title: "Batas laju terlampaui",
        },
        capacity: {
          title: "Galat kapasitas",
        },
        no_account: {
          title: "Tidak ada akun SMTP yang tersedia",
        },
      },
    },
    emailMetadata: {
      errors: {
        server: {
          title: "Galat server metadata email",
          description: "Gagal menyimpan metadata email",
        },
      },
    },
    enums: {
      status: {
        active: "Aktif",
        inactive: "Nonaktif",
        error: "Galat",
        testing: "Sedang diuji",
      },
      securityType: {
        none: "Tidak ada",
        tls: "TLS",
        ssl: "SSL",
        starttls: "STARTTLS",
      },
      statusFilter: {
        all: "Semua status",
      },
      healthStatus: {
        healthy: "Normal",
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
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
        priority: "Prioritas",
        totalEmailsSent: "Total email terkirim",
        lastUsedAt: "Terakhir digunakan",
      },
      campaignType: {
        leadCampaign: "Kampanye prospek",
        newsletter: "Buletin",
        signupNurture: "Pendampingan pengguna baru",
        retention: "Retensi",
        winback: "Pengaktifan kembali",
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
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
        emailsSent: "Email terkirim",
        successRate: "Tingkat keberhasilan",
        lastUsedAt: "Terakhir digunakan",
      },
      selectionRuleStatusFilter: {
        all: "Semua",
        active: "Aktif",
        inactive: "Nonaktif",
        default: "Bawaan",
        failover: "Cadangan",
      },
      loadBalancingStrategy: {
        roundRobin: "Bergiliran",
        weighted: "Berbobot",
        priority: "Prioritas",
        leastUsed: "Paling jarang digunakan",
      },
      testResult: {
        success: "Berhasil",
        authFailed: "Autentikasi gagal",
        connectionFailed: "Koneksi gagal",
        timeout: "Waktu habis",
        unknownError: "Galat tidak diketahui",
      },
    },
  },
  imapClient: {
    category: "Klien IMAP",
    tag: "Klien IMAP",
    tags: {
      health: "Kesehatan",
      monitoring: "Pemantauan",
      sync: "Sinkronisasi",
      accounts: "Akun",
      folders: "Folder",
      messages: "Pesan",
      config: "Pengaturan",
    },
    messages: {
      tag: "Pesan",
      id: {
        widget: {
          markRead: "Tandai sudah dibaca",
          markUnread: "Tandai belum dibaca",
          flag: "Tandai",
          unflag: "Hapus tanda",
        },
      },
      errors: {
        server: { title: "Galat server" },
        notFound: { title: "Pesan tidak ditemukan" },
        accountNotFound: { title: "Akun tidak ditemukan" },
        syncFailed: { title: "Sinkronisasi gagal" },
        syncSuccess: { message: "Pesan berhasil disinkronkan" },
        list: {
          get: {
            errors: {
              server: { title: "Galat server saat memuat daftar pesan" },
            },
          },
        },
      },
    },
    sync: {
      category: "Klien IMAP",

      title: "Sinkronisasi IMAP",
      description: "Layanan sinkronisasi IMAP",
      container: {
        title: "Pengaturan sinkronisasi IMAP",
        description: "Atur parameter sinkronisasi IMAP",
      },
      accountIds: {
        label: "ID akun",
        description: "ID akun IMAP yang akan disinkronkan",
        placeholder: "Masukkan ID akun, pisahkan dengan koma",
      },
      force: {
        label: "Paksa sinkronisasi",
        description: "Tetap sinkronkan meski baru disinkronkan",
      },
      dryRun: {
        label: "Simulasi",
        description: "Jalankan simulasi tanpa mengubah data",
      },
      maxMessages: {
        label: "Batas jumlah pesan",
        description: "Jumlah pesan maksimal yang disinkronkan per folder",
        placeholder: "Masukkan jumlah pesan maksimal",
      },
      post: {
        title: "Sinkronisasi",
        description: "Endpoint sinkronisasi",
        form: {
          title: "Pengaturan sinkronisasi",
          description: "Atur parameter sinkronisasi",
        },
        response: {
          title: "Respons",
          description: "Data respons sinkronisasi",
          result: {
            title: "Hasil sinkronisasi",
            description: "Perincian hasil sinkronisasi",
            accountsProcessed: "Akun diproses",
            foldersProcessed: "Folder diproses",
            messagesProcessed: "Pesan diproses",
            messagesAdded: "Pesan ditambahkan",
            messagesUpdated: "Pesan diperbarui",
            messagesDeleted: "Pesan dihapus",
            duration: "Durasi",
          },
          errors: {
            error: {
              title: "Galat sinkronisasi",
              description: "Detail galat",
              code: "Kode galat",
              message: "Pesan galat",
            },
          },
        },
        errors: {
          unauthorized: {
            title: "Perlu otorisasi",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Galat validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Galat server",
            description: "Terjadi galat internal pada server",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat yang tidak diketahui",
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
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil",
        },
      },
      errors: {
        unauthorized: {
          title: "Perlu otorisasi",
          description: "Perlu autentikasi",
        },
        validation: {
          title: "Galat validasi",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Galat server",
          description: "Terjadi galat internal pada server",
        },
        unknown: {
          title: "Galat tidak diketahui",
          description: "Terjadi galat yang tidak diketahui",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil",
      },
      widget: {
        title: "Sinkronisasi IMAP penuh",
        options: "Opsi sinkronisasi",
        noAccounts: "Belum ada akun IMAP yang dikonfigurasi",
        result: "Hasil sinkronisasi",
        duration: "Durasi",
        errors: "Galat",
        accountsProcessed: "Akun diproses",
        foldersProcessed: "Folder diproses",
        messagesProcessed: "Pesan diproses",
        messagesAdded: "Pesan ditambahkan",
        messagesUpdated: "Pesan diperbarui",
        messagesDeleted: "Pesan dihapus",
        submit: "Mulai sinkronisasi",
        submitting: "Sedang menyinkronkan...",
      },
    },
    imapErrors: {
      accounts: {
        post: {
          error: {
            duplicate: {
              title: "Akun sudah ada",
            },
            server: {
              title: "Galat server saat membuat akun",
            },
          },
        },
        get: {
          error: {
            not_found: {
              title: "Akun tidak ditemukan",
            },
            server: {
              title: "Galat server saat mengambil data akun",
            },
          },
        },
        put: {
          error: {
            not_found: {
              title: "Akun tidak ditemukan",
            },
            duplicate: {
              title: "Sudah ada akun dengan alamat email ini",
            },
            server: {
              title: "Galat server saat memperbarui akun",
            },
          },
        },
        delete: {
          error: {
            not_found: {
              title: "Akun tidak ditemukan",
            },
            server: {
              title: "Galat server saat menghapus akun",
            },
          },
          success: {
            title: "Akun berhasil dihapus",
          },
        },
      },
      folders: {
        get: {
          error: {
            not_found: {
              title: "Folder tidak ditemukan",
            },
            server: {
              title: "Galat server saat mengambil data folder",
            },
          },
        },
        sync: {
          error: {
            missing_account: {
              title: "Akun untuk sinkronisasi folder tidak ditemukan",
            },
          },
        },
      },
      messages: {
        get: {
          error: {
            not_found: {
              title: "Pesan tidak ditemukan",
            },
            server: {
              title: "Galat server saat mengambil pesan",
            },
          },
        },
      },
      connection: {
        failed: "Koneksi gagal",
        timeout: {
          title: "Waktu koneksi habis",
        },
        test: {
          failed: "Uji koneksi gagal",
        },
        close: {
          failed: "Gagal menutup koneksi",
        },
        folders: {
          list: {
            failed: "Gagal memuat daftar folder",
          },
        },
        messages: {
          list: {
            failed: "Gagal memuat daftar pesan",
          },
        },
      },
      sync: {
        failed: "Sinkronisasi gagal",
        account: {
          failed: "Sinkronisasi akun gagal",
        },
        folder: {
          failed: "Sinkronisasi folder gagal",
        },
        message: {
          failed: "Sinkronisasi pesan gagal",
        },
        post: {
          error: {
            server: {
              title: "Galat server saat menyinkronkan",
            },
          },
        },
      },
      validation: {
        account: {
          username: {
            required: "Nama pengguna wajib diisi",
          },
          port: {
            invalid: "Nomor port tidak valid",
          },
          host: {
            invalid: "Host tidak valid",
          },
        },
      },
    },
    imap: {
      "example.com": "imap.example.com",
      "gmail.com": "imap.gmail.com",
      connection: {
        test: {
          success: "Uji koneksi berhasil",
          failed: "Uji koneksi gagal",
          timeout: "Waktu uji koneksi habis",
        },
      },
      sync: {
        messages: {
          accounts: {
            success: "Semua akun berhasil disinkronkan",
            successWithErrors: "Sinkronisasi akun selesai dengan galat",
          },
          account: {
            success: "Akun berhasil disinkronkan",
            successWithErrors: "Sinkronisasi akun selesai dengan galat",
          },
          folders: {
            success: "Folder berhasil disinkronkan",
            successWithErrors: "Sinkronisasi folder selesai dengan galat",
          },
          messages: {
            success: "Pesan berhasil disinkronkan",
            successWithErrors: "Sinkronisasi pesan selesai dengan galat",
          },
        },
        errors: {
          default: "Sinkronisasi IMAP gagal",
          account_failed: "Sinkronisasi akun gagal",
          folder_sync_failed: "Sinkronisasi folder gagal",
          message_sync_error: "Galat sinkronisasi pesan",
          message_sync_failed: "Sinkronisasi pesan gagal",
        },
      },
    },
    enums: {
      loggingLevel: {
        error: "Galat",
        warn: "Peringatan",
        info: "Info",
        debug: "Debug",
      },
      syncStatus: {
        pending: "Menunggu",
        syncing: "Sedang menyinkronkan",
        synced: "Tersinkron",
        error: "Galat",
      },
      overallSyncStatus: {
        idle: "Siaga",
        running: "Sedang berjalan",
        completed: "Selesai",
        failed: "Gagal",
        cancelled: "Dibatalkan",
      },
      sortOrder: {
        asc: "Menaik",
        desc: "Menurun",
      },
      authMethod: {
        plain: "Plain",
        oauth2: "OAuth2",
        xoauth2: "XOAuth2",
      },
      imapAuthMethod: {
        plain: "Plain",
        oauth2: "OAuth2",
        xoauth2: "XOAuth2",
      },
      specialUseType: {
        inbox: "Kotak masuk",
        sent: "Terkirim",
        drafts: "Draf",
        trash: "Sampah",
        junk: "Spam",
        archive: "Arsip",
      },
      folderSortField: {
        name: "Nama",
        displayName: "Nama tampilan",
        messageCount: "Jumlah pesan",
        unseenCount: "Jumlah pesan belum dibaca",
        createdAt: "Dibuat pada",
      },
      accountSortField: {
        name: "Nama",
        email: "Email",
        host: "Host",
        enabled: "Diaktifkan",
        lastSyncAt: "Sinkronisasi terakhir",
        createdAt: "Dibuat pada",
      },
      connectionStatus: {
        disconnected: "Terputus",
        connecting: "Sedang menyambungkan",
        connected: "Terhubung",
        error: "Galat",
        timeout: "Waktu habis",
      },
      syncStatusFilter: {
        all: "Semua status sinkronisasi",
      },
      accountStatusFilter: {
        all: "Semua status akun",
        enabled: "Diaktifkan",
        disabled: "Dinonaktifkan",
      },
      accountFilter: {
        all: "Semua akun",
      },
      messageSortField: {
        subject: "Subjek",
        senderName: "Nama pengirim",
        senderEmail: "Email pengirim",
        recipientEmail: "Email penerima",
        recipientName: "Nama penerima",
        isRead: "Status baca",
        isFlagged: "Ditandai",
        messageSize: "Ukuran pesan",
        sentAt: "Dikirim pada",
        createdAt: "Dibuat pada",
      },
      messageStatusFilter: {
        all: "Semua pesan",
        read: "Sudah dibaca",
        unread: "Belum dibaca",
        flagged: "Ditandai",
        unflagged: "Tanpa tanda",
        draft: "Draf",
        deleted: "Dihapus",
        hasAttachments: "Ada lampiran",
        noAttachments: "Tanpa lampiran",
      },
      healthStatus: {
        healthy: "Normal",
        warning: "Peringatan",
        error: "Galat",
        maintenance: "Pemeliharaan",
      },
      performanceStatus: {
        good: "Baik",
        warning: "Peringatan",
        error: "Galat",
      },
    },
  },
  messages: {
    category: "Pesan email",
    tag: "Pesan",
    tags: {
      stats: "Statistik",
      analytics: "Analitik",
    },
    id: {
      category: "Email",
      tags: {
        emails: "Email",
      },
      title: "Detail email",
      description: "Ambil satu email berdasarkan ID uniknya",
      container: {
        title: "Detail email",
        description: "Lihat informasi lengkap tentang email tertentu",
      },
      fields: {
        id: {
          label: "ID email",
          description: "ID unik email yang akan diambil",
        },
      },
      response: {
        email: {
          title: "Detail email",
          description: "Informasi lengkap tentang email yang diminta",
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
          sentAt: "Dikirim pada",
          deliveredAt: "Diterima pada",
          openedAt: "Dibuka pada",
          clickedAt: "Diklik pada",
          retryCount: "Jumlah percobaan ulang",
          error: "Pesan galat",
          userId: "ID pengguna",
          leadId: "ID prospek",
          createdAt: "Dibuat pada",
          updatedAt: "Diperbarui pada",
        },
      },
      get: {
        errors: {
          validation: {
            title: "Galat validasi",
            description: "ID email yang dimasukkan tidak valid",
          },
          unauthorized: {
            title: "Perlu otorisasi",
            description: "Masuk untuk melihat detail email",
          },
          not_found: {
            title: "Email tidak ditemukan",
            description: "Tidak ada email dengan ID tersebut",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Anda tidak memiliki izin untuk melihat email ini",
          },
          server: {
            title: "Galat server",
            description:
              "Terjadi galat internal pada server saat mengambil email",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat tak terduga",
          },
        },
      },
      errors: {
        validation: {
          title: "Galat validasi",
          description: "ID email yang dimasukkan tidak valid",
        },
        unauthorized: {
          title: "Perlu otorisasi",
          description: "Masuk untuk melihat detail email",
        },
        notFound: {
          title: "Email tidak ditemukan",
          description: "Tidak ada email dengan ID tersebut",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk melihat email ini",
        },
        server: {
          title: "Galat server",
          description:
            "Terjadi galat internal pada server saat mengambil email",
        },
        conflict: {
          title: "Galat konflik",
          description: "Terjadi konflik saat memproses permintaan email",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan saat mengambil email",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        unknown: {
          title: "Galat tidak diketahui",
          description: "Terjadi galat tak terduga",
        },
      },
      success: {
        title: "Email berhasil diambil",
        description: "Detail email berhasil diambil",
      },
      widget: {
        parties: "Pengirim dan penerima",
        to: "Kepada",
        from: "Dari",
        timestamps: "Waktu",
        sentAt: "Dikirim pada",
        deliveredAt: "Diterima pada",
        openedAt: "Dibuka pada",
        clickedAt: "Diklik pada",
        technical: "Detail teknis",
        template: "Templat",
        provider: "Penyedia",
        externalId: "ID eksternal",
        retryCount: "Jumlah percobaan ulang",
        error: "Galat",
        associations: "Data terkait",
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
          bounced: "Terpental",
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
    },
    list: {
      category: "Email",
      tags: {
        emails: "Email",
      },
      title: "Daftar email",
      description: "Ambil daftar email per halaman dengan opsi filter",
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
          placeholder: "Masukkan batas",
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
          label: "Urutkan berdasarkan",
          description: "Kolom untuk pengurutan",
          placeholder: "Pilih kolom pengurutan",
        },
        sortOrder: {
          label: "Urutan",
          description: "Arah pengurutan",
          placeholder: "Pilih urutan",
        },
        dateFrom: {
          label: "Dari tanggal",
          description: "Saring email mulai tanggal ini",
          placeholder: "Pilih tanggal mulai",
        },
        dateTo: {
          label: "Sampai tanggal",
          description: "Saring email hingga tanggal ini",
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
            templateName: "Nama templat",
            emailProvider: "Penyedia email",
            externalId: "ID eksternal",
            sentAt: "Dikirim pada",
            deliveredAt: "Diterima pada",
            openedAt: "Dibuka pada",
            clickedAt: "Diklik pada",
            retryCount: "Jumlah percobaan ulang",
            error: "Galat",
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
              title: "Waktu",
            },
          },
        },
        pagination: {
          title: "Paginasi",
          description: "Informasi paginasi",
          page: "Halaman saat ini",
          limit: "Item per halaman",
          total: "Total item",
          totalPages: "Total halaman",
        },
        filters: {
          title: "Filter aktif",
          description: "Filter yang sedang digunakan",
          status: "Filter status",
          type: "Filter jenis",
          search: "Kata kunci pencarian",
          dateFrom: "Tanggal mulai",
          dateTo: "Tanggal akhir",
        },
      },
      errors: {
        validation: {
          title: "Galat validasi",
          description: "Parameter yang dimasukkan tidak valid",
        },
        unauthorized: {
          title: "Perlu otorisasi",
          description: "Masuk untuk mengakses sumber daya ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description:
            "Anda tidak memiliki izin untuk mengakses sumber daya ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya yang diminta tidak ditemukan",
        },
        server: {
          title: "Galat server",
          description: "Terjadi galat internal pada server",
        },
        unknown: {
          title: "Galat tidak diketahui",
          description: "Terjadi galat tak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Permintaan bertentangan dengan kondisi saat ini",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Email berhasil diambil",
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
        clearSearch: "Kosongkan",
        emptyState: "Tidak ada email",
        emptyFiltered: "Tidak ada email yang cocok dengan filter",
        page: "Halaman",
        tabs: {
          all: "Semua",
          sent: "Terkirim",
          delivered: "Diterima",
          opened: "Dibuka",
          failed: "Gagal",
          bounced: "Terpental",
        },
      },
      enums: {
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
          sentAt: "Dikirim pada",
          createdAt: "Dibuat pada",
        },
        sortOrder: {
          asc: "Menaik",
          desc: "Menurun",
        },
      },
    },
    stats: {
      category: "Email",
      tags: {
        stats: "Statistik",
        analytics: "Analitik",
      },
      dateRange: {
        today: "Hari ini",
        yesterday: "Kemarin",
        last7Days: "7 hari terakhir",
        last30Days: "30 hari terakhir",
        last90Days: "90 hari terakhir",
        thisWeek: "Minggu ini",
        lastWeek: "Minggu lalu",
        thisMonth: "Bulan ini",
        lastMonth: "Bulan lalu",
        thisQuarter: "Kuartal ini",
        lastQuarter: "Kuartal lalu",
        thisYear: "Tahun ini",
        lastYear: "Tahun lalu",
        custom: "Rentang khusus",
      },
      get: {
        title: "Statistik email",
        description: "Ambil statistik dan metrik email secara lengkap",
        form: {
          title: "Permintaan statistik email",
          description: "Parameter untuk mengambil statistik email",
        },
        startDate: {
          label: "Tanggal mulai",
          description: "Tanggal awal periode statistik",
        },
        endDate: {
          label: "Tanggal akhir",
          description: "Tanggal akhir periode statistik",
        },
        accountId: {
          label: "ID akun",
          description: "Saring statistik berdasarkan akun tertentu",
        },
        type: {
          label: "Jenis email",
          description: "Saring berdasarkan jenis email",
          options: {
            all: "Semua",
            sent: "Terkirim",
            received: "Diterima",
            draft: "Draf",
            trash: "Sampah",
          },
        },
        groupBy: {
          label: "Kelompokkan berdasarkan",
          description: "Cara mengelompokkan statistik",
          options: {
            day: "Per hari",
            week: "Per minggu",
            month: "Per bulan",
            account: "Per akun",
            type: "Per jenis",
          },
        },
        includeDetails: {
          label: "Sertakan detail",
          description: "Tampilkan perincian dalam hasil",
        },
        status: {
          label: "Status email",
          description: "Saring berdasarkan status email",
        },
        search: {
          label: "Cari",
          description: "Cari email berdasarkan subjek atau penerima",
        },
        timePeriod: {
          label: "Periode",
          description: "Interval waktu untuk data historis",
          hour: "Jam",
          day: "Hari",
          week: "Minggu",
          month: "Bulan",
          quarter: "Kuartal",
          year: "Tahun",
        },
        dateRangePreset: {
          label: "Pilihan rentang tanggal",
          description: "Rentang tanggal siap pakai untuk filter",
        },
        dateFrom: {
          label: "Tanggal mulai",
          description: "Saring email mulai tanggal ini",
        },
        dateTo: {
          label: "Tanggal akhir",
          description: "Saring email hingga tanggal ini",
        },
        chartType: {
          label: "Jenis diagram",
          description: "Bentuk diagram untuk menampilkan data",
          line: "Diagram garis",
          bar: "Diagram batang",
          area: "Diagram area",
          pie: "Diagram lingkaran",
          donut: "Diagram donat",
        },
        includeComparison: {
          label: "Sertakan perbandingan",
          description: "Bandingkan dengan periode sebelumnya",
        },
        sortBy: {
          label: "Urutkan berdasarkan",
          description: "Kolom untuk mengurutkan email",
        },
        sortOrder: {
          label: "Urutan",
          description: "Arah pengurutan (menaik atau menurun)",
        },
        response: {
          title: "Respons statistik email",
          description: "Data statistik dan metrik email lengkap",
          totalEmails: "Total email",
          sentEmails: "Email terkirim",
          deliveredEmails: "Email diterima",
          openedEmails: "Email dibuka",
          clickedEmails: "Email diklik",
          bouncedEmails: "Email terpental",
          failedEmails: "Email gagal",
          draftEmails: "Draf email",
          openRate: "Tingkat buka",
          clickRate: "Tingkat klik",
          deliveryRate: "Tingkat penerimaan",
          bounceRate: "Tingkat pantulan",
          failureRate: "Tingkat kegagalan",
          emailsByProvider: "Email per penyedia",
          emailsByTemplate: "Email per templat",
          emailsByStatus: "Email per status",
          emailsByType: "Email per jenis",
          emailsWithUserId: "Email dengan ID pengguna",
          emailsWithoutUserId: "Email tanpa ID pengguna",
          emailsWithLeadId: "Email dengan ID prospek",
          emailsWithoutLeadId: "Email tanpa ID prospek",
          emailsWithErrors: "Email dengan galat",
          emailsWithoutErrors: "Email tanpa galat",
          averageRetryCount: "Rata-rata jumlah percobaan ulang",
          maxRetryCount: "Jumlah percobaan ulang tertinggi",
          averageProcessingTime: "Rata-rata waktu pemrosesan",
          averageDeliveryTime: "Rata-rata waktu pengantaran",
          historicalData: "Data historis",
          groupedStats: "Statistik per kelompok",
          generatedAt: "Dibuat pada",
          dataRange: "Rentang data",
          recentActivity: "Aktivitas terbaru",
          topPerformingTemplates: "Templat dengan kinerja terbaik",
          topPerformingProviders: "Penyedia dengan kinerja terbaik",
          metrics: {
            totalEmails: "Total email",
            sentEmails: "Email terkirim",
            deliveredEmails: "Email diterima",
            openedEmails: "Email dibuka",
            clickedEmails: "Email diklik",
            bouncedEmails: "Email terpental",
            failedEmails: "Email gagal",
            deliveryRate: "Tingkat penerimaan",
            openRate: "Tingkat buka",
            clickRate: "Tingkat klik",
            bounceRate: "Tingkat pantulan",
            failureRate: "Tingkat kegagalan",
            emails_with_errors: "Email dengan galat",
            average_retry_count: "Rata-rata jumlah percobaan ulang",
            average_processing_time: "Rata-rata waktu pemrosesan (ms)",
            average_delivery_time: "Rata-rata waktu pengantaran (ms)",
            provider_historical: "Data historis penyedia",
            template_historical: "Data historis templat",
            engagement_historical: "Data historis interaksi",
          },
          retry: {
            no_retries: "Tanpa percobaan ulang",
            with_retries: "Dengan percobaan ulang",
          },
          association: {
            with_user: "Terkait pengguna",
            with_lead: "Terkait prospek",
            with_both: "Terkait keduanya",
            with_neither: "Tanpa data terkait",
          },
        },
        errors: {
          unauthorized: {
            title: "Perlu otorisasi",
            description: "Masuk untuk mengakses statistik email",
          },
          validation: {
            title: "Galat validasi",
            description: "Parameter permintaan yang dimasukkan tidak valid",
          },
          server: {
            title: "Galat server",
            description:
              "Terjadi galat internal pada server saat mengambil statistik",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat yang tidak diketahui",
          },
          network: {
            title: "Gangguan jaringan",
            description: "Terjadi gangguan jaringan saat mengambil statistik",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ke statistik email ditolak",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Statistik email tidak ditemukan",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Simpan perubahan sebelum melanjutkan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data saat mengambil statistik",
          },
        },
        success: {
          title: "Berhasil",
          description: "Statistik email berhasil diambil",
        },
      },
      widget: {
        title: "Statistik email",
        total: "Total",
        sent: "Terkirim",
        delivered: "Diterima",
        opened: "Dibuka",
        clicked: "Diklik",
        bounced: "Terpental",
        failed: "Gagal",
        errors: "Galat",
        engagementRates: "Tingkat interaksi",
        deliveryRate: "Tingkat penerimaan",
        openRate: "Tingkat buka",
        clickRate: "Tingkat klik",
        bounceRate: "Tingkat pantulan",
        failureRate: "Tingkat kegagalan",
        byStatus: "Per status",
        byType: "Per jenis",
        avgRetries: "Rata-rata percobaan ulang",
        avgDeliveryMs: "Rata-rata waktu pengantaran",
        viewList: "Lihat daftar",
        refresh: "Muat ulang",
        search: "Cari email...",
      },
      enums: {
        status: {
          pending: "Menunggu",
          sent: "Terkirim",
          delivered: "Diterima",
          opened: "Dibuka",
          clicked: "Diklik",
          bounced: "Terpental",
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
        sortField: {
          subject: "Subjek",
          recipientEmail: "Email penerima",
          recipientName: "Nama penerima",
          type: "Jenis",
          status: "Status",
          sentAt: "Dikirim pada",
          createdAt: "Dibuat pada",
        },
        sortOrder: {
          asc: "Menaik",
          desc: "Menurun",
        },
      },
    },
    enums: {
      status: {
        pending: "Menunggu",
        sent: "Terkirim",
        delivered: "Diterima",
        opened: "Dibuka",
        clicked: "Diklik",
        bounced: "Terpental",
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
      sortField: {
        subject: "Subjek",
        recipientEmail: "Email penerima",
        recipientName: "Nama penerima",
        type: "Jenis",
        status: "Status",
        sentAt: "Dikirim pada",
        createdAt: "Dibuat pada",
      },
      retryRange: {
        noRetries: "Tanpa percobaan ulang",
        oneToTwo: "1-2 percobaan ulang",
        threeToFive: "3-5 percobaan ulang",
        sixPlus: "6+ percobaan ulang",
      },
      syncStatus: {
        pending: "Menunggu sinkronisasi",
        syncing: "Sedang menyinkronkan",
        synced: "Tersinkron",
        failed: "Sinkronisasi gagal",
      },
      specialFolder: {
        inbox: "Kotak masuk",
        sent: "Terkirim",
        drafts: "Draf",
        trash: "Sampah",
        spam: "Spam",
        archive: "Arsip",
      },
      sortOrder: {
        asc: "Menaik",
        desc: "Menurun",
      },
    },
  },
  send: {
    title: "Kirim pesan",
    description: "Kirim pesan melalui email, SMS, WhatsApp, atau Telegram",
    category: "Perpesanan",
    tag: "Kirim",

    container: {
      title: "Kirim pesan",
      description: "Kirim melalui akun perpesanan yang sudah dikonfigurasi",
    },

    accountId: {
      label: "Akun perpesanan",
      description: "Akun yang digunakan untuk mengirim",
      placeholder: "Pilih UUID akun",
    },
    to: {
      label: "Penerima",
      description: "Alamat email, nomor telepon, atau ID chat",
      placeholder: "user@example.com atau +12025551234",
    },
    toName: {
      label: "Nama penerima",
      description: "Nama tampilan penerima (opsional)",
      placeholder: "John Doe",
    },
    subject: {
      label: "Subjek",
      description: "Subjek (untuk email, opsional di saluran lain)",
      placeholder: "Tulis subjek di sini...",
    },
    text: {
      label: "Pesan",
      description:
        "Isi teks biasa untuk SMS, WhatsApp, dan Telegram. Juga digunakan sebagai cadangan untuk email.",
      placeholder: "Tulis pesan...",
    },
    html: {
      label: "Isi HTML",
      description:
        "Isi HTML khusus email (opsional). Jika kosong, email menggunakan teks biasa.",
      placeholder: "<p>Tulis isi email HTML...</p>",
    },
    senderName: {
      label: "Nama pengirim",
      description: "Nama tampilan pengirim (khusus email, opsional)",
      placeholder: "Nama perusahaan Anda",
    },
    replyTo: {
      label: "Alamat balasan",
      description: "Alamat tujuan balasan (khusus email, opsional)",
      placeholder: "support@example.com",
    },
    leadId: {
      label: "ID prospek",
      description: "Prospek terkait untuk pelacakan (opsional)",
      placeholder: "UUID",
    },
    campaignId: {
      label: "ID kampanye",
      description: "Kampanye terkait untuk pelacakan (opsional)",
      placeholder: "UUID",
    },

    response: {
      title: "Hasil pengiriman",
      description: "Hasil pengiriman pesan",
      messageId: { label: "ID pesan" },
      accountName: { label: "Akun" },
      channel: { label: "Saluran" },
      provider: { label: "Penyedia" },
      sentAt: { label: "Dikirim pada" },
    },

    errors: {
      validation: {
        title: "Galat validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      unauthorized: {
        title: "Perlu otorisasi",
        description: "Anda tidak memiliki izin untuk mengirim pesan",
      },
      server: {
        title: "Galat server",
        description: "Terjadi galat internal pada server saat mengirim",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi galat tak terduga",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke sumber daya ini ditolak",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat mengirim",
      },
      notFound: {
        title: "Akun tidak ditemukan",
        description: "Akun perpesanan yang diminta tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan bertentangan dengan data yang sudah ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },

    success: {
      title: "Pesan terkirim",
      description: "Pesan Anda sudah dikirim",
    },
  },
  smtpClient: {
    tag: "Klien SMTP",
    category: "Layanan email",
    components: {
      email: {
        tagline: "AI untuk kebebasan berbicara",
        footer: {
          needHelp: "Butuh bantuan?",
          helpText: "Butuh bantuan? Hubungi kami di",
          unsubscribeText: "Ingin berhenti menerima email ini?",
          unsubscribeLink: "Berhenti berlangganan",
          copyright:
            "© {{currentYear}} {{appName}}. Hak cipta dilindungi undang-undang.",
          visitWebsite: "Kunjungi situs",
          allRightsReserved:
            "© {{currentYear}} {{appName}}. Hak cipta dilindungi undang-undang.",
          feedbackHook:
            "Ada yang ingin disampaikan? Balas email ini. Kami baca balasan Anda.",
          feedbackBody:
            "Laporkan bug, usulkan fitur, atau beri tahu kami apa yang masih kurang. Masukan yang berguna mendapat {{credits}} kredit, cukup untuk sebulan gratis.",
          feedbackLink: "Balas dengan masukan →",
          footerSeparator: " · ",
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
            title: "Perlu otorisasi",
            description: "Perlu autentikasi",
          },
          validation: {
            title: "Galat validasi",
            description: "Parameter permintaan tidak valid",
          },
          server: {
            title: "Galat server",
            description: "Terjadi galat internal pada server",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat yang tidak diketahui",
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
            description: "Sumber daya tidak ditemukan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik data",
          },
        },
        success: {
          title: "Berhasil",
          description: "Operasi berhasil",
        },
      },
    },
    emailSending: {
      email: {
        defaultSenderName: "Sistem",
        errors: {
          sending_failed: "Gagal mengirim email ke {{recipient}}",
        },
      },
    },
    emailHandling: {
      email: {
        errors: {
          rendering_failed: "Gagal merender templat email",
          send_failed: "Gagal mengirim email",
          email_failed_subject: "Pengiriman email gagal",
          unknown_recipient: "Penerima tidak dikenal",
          unknown_sender: "Sistem",
          email_render_exception: "Terjadi pengecualian saat merender email",
          batch_send_failed: "Gagal mengirim email secara massal",
        },
      },
    },
    sending: {
      errors: {
        unauthorized: {
          title: "Perlu otorisasi",
          description: "Perlu autentikasi untuk mengirim lewat SMTP",
        },
        server: {
          title: "Galat server",
          description: "Terjadi galat pada server SMTP",
        },
        rejected: {
          title: "Email ditolak",
          defaultReason: "Server menolak email",
        },
        no_recipients: {
          title: "Semua penerima ditolak",
          defaultReason: "Tidak ada penerima yang diterima server",
        },
        rate_limit: {
          title: "Batas laju terlampaui",
        },
        capacity: {
          title: "Galat kapasitas",
        },
        no_account: {
          title: "Tidak ada akun SMTP yang tersedia",
        },
      },
    },
    emailMetadata: {
      errors: {
        server: {
          title: "Galat server metadata email",
          description: "Gagal menyimpan metadata email",
        },
      },
    },
    enums: {
      status: {
        active: "Aktif",
        inactive: "Nonaktif",
        error: "Galat",
        testing: "Sedang diuji",
      },
      securityType: {
        none: "Tidak ada",
        tls: "TLS",
        ssl: "SSL",
        starttls: "STARTTLS",
      },
      statusFilter: {
        all: "Semua status",
      },
      healthStatus: {
        healthy: "Normal",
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
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
        priority: "Prioritas",
        totalEmailsSent: "Total email terkirim",
        lastUsedAt: "Terakhir digunakan",
      },
      campaignType: {
        leadCampaign: "Kampanye prospek",
        newsletter: "Buletin",
        signupNurture: "Pendampingan pengguna baru",
        retention: "Retensi",
        winback: "Pengaktifan kembali",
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
        createdAt: "Dibuat pada",
        updatedAt: "Diperbarui pada",
        emailsSent: "Email terkirim",
        successRate: "Tingkat keberhasilan",
        lastUsedAt: "Terakhir digunakan",
      },
      selectionRuleStatusFilter: {
        all: "Semua",
        active: "Aktif",
        inactive: "Nonaktif",
        default: "Bawaan",
        failover: "Cadangan",
      },
      loadBalancingStrategy: {
        roundRobin: "Bergiliran",
        weighted: "Berbobot",
        priority: "Prioritas",
        leastUsed: "Paling jarang digunakan",
      },
      testResult: {
        success: "Berhasil",
        authFailed: "Autentikasi gagal",
        connectionFailed: "Koneksi gagal",
        timeout: "Waktu habis",
        unknownError: "Galat tidak diketahui",
      },
    },
  },

  // Core emails level translations
  tag: "Email",
  tags: {
    stats: "Statistik",
    analytics: "Analitik",
  },
  error: {
    default: "Terjadi galat",
  },
  template: {
    tagline: "AI tanpa sensor",
  },
  footer: {
    visitWebsite: "Kunjungi situs",
    allRightsReserved: "Hak cipta dilindungi undang-undang",
  },

  // Email Templates
  templates: {
    leads: {
      batch: {
        update: {
          meta: {
            name: "Email pembaruan massal prospek",
            description:
              "Email yang dikirim saat data prospek diperbarui secara massal",
          },
          preview: {
            totalMatched: "Total yang cocok",
            totalMatched_description: "Jumlah prospek yang cocok",
            totalProcessed: "Total diproses",
            totalProcessed_description: "Jumlah prospek yang diproses",
            totalUpdated: "Total diperbarui",
            totalUpdated_description: "Jumlah prospek yang berhasil diperbarui",
            errorsCount: "Jumlah galat",
            errorsCount_description: "Jumlah galat selama pemrosesan",
            dryRun: "Simulasi",
            dryRun_description: "Pratinjau tanpa mengubah data",
            userId: "ID pengguna",
            userId_description: "ID pengguna yang menjalankan tindakan",
          },
        },
      },
      welcome: {
        meta: {
          name: "Email sambutan untuk prospek",
          description: "Email sambutan untuk prospek baru",
        },
        preview: {
          leadId: "ID prospek",
          leadId_description: "ID unik prospek",
          businessName: "Nama usaha",
          businessName_description: "Nama usaha (opsional)",
          email: "Email",
          email_description: "Alamat email prospek",
          userId: "ID pengguna",
          userId_description: "ID pengguna terkait (opsional)",
        },
      },
    },
    contact: {
      form: {
        meta: {
          name: "Kiriman formulir kontak",
          description:
            "Email yang dikirim saat seseorang mengirim formulir kontak",
        },
        preview: {
          name: "Nama",
          name_description: "Nama kontak",
          email: "Email",
          email_description: "Alamat email kontak",
          company: "Perusahaan",
          company_description: "Nama perusahaan (opsional)",
          subject: "Subjek",
          subject_description: "Subjek pesan",
          message: "Pesan",
          message_description: "Isi pesan",
          isForCompany: "Untuk akun perusahaan",
          isForCompany_description:
            "Menentukan apakah email ini dikirim ke tim perusahaan",
          userId: "ID pengguna",
          userId_description: "ID pengguna terkait (opsional)",
          leadId: "ID prospek",
          leadId_description: "ID prospek terkait (opsional)",
        },
      },
    },
    newsletter: {
      unsubscribe: {
        meta: {
          name: "Konfirmasi berhenti berlangganan buletin",
          description:
            "Email konfirmasi saat seseorang berhenti berlangganan buletin",
        },
        preview: {
          email: "Email",
          email_description: "Alamat email yang berhenti berlangganan",
        },
      },
      welcome: {
        meta: {
          name: "Email sambutan buletin",
          description: "Email sambutan untuk pelanggan baru buletin",
        },
        preview: {
          email: "Email",
          email_description: "Alamat email pelanggan",
          name: "Nama",
          name_description: "Nama pelanggan (opsional)",
          leadId: "ID prospek",
          leadId_description: "ID prospek terkait (opsional)",
          userId: "ID pengguna",
          userId_description: "ID pengguna terkait (opsional)",
        },
      },
    },
    password: {
      reset: {
        confirm: {
          meta: {
            name: "Konfirmasi pengaturan ulang kata sandi",
            description: "Email konfirmasi setelah kata sandi diatur ulang",
          },
          preview: {
            publicName: "Nama publik",
            publicName_description: "Nama pengguna yang terlihat oleh publik",
            userId: "ID pengguna",
            userId_description: "ID unik pengguna",
          },
        },
        request: {
          meta: {
            name: "Permintaan pengaturan ulang kata sandi",
            description: "Email berisi tautan untuk mengatur ulang kata sandi",
          },
          preview: {
            publicName: "Nama publik",
            publicName_description: "Nama pengguna yang terlihat oleh publik",
            userId: "ID pengguna",
            userId_description: "ID unik pengguna",
            passwordResetUrl: "URL pengaturan ulang kata sandi",
            passwordResetUrl_description: "URL untuk mengatur ulang kata sandi",
          },
        },
      },
    },
    signup: {
      welcome: {
        meta: {
          name: "Sambutan setelah pendaftaran",
          description: "Email sambutan untuk pengguna yang baru mendaftar",
        },
        preview: {
          privateName: "Nama privat",
          privateName_description: "Nama pengguna yang bersifat privat",
          userId: "ID pengguna",
          userId_description: "ID unik pengguna",
          leadId: "ID prospek",
          leadId_description: "ID prospek terkait",
        },
      },
    },
    users: {
      welcome: {
        meta: {
          name: "Email sambutan pengguna",
          description: "Email sambutan untuk pengguna baru",
        },
        preview: {
          userId: "ID pengguna",
          userId_description: "ID unik pengguna",
          email: "Email",
          email_description: "Alamat email pengguna",
          privateName: "Nama privat",
          privateName_description: "Nama pengguna yang bersifat privat",
          publicName: "Nama publik",
          publicName_description: "Nama pengguna yang terlihat oleh publik",
          leadId: "ID prospek",
          leadId_description: "ID prospek terkait (opsional)",
        },
      },
    },
    subscription: {
      success: {
        meta: {
          name: "Langganan berhasil",
          description: "Email konfirmasi setelah langganan berhasil",
        },
        preview: {
          privateName: "Nama privat",
          privateName_description: "Nama pengguna yang bersifat privat",
          userId: "ID pengguna",
          userId_description: "ID unik pengguna",
          leadId: "ID prospek",
          leadId_description: "ID prospek terkait",
          planName: "Nama paket",
          planName_description: "Nama paket langganan",
        },
      },
    },
    admin: {
      signup: {
        meta: {
          name: "Admin: Pendaftaran pengguna baru",
          description: "Notifikasi untuk admin saat pengguna baru mendaftar",
        },
        preview: {
          privateName: "Nama privat",
          publicName: "Nama publik",
          email: "Email",
          userId: "ID pengguna",
          subscribeToNewsletter: "Langganan buletin",
        },
      },
      subscription: {
        meta: {
          name: "Admin: Langganan baru",
          description: "Notifikasi untuk admin saat pengguna berlangganan",
        },
        preview: {
          privateName: "Nama privat",
          publicName: "Nama publik",
          email: "Email",
          planName: "Nama paket",
          statusName: "Status",
        },
      },
      user_create: {
        meta: {
          name: "Admin: Akun pengguna baru",
          description: "Notifikasi untuk admin saat akun pengguna dibuat",
        },
        preview: {
          privateName: "Nama privat",
          publicName: "Nama publik",
          email: "Email",
          userId: "ID pengguna",
          leadId: "ID prospek",
        },
      },
      contact: {
        meta: {
          name: "Admin: Kiriman formulir kontak",
          description:
            "Notifikasi untuk admin saat seseorang mengirim formulir kontak",
        },
        preview: {
          name: "Nama pengirim",
          email: "Email pengirim",
          subject: "Subjek",
          message: "Pesan",
          company: "Perusahaan",
          userId: "ID pengguna",
          leadId: "ID prospek",
        },
      },
    },
  },

  // Email Preview System
  preview: {
    render: {
      post: {
        title: "Buat pratinjau email",
        titleShort: "Buat pratinjau",
        description:
          "Render templat email di server untuk menampilkan pratinjau",
        container: {
          title: "Pengaturan pratinjau email",
        },
        success: {
          title: "Pratinjau siap",
          description: "Pratinjau email berhasil dibuat",
        },
        fields: {
          templateId: {
            label: "ID templat",
            description: "ID templat email yang akan dirender",
          },
          language: {
            label: "Bahasa",
            description: "Bahasa untuk menampilkan email",
          },
          country: {
            label: "Negara",
            description: "Negara untuk menampilkan email",
          },
          props: {
            label: "Properti templat",
            description: "Properti yang diteruskan ke templat email",
          },
          html: {
            title: "HTML hasil render",
          },
          subject: {
            title: "Subjek email",
          },
          templateVersion: {
            title: "Versi templat",
          },
        },
        errors: {
          validation: {
            title: "Galat validasi",
            description: "Data permintaan pratinjau tidak valid",
          },
          network: {
            title: "Gangguan jaringan",
            description: "Terjadi gangguan jaringan saat membuat pratinjau",
          },
          unauthorized: {
            title: "Perlu otorisasi",
            description: "Anda tidak memiliki izin untuk membuat pratinjau",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Pembuatan pratinjau tidak diizinkan",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Templat email tidak ditemukan",
          },
          server: {
            title: "Galat server",
            description: "Gagal membuat pratinjau email",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat yang tidak diketahui",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik saat membuat pratinjau",
          },
        },
      },
      title: "Pratinjau email",
      preview: "Pratinjau",
      version: "Versi",
      submit: "Buat pratinjau",
      submitting: "Sedang membuat pratinjau...",
    },
    sendTest: {
      post: {
        title: "Kirim email uji coba",
        titleShort: "Email uji coba",
        description: "Kirim email uji coba dengan data templat khusus",
        container: {
          title: "Pengaturan email uji coba",
        },
        success: {
          title: "Email uji coba terkirim",
          description: "Email uji coba berhasil dikirim",
        },
        fields: {
          templateId: {
            label: "ID templat",
            description: "ID templat email yang akan dikirim",
          },
          recipientEmail: {
            label: "Email penerima",
            description: "Alamat tujuan email uji coba",
          },
          language: {
            label: "Bahasa",
            description: "Bahasa untuk menampilkan email",
          },
          country: {
            label: "Negara",
            description: "Negara untuk menampilkan email",
          },
          props: {
            label: "Properti templat",
            description: "Properti yang diteruskan ke templat email",
          },
          success: {
            title: "Berhasil",
          },
          message: {
            title: "Pesan hasil",
          },
        },
        errors: {
          validation: {
            title: "Galat validasi",
            description: "Data permintaan email uji coba tidak valid",
          },
          network: {
            title: "Gangguan jaringan",
            description:
              "Terjadi gangguan jaringan saat mengirim email uji coba",
          },
          unauthorized: {
            title: "Perlu otorisasi",
            description:
              "Anda tidak memiliki izin untuk mengirim email uji coba",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Pengiriman email uji coba tidak diizinkan",
          },
          notFound: {
            title: "Tidak ditemukan",
            description: "Templat email tidak ditemukan",
          },
          server: {
            title: "Galat server",
            description: "Gagal mengirim email uji coba",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi galat yang tidak diketahui",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Ada perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Terjadi konflik saat mengirim",
          },
        },
      },
      error: {
        templateNotFound: "Templat email {{templateId}} tidak ditemukan",
        invalidProps: "Properti templat tidak valid: {{error}}",
        sendFailed: "Gagal mengirim email uji coba: {{error}}",
      },
      success: "Email uji coba terkirim",
      successDetail: "Email uji coba dikirim ke {{email}}",
      title: "Kirim email uji coba",
      failed: "Gagal mengirim email uji coba",
      submit: "Kirim email uji coba",
      submitting: "Sedang mengirim...",
    },
  },
  messaging: {
    category: "Perpesanan",
    tag: "perpesanan",
    enums: {
      channel: {
        email: "Email",
        sms: "SMS",
        whatsapp: "WhatsApp",
        telegram: "Telegram",
      },
      channelFilter: {
        any: "Semua saluran",
      },
      provider: {
        twilio: "Twilio",
        awsSns: "AWS SNS",
        messagebird: "MessageBird",
        http: "HTTP",
        whatsappBusiness: "WhatsApp Business",
        telegramBot: "Telegram Bot",
      },
      accountStatus: {
        active: "Aktif",
        inactive: "Nonaktif",
        error: "Galat",
        testing: "Sedang diuji",
      },
    },
    send: {
      errors: {
        accountNotFound: "Akun perpesanan {{accountId}} tidak ditemukan",
        sendFailed: "Gagal mengirim pesan",
        unexpected: "Galat tak terduga saat mengirim pesan: {{error}}",
      },
    },
  },
  providers: {
    errors: {
      smtpSendFailed: "Pengiriman lewat SMTP gagal",
      smtpAccountNotFound: "Akun IMAP tidak ditemukan",
      smtpListInboxFailed: "Gagal memuat kotak masuk",
      smtpListFoldersFailed: "Gagal memuat daftar folder",
      smtpMoveMessageFailed: "Gagal memindahkan pesan",
      smtpMarkReadFailed: "Gagal menandai pesan",
      resendKeyNotConfigured: "Kunci API Resend belum dikonfigurasi",
      resendSendFailed: "Pengiriman lewat Resend gagal",
      resendProviderError: "Galat dari penyedia Resend",
      resendNoInbox: "Resend tidak mendukung kotak masuk",
      resendNoFolders: "Resend tidak mendukung folder",
      smsSendFailed: "Pengiriman SMS gagal",
      whatsappSendFailed: "Pengiriman lewat WhatsApp gagal",
      telegramSendFailed: "Pengiriman lewat Telegram gagal",
      accountNotFound: "Akun perpesanan tidak ditemukan",
      notSupported: "Penyedia ini tidak mendukung operasi tersebut",
    },
  },
};
