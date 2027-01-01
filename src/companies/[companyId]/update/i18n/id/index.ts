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
    update: "Perbarui",
    management: "Pengelolaan",
  },
  patch: {
    logo: {
      label: "Logo",
      description:
        "Tampil di faktur, nota kredit, dan penawaran Anda. PNG, JPG, WebP, atau SVG.",
      remove: "Hapus logo",
      removed: "Logo dihapus saat Anda menyimpan.",
      notReadable:
        "File ini tidak bisa dibaca sebagai gambar. Pilih PNG, JPG, WebP, atau SVG.",
    },
    title: "Perbarui perusahaan",
    titleShort: "Perbarui perusahaan",
    description:
      "Nama, alamat, nomor pajak, dan logo perusahaan Anda. Pemilik dan admin dapat mengubahnya.",
    companyId: {
      label: "ID perusahaan",
      description: "Perusahaan yang ingin diperbarui",
    },
    name: {
      label: "Nama perusahaan",
      description: "Nama resmi perusahaan",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Kamu menjual kepada siapa?",
      description: "Model bisnis",
      placeholder: "Pilih jenis",
    },
    vatNumber: {
      label: "Nomor PPN",
      description: "Nomor identifikasi PPN",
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
      placeholder: "",
    },
    addressLine2: {
      label: "Baris alamat kedua",
      description: "Unit, lantai, atau keterangan tambahan",
      placeholder: "",
    },
    postalCode: {
      label: "Kode pos",
      description: "ZIP atau kode pos",
      placeholder: "",
    },
    city: {
      label: "Kota",
      description: "Kota atau kotamadya",
      placeholder: "",
    },
    region: {
      label: "Negara bagian atau wilayah",
      description: "Negara bagian, provinsi, atau wilayah (opsional)",
      placeholder: "",
    },
    country: {
      label: "Negara",
      description: "Negara tempat pendaftaran",
      placeholder: "Pilih negara",
    },
    currency: {
      label: "Mata uang default",
      description: "Mata uang utama untuk faktur",
      placeholder: "EUR",
    },
    email: {
      label: "Email perusahaan",
      description: "Email utama perusahaan",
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
        title: "Data tidak valid",
        description: "Periksa formulir, lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk mengubah detail perusahaan",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Hanya admin atau pemilik yang bisa mengubah detail perusahaan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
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
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Perusahaan diperbarui",
      description: "Detail perusahaan tersimpan",
    },
    response: {
      id: "ID perusahaan",
      name: "Nama perusahaan",
    },
    widget: {
      next: "Perubahan untuk {{name}} sudah disimpan. Kamu bisa memeriksanya atau membuat faktur baru.",
      back: "Kembali",
      successLabel: "Perusahaan diperbarui",
      viewCompany: "Lihat perusahaan",
    },
  },
};
