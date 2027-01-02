import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perusahaan",
  tags: {
    companies: "Perusahaan",
    create: "Buat",
    list: "Daftar",
    get: "Ambil",
    update: "Perbarui",
    members: "Anggota",
    invite: "Undang",
    management: "Pengelolaan",
  },
  endpointCategories: {
    companies: "Perusahaan",
    companyManagement: "Pengelolaan perusahaan",
    companyMembers: "Anggota perusahaan",
  },
  roleHelp: {
    compare: "Bandingkan semua peran",
    owner:
      "Bisa melakukan semuanya, mengubah peran, dan menunjuk pemilik lain.",
    admin:
      "Menjalankan perusahaan bersama Anda: pengaturan, akses tim, dan persetujuan, ditambah semua yang boleh dilakukan peran di bawahnya.",
    accountant:
      "Mengurus pembukuan: faktur, tagihan pemasok, bank, dan akuntansi, ditambah pekerjaan harian anggota.",
    member:
      "Mengerjakan pekerjaan harian: kontak, penjualan, pembelian, stok, dan kasir. Juga bisa melihat pembukuan.",
    viewer:
      "Melihat pembukuan, pembelian, stok, dan peluang penjualan serta membuka profil perusahaan. Tidak bisa mengubah apa pun.",
    booksViewer:
      "Melihat pembukuan dan laporan seperti laba rugi dan neraca. Tidak bisa membuka profil perusahaan atau mengubah apa pun.",
  },
  enums: {
    companyType: {
      b2b: "Penjualan ke bisnis",
      b2c: "Penjualan ke konsumen",
      individual: "Perorangan",
    },
    companyMemberRole: {
      booksViewer: "Lihat pembukuan saja",
      owner: "Pemilik",
      admin: "Admin",
      member: "Anggota",
      accountant: "Akuntan",
      viewer: "Lihat pembukuan dan operasional usaha",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      noAccess: {
        title:
          "Anda tidak punya akses ke perusahaan ini, atau peran Anda di dalamnya tidak mengizinkannya. Pilih salah satu perusahaan Anda dari daftar perusahaan.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melakukan tindakan ini",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ada",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      patchNotFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan yang ingin diperbarui tidak ditemukan",
      },
      patchServer: {
        title: "Kesalahan server",
        description: "Perusahaan gagal diperbarui",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Ubah peran anggota",
      titleShort: "Ubah akses",
      description: "Ubah peran anggota. Hanya pemilik yang bisa melakukannya.",
      companyId: { label: "ID perusahaan", description: "Perusahaan" },
      memberId: {
        label: "ID anggota",
        description: "Anggota yang perannya ingin diubah",
      },
      role: {
        label: "Peran baru",
        description: "Peran yang akan diberikan kepada anggota ini",
        placeholder: "Pilih peran",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Masukan tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk mengubah peran anggota",
        },
        forbidden: {
          title: "Khusus pemilik",
          description:
            "Hanya pemilik perusahaan yang bisa mengubah peran anggota",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Anggota tidak ditemukan",
          description: "Orang ini bukan anggota perusahaan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Peran diperbarui",
        description: "Peran anggota berhasil diubah",
      },
      response: {
        memberId: "ID anggota",
        role: "Peran baru",
      },
      widget: {
        back: "Kembali ke daftar anggota",
        successLabel: "Peran diperbarui",
        title: "Ubah peran anggota",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Cabut akses",
      titleShort: "Cabut akses",
      description:
        "Keluarkan anggota dari perusahaan. Pemilik terakhir tidak bisa dikeluarkan.",
      companyId: { label: "ID perusahaan", description: "Perusahaan" },
      memberId: {
        label: "ID anggota",
        description: "Anggota yang ingin dikeluarkan",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Masukan tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk mengeluarkan anggota",
        },
        forbidden: {
          title: "Akses ditolak",
          description:
            "Hanya pemilik atau admin yang bisa mengeluarkan anggota. Pemilik terakhir tidak bisa dikeluarkan.",
        },
        conflict: {
          title: "Pemilik terakhir",
          description: "Pemilik terakhir perusahaan tidak bisa dikeluarkan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Anggota tidak ditemukan",
          description: "Orang ini bukan anggota perusahaan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Anggota dikeluarkan",
        description:
          "Orang ini sudah tidak memiliki akses ke perusahaan. Cek daftar tim untuk melihat siapa yang masih punya akses.",
      },
      response: {
        removedMemberId: "ID anggota yang dikeluarkan",
      },
      widget: {
        currentAccess: "Akses saat ini",
        revokedHint:
          "{{person}} tidak lagi memiliki akses “{{role}}” di perusahaan ini. Buka daftar tim untuk melihat siapa yang masih memiliki akses.",
        back: "Kembali ke daftar anggota",
        successLabel: "Akses dicabut",
        confirmTitle: "Cabut akses?",
        confirmDescription:
          "Konfirmasi untuk langsung mencabut akses orang ini ke perusahaan. Kamu bisa memberinya akses lagi nanti.",
        confirmButton: "Cabut akses",
        cancelButton: "Batal",
      },
    },
  },
};
