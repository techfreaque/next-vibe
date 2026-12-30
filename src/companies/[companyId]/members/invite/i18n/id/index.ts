import { translations as companyTranslations } from "@/companies/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Perusahaan",
    members: "Anggota",
    invite: "Undangan",
  },
  post: {
    title: "Beri akses",
    titleShort: "Beri akses",
    description:
      "Gunakan alamat email yang dipakai rekan Anda untuk masuk. Mereka perlu punya akun. Tidak ada email yang dikirim.",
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
      booksViewer:
        "Orang ini dapat melihat buku besar dan laporan akuntansi, seperti laporan laba rugi dan neraca. Profil perusahaan tidak dapat dibuka.",
      viewer:
        "Selain melihat pembukuan, orang ini dapat melihat pembelian, stok, dan peluang penjualan serta membuka profil perusahaan.",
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
        description:
          "Alamat ini sudah memiliki akses. Cari di daftar tim untuk mengubah aksesnya.",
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
      checkAccess: "Periksa akses",
      granted: "Akses diberikan",
      grantedHint:
        "{{person}} kini memiliki akses ke perusahaan sebagai {{role}}.",
      back: "Kembali ke daftar anggota",
      invited: "Undangan diproses",
      invitedHint:
        "Jika {{email}} punya akun, orang itu sekarang sudah jadi anggota. Belum punya akun? Minta dia mendaftar dengan email ini, lalu undang lagi.",
    },
  },
};
