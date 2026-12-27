import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Buletin",
  enum: {
    preferences: {
      marketing: "Pemasaran",
      productNews: "Kabar produk",
      companyUpdates: "Kabar perusahaan",
      industryInsights: "Wawasan industri",
      events: "Acara",
    },
    creditBonus: {
      active: "Bonus aktif",
      pendingConfirmation: "Konfirmasi email untuk menerima bonus",
      claimedElsewhere: "Sudah diklaim oleh akun lain",
      accountRequired: "Perlu akun gratis",
    },
  },
  tags: {
    newsletter: "Buletin",
    subscription: "Langganan",
  },
  email: {
    label: "Alamat email",
    description: "Alamat email untuk berlangganan buletin",
    placeholder: "user@example.com",
    helpText: "Kabar terbaru dari buletin akan dikirim ke alamat ini",
  },
  name: {
    label: "Nama",
    description: "Nama Anda (opsional)",
    placeholder: "John Doe",
    helpText: "Cantumkan nama agar kami bisa menyapa Anda di buletin",
  },
  preferences: {
    label: "Preferensi buletin",
    description: "Pilih jenis buletin yang ingin diterima",
    placeholder: "Pilih preferensi",
    helpText: "Preferensi ini bisa diubah kapan saja",
  },
  leadId: {
    label: "ID prospek",
    description: "ID prospek (opsional)",
    placeholder: "123e4567-e89b-12d3-a456-426614174000",
    helpText: "Khusus penggunaan internal",
  },
  response: {
    success: "Berhasil berlangganan buletin",
    message: "Pesan keberhasilan",
    leadId: "ID prospek",
    subscriptionId: "ID langganan",
    userId: "ID pengguna",
    creditBonus: "Bonus kredit gratis",
    bonusCredits: "Kredit bonus per bulan",
    alreadySubscribed: "Alamat email ini sudah berlangganan buletin kami",
  },
  errors: {
    email_generation_failed: "Gagal membuat email",
    badRequest: {
      title: "Permintaan tidak valid",
      description: "Parameter permintaan tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan saat memproses langganan Anda",
      detail: "Gagal berlangganan: {{error}}",
    },
  },
  post: {
    title: "Langganan buletin",
    titleShort: "Berlangganan",
    description:
      "Berlangganan untuk menerima kabar dan pemberitahuan dari buletin",
    form: {
      title: "Langganan buletin",
      description: "Atur preferensi langganan buletin",
    },
    response: {
      title: "Respons langganan",
      description: "Data konfirmasi langganan buletin",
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
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan saat memproses langganan Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      conflict: {
        title: "Sudah berlangganan",
        description: "Alamat email ini sudah berlangganan buletin kami",
      },
      badRequest: {
        title: "Permintaan tidak valid",
        description: "Parameter permintaan tidak valid",
      },
    },
    success: {
      title: "Berhasil berlangganan",
      description: "Anda sudah terdaftar sebagai pelanggan buletin kami",
    },
  },
  repository: {
    starting: "Memulai proses langganan buletin",
    linking_to_lead: "Menautkan langganan buletin ke prospek",
    lead_found: "Prospek untuk langganan buletin ditemukan",
    lead_updated: "Data langganan buletin ditambahkan ke prospek",
    lead_update_failed: "Gagal menambahkan data buletin ke prospek",
    lead_not_found:
      "Prospek tidak ditemukan atau tidak memenuhi syarat untuk diperbarui",
    lead_linking_error:
      "Terjadi kesalahan saat menautkan langganan buletin ke prospek",
    missing_lead_id: "Ada upaya berlangganan buletin tanpa leadId",
    already_subscribed: "Pengguna sudah berlangganan buletin",
    reactivating: "Mengaktifkan kembali langganan buletin",
    creating_new: "Membuat langganan buletin baru",
    created_successfully: "Langganan buletin berhasil dibuat",
    subscription_failed: "Langganan buletin gagal dibuat",
  },
  sms: {
    no_phone_number: "Nomor telepon untuk SMS sambutan buletin tidak tersedia",
    sending_welcome: "Mengirim SMS sambutan ke pelanggan buletin",
    welcome_error: "Gagal mengirim SMS sambutan buletin",
    no_admin_phone:
      "Notifikasi SMS dilewati karena nomor telepon admin belum diatur",
    sending_admin_notification:
      "Mengirim notifikasi SMS ke admin tentang langganan buletin",
    admin_notification_error: "Gagal mengirim notifikasi SMS ke admin",
    welcome: {
      message:
        "Halo, {{name}}! Selamat datang di buletin kami. Nantikan kabar berikutnya!",
    },
    admin_notification: {
      message: "Pelanggan buletin baru: {{displayName}} ({{email}})",
    },
  },
  route: {
    sms_failed_continuing: "Proses tetap berjalan setelah notifikasi SMS gagal",
  },
  emailTemplates: {
    welcome: {
      name: "Email sambutan buletin",
      description: "Email sambutan untuk pelanggan baru buletin",
      category: "buletin",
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
          description: "ID pelacakan prospek untuk analitik",
        },
        userId: {
          label: "ID pengguna",
          description: "ID akun pengguna (opsional)",
        },
      },
    },
  },
  emailTemplate: {
    welcome: {
      title: "AI tanpa sensor, tanpa ceramah. Kamu sudah masuk daftar.",
      subject: "Kamu sudah terdaftar: model AI tanpa sensor baru paling awal",
      confirm_subject:
        "Konfirmasi pendaftaran newsletter Anda dan dapatkan {{bonusCredits}} kredit ekstra setiap bulan",
      preview: "Model baru, perbandingan, dan kabar tentang fitur.",
      greeting_with_name: "Halo {{name}},",
      greeting: "Halo,",
      message:
        "Model AI baru apa yang tersedia? Apa bedanya? Mana yang juga menjawab pertanyaan kontroversial? Newsletter {{appName}} memberi tahu apa yang berubah di platform dan apa manfaatnya bagi Anda.",
      what_to_expect: "Yang kamu dapat:",
      benefit_1: "Model tanpa sensor dan open source baru begitu meluncur",
      benefit_2:
        "Uji langsung: tempat AI mainstream menolak dan model kami menjawab",
      benefit_3: "Kabar tentang model dan fitur",
      benefit_4: "Informasi tentang fitur obrolan baru",
      frequency:
        "Anda menerima newsletter saat ada kabar yang relevan. Berhenti berlangganan bisa kapan saja dengan satu klik.",
      unsubscribe_text: "Tidak ingin menerima email ini lagi?",
      unsubscribe_link: "Berhenti berlangganan",
      confirm_title:
        "Keuntungan Anda: {{bonusCredits}} kredit gratis lebih banyak setiap bulan",
      confirm_text:
        "Dengan akun gratis dan langganan newsletter yang aktif, Anda mendapat {{bonusCredits}} kredit gratis ekstra setiap bulan, total {{totalCredits}}. Konfirmasi pendaftaran newsletter Anda sekarang.",
      confirm_button: "Konfirmasi newsletter dan klaim kredit ekstra",
      confirm_ignore:
        "Tidak merasa mendaftar newsletter kami? Abaikan saja email ini.",
    },
    admin_notification: {
      trends: "Bandingkan pendaftaran dan pembatalan terbaru",
      confirmation: "Status konfirmasi",
      pending: "Menunggu konfirmasi",
      title: "Langganan buletin baru",
      subject: "Langganan buletin baru",
      preview: "Ada pengguna baru yang berlangganan buletin",
      message: "Ada pengguna baru yang berlangganan buletin.",
      subscriber_details: "Detail pelanggan",
      email: "Email",
      name: "Nama",
      preferences: "Preferensi",
      view_in_admin: "Buka di panel admin",
    },
  },
};
