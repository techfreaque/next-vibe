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
    members: "Anggota",
    invite: "Undangan",
  },
  post: {
    title: "Undang anggota",
    titleShort: "Undang anggota",
    description:
      "Undang pengguna yang sudah terdaftar untuk bergabung ke perusahaan lewat email",
    companyId: {
      label: "ID perusahaan",
      description: "Perusahaan yang akan menerima anggota baru",
    },
    email: {
      label: "Email pengguna",
      description: "Email pengguna terdaftar yang ingin diundang",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Peran",
      description: "Peran untuk anggota baru",
      placeholder: "Pilih peran",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa alamat email lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk mengundang anggota",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya admin atau pemilik yang dapat mengundang anggota",
      },
      conflict: {
        title: "Sudah menjadi anggota",
        description: "Pengguna ini sudah menjadi anggota perusahaan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi lalu coba lagi",
      },
      notFound: {
        title: "Pengguna tidak ditemukan",
        description: "Tidak ada pengguna terdaftar dengan alamat email ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Undangan diproses",
      description:
        "Jika email itu punya akun, orang itu sekarang sudah jadi anggota. Belum punya akun? Minta dia mendaftar dengan email itu, lalu undang lagi.",
    },
    response: {
      email: "Email",
      role: "Peran",
    },
    widget: {
      back: "Kembali ke daftar anggota",
      invited: "Undangan diproses",
      invitedHint:
        "Jika {{email}} punya akun, orang itu sekarang sudah jadi anggota. Belum punya akun? Minta dia mendaftar dengan email ini, lalu undang lagi.",
    },
  },
};
