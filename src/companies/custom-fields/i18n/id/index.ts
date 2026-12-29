import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "kolom kustom",
    settings: "pengaturan",
  },
  enums: {
    entity: {
      contactPartner: "Kontak",
      product: "Produk",
      project: "Proyek",
    },
    fieldType: {
      text: "Teks",
      number: "Angka",
      date: "Tanggal",
      boolean: "Ya atau tidak",
      choice: "Daftar pilihan",
    },
    status: {
      active: "Aktif",
      archived: "Diarsipkan",
      all: "Semua",
    },
  },
  fields: {
    settings: "Pengaturan kolom",
    companyId: "Perusahaan",
    entity: "Jenis data",
    entityHint: "Tempat kolom muncul: di kontak, produk, atau proyek.",
    status: "Status",
    label: "Nama kolom",
    labelHint:
      "Tampil di data dan sebagai kolom daftar, persis seperti yang Anda ketik.",
    labelPlaceholder: "mis. Wilayah, Nomor kontrak, Jenis mesin",
    fieldType: "Tipe",
    options: "Pilihan",
    optionsHint: "Untuk daftar pilihan: satu pilihan per baris.",
    optionsPlaceholder: "Jawa\nSumatra\nEkspor",
    required: "Wajib diisi",
    requiredHint: "Masukkan nilai sebelum menyimpan kolom kustom.",
    showInList: "Tampilkan sebagai kolom daftar",
    showInListHint: "Menambah kolom di daftar dan filter di pencariannya.",
    position: "Urutan",
    isActive: "Aktif",
    isActiveHint:
      "Kolom yang diarsipkan tetap menyimpan isiannya, tapi disembunyikan.",
    fieldId: "Kolom",
    recordId: "Data",
    values: "Isian",
    key: "Kunci",
    createdAt: "Dibuat",
    updatedAt: "Diubah",
    usage: "Data yang sudah diisi",
    canManage: "Boleh mengelola kolom",
    canEdit: "Boleh mengubah isian",
    fieldsTotal: "Kolom",
  },
  list: {
    title: "Kolom kustom",
    titleShort: "Kolom kustom",
    description:
      "Kolom tambahan milik perusahaan Anda untuk kontak, produk, dan proyek, lengkap dengan kolom daftar dan filter.",
    empty: "Belum ada kolom kustom",
    emptyHint:
      "Tambahkan kolom seperti Wilayah atau Nomor kontrak. Kolom ini akan muncul di setiap kontak, produk, atau proyek.",
    success: "Kolom kustom dimuat",
  },
  create: {
    title: "Tambah kolom kustom",
    titleShort: "Tambah kolom",
    description:
      "Tambahkan kolom ke semua kontak, produk, atau proyek perusahaan. Namanya tampil persis seperti yang Anda ketik.",
    action: "Tambah kolom",
    success: "Kolom ditambahkan",
  },
  update: {
    title: "Ubah kolom kustom",
    titleShort: "Ubah kolom",
    description:
      "Ganti nama kolom, ubah pilihannya, atau arsipkan. Isian yang sudah tersimpan tetap ada.",
    action: "Simpan kolom",
    success: "Kolom disimpan",
  },
  values: {
    title: "Isian kolom kustom",
    titleShort: "Kolom kustom",
    description:
      "Kolom kustom perusahaan pada satu kontak, produk, atau proyek.",
    success: "Isian dimuat",
    heading: "Kolom kustom",
    noFields: "Jenis data ini belum punya kolom kustom.",
    manage: "Kelola kolom",
    readOnly:
      "Anda bisa melihat isian ini. Untuk mengubahnya, Anda perlu akses anggota.",
    choose: "Pilih",
    none: "Tidak ada",
  },
  save: {
    title: "Simpan isian kolom kustom",
    titleShort: "Simpan isian",
    description:
      "Menyimpan isian kolom kustom perusahaan pada satu kontak, produk, atau proyek.",
    action: "Simpan",
    success: "Isian disimpan",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada isian yang kosong atau formatnya salah.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Kolom kustom terhubung ke akun perusahaan.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description:
        "Mengelola kolom butuh hak pemilik atau admin; mengubah isian butuh hak anggota.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kolom atau data ini tidak ada di perusahaan.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada masalah di sisi kami. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Coba lagi atau muat ulang halaman.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda dulu.",
    },
    conflict: {
      title: "Nama sudah dipakai",
      description:
        "Kolom lain pada jenis data ini sudah memakai nama tersebut.",
    },
    optionsRequired: "Daftar pilihan perlu minimal satu pilihan.",
    tooManyFields: "Satu jenis data maksimal punya {{max}} kolom kustom.",
    invalidValue: "{{field}}: isian ini tidak cocok untuk kolom tersebut.",
    requiredValue: "{{field}} wajib diisi.",
    unknownField: "{{field}} bukan kolom pada jenis data ini.",
    typeLocked: "Tipe kolom yang sudah berisi data tidak bisa diubah.",
  },
};
