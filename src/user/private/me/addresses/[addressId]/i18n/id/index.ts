import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alamat pengguna",
  tag: "Alamat",

  widget: {
    chooseAddress: "Pilih alamat tersimpan",
    addressUnavailable: "Alamat tidak tersedia",
    saveChanges: "Simpan perubahan",
    reviewDeletion: "Tinjau sebelum menghapus",
    confirmDeletion: "Hapus {{label}} dari daftar alamat tersimpan?",
    cancel: "Batal",
  },

  update: {
    title: "Ubah alamat",
    titleShort: "Ubah alamat",
    description: "Edit alamat yang sudah disimpan",
    fields: {
      addressId: {
        label: "ID alamat",
        description: "Alamat yang ingin diubah",
      },
      label: {
        label: "Label",
        description: "Beri nama untuk alamat ini",
        placeholder: "Rumah",
      },
      fullName: {
        label: "Nama lengkap",
        description: "Nama kontak",
        placeholder: "Jane Doe",
      },
      company: {
        label: "Perusahaan",
        description: "Nama perusahaan (opsional)",
        placeholder: "Acme Corp",
      },
      phone: {
        label: "Telepon",
        description: "Nomor telepon kontak",
        placeholder: "+1 555 000 0000",
      },
      vatNumber: {
        label: "Nomor PPN",
        description: "Nomor registrasi PPN Uni Eropa",
        placeholder: "DE123456789",
      },
      taxId: {
        label: "Nomor pajak",
        description: "Nomor identifikasi pajak nasional",
        placeholder: "123-45-6789",
      },
      addressLine1: {
        label: "Baris alamat 1",
        description: "Nama jalan dan nomor",
        placeholder: "123 Main St",
      },
      addressLine2: {
        label: "Baris alamat 2",
        description: "Apartemen, suite, atau unit (opsional)",
        placeholder: "Suite 4B",
      },
      city: { label: "Kota", description: "Kota", placeholder: "Berlin" },
      region: {
        label: "Negara bagian / wilayah",
        description: "Negara bagian atau wilayah (opsional)",
        placeholder: "Bayern",
      },
      postalCode: {
        label: "Kode pos",
        description: "ZIP atau kode pos",
        placeholder: "10115",
      },
      country: {
        label: "Negara",
        description: "Kode negara ISO 3166-1 alpha-2",
        placeholder: "DE",
      },
      isDefaultBilling: {
        label: "Alamat penagihan utama",
        description: "Gunakan sebagai alamat penagihan utama",
      },
      isDefaultDelivery: {
        label: "Alamat pengiriman utama",
        description: "Gunakan sebagai alamat pengiriman utama",
      },
    },
    response: {
      updated: "Diperbarui",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa kolom wajib",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Alamat ini bukan milik Anda",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Alamat tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
        detail: "Alamat gagal diperbarui: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
    },
    success: {
      title: "Alamat diperbarui",
      description: "Alamat berhasil disimpan",
    },
    widget: {
      updated: "Alamat sudah diperbarui.",
      backToAddresses: "Kembali ke daftar alamat",
    },
  },

  delete: {
    title: "Hapus alamat",
    titleShort: "Hapus alamat",
    description: "Hapus alamat yang tersimpan di akun Anda",
    fields: {
      addressId: {
        label: "ID alamat",
        description: "Alamat yang ingin dihapus",
      },
    },
    response: {
      deleted: "Dihapus",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Alamat ini bukan milik Anda",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Alamat tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
        detail: "Alamat gagal dihapus: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
    },
    success: {
      title: "Alamat dihapus",
      description: "Alamat sudah dihapus dari akun Anda",
    },
    widget: {
      deleted: "Alamat sudah dihapus.",
      backToAddresses: "Kembali ke daftar alamat",
    },
  },
};
