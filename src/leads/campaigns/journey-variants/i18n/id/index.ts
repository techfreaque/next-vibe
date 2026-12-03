import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Varian rangkaian email",
  description: "Kelola pendaftaran varian rangkaian email",
  enums: {
    campaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Tindak lanjut pendaftaran",
      retention: "Retensi",
      winback: "Ajak kembali",
      transactional: "Transaksional",
      notification: "Notifikasi",
      system: "Sistem",
    },
  },
  get: {
    title: "Varian rangkaian email",
    titleShort: "Varian rangkaian email",
    description: "Tampilkan semua varian rangkaian email yang terdaftar",
    response: {
      id: "ID",
      variantKey: "Kunci varian",
      displayName: "Nama tampilan",
      description: "Deskripsi",
      weight: "Bobot",
      active: "Aktif",
      campaignType: "Jenis kampanye",
      sourceFilePath: "Jalur file sumber",
      senderName: "Nama pengirim",
      companyName: "Nama perusahaan",
      companyEmail: "Email perusahaan",
      checkErrors: "Periksa kesalahan",
      createdAt: "Dibuat pada",
      updatedAt: "Diperbarui pada",
      items: "Varian",
      total: "Jumlah varian",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Hanya admin yang dapat mengakses",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat varian rangkaian email",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: { title: "Gangguan jaringan", description: "Gangguan jaringan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
    },
    success: {
      title: "Varian dimuat",
      description: "Varian rangkaian email berhasil dimuat",
    },
  },
  post: {
    title: "Daftarkan varian rangkaian email",
    titleShort: "Varian baru",
    description: "Daftarkan varian baru untuk rangkaian email",
    fields: {
      variantKey: {
        label: "Kunci varian",
        description:
          "Pengenal unik, misalnya MY_VARIANT. Harus cocok dengan salah satu kunci di enum EmailJourneyVariant.",
      },
      displayName: {
        label: "Nama tampilan",
        description: "Nama varian yang mudah dibaca",
      },
      description: {
        label: "Deskripsi",
        description: "Tujuan rangkaian email ini",
      },
      weight: {
        label: "Bobot",
        description:
          "Bobot untuk uji A/B (1-100). Hanya dipakai pada kampanye untuk prospek yang belum menunjukkan minat.",
      },
      campaignType: {
        label: "Jenis kampanye",
        description: "Jenis kampanye yang memakai varian ini (opsional)",
      },
      sourceFilePath: {
        label: "Jalur file sumber",
        description:
          "Jalur relatif ke file .email.tsx, misalnya journeys/my-variant.email",
      },
      senderName: {
        label: "Nama pengirim",
        description:
          "Nama pengirim yang tampil di aplikasi email, misalnya Alex from Unbottled",
      },
      companyName: {
        label: "Nama perusahaan",
        description:
          "Nama perusahaan yang ditampilkan di bagian bawah atau di templat email",
      },
      companyEmail: {
        label: "Email perusahaan",
        description:
          "Alamat email perusahaan yang ditampilkan di bagian bawah atau di templat email",
      },
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Hanya admin yang dapat mengakses",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal mendaftarkan varian rangkaian email",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Kunci atau data varian tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Kunci varian tidak ditemukan dalam enum",
      },
      conflict: {
        title: "Konflik",
        description: "Kunci varian sudah terdaftar",
      },
      network: { title: "Gangguan jaringan", description: "Gangguan jaringan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
    },
    success: {
      title: "Varian terdaftar",
      description: "Varian rangkaian email berhasil didaftarkan",
    },
  },
  patch: {
    title: "Perbarui varian rangkaian email",
    titleShort: "Edit varian",
    description: "Perbarui varian rangkaian email yang sudah terdaftar",
    fields: {
      id: {
        label: "ID varian",
        description: "ID varian yang akan diperbarui",
      },
      active: {
        label: "Aktif",
        description: "Aktifkan atau nonaktifkan varian ini",
      },
      weight: {
        label: "Bobot",
        description: "Bobot uji A/B (1-100)",
      },
      displayName: {
        label: "Nama tampilan",
        description: "Nama varian yang mudah dibaca",
      },
      description: {
        label: "Deskripsi",
        description: "Tujuan rangkaian email ini",
      },
      senderName: {
        label: "Nama pengirim",
        description: "Nama pengirim yang tampil di aplikasi email",
      },
      companyName: {
        label: "Nama perusahaan",
        description:
          "Nama perusahaan yang ditampilkan di bagian bawah atau di templat email",
      },
      companyEmail: {
        label: "Email perusahaan",
        description:
          "Alamat email perusahaan yang ditampilkan di bagian bawah atau di templat email",
      },
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Hanya admin yang dapat mengakses",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui varian rangkaian email",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Data pembaruan tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Varian tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik" },
      network: { title: "Gangguan jaringan", description: "Gangguan jaringan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
    },
    success: {
      title: "Varian diperbarui",
      description: "Varian rangkaian email berhasil diperbarui",
    },
  },
  widget: {
    title: "Varian rangkaian email",
    refresh: "Muat ulang",
    register: "Daftarkan varian",
    noVariants: "Belum ada varian terdaftar",
    activeLabel: "Aktif",
    inactiveLabel: "Nonaktif",
    weightLabel: "Bobot",
    campaignTypeLabel: "Jenis kampanye",
    sourceFileLabel: "File sumber",
    toggleActivate: "Aktifkan",
    toggleDeactivate: "Nonaktifkan",
    checkErrorsLabel: "Kesalahan pemeriksaan:",
    unsavedChanges: "perubahan belum disimpan",
    saving: "Menyimpan…",
    saveChanges: "Simpan perubahan",
  },
};
