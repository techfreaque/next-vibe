import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profil pengguna",

  tag: "Avatar",
  errors: {
    user_not_found: "Pengguna {{userId}} tidak ditemukan",
    failed_to_upload_avatar:
      "Gagal mengunggah avatar untuk {{userId}}: {{error}}",
    failed_to_delete_avatar:
      "Gagal menghapus avatar untuk {{userId}}: {{error}}",
    invalid_file_type:
      "Jenis file {{providedType}} tidak didukung. Pilih salah satu dari {{allowedTypes}}.",
    file_too_large: "Ukuran file {{providedSize}} melebihi batas {{maxSize}}.",
  },
  debug: {
    uploadingUserAvatar: "Sedang mengunggah avatar pengguna",
    errorUploadingUserAvatar: "Gagal mengunggah avatar pengguna",
    deletingUserAvatar: "Sedang menghapus avatar pengguna",
    errorDeletingUserAvatar: "Gagal menghapus avatar pengguna",
  },
  success: {
    uploaded: "Avatar berhasil diunggah",
    deleted: "Avatar berhasil dihapus",
    nextSteps: {
      visible: "Avatar baru kini tampil di profil Anda.",
      update: "Ganti avatar kapan saja lewat pengaturan profil.",
      default: "Profil Anda kembali menampilkan avatar bawaan.",
      uploadNew: "Unggah avatar baru kapan saja lewat pengaturan profil.",
    },
  },
  upload: {
    title: "Unggah avatar",
    titleShort: "Unggah avatar",
    description: "Unggah gambar untuk avatar profil.",
    groups: {
      fileUpload: {
        title: "Unggah file",
        description: "Pilih gambar avatar, lalu unggah.",
      },
    },
    fields: {
      file: {
        label: "Gambar avatar",
        description: "Pilih file gambar untuk avatar profil.",
        placeholder: "Pilih file gambar...",
        help: "Unggah gambar JPG, PNG, atau GIF hingga 5 MB.",
        validation: {
          maxSize: "Ukuran file harus kurang dari 5 MB.",
          imageOnly: "Hanya file gambar yang dapat diunggah.",
          unsupportedFormat:
            "Format gambar ini tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF.",
        },
      },
    },
    response: {
      title: "Respons unggahan",
      label: "Hasil unggahan",
      description: "Respons setelah mengunggah avatar",
      success: "Unggahan berhasil",
      message: "Avatar Anda berhasil diunggah.",
      avatarUrl: "URL avatar",
      uploadTime: "Waktu unggah",
      nextSteps: {
        item: "Langkah berikutnya",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "File yang diunggah tidak valid atau rusak.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengunggah avatar.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memproses unggahan avatar.",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal pada server.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga saat mengunggah.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan bermasalah saat mengunggah.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengunggah avatar.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat mengunggah.",
      },
    },
    success: {
      title: "Avatar diunggah",
      description: "Avatar profil berhasil diunggah.",
    },
  },
  delete: {
    title: "Hapus avatar",
    titleShort: "Hapus avatar",
    description: "Hapus avatar yang sedang dipakai di profil.",
    response: {
      title: "Respons penghapusan",
      label: "Hasil penghapusan",
      description: "Respons setelah menghapus avatar",
      success: "Penghapusan berhasil",
      message: "Avatar Anda berhasil dihapus.",
      nextSteps: {
        item: "Langkah berikutnya",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan untuk menghapus avatar tidak valid.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus avatar.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus avatar.",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal pada server.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga saat menghapus.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan bermasalah saat menghapus.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus avatar ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Avatar yang akan dihapus tidak ditemukan.",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat menghapus.",
      },
    },
    success: {
      title: "Avatar dihapus",
      description: "Avatar profil berhasil dihapus.",
    },
  },
};
