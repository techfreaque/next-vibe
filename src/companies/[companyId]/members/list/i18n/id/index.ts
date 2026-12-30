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
    list: "Daftar",
  },
  record: {
    title: "Anggota tim",
    description: "Lihat peran dan akses anggota ini.",
    notFound: "Anggota tidak ditemukan",
  },
  get: {
    search: "Nama atau bagian alamat email",
    title: "Akses perusahaan",
    titleShort: "Akses perusahaan",
    description: "Lihat semua anggota perusahaan ini",
    companyId: {
      label: "ID perusahaan",
      description: "Perusahaan yang daftar anggotanya ingin ditampilkan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID perusahaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat anggota perusahaan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda bukan anggota perusahaan ini",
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
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi lalu coba lagi",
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
      title: "Anggota berhasil dimuat",
      description: "Daftar anggota tersedia",
    },
    response: {
      id: "ID anggota",
      userId: "ID pengguna",
      email: "Email",
      name: "Nama",
      role: "Peran",
      isActive: "Aktif",
      joinedAt: "Bergabung",
    },
    widget: {
      title: "Akses perusahaan",
      invite: "Beri akses",
      updateRole: "Ubah akses",
      remove: "Cabut akses",
      active: "Aktif",
      inactive: "Nonaktif",
      empty: {
        title: "Belum ada anggota tim",
        hint: "Undang rekan kerja untuk menangani pembukuan dan operasional perusahaan bersama.",
      },
    },
  },
  personAccess: {
    title: "Izin",
    books: "Lihat pembukuan",
    booksHint: "Dapat melihat catatan pemasukan dan pengeluaran perusahaan.",
    otherAreas: "Bagian lain perusahaan",
    noAccess: "Tidak ada akses",
    grant: "Beri akses",
    revoke: "Cabut akses",
    granted: "{{email}} sekarang dapat melihat pembukuan.",
    revoked: "{{email}} tidak lagi dapat melihat pembukuan.",
    failed:
      "Perubahan untuk {{email}} belum terkonfirmasi. Periksa aksesnya dan coba lagi.",
    check: "Periksa akses",
    team: "Lihat daftar tim",
    more: "Kelola semua akses",
    loading: "Memuat akses…",
    loadFailed: "Akses tidak dapat dimuat.",
    retry: "Coba lagi",
  },
};
