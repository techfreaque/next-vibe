import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Impressum: {{appName}}",
    category: "Hukum",
    description:
      "Impressum dan identitas penyedia {{appName}} sesuai hukum: operator, alamat di Jerman, kontak, hak cipta, dan penyelesaian sengketa.",
    imageAlt: "Impressum",
    keywords:
      "impressum, identitas penyedia, informasi hukum, impressum {{appName}}",
    ogTitle: "Impressum: {{appName}}",
    ogDescription:
      "Impressum dan identitas penyedia {{appName}} sesuai hukum: operator, alamat di Jerman, kontak, hak cipta, dan penyelesaian sengketa.",
    twitterTitle: "Impressum: {{appName}}",
    twitterDescription:
      "Impressum dan identitas penyedia {{appName}} sesuai hukum: operator, alamat di Jerman, kontak, hak cipta, dan penyelesaian sengketa.",
  },
  printAriaLabel: "Cetak impressum",
  onThisPage: "Di halaman ini",
  printButton: "Cetak",
  title: "Impressum",
  lastUpdated: "Per November 2026",
  bindingVersionNotice:
    "Terjemahan ini hanya untuk informasi. Versi bahasa Jerman dari dokumen ini adalah versi yang mengikat secara hukum.",
  introduction:
    "Impressum ini memuat informasi yang diwajibkan undang-undang tentang {{appName}} sesuai hukum yang berlaku.",
  sections: {
    companyInfo: {
      title: "Penyedia",
      description: "Operator {{appName}}:",
      vat: "Pajak pertambahan nilai: Sesuai § 19 UStG (Undang-Undang PPN Jerman), tidak dikenakan pajak pertambahan nilai.",
    },
    responsiblePerson: {
      title: "Penanggung jawab konten",
      description: "Penanggung jawab konten situs web ini:",
    },
    contactInfo: {
      title: "Kontak",
      description: "Cara menghubungi kami untuk pertanyaan hukum dan bisnis.",
    },
    disclaimer: {
      title: "Penafian",
      copyright: {
        title: "Hak cipta",
        content:
          "Seluruh konten situs web ini dilindungi hak cipta. Setiap pemanfaatan tanpa izin dilarang.",
      },
      liability: {
        title: "Tanggung jawab atas konten",
        content:
          "Kami tidak memberikan jaminan atas kelengkapan, kebenaran, dan keandalan informasi di situs web ini.",
      },
      links: {
        title: "Tanggung jawab atas tautan",
        content:
          "Situs web kami dapat memuat tautan ke situs web eksternal. Kami tidak bertanggung jawab atas kontennya.",
      },
    },
    disputeResolution: {
      title: "Penyelesaian sengketa",
      description:
        "Informasi tentang cara sengketa ditangani dan diselesaikan.",
      content:
        "Kami tidak bersedia dan tidak berkewajiban untuk mengikuti prosedur penyelesaian sengketa di hadapan badan penyelesaian sengketa konsumen.",
    },
  },
  post: {
    title: "Impressum",
    description: "Endpoint impressum",
    form: {
      title: "Konfigurasi impressum",
      description: "Atur parameter impressum",
    },
    response: {
      title: "Respons",
      description: "Data respons impressum",
    },
    errors: {
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Error validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Error server",
        description: "Terjadi error internal server",
      },
      unknown: {
        title: "Error tidak dikenal",
        description: "Terjadi error yang tidak dikenal",
      },
      network: {
        title: "Error jaringan",
        description: "Terjadi error jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses tidak diizinkan",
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
      description: "Operasi berhasil diselesaikan",
    },
  },
};
