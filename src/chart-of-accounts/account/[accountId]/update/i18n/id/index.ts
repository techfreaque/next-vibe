import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Edit akun",
    titleShort: "Edit akun",
    description:
      "Ubah nama, deskripsi, atau urutan akun. Jenis dan subjenis akun sistem tidak bisa diubah.",
    accountId: {
      label: "Akun",
      description: "Akun yang akan diedit",
      placeholder: "UUID akun",
    },
    code: {
      label: "Kode",
      description: "Kode akun",
    },
    type: {
      label: "Jenis",
      description: "Jenis akun",
    },
    subtype: {
      label: "Subjenis",
      description: "Subjenis akun",
    },
    isSystem: {
      label: "Akun sistem",
      description: "Menunjukkan apakah ini akun sistem",
    },
    isActive: {
      label: "Aktif",
      description: "Menunjukkan apakah akun ini aktif",
    },
    name: {
      label: "Nama akun",
      description: "Nama akun yang ditampilkan",
      placeholder: "Misalnya Piutang Usaha",
    },
    accountDescription: {
      label: "Deskripsi",
      description: "Catatan opsional tentang kegunaan akun ini",
      placeholder:
        "Misalnya mencatat jumlah yang masih harus dibayar pelanggan",
    },
    sortOrder: {
      label: "Urutan tampilan",
      description:
        "Angka yang lebih kecil tampil lebih dulu dalam kelompok induk",
      placeholder: "Misalnya 10",
    },
    errors: {
      unauthorized: { title: "Akses ditolak", description: "Perlu masuk" },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa semua kolom",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Kolom akun sistem ini tidak dapat diubah",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui akun",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Akun tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: { title: "Akun diperbarui", description: "Perubahan tersimpan" },
    widget: {
      savedLabel: "Tersimpan",
      failedLabel: "Gagal",
      back: "Kembali",
      submit: "Simpan perubahan",
      sectionDetails: "Detail",
      viewAccount: "Buka akun",
      successTitle: "Perubahan tersimpan",
      successDesc: "Akun sudah diperbarui.",
      systemNotice: "Jenis dan subjenis akun sistem ini terkunci.",
      inactiveNotice: "Akun ini tidak aktif.",
      selectPrompt: "Pilih akun yang ingin diedit",
    },
  },
  title: "Edit akun",
  description: "Edit detail akun",
  category: "Bagan akun",
  tag: "Akun",
};
