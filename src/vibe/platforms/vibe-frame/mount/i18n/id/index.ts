import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  tags: {
    vibeFrame: "Vibe Frame",
    embed: "Sematan",
    widget: "Widget",
    config: "Konfigurasi",
  },
  post: {
    title: "Konfigurasi Vibe Frame",
    titleShort: "Vibe Frame",
    description:
      "Mengembalikan URL iframe untuk integrasi yang diminta. Server membaca cookie autentikasi sesi (credentials: include) dan membuat token pertukaran yang cepat kedaluwarsa agar data rahasia tidak muncul di URL.",
    container: {
      title: "Konfigurasi Vibe Frame",
      description: "Minta URL iframe untuk satu atau beberapa integrasi",
    },
    fields: {
      leadId: {
        label: "ID prospek",
        description:
          "ID prospek pengunjung dari halaman host (lintas origin, sehingga tidak dapat dibaca dari cookie)",
      },
      authToken: {
        label: "Token autentikasi",
        description:
          "Token autentikasi JWT dari sesi halaman host (untuk widget yang memerlukan autentikasi)",
      },
      integrations: {
        label: "Integrasi",
        description: "Daftar integrasi yang akan dikonfigurasi",
      },
      integration: {
        label: "Integrasi",
        description: "Konfigurasi satu integrasi",
      },
      id: {
        label: "ID integrasi",
        description: "Pengenal unik slot integrasi ini",
        placeholder: "contact_POST",
      },
      endpoint: {
        label: "Endpoint",
        description: "Pengenal endpoint pengganti (jika kosong, gunakan id)",
        placeholder: "contact_POST",
      },
      hasRendered: {
        label: "Sudah dirender",
        description:
          "Setel ke true jika integrasi ini sudah terpasang, agar server bisa melewatinya",
      },
      theme: {
        label: "Tema",
        description: "Tema warna frame",
      },
      urlPathParams: {
        label: "Parameter path URL",
        description: "Parameter path URL dalam format JSON",
        placeholder: '{"id":"123"}',
      },
      data: {
        label: "Data",
        description: "Data isian awal dalam format JSON",
        placeholder: "{}",
      },
      widgets: {
        label: "Widget",
        description: "Pemetaan ID integrasi ke konfigurasi widget",
      },
      widget: {
        label: "Widget",
        description: "Konfigurasi widget untuk satu integrasi",
      },
      frameId: {
        label: "ID frame",
        description: "ID frame unik untuk komunikasi lewat bridge",
      },
      widgetUrl: {
        label: "URL widget",
        description: "URL src iframe yang memuat token pertukaran",
      },
    },
    errors: {
      validation: {
        title: "Parameter tidak valid",
        description: "Parameter yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin",
      },
      notFound: {
        title: "Endpoint tidak ditemukan",
        description: "Satu atau beberapa endpoint tidak ditemukan",
      },
      internal: {
        title: "Konfigurasi gagal",
        description: "Terjadi kesalahan saat menyusun respons konfigurasi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    repository: {
      invalidUrlPathParams: "Format parameter path URL tidak valid",
      invalidData: "Format data tidak valid",
      endpointNotFound: "Endpoint tidak ditemukan",
      configFailed: "Gagal membuat konfigurasi frame",
      tokenMintFailed: "Gagal membuat token pertukaran",
      invalidAuthToken:
        "Token autentikasi ditolak. Gunakan token sesi login yang valid atau kosongkan.",
    },
    success: {
      configured: {
        title: "Konfigurasi siap",
        description: "URL iframe berhasil dibuat",
      },
    },
  },
};
