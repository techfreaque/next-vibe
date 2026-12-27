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
      viewer: "Peninjau",
    },
  },
  tags: {
    companies: "Perusahaan",
    list: "Daftar",
  },
  get: {
    title: "Perusahaan",
    titleShort: "Direktori perusahaan",
    description:
      "Lihat keanggotaan perusahaan. Admin platform dapat membuka direktori lengkap.",
    includeAll: {
      label: "Semua perusahaan",
      description:
        "Sertakan perusahaan yang tidak Anda ikuti. Khusus admin platform.",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman (mulai dari 1)",
    },
    pageSize: {
      label: "Per halaman",
      description: "Hasil per halaman (maks. 100)",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat perusahaan Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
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
        title: "Kesalahan jaringan",
        description: "Periksa koneksi, lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada perusahaan yang ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Daftar perusahaan berhasil dimuat",
      description: "Daftar perusahaan tersedia",
    },
    widget: {
      noMembership: "Tanpa keanggotaan",
      back: "Kembali",
      loading: "Memuat daftar perusahaan...",
      title: "Perusahaan",
      create: "Buat perusahaan",
      previous: "Sebelumnya",
      next: "Berikutnya",
      total: "perusahaan",
      totalSingular: "perusahaan",
      inactive: "Tidak aktif",
      searchPlaceholder:
        "Saring perusahaan menurut nama, negara, atau mata uang...",
      selectedWorkspace: "Aktif",
      empty: {
        title: "Belum ada perusahaan",
        hint: "Buat perusahaan untuk mulai mengelola pembukuan, faktur, dan tim.",
        cta: "Buat perusahaan pertama",
      },
    },
    response: {
      total: "Total",
      id: "ID",
      name: "Nama",
      type: "Jenis",
      role: "Peran Anda",
      isActive: "Aktif",
      country: "Negara",
      currency: "Mata uang",
      email: "Email",
      createdAt: "Dibuat",
    },
  },
};
