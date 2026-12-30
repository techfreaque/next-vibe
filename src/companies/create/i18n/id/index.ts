import { translations as companyTranslations } from "@/companies/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Pemilik",
      admin: "Admin",
      member: "Anggota",
      accountant: "Akuntan",
      viewer: "Pengamat",
    },
  },
  tags: {
    companies: "Perusahaan",
    create: "Buat",
  },
  post: {
    title: "Buat perusahaan",
    titleShort: "Perusahaan baru",
    description: "Daftarkan perusahaan baru. Anda otomatis menjadi pemiliknya.",
    name: {
      label: "Nama perusahaan",
      description: "Nama resmi perusahaan",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Kamu menjual kepada siapa?",
      description: "Model bisnis (B2B, B2C, atau perorangan)",
      placeholder: "Pilih jenis",
    },
    vatNumber: {
      label: "Nomor PPN",
      description: "Nomor identifikasi PPN untuk keperluan pajak",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "Data perusahaan lainnya",
      identity: "Identitas hukum dan pajak",
      address: "Alamat perusahaan",
      contact: "Detail kontak",
    },
    taxId: {
      label: "Nomor pajak",
      description:
        "Nomor identifikasi pajak nasional (misalnya Steuernummer atau DIC)",
      placeholder: "123/456/78901",
    },
    registrationNumber: {
      label: "Nomor registrasi",
      description:
        "Nomor daftar niaga atau ID perusahaan (misalnya HRB atau ICO)",
      placeholder: "HRB 12345",
    },
    fiscalYearStart: {
      label: "Awal tahun fiskal",
      description: "Bulan pertama tahun pembukuan",
      placeholder: "Januari",
    },
    addressLine1: {
      label: "Alamat jalan",
      description: "Nama jalan dan nomor bangunan",
      placeholder: "Jalan Utama 12",
    },
    addressLine2: {
      label: "Baris alamat kedua",
      description: "Unit, lantai, atau keterangan tambahan",
      placeholder: "Unit 4B",
    },
    postalCode: {
      label: "Kode pos",
      description: "ZIP atau kode pos",
      placeholder: "10115",
    },
    city: {
      label: "Kota",
      description: "Kota atau kotamadya",
      placeholder: "Berlin",
    },
    region: {
      label: "Negara bagian atau wilayah",
      description: "Negara bagian, provinsi, atau wilayah (opsional)",
      placeholder: "Bayern",
    },
    country: {
      label: "Negara",
      description: "Negara tempat perusahaan terdaftar",
      placeholder: "Pilih negara",
    },
    currency: {
      label: "Mata uang default",
      description: "Mata uang utama untuk faktur",
      placeholder: "EUR",
    },
    email: {
      label: "Email perusahaan",
      description: "Alamat email utama perusahaan",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Telepon perusahaan",
      description: "Nomor telepon utama perusahaan",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Situs web",
      description: "URL situs web perusahaan",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian formulir, lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membuat perusahaan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk membuat perusahaan",
      },
      conflict: {
        title: "Sudah ada",
        description: "Nama perusahaan ini sudah digunakan",
      },
      server: {
        title: "Kesalahan server",
        description: "Permintaan gagal. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi, lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Perusahaan berhasil dibuat",
      description:
        "Perusahaan siap digunakan. Tambahkan anggota untuk memulai.",
    },
    response: {
      id: "ID perusahaan",
      name: "Nama perusahaan",
    },
    widget: {
      next: "{{name}} sudah disimpan. Siapkan pembukuan untuk mencatat saldo bank awal dan membuat faktur.",
      setupAccounting: "Siapkan pembukuan",
      viewCompany: "Lihat perusahaan",
      back: "Kembali ke daftar",
    },
  },
};
