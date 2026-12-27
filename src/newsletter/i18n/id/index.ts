import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Buletin",
  status: {
    title: "Status buletin",
    description: "Periksa status langganan buletin untuk alamat email tertentu",
    category: "Buletin",
    tags: {
      status: "Status",
    },
    form: {
      title: "Periksa status buletin",
      description:
        "Masukkan alamat email untuk memeriksa status langganan buletinnya",
    },
    email: {
      label: "Alamat email",
      description: "Alamat email yang ingin diperiksa status langganannya",
      placeholder: "user@example.com",
      helpText: "Masukkan alamat email yang ingin Anda periksa",
    },
    response: {
      subscribed: "Status langganan",
      status: "Status saat ini",
    },
    errors: {
      validation: {
        title: "Email tidak valid",
        description: "Masukkan alamat email yang valid",
      },
      internal: {
        title: "Galat internal",
        description: "Terjadi kesalahan saat memeriksa status langganan",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description:
          "Anda tidak memiliki izin untuk memeriksa status langganan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data langganan tidak ditemukan untuk alamat email ini",
      },
    },
    success: {
      title: "Status berhasil diambil",
      description: "Status langganan buletin berhasil diambil",
    },
  },
  subscribe: {
    category: "Buletin",
    tags: {
      newsletter: "Buletin",
      subscription: "Langganan",
    },
    email: {
      label: "Alamat email",
      description: "Alamat email Anda untuk berlangganan buletin",
      placeholder: "user@example.com",
      helpText: "Kami akan mengirimkan kabar buletin ke alamat ini",
    },
    name: {
      label: "Nama",
      description: "Nama Anda (opsional)",
      placeholder: "Budi Santoso",
      helpText: "Agar sapaan di buletin terasa lebih personal",
    },
    preferences: {
      label: "Preferensi buletin",
      description: "Pilih jenis buletin yang ingin Anda terima",
      placeholder: "Pilih preferensi Anda",
      helpText: "Anda bisa mengubah preferensi ini kapan saja",
    },
    leadId: {
      label: "ID prospek",
      description: "Pengenal prospek opsional",
      placeholder: "123e4567-e89b-12d3-a456-426614174000",
      helpText: "Hanya untuk keperluan internal",
    },
    response: {
      success: "Berhasil berlangganan buletin",
      message: "Pesan keberhasilan",
      leadId: "Pengenal prospek",
      subscriptionId: "ID langganan",
      userId: "ID pengguna",
      alreadySubscribed: "Alamat email ini sudah terdaftar di buletin kami",
    },
    errors: {
      email_generation_failed: "Gagal membuat email",
      badRequest: {
        title: "Permintaan tidak valid",
        description: "Parameter permintaan yang dikirim tidak valid",
      },
      internal: {
        title: "Galat internal",
        description: "Terjadi kesalahan saat memproses langganan Anda",
      },
    },
    post: {
      title: "Langganan buletin",
      description: "Berlangganan kabar terbaru dan notifikasi buletin",
      form: {
        title: "Langganan buletin",
        description: "Atur preferensi langganan buletin Anda",
      },
      response: {
        title: "Respons langganan",
        description: "Data konfirmasi langganan buletin",
      },
      errors: {
        unauthorized: {
          title: "Tidak diizinkan",
          description: "Autentikasi diperlukan",
        },
        validation: {
          title: "Galat validasi",
          description: "Parameter permintaan tidak valid",
        },
        internal: {
          title: "Galat internal",
          description: "Terjadi kesalahan saat memproses langganan Anda",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        conflict: {
          title: "Sudah berlangganan",
          description: "Alamat email ini sudah terdaftar di buletin kami",
        },
        badRequest: {
          title: "Permintaan tidak valid",
          description: "Parameter permintaan yang dikirim tidak valid",
        },
      },
      success: {
        title: "Berhasil berlangganan",
        description: "Anda sudah terdaftar di buletin kami",
      },
    },
    repository: {
      starting: "Memulai pendaftaran langganan buletin",
      linking_to_lead: "Menautkan langganan buletin ke data prospek",
      lead_found: "Data prospek ditemukan untuk langganan buletin",
      lead_updated:
        "Data prospek diperbarui dengan informasi langganan buletin",
      lead_update_failed:
        "Gagal memperbarui data prospek dengan informasi buletin",
      lead_not_found:
        "Prospek tidak ditemukan atau tidak memenuhi syarat pembaruan",
      lead_linking_error: "Terjadi galat saat menautkan prospek dari buletin",
      missing_lead_id: "Pendaftaran buletin dicoba tanpa leadId",
      already_subscribed: "Pengguna sudah berlangganan buletin",
      reactivating: "Mengaktifkan kembali langganan buletin",
      creating_new: "Membuat langganan buletin baru",
      created_successfully: "Langganan buletin berhasil dibuat",
      subscription_failed: "Langganan buletin gagal",
    },
    sms: {
      no_phone_number: "Tidak ada nomor telepon untuk SMS sambutan buletin",
      sending_welcome: "Mengirim SMS sambutan ke pelanggan buletin",
      welcome_error: "Gagal mengirim SMS sambutan buletin",
      no_admin_phone:
        "Nomor telepon admin belum diatur, notifikasi SMS dilewati",
      sending_admin_notification:
        "Mengirim SMS notifikasi admin untuk langganan buletin",
      admin_notification_error: "Gagal mengirim SMS notifikasi admin",
      welcome: {
        message:
          "Halo {{name}}! Selamat datang di buletin kami. Nantikan kabar terbaru dari kami!",
      },
      admin_notification: {
        message:
          "Langganan buletin baru: {{displayName}} ({{email}}) baru saja berlangganan",
      },
    },
    route: {
      sms_failed_continuing: "Notifikasi SMS gagal, proses tetap dilanjutkan",
    },
    emailTemplates: {
      welcome: {
        name: "Email sambutan buletin",
        description: "Email sambutan yang dikirim ke pelanggan buletin baru",
        category: "newsletter",
        preview: {
          email: {
            label: "Alamat email",
            description: "Alamat email pelanggan",
          },
          name: {
            label: "Nama pelanggan",
            description: "Nama pelanggan (opsional)",
          },
          leadId: {
            label: "ID prospek",
            description: "Pengenal pelacakan prospek untuk analitik",
          },
          userId: {
            label: "ID pengguna",
            description: "Pengenal akun pengguna (opsional)",
          },
        },
      },
    },
    emailTemplate: {
      welcome: {
        title: "Selamat datang di buletin {{appName}}!",
        subject: "Selamat datang di {{appName}}: kabar terbaru AI tanpa sensor",
        preview:
          "Anda sudah berlangganan! Dapatkan kabar terbaru tentang AI tanpa sensor, model baru, dan tips pilihan.",
        greeting_with_name: "Halo {{name}}!",
        greeting: "Halo!",
        message:
          "Selamat datang di buletin {{appName}}! Anda kini bergabung dengan komunitas pengguna yang menghargai percakapan jujur bersama AI tanpa sensor.",
        what_to_expect: "Yang akan Anda terima:",
        benefit_1: "Pengumuman dan pembaruan model AI terbaru",
        benefit_2: "Tips dan trik memaksimalkan AI tanpa sensor",
        benefit_3: "Penawaran khusus dan akses awal ke fitur baru",
        benefit_4: "Sorotan komunitas dan kisah penggunaan nyata",
        frequency:
          "Kabar terbaru dikirim beberapa minggu sekali. Tanpa spam, hanya isi yang berguna.",
        unsubscribe_text: "Tidak ingin menerima email ini lagi?",
        unsubscribe_link: "Berhenti berlangganan",
      },
      admin_notification: {
        title: "Langganan buletin baru",
        subject: "Langganan buletin baru",
        preview: "Ada pengguna baru yang berlangganan buletin",
        message: "Ada pengguna baru yang berlangganan buletin.",
        subscriber_details: "Detail pelanggan",
        email: "Email",
        name: "Nama",
        preferences: "Preferensi",
        view_in_admin: "Lihat di panel admin",
      },
    },
  },
  unsubscribe: {
    category: "Buletin",
    tags: {
      newsletter: "Buletin",
    },
    email: {
      label: "Alamat email",
      description: "Alamat email yang akan berhenti berlangganan buletin",
      placeholder: "user@example.com",
      unsubscribe: {
        title: "Berhenti berlangganan buletin",
        preview: "Anda sudah berhenti berlangganan buletin kami",
        greeting: "Halo",
        confirmation:
          "Alamat {{email}} telah berhenti berlangganan dari buletin kami",
        resubscribe_info:
          "Jika berubah pikiran, Anda bisa berlangganan lagi kapan saja lewat situs kami",
        resubscribe_button: "Berlangganan lagi",
        support_message: "Jika ada pertanyaan, hubungi tim dukungan kami",
        subject: "Konfirmasi berhenti berlangganan buletin",
        admin_unsubscribe_notification: {
          title: "Notifikasi berhenti berlangganan buletin",
          preview: "Ada pengguna yang berhenti berlangganan buletin",
          message: "Ada pengguna yang berhenti berlangganan buletin",
          email: "Email",
          date: "Tanggal",
          view_dashboard: "Lihat dasbor",
          subject: "Berhenti berlangganan buletin: notifikasi admin",
        },
      },
    },
    response: {
      success: "Berhasil berhenti berlangganan buletin",
      message: "Pesan keberhasilan",
    },
    errors: {
      email_generation_failed: "Gagal membuat email",
      internal: {
        title: "Galat internal",
        description:
          "Terjadi kesalahan saat memproses permintaan berhenti berlangganan Anda",
      },
    },
    post: {
      title: "Berhenti berlangganan buletin",
      description: "Berhenti menerima pembaruan buletin",
      form: {
        title: "Berhenti berlangganan buletin",
        description:
          "Masukkan alamat email Anda untuk berhenti berlangganan buletin kami",
      },
      response: {
        title: "Respons berhenti berlangganan",
        description: "Konfirmasi berhenti berlangganan buletin",
      },
      errors: {
        unauthorized: {
          title: "Tidak diizinkan",
          description: "Autentikasi diperlukan",
        },
        validation: {
          title: "Galat validasi",
          description: "Alamat email yang dimasukkan tidak valid",
        },
        internal: {
          title: "Galat internal",
          description:
            "Terjadi kesalahan saat memproses permintaan berhenti berlangganan Anda",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
      },
      success: {
        title: "Berhasil berhenti berlangganan",
        description: "Anda sudah berhenti berlangganan dari buletin kami",
      },
    },
    sync: {
      failed: "Sinkronisasi berhenti berlangganan buletin gagal",
      error: "Terjadi galat saat sinkronisasi berhenti berlangganan buletin",
      tag: "Sinkronisasi buletin",
      post: {
        title: "Sinkronisasi berhenti berlangganan buletin",
        titleShort: "Sinkronisasi unsub",
        description:
          "Sinkronkan status prospek untuk pengguna yang berhenti berlangganan buletin",
        container: {
          title: "Konfigurasi sinkronisasi berhenti berlangganan",
          description: "Atur parameter sinkronisasi berhenti berlangganan",
        },
        fields: {
          batchSize: {
            label: "Ukuran batch",
            description: "Jumlah data yang diproses per batch",
          },
          dryRun: {
            label: "Uji coba (dry run)",
            description: "Jalankan tanpa menyimpan perubahan",
          },
        },
        response: {
          leadsProcessed: "Prospek diproses",
          leadsUpdated: "Prospek diperbarui",
          executionTimeMs: "Waktu eksekusi (md)",
        },
        errors: {
          unauthorized: {
            title: "Tidak diizinkan",
            description: "Autentikasi diperlukan",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Akses ditolak",
          },
          server: {
            title: "Galat server",
            description:
              "Terjadi kesalahan saat menyinkronkan data berhenti berlangganan",
          },
          unknown: {
            title: "Galat tidak diketahui",
            description: "Terjadi kesalahan yang tidak diketahui",
          },
          validation: {
            title: "Galat validasi",
            description: "Parameter permintaan tidak valid",
          },
        },
        success: {
          title: "Sinkronisasi selesai",
          description:
            "Sinkronisasi berhenti berlangganan buletin berhasil diselesaikan",
        },
      },
    },
    emailTemplates: {
      unsubscribe: {
        name: "Email berhenti berlangganan buletin",
        description:
          "Email konfirmasi yang dikirim ke pengguna yang berhenti berlangganan buletin",
        category: "newsletter",
        preview: {
          email: {
            label: "Alamat email",
            description: "Alamat email yang berhenti berlangganan",
          },
        },
      },
    },
    sms: {
      confirmation: {
        message:
          "Anda sudah berhenti berlangganan dari buletin {{appName}}. Jika ini tidak disengaja, kunjungi situs kami untuk berlangganan lagi.",
      },
      admin_notification: {
        message:
          "Berhenti berlangganan buletin: {{email}} telah berhenti berlangganan.",
      },
      errors: {
        confirmation_failed: {
          title: "SMS konfirmasi gagal",
          description: "Gagal mengirim SMS konfirmasi berhenti berlangganan",
        },
        admin_notification_failed: {
          title: "SMS notifikasi admin gagal",
          description: "Gagal mengirim SMS notifikasi admin",
        },
      },
    },
  },
  email: {
    welcome: {
      title: "Selamat datang di buletin kami",
      preview:
        "Selamat datang di buletin kami! Terima kasih telah berlangganan",
      greeting: "Halo",
      greeting_with_name: "Halo {{name}}",
      message:
        "Selamat datang di buletin {{appName}}! Terima kasih telah berlangganan.",
      what_to_expect: "Yang akan Anda dapatkan di buletin kami:",
      benefit_1: "Pembaruan produk dan fitur terbaru",
      benefit_2: "Wawasan dan tren industri",
      benefit_3: "Konten pilihan dan tips praktis",
      benefit_4: "Penawaran khusus dan promo",
      frequency: "Buletin dikirim setiap minggu berisi pembaruan terbaru.",
      unsubscribe_text:
        "Anda bisa berhenti berlangganan kapan saja dengan mengeklik",
      unsubscribe_link: "di sini",
      subject: "Selamat datang di buletin kami!",
    },
    admin_notification: {
      title: "Langganan buletin baru",
      preview: "Ada pengguna baru yang berlangganan buletin",
      message: "Ada pengguna baru yang berlangganan buletin Anda.",
      subscriber_details: "Detail pelanggan",
      email: "Email",
      name: "Nama",
      preferences: "Preferensi",
      view_in_admin: "Lihat di panel admin",
      subject: "Langganan buletin baru: notifikasi admin",
    },
    unsubscribe: {
      title: "Berhenti berlangganan buletin",
      preview: "Anda sudah berhenti berlangganan buletin kami",
      greeting: "Halo",
      confirmation:
        "Alamat {{email}} telah berhenti berlangganan dari buletin kami",
      resubscribe_info:
        "Jika berubah pikiran, Anda bisa berlangganan lagi kapan saja lewat situs kami",
      resubscribe_button: "Berlangganan lagi",
      support_message: "Jika ada pertanyaan, hubungi tim dukungan kami",
      subject: "Konfirmasi berhenti berlangganan buletin",
      admin_unsubscribe_notification: {
        title: "Notifikasi berhenti berlangganan buletin",
        preview: "Ada pengguna yang berhenti berlangganan buletin",
        message: "Ada pengguna yang berhenti berlangganan buletin",
        email: "Email",
        date: "Tanggal",
        view_dashboard: "Lihat dasbor",
        subject: "Berhenti berlangganan buletin: notifikasi admin",
      },
    },
  },
  enum: {
    preferences: {
      marketing: "Pemasaran",
      productNews: "Kabar produk",
      companyUpdates: "Kabar perusahaan",
      industryInsights: "Wawasan industri",
      events: "Acara",
    },
    status: {
      subscribed: "Berlangganan",
      unsubscribed: "Berhenti berlangganan",
      pending: "Menunggu",
      bounced: "Mental",
      complained: "Dilaporkan spam",
    },
    creditBonus: {
      unavailable: "Bonus tidak tersedia",
      active: "Bonus aktif",
      pendingConfirmation: "Konfirmasi email untuk mengaktifkan",
      claimedElsewhere: "Sudah diklaim oleh akun lain",
      accountRequired: "Perlu akun gratis",
    },
  },
  hooks: {
    errors: {
      missing_lead_id: "Langganan buletin: leadId tidak tersedia",
    },
  },
  errors: {
    email_generation_failed: "Gagal membuat email",
  },
  error: {
    general: {
      internal_server_error: "Terjadi kesalahan internal pada server",
    },
    default: "Terjadi kesalahan",
  },
  subscription: {
    error: {
      description: "Gagal berlangganan buletin",
    },
    unsubscribe: {
      error: "Gagal berhenti berlangganan buletin",
      confirmQuestion: "Yakin ingin berhenti berlangganan?",
    },
  },
};
