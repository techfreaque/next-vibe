import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  traffic: {
    burstNetwork:
      "Lonjakan di jaringan yang sama: {{count}} prospek dalam 30 hari",
    sharedAgent: "User agent yang sama: {{count}} prospek",
    title: "Trafik dan jaringan",
    subtitle:
      "Jenis klien, kunjungan pertama, dan jumlah prospek dengan jaringan atau user agent yang sama.",
    agent: "Jenis klien",
    firstTouch: "Kunjungan pertama",
    referrer: "Situs perujuk",
    landingPath: "Halaman tujuan",
    refCode: "Kode rujukan",
    freeCredits: "Kredit gratis terpakai",
    network: "Jaringan",
    sameAgent: "User agent yang sama",
    agentLeadsIn30d: "{{count}} prospek dalam 30 hari",
    openLeads: "Buka daftar prospek",
  },
  category: "Prospek",
  tags: {
    leads: "Prospek",
    management: "Pengelolaan",
  },

  get: {
    title: "Ambil detail prospek",
    titleShort: "Detail prospek",
    description: "Ambil informasi lengkap tentang prospek tertentu",
    backButton: {
      label: "Kembali ke daftar prospek",
    },
    editButton: {
      label: "Edit prospek",
    },
    deleteButton: {
      label: "Hapus prospek",
    },
    id: {
      label: "ID prospek",
      description: "ID unik prospek",
    },
    form: {
      title: "Permintaan detail prospek",
      description: "Parameter untuk mengambil informasi prospek",
    },
    response: {
      title: "Informasi prospek",
      description: "Detail dan riwayat lengkap prospek",
      basicInfo: {
        title: "Informasi dasar",
        description: "Identitas dan status prospek",
      },
      id: {
        content: "ID prospek",
      },
      email: {
        content: "Alamat email",
      },
      businessName: {
        content: "Nama perusahaan",
      },
      contactName: {
        content: "Nama kontak",
      },
      status: {
        content: "Status prospek",
      },
      contactDetails: {
        title: "Detail kontak",
        description: "Informasi dan preferensi kontak",
      },
      phone: {
        content: "Nomor telepon",
      },
      website: {
        content: "URL situs web",
      },
      country: {
        content: "Negara",
      },
      language: {
        content: "Bahasa",
      },
      campaignTracking: {
        title: "Pelacakan kampanye",
        description: "Informasi kampanye email dan pelacakannya",
      },
      source: {
        content: "Sumber prospek",
      },
      currentCampaignStage: {
        content: "Tahap kampanye saat ini",
      },
      emailJourneyVariant: {
        content: "Varian rangkaian email",
      },
      emailsSent: {
        content: "Email terkirim",
      },
      lastEmailSentAt: {
        content: "Email terakhir terkirim",
      },
      engagement: {
        title: "Metrik interaksi",
        description: "Data interaksi dengan email",
      },
      emailsOpened: {
        content: "Email dibuka",
      },
      emailsClicked: {
        content: "Email dengan klik",
      },
      lastEngagementAt: {
        content: "Interaksi terakhir",
      },
      unsubscribedAt: {
        content: "Waktu berhenti berlangganan",
      },
      conversion: {
        title: "Pelacakan konversi",
        description: "Catatan konversi dan tahapan penting prospek",
      },
      convertedUserId: {
        content: "ID pengguna hasil konversi",
      },
      convertedAt: {
        content: "Waktu konversi",
      },
      signedUpAt: {
        content: "Waktu pendaftaran",
      },
      subscriptionConfirmedAt: {
        content: "Waktu konfirmasi langganan",
      },
      metadata: {
        title: "Informasi tambahan",
        description: "Catatan dan metadata",
        content: "Metadata",
      },
      notes: {
        content: "Catatan",
      },
      createdAt: {
        content: "Waktu pembuatan",
      },
      updatedAt: {
        content: "Waktu pembaruan",
      },
      identity: {
        title: "Perangkat dan identitas",
        description: "Identitas pelacakan dan informasi perangkat",
      },
      ipAddress: {
        content: "Alamat IP",
      },
      userAgent: {
        content: "User agent",
      },
      deviceType: {
        content: "Jenis perangkat",
      },
      browser: {
        content: "Browser",
      },
      os: {
        content: "Sistem operasi",
      },
      referralCode: {
        content: "Kode rujukan",
      },
      lifecycle: {
        title: "Riwayat status",
        description: "Waktu perubahan status lainnya",
      },
      bouncedAt: {
        content: "Waktu email ditolak",
      },
      invalidAt: {
        content: "Waktu penandaan tidak valid",
      },
      campaignStartedAt: {
        content: "Waktu mulai kampanye",
      },
      linkedLeads: {
        title: "Prospek terkait",
        description: "Prospek yang teridentifikasi sebagai orang yang sama",
        linkedLeadId: {
          content: "ID prospek terkait",
        },
        linkReason: {
          content: "Alasan penautan",
        },
        linkedAt: {
          content: "Waktu penautan",
        },
        email: {
          content: "Email",
        },
        businessName: {
          content: "Nama perusahaan",
        },
        status: {
          content: "Status",
        },
        ipAddress: {
          content: "Alamat IP",
        },
        userAgent: {
          content: "User agent",
        },
        createdAt: {
          content: "Waktu pembuatan",
        },
      },
      linkedUsers: {
        title: "Akun pengguna terkait",
        description: "Akun pengguna yang terkait dengan prospek ini",
        userId: {
          content: "ID pengguna",
        },
        linkReason: {
          content: "Alasan penautan",
        },
        linkedAt: {
          content: "Waktu penautan",
        },
        email: {
          content: "Email",
        },
        publicName: {
          content: "Nama tampilan",
        },
      },
      referralHistory: {
        title: "Riwayat rujukan",
        description: "Kode rujukan yang diklik prospek ini sebelum mendaftar",
        code: {
          content: "Kode rujukan",
        },
        ownerUserId: {
          content: "Pemilik kode",
        },
        clickedAt: {
          content: "Waktu klik",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID prospek tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat detail prospek",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat prospek ini",
      },
      notFound: {
        title: "Prospek tidak ditemukan",
        description: "Tidak ada prospek dengan ID tersebut",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil detail prospek",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik data",
        description: "Data prospek sudah berubah",
      },
    },
    success: {
      title: "Berhasil",
      description: "Detail prospek berhasil diambil",
    },
  },
  patch: {
    title: "Perbarui prospek",
    titleShort: "Edit prospek",
    description: "Perbarui informasi dan status prospek",
    backButton: {
      label: "Kembali ke prospek",
    },
    deleteButton: {
      label: "Hapus prospek",
    },
    submitButton: {
      label: "Simpan perubahan",
      loadingText: "Menyimpan...",
    },
    id: {
      label: "ID prospek",
      description: "ID unik prospek yang akan diperbarui",
    },
    form: {
      title: "Edit prospek",
      description: "Ubah informasi prospek",
    },
    updates: {
      title: "Pembaruan prospek",
      description: "Kolom yang akan diperbarui",
    },
    basicInfo: {
      title: "Informasi dasar",
      description: "Perbarui informasi dasar prospek",
    },
    email: {
      label: "Email",
      description: "Alamat email prospek",
      placeholder: "email@example.com",
    },
    businessName: {
      label: "Nama perusahaan",
      description: "Nama badan usaha",
      placeholder: "Acme Corporation",
    },
    contactName: {
      label: "Nama kontak",
      description: "Kontak utama",
      placeholder: "John Doe",
    },
    status: {
      label: "Status",
      description: "Status prospek saat ini",
      placeholder: "Pilih status",
    },
    contactDetails: {
      title: "Detail kontak",
      description: "Perbarui informasi kontak",
    },
    phone: {
      label: "Telepon",
      description: "Nomor telepon kontak",
      placeholder: "+1234567890",
    },
    website: {
      label: "Situs web",
      description: "URL situs web perusahaan",
      placeholder: "https://example.com",
    },
    country: {
      label: "Negara",
      description: "Negara tempat perusahaan berada",
      placeholder: "Pilih negara",
    },
    language: {
      label: "Bahasa",
      description: "Bahasa pilihan",
      placeholder: "Pilih bahasa",
    },
    campaignManagement: {
      title: "Pengelolaan kampanye",
      description: "Kelola pengaturan kampanye",
    },
    source: {
      label: "Sumber",
      description: "Asal prospek",
      placeholder: "Pilih sumber",
    },
    currentCampaignStage: {
      label: "Tahap kampanye",
      description: "Tahap kampanye email saat ini",
      placeholder: "Pilih tahap",
    },
    additionalDetails: {
      title: "Detail tambahan",
      description: "Catatan dan metadata",
    },
    notes: {
      label: "Catatan",
      description: "Catatan internal tentang prospek",
      placeholder: "Tambahkan catatan di sini",
    },
    metadata: {
      label: "Metadata",
      description: "Metadata tambahan (JSON)",
      placeholder: '{"key": "value"}',
    },
    convertedUserId: {
      label: "ID pengguna hasil konversi",
      description: "ID akun pengguna hasil konversi",
      placeholder: "ID pengguna",
    },
    subscriptionConfirmedAt: {
      label: "Waktu konfirmasi langganan",
      description: "Tanggal konfirmasi langganan",
      placeholder: "Pilih tanggal",
    },
    response: {
      title: "Prospek yang diperbarui",
      description: "Informasi prospek setelah pembaruan",
      basicInfo: {
        title: "Informasi dasar",
        description: "Informasi dasar prospek setelah pembaruan",
      },
      id: {
        content: "ID prospek",
      },
      email: {
        content: "Alamat email",
      },
      businessName: {
        content: "Nama perusahaan",
      },
      contactName: {
        content: "Nama kontak",
      },
      status: {
        content: "Status prospek",
      },
      contactDetails: {
        title: "Detail kontak",
        description: "Informasi kontak setelah pembaruan",
      },
      phone: {
        content: "Nomor telepon",
      },
      website: {
        content: "URL situs web",
      },
      country: {
        content: "Negara",
      },
      language: {
        content: "Bahasa",
      },
      campaignTracking: {
        title: "Pelacakan kampanye",
        description: "Informasi kampanye setelah pembaruan",
      },
      source: {
        content: "Sumber prospek",
      },
      currentCampaignStage: {
        content: "Tahap kampanye saat ini",
      },
      emailJourneyVariant: {
        content: "Varian rangkaian email",
      },
      emailsSent: {
        content: "Email terkirim",
      },
      lastEmailSentAt: {
        content: "Email terakhir terkirim",
      },
      engagement: {
        title: "Metrik interaksi",
        description: "Data interaksi dengan email",
      },
      emailsOpened: {
        content: "Email dibuka",
      },
      emailsClicked: {
        content: "Email dengan klik",
      },
      lastEngagementAt: {
        content: "Interaksi terakhir",
      },
      unsubscribedAt: {
        content: "Waktu berhenti berlangganan",
      },
      conversion: {
        title: "Pelacakan konversi",
        description: "Catatan tahapan konversi",
      },
      convertedUserId: {
        content: "ID pengguna hasil konversi",
      },
      convertedAt: {
        content: "Waktu konversi",
      },
      signedUpAt: {
        content: "Waktu pendaftaran",
      },
      subscriptionConfirmedAt: {
        content: "Waktu konfirmasi langganan",
      },
      metadata: {
        title: "Informasi tambahan",
        description: "Catatan dan metadata",
        content: "Metadata",
      },
      notes: {
        content: "Catatan",
      },
      createdAt: {
        content: "Waktu pembuatan",
      },
      updatedAt: {
        content: "Waktu pembaruan",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memperbarui prospek",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui prospek ini",
      },
      notFound: {
        title: "Prospek tidak ditemukan",
        description: "Tidak ada prospek dengan ID tersebut",
      },
      conflict: {
        title: "Konflik pembaruan",
        description: "Pengguna lain telah mengubah data prospek ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui prospek",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Prospek berhasil diperbarui",
    },
  },
  post: {
    title: "[id]",
    description: "Endpoint [id]",
    form: {
      title: "Konfigurasi [id]",
      description: "Atur parameter [id]",
    },
    response: {
      title: "Respons",
      description: "Data respons [id]",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda perlu masuk",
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
        title: "Kesalahan tidak dikenal",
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
  enums: {
    leadStatus: {
      new: "Baru",
      pending: "Menunggu",
      campaignRunning: "Kampanye berjalan",
      websiteUser: "Pengguna situs web",
      newsletterSubscriber: "Pelanggan buletin",
      inContact: "Sedang dihubungi",
      signedUp: "Sudah mendaftar",
      subscriptionConfirmed: "Langganan terkonfirmasi",
      unsubscribed: "Berhenti berlangganan",
      bounced: "Email ditolak",
      invalid: "Tidak valid",
    },
    leadSource: {
      website: "Situs web",
      referral: "Rujukan",
      socialMedia: "Media sosial",
      emailCampaign: "Kampanye email",
      csvImport: "Impor CSV",
      api: "API",
      manual: "Manual",
      other: "Lainnya",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Kontak pertama",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Jaga hubungan",
      reactivation: "Aktivasi kembali",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Konversi lewat model tanpa sensor",
      sideHustle: "Penghasilan sampingan",
      quietRecommendation: "Rekomendasi halus",
    },
  },
  journey: {
    reviewUnavailable:
      "Gagal memuat catatan dompet, persetujuan, dan aktivitas prospek.",
    title: "Riwayat aktivitas prospek",
    subtitle:
      "Urut dari yang terlama · aktivitas terkini dan tahapan penting yang tercatat",
    unavailable: "Gagal memuat bukti aktivitas prospek",
    campaign: "Antrean kampanye",
    emailScheduled: "Email terjadwal berikutnya",
    campaignRunning: "Kampanye sedang berjalan",
    noQueue: "Belum ada email terjadwal",
    openQueue: "Buka antrean prospek",
    openAccount: "Buka akun",
    openLead: "Buka prospek",
    attributionOnly:
      "Gunakan tautan atribusi sebagai petunjuk saat meninjau. Satu alamat IP atau kunjungan terlacak dapat melibatkan beberapa orang.",
    recordedAccountLink: "Tautan akun tercatat",
    recordedConversion: "Akun yang tercatat saat konversi",
    attributedAccount: "Akun yang tercatat dalam atribusi pertumbuhan",
    previewIpMatches: "Pratinjau kecocokan alamat IP antarprospek",
    wallets: "Catatan dompet",
    noWallets: "Tidak ada catatan dompet",
    thisLeadWallet: "Dompet prospek ini",
    accountWallet: "Dompet akun",
    relatedLeadWallet: "Dompet prospek terkait",
    newsletterConsent: "Catatan persetujuan buletin",
    noNewsletter: "Tidak ada catatan buletin yang tertaut",
    consentRecorded: "Persetujuan tercatat",
    consentAbsent: "Belum ada catatan persetujuan",
    confirmedOn: "Dikonfirmasi {{date}}",
    confirmationMissing: "Tanggal konfirmasi belum tercatat",
    guestConsent: "Persetujuan tamu untuk model tanpa sensor",
    consentVersion: "Versi persetujuan {{version}}",
    leadReference: "ID prospek {{id}}",
    accountReference: "ID akun {{id}}",
    leadSource: "Sumber prospek · {{source}}",
    guestConsentOn: "Persetujuan model tanpa sensor tercatat {{date}}",
    guestConsentMissing:
      "Belum ada catatan persetujuan untuk model tanpa sensor",
    consentVersionMissing: "Versi persetujuan belum tercatat",
    firstTouch: "Kunjungan pertama · {{touch}}",
    lastTouch: "Kunjungan terakhir yang teratribusi · {{touch}}",
    attributionMissing: "Belum ada atribusi pertumbuhan yang tercatat",
    linkEvidenceUnavailable: "Detail persetujuan dan atribusi tidak tersedia",
    optedOutOn: "Penolakan tercatat {{date}}",
    optOutDateMissing: "Belum ada tanggal penolakan yang tercatat",
    events: {
      created: "Prospek dibuat",
      campaignStarted: "Kampanye dimulai",
      emailSent: "Email kampanye terkirim",
      emailBounced: "Email kampanye ditolak",
      bounced: "Prospek ditandai karena email ditolak",
      unsubscribed: "Prospek berhenti berlangganan",
      invalid: "Prospek ditandai tidak valid",
      signup: "Akun terdaftar",
      converted: "Konversi tercatat",
      subscriptionConfirmed: "Langganan terkonfirmasi",
      firstTouch: "Kunjungan pertama yang tercatat",
      lastTouch: "Kunjungan terakhir yang teratribusi",
      firstChat: "Chat pertama",
      firstPayment: "Konversi berbayar pertama",
      leadLink: "Prospek terkait ditautkan",
      accountLink: "Tautan akun tercatat",
      referral: "Kode rujukan digunakan",
      interaction: "Interaksi tercatat",
      newsletterSubscribed: "Pendaftaran buletin tercatat",
      newsletterConfirmed: "Email untuk buletin terkonfirmasi",
      newsletterUnsubscribed: "Langganan buletin dihentikan",
    },
    evidence: {
      ipMatch: "Alamat IP yang sama",
      trackPage: "Kunjungan terlacak dan cookie pengunjung",
      referral: "Tautan rujukan",
      manual: "Tautan manual",
      test: "Tautan uji",
      login: "Tertaut saat masuk",
      signup: "Tertaut saat mendaftar",
      merge: "Tautan dari penggabungan sebelumnya",
    },
  },
  widget: {
    loading: "Memuat prospek...",
    notFound: "Prospek tidak ditemukan.",
    loadFailed: "Gagal memuat prospek",
    retryLoad: "Coba lagi",
    back: "Kembali",
    leadFallbackTitle: "Prospek",
    edit: "Edit",
    delete: "Hapus",
    converted: "Sudah dikonversi",
    quickActions: "Tindakan cepat",
    editLead: "Edit prospek",
    sendTestEmail: "Kirim email uji",
    viewInSearch: "Lihat di hasil pencarian",
    userProfile: "Profil pengguna",
    userDetail: "Detail pengguna",
    creditHistory: "Riwayat kredit",
    campaignFunnel: "Tahapan kampanye",
    sourceLabel: "Sumber:",
    lastEmailLabel: "Email terakhir:",
    campaignPerformance: "Kinerja kampanye",
    emailsSent: "Email terkirim",
    opened: "Dibuka",
    clicked: "Diklik",
    openRate: "Rasio buka",
    clickRate: "Rasio klik",
    clickToOpenRate: "Rasio klik setelah dibuka",
    contactDetails: "Detail kontak",
    country: "Negara",
    language: "Bahasa",
    engagement: "Interaksi",
    emailsOpened: "Email dibuka",
    emailsClicked: "Email dengan klik",
    lastEngagement: "Interaksi terakhir",
    unsubscribed: "Berhenti berlangganan",
    conversion: "Konversi",
    signedUp: "Sudah mendaftar",
    convertedAt: "Waktu konversi",
    subscriptionConfirmed: "Langganan terkonfirmasi",
    convertedUserId: "ID pengguna hasil konversi",
    activeSubscriberSince: "Pelanggan aktif sejak",
    viewUserProfile: "Lihat profil pengguna",
    viewUserDetail: "Lihat detail pengguna",
    notesAndMetadata: "Catatan dan metadata",
    notes: "Catatan",
    metadata: "Metadata",
    created: "Dibuat",
    lastUpdated: "Terakhir diperbarui",
    daysOld: "hari sejak dibuat",
    lastEngaged: "Interaksi terakhir",
    ago: "lalu",
    variant: "Varian:",
    copyEmail: "email",
    copyId: "ID",
    copyPhone: "telepon",
    copyUserId: "ID pengguna",
    stageNotStarted: "Belum dimulai",
    stageInitial: "Awal",
    stageFollowup1: "Tindak lanjut 1",
    stageFollowup2: "Tindak lanjut 2",
    stageFollowup3: "Tindak lanjut 3",
    stageNurture: "Jaga hubungan",
    stageReactivation: "Aktivasi kembali",
    tabOverview: "Ringkasan",
    tabDetails: "Detail",
    tabIdentity: "Identitas",
    tabBasic: "Dasar",
    tabCampaign: "Kampanye",
    tabAdvanced: "Lanjutan",
    deviceIdentity: "Perangkat dan identitas",
    ipAddress: "Alamat IP",
    userAgent: "User agent",
    deviceType: "Jenis perangkat",
    browser: "Browser",
    os: "Sistem operasi",
    referralCode: "Kode rujukan",
    lifecycleTimestamps: "Riwayat status",
    bouncedAt: "Waktu email ditolak",
    invalidAt: "Waktu penandaan tidak valid",
    campaignStartedAt: "Waktu mulai kampanye",
    linkedLeadsSection: "Prospek terkait",
    linkedLeadsEmpty: "Tidak ada prospek terkait",
    linkedUsersSection: "Akun pengguna terkait",
    linkedUsersEmpty: "Tidak ada akun pengguna terkait",
    linkReason: "Alasan penautan:",
    linkedAt: "Tertaut pada:",
    copyIp: "IP",
    copyLinkedLeadId: "ID prospek",
    copyUserId2: "ID pengguna",
    more: "Lainnya",
    copyLeadId: "Salin ID prospek",
    kpiFirstTouch: "Kunjungan pertama",
    kpiStage: "Tahap kampanye",
    kpiEmails: "Email dibuka",
    kpiOpenRate: "{{percent}}% dibuka",
    kpiAge: "Usia prospek",
    kpiAgeValue: "{{count}} hari",
    kpiAgeHint: "Dibuat {{date}}",
    kpiCredits: "Kredit gratis terpakai",
    kpiCreditsHint: "Terpakai di paket gratis",
    notTracked: "Tidak dilacak",
    selectLead: "Pilih prospek",
    groupContact: "Kontak",
    groupPipeline: "Alur penjualan",
    smartLinked: "Tertaut",
  },
  delete: {
    title: "Hapus prospek",
    titleShort: "Hapus prospek",
    description:
      "Hapus prospek ini beserta riwayatnya secara permanen. Tindakan ini tidak bisa dibatalkan.",
    container: {
      title: "Hapus prospek",
      description: "Hapus prospek ini secara permanen?",
    },
    backButton: {
      label: "Batal",
    },
    submitButton: {
      label: "Hapus prospek",
      loadingText: "Menghapus...",
    },
    actions: {
      delete: "Hapus prospek",
      deleting: "Menghapus prospek...",
    },
    id: {
      label: "ID prospek",
      description: "ID unik prospek yang akan dihapus",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID prospek tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus prospek",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus prospek ini",
      },
      notFound: {
        title: "Prospek tidak ditemukan",
        description: "Tidak ada prospek dengan ID tersebut",
      },
      conflict: {
        title: "Konflik penghapusan",
        description:
          "Prospek tidak bisa dihapus karena masih digunakan oleh data lain",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus prospek",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Prospek terhapus",
      description: "Prospek berhasil dihapus",
    },
  },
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
};
