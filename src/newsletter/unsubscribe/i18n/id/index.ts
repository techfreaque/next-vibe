import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Buletin",
  tags: {
    newsletter: "Buletin",
  },
  emailPlaceholder: "Masukkan email Anda",
  subscription: {
    unsubscribe: {
      title: "Berhenti berlangganan",
      confirmButton: "Konfirmasi berhenti berlangganan",
      success: "Anda sudah berhenti berlangganan",
      error: "Gagal berhenti berlangganan",
    },
  },
  unsubscribe: {
    page: {
      title: "Berhenti berlangganan",
      description:
        "Masukkan alamat email, klik tombolnya, selesai. Sesederhana itu.",
      subtitle: "Kelola langganan buletin Anda",
      emailProvided: {
        title: "Konfirmasi berhenti berlangganan",
        description:
          "Cukup satu klik agar alamat ini berhenti menerima buletin kami.",
      },
      unsubscribeButton: "Berhenti berlangganan",
      unsubscribing: "Menghentikan langganan...",
      status: {
        subscribed: "Alamat ini menerima buletin kami.",
        notSubscribed: "Alamat ini tidak terdaftar di buletin kami.",
      },
      subscribeText: "Berubah pikiran?",
      subscribeLink: "Berlangganan lagi",
      info: {
        title: "Setelah berhenti berlangganan",
        description: "Yang perlu diketahui sebelum berhenti berlangganan",
        immediate: {
          title: "Langsung berlaku",
          description: "Pengiriman buletin ke email Anda langsung berhenti.",
        },
        resubscribe: {
          title: "Bisa berlangganan lagi",
          description:
            "Jika berubah pikiran, Anda bisa berlangganan lagi kapan saja.",
        },
      },
      alternatives: {
        title: "Sebelum berhenti",
        description: "Ada pilihan lain",
        subscribe: "Atur seberapa sering email dikirim",
        contact: "Beri tahu kami apa yang perlu diperbaiki",
      },
    },
  },
  email: {
    label: "Alamat email",
    description: "Alamat email yang akan berhenti menerima buletin",
    placeholder: "user@example.com",
    unsubscribe: {
      title: "Berhenti berlangganan newsletter Anda sudah dikonfirmasi",
      preview: "Anda sudah berhenti berlangganan buletin kami",
      greeting: "Halo",
      confirmation:
        "Alamat email Anda {{email}} sudah dihapus dari newsletter kami. Anda tidak akan menerima newsletter dari kami lagi.",
      resubscribe_info:
        "Ingin menerima kabar dari unbottled.ai lagi nanti? Anda bisa mendaftar newsletter lagi kapan saja.",
      resubscribe_button: "Daftar newsletter lagi",
      support_message: "Jika ada pertanyaan, hubungi tim dukungan kami",
      subject:
        "Berhenti berlangganan newsletter unbottled.ai Anda sudah dikonfirmasi",
      admin_unsubscribe_notification: {
        title: "Pemberitahuan penghentian langganan buletin",
        preview: "Seorang pengguna telah berhenti berlangganan buletin",
        message: "Seorang pengguna telah berhenti berlangganan buletin",
        email: "Email",
        date: "Tanggal",
        view_dashboard: "Buka dasbor",
        subject: "Pemberitahuan admin tentang penghentian langganan buletin",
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
      title: "Kesalahan internal",
      description:
        "Terjadi kesalahan saat memproses permintaan berhenti berlangganan",
      detail: "Gagal berhenti berlangganan: {{error}}",
    },
  },
  post: {
    title: "Hentikan langganan buletin",
    titleShort: "Berhenti berlangganan",
    description: "Berhenti menerima kabar dari buletin",
    form: {
      title: "Berhenti berlangganan buletin",
      description:
        "Masukkan alamat email untuk berhenti berlangganan buletin kami",
    },
    response: {
      title: "Respons penghentian langganan",
      description: "Konfirmasi penghentian langganan buletin",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Alamat email tidak valid",
      },
      internal: {
        title: "Kesalahan internal",
        description:
          "Terjadi kesalahan saat memproses permintaan berhenti berlangganan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
    },
    success: {
      title: "Berhasil berhenti berlangganan",
      description: "Anda sudah berhenti berlangganan buletin kami",
    },
  },
  oneClick: {
    tag: "Berhenti berlangganan dengan satu klik",
    post: {
      title: "Berhenti berlangganan dengan satu klik",
      titleShort: "Berhenti berlangganan",
      description:
        "Berhenti berlangganan lewat tautan satu klik bertanda tangan di header email (RFC 8058)",
      container: {
        title: "Berhenti berlangganan dengan satu klik",
        description:
          "Dipanggil oleh penyedia layanan email. Token bertanda tangan memberikan izin untuk menghentikan langganan.",
      },
      token: {
        label: "Token",
        description:
          "Token bertanda tangan dari email untuk menghentikan langganan",
      },
      errors: {
        invalidToken: {
          title: "Tautan tidak valid",
          description: "Tautan berhenti berlangganan ini tidak valid.",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal berhenti berlangganan. Coba lagi.",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Format token tidak valid",
        },
      },
      success: {
        title: "Langganan dihentikan",
        description: "Alamat Anda sudah dihapus dari daftar.",
      },
    },
  },
  sync: {
    failed: "Gagal menyinkronkan penghentian langganan buletin",
    error: "Kesalahan sinkronisasi penghentian langganan buletin",
    tag: "Sinkronisasi buletin",
    post: {
      title: "Sinkronisasi penghentian langganan buletin",
      description:
        "Sinkronkan status prospek yang berhenti berlangganan buletin",
      container: {
        title: "Pengaturan sinkronisasi penghentian langganan",
        description: "Atur parameter sinkronisasi penghentian langganan",
      },
      fields: {
        batchSize: {
          label: "Ukuran batch",
          description: "Jumlah entri yang diproses per batch",
        },
        dryRun: {
          label: "Simulasi",
          description: "Jalankan tanpa menyimpan perubahan",
        },
      },
      response: {
        leadsProcessed: "Prospek diproses",
        leadsUpdated: "Prospek diperbarui",
        executionTimeMs: "Waktu eksekusi (ms)",
      },
      errors: {
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melanjutkan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        server: {
          title: "Kesalahan server",
          description:
            "Terjadi kesalahan saat menyinkronkan penghentian langganan",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
      },
      success: {
        title: "Sinkronisasi selesai",
        description: "Penghentian langganan buletin berhasil disinkronkan",
      },
    },
  },
  emailTemplates: {
    unsubscribe: {
      name: "Email penghentian langganan buletin",
      description:
        "Email konfirmasi untuk pengguna yang berhenti berlangganan buletin",
      category: "buletin",
      preview: {
        email: {
          label: "Alamat email",
          description: "Alamat email yang berhenti menerima buletin",
        },
      },
    },
  },
  sms: {
    confirmation: {
      message:
        "Anda sudah berhenti berlangganan buletin {{appName}}. Jika tidak sengaja, kunjungi situs kami untuk berlangganan lagi.",
    },
    admin_notification: {
      message:
        "Penghentian langganan buletin: {{email}} telah berhenti berlangganan.",
    },
    errors: {
      confirmation_failed: {
        title: "Konfirmasi SMS gagal",
        description: "Gagal mengirim SMS konfirmasi penghentian langganan",
      },
      admin_notification_failed: {
        title: "Notifikasi SMS untuk admin gagal",
        description: "Gagal mengirim notifikasi SMS ke admin",
      },
    },
  },
};
