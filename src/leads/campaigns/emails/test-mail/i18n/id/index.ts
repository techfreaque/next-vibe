import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prospek",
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
    campaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Tindak lanjut pendaftaran",
      retention: "Retensi",
      winback: "Ajak kembali",
      transactional: "Transaksional",
      notification: "Notifikasi",
      system: "Sistem",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Konversi tanpa sensor",
      sideHustle: "Penghasilan sampingan",
      quietRecommendation: "Rekomendasi halus",
      signupNurture: "Tindak lanjut pendaftaran",
      retention: "Retensi",
      winback: "Ajak kembali",
      newsletterMay2026: "Buletin Mei 2026",
      newsletterNov2026: "Buletin November 2026",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Awal",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Jalin hubungan",
      reactivation: "Pengaktifan kembali",
    },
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
      bounced: "Email gagal terkirim",
      invalid: "Tidak valid",
    },
    leadSource: {
      website: "Situs web",
      socialMedia: "Media sosial",
      emailCampaign: "Kampanye email",
      referral: "Rujukan",
      csvImport: "Impor CSV",
    },
  },
  tags: {
    campaigns: "Kampanye",
    leads: "Prospek",
  },
  post: {
    title: "Email uji",
    titleShort: "Uji email",
    description: "Kirim email uji dengan data prospek pilihan",
    form: {
      title: "Pengaturan email uji",
      description: "Atur parameter email uji dan data prospek",
    },
    campaignType: {
      label: "Jenis kampanye",
      description: "Jenis kampanye email",
      placeholder: "Masukkan jenis kampanye",
    },
    emailJourneyVariant: {
      label: "Varian rangkaian email",
      description: "Varian uji A/B untuk rangkaian email",
      placeholder: "Pilih varian rangkaian",
    },
    emailCampaignStage: {
      label: "Tahap kampanye email",
      description: "Tahap kampanye email saat ini",
      placeholder: "Pilih tahap kampanye",
    },
    testEmail: {
      label: "Alamat email uji",
      description: "Alamat tujuan untuk email uji",
      placeholder: "test@example.com",
    },
    leadData: {
      title: "Data prospek",
      description: "Data prospek yang akan dimasukkan ke templat",
      businessName: {
        label: "Nama bisnis",
        description: "Nama usaha",
        placeholder: "Acme Corporation",
      },
      contactName: {
        label: "Nama kontak",
        description: "Nama orang yang bisa dihubungi",
        placeholder: "John Doe",
      },
      website: {
        label: "Situs web",
        description: "URL situs perusahaan",
        placeholder: "https://example.com",
      },
      country: {
        label: "Negara",
        description: "Kode negara",
        placeholder: "GLOBAL",
      },
      language: {
        label: "Bahasa",
        description: "Kode bahasa pilihan",
        placeholder: "en",
      },
      status: {
        label: "Status",
        description: "Status prospek",
        placeholder: "NEW",
      },
      source: {
        label: "Sumber",
        description: "Sumber prospek",
        placeholder: "WEBSITE",
      },
      notes: {
        label: "Catatan",
        description: "Catatan tambahan tentang prospek",
        placeholder: "Masukkan catatan tambahan",
      },
    },
    response: {
      title: "Hasil email uji",
      description: "Hasil pengiriman email uji",
      success: {
        content: "Berhasil",
      },
      messageId: {
        content: "ID pesan",
      },
      testEmail: {
        content: "Email uji",
      },
      subject: {
        content: "Subjek email",
      },
      sentAt: {
        content: "Waktu pengiriman",
      },
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
        detail: "Pengiriman email uji gagal: {{error}}",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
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
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      templateNotFound: {
        title:
          "Templat untuk {{emailJourneyVariant}} / {{emailCampaignStage}} tidak tersedia",
        description: "Templat email tidak ditemukan untuk parameter tersebut",
      },
      sendingFailed: {
        title: "Gagal mengirim ke {{recipient}} ({{subject}}): {{error}}",
        description: "Gagal mengirim email uji",
      },
    },
    success: {
      title: "Berhasil",
      description: "Email uji berhasil dikirim",
    },
    selectionCriteria: "Kriteria pemilihan SMTP",
    widget: {
      title: "Kirim email uji",
      send: "Kirim email uji",
      sending: "Mengirim...",
      successMessage: "Email uji berhasil dikirim",
      sentTo: "Dikirim ke: ",
      subject: "Subjek: ",
      sentAt: "Waktu pengiriman: ",
      campaignConfig: "Pengaturan kampanye",
      sendAnother: "Kirim email uji lagi",
    },
  },
};
