import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    sharing: "Berbagi",
  },
  // Top-level keys used across methods
  empty: "", // For hidden/internal fields
  linkId: {
    label: "ID tautan",
  },
  label: {
    label: "Label",
    description: "Label opsional untuk mengenali tautan ini",
    placeholder: "Masukkan label untuk tautan berbagi ini",
  },
  allowPosting: {
    label: "Izinkan kirim pesan",
    description:
      "Tidak tersedia: tautan berbagi hanya untuk membaca. Biarkan nonaktif.",
  },
  requireAuth: {
    label: "Wajibkan masuk",
    description: "Wajibkan pengguna masuk untuk membuka tautan ini",
  },
  shareLink: {
    label: "Label",
    shareUrl: "URL berbagi",
    active: "Aktif",
    allowPosting: "Izinkan kirim pesan",
    requireAuth: "Wajib masuk",
    accessCount: "Jumlah akses",
    lastAccessedAt: "Terakhir diakses",
    createdAt: "Dibuat",
    editAction: "Ubah",
    deleteAction: "Cabut",
  },
  shareLinks: {
    emptyTitle: "Belum ada tautan berbagi",
    emptyDescription:
      "Buat tautan berbagi untuk membagikan utas ini ke orang lain",
  },
  get: {
    title: "Daftar tautan berbagi",
    titleShort: "Tautan berbagi",
    description: "Ambil semua tautan berbagi untuk sebuah utas",
    container: {
      title: "Tautan berbagi",
      description: "Semua tautan berbagi untuk utas ini",
    },
    response: {
      shareLink: {
        title: "Tautan berbagi",
        id: {
          content: "ID tautan",
        },
        token: {
          content: "Token berbagi",
        },
        label: {
          content: "Label",
        },
        allowPosting: {
          content: "Izinkan kirim pesan",
        },
        requireAuth: {
          content: "Wajib masuk",
        },
        active: {
          content: "Aktif",
        },
        accessCount: {
          content: "Jumlah akses",
        },
        lastAccessedAt: {
          content: "Terakhir diakses",
        },
        createdAt: {
          content: "Dibuat",
        },
        editAction: {
          text: "Ubah",
        },
        deleteAction: {
          text: "Cabut",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk melihat tautan berbagi",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk melihat tautan berbagi ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas atau tautan berbagi tidak ditemukan",
        detail: "Utas tidak ditemukan: {{threadId}}",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat tautan berbagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sumber daya ini telah diubah",
      },
    },
    backButton: {
      label: "Kembali",
    },
    success: {
      title: "Berhasil",
      description: "Tautan berbagi berhasil dimuat",
    },
  },
  post: {
    title: "Buat tautan berbagi",
    titleShort: "Tautan berbagi",
    description:
      "Buat tautan baca saja ke sebuah chat. Hanya untuk chat di folder bersama, dan hanya oleh pemiliknya.",
    container: {
      title: "Tautan berbagi baru",
      description: "Atur tautan berbagi baru Anda",
    },
    label: {
      label: "Label",
      description: "Label opsional untuk mengenali tautan ini",
      placeholder: "Masukkan label untuk tautan berbagi ini",
    },
    allowPosting: {
      label: "Izinkan kirim pesan",
      description:
        "Tidak tersedia: tautan berbagi hanya untuk membaca. Biarkan nonaktif.",
    },
    requireAuth: {
      label: "Wajibkan masuk",
      description: "Wajibkan pengguna masuk untuk membuka tautan ini",
    },
    response: {
      id: {
        content: "ID tautan",
      },
      token: {
        content: "Token berbagi",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tautan berbagi tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk membuat tautan berbagi",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Hanya utas di folder Bersama yang dapat dibagikan lewat tautan",
        sharedFolderOnly:
          "Tautan berbagi hanya untuk obrolan di folder bersama. Obrolan ini tidak ada di sana.",
        ownerOnly:
          "Hanya pemilik obrolan ini yang bisa membuat tautan berbagi.",
        readOnly:
          "Tautan berbagi hanya untuk membaca. Orang yang membukanya tidak bisa menulis di obrolan.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas tidak ditemukan",
        detail: "Utas tidak ditemukan: {{threadId}}",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat tautan berbagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sumber daya ini telah diubah",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Buat tautan",
      loadingText: "Membuat…",
    },
    success: {
      title: "Berhasil",
      description: "Tautan berbagi berhasil dibuat",
    },
  },
  patch: {
    title: "Perbarui tautan berbagi",
    titleShort: "Perbarui tautan",
    description: "Perbarui tautan berbagi yang sudah ada",
    container: {
      title: "Perbarui tautan berbagi",
      description: "Ubah pengaturan tautan berbagi",
    },
    linkId: {
      label: "ID tautan",
      description: "ID tautan yang akan diperbarui",
    },
    label: {
      label: "Label",
      description: "Label opsional untuk mengenali tautan ini",
      placeholder: "Masukkan label untuk tautan berbagi ini",
    },
    allowPosting: {
      label: "Izinkan kirim pesan",
      description:
        "Tidak tersedia: tautan berbagi hanya untuk membaca. Biarkan nonaktif.",
    },
    requireAuth: {
      label: "Wajibkan masuk",
      description: "Wajibkan pengguna masuk untuk membuka tautan ini",
    },
    deleteAction: {
      text: "Cabut tautan",
    },
    response: {
      id: {
        content: "ID tautan",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pembaruan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk memperbarui tautan berbagi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui tautan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tautan berbagi tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui tautan berbagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sumber daya ini telah diubah",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Simpan perubahan",
      loadingText: "Menyimpan…",
    },
    success: {
      title: "Berhasil",
      description: "Tautan berbagi berhasil diperbarui",
    },
  },
  delete: {
    title: "Cabut tautan berbagi",
    titleShort: "Cabut tautan",
    description: "Cabut tautan berbagi yang sedang aktif",
    container: {
      title: "Cabut tautan berbagi",
      description: "Tindakan ini akan menonaktifkan tautan secara permanen",
    },
    linkId: {
      label: "ID tautan",
      description: "ID tautan yang akan dicabut",
    },
    response: {
      id: {
        content: "ID tautan",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID tautan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk mencabut tautan berbagi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mencabut tautan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tautan berbagi tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mencabut tautan berbagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sumber daya ini telah diubah",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Cabut tautan",
      loadingText: "Mencabut…",
    },
    success: {
      title: "Berhasil",
      description: "Tautan berbagi berhasil dicabut",
    },
  },
  widget: {
    shareDialog: {
      title: "Bagikan",
      copyLink: "Salin tautan",
    },
    visibility: {
      publicTitle: "Siapa saja yang punya tautan dapat melihat",
      publicDescription: "Utas berada di folder Bersama, tautan sudah aktif.",
      privateTitle: "Pribadi",
      privateDescription: "Hanya Anda yang dapat mengakses utas ini.",
      makePublic: "Jadikan publik",
      makePrivate: "Jadikan pribadi",
      toggling: "Menyimpan...",
    },
    emailShare: {
      placeholder: "Undang lewat email",
      send: "Kirim",
    },
    common: {
      close: "Selesai",
    },
  },
};
