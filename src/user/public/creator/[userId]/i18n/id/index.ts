import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profil kreator",
  tags: {
    creator: "kreator",
    profile: "profil",
    public: "publik",
  },
  get: {
    title: "Lihat profil kreator",
    titleShort: "Profil kreator",
    description:
      "Buka profil publik kreator untuk melihat bio, tautan media sosial, dan skill",
    form: {
      title: "Profil kreator",
      description: "Profil publik pembuat skill",
      creatorId: {
        label: "ID kreator",
        description: "ID atau slug kreator",
      },
    },
    response: {
      title: "Profil kreator",
      description: "Data profil publik kreator",
      publicName: "Nama tampilan",
      avatarUrl: "Avatar",
      bio: "Bio",
      websiteUrl: "Situs web",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorAccentColor: "Warna aksen",
      creatorHeaderImageUrl: "Gambar sampul",
      referralCode: "Kode rujukan",
      appName: "Nama aplikasi",
      leadMagnetActive: "Penawaran pendaftaran aktif",
      leadMagnetHeadline: "Judul penawaran pendaftaran",
      leadMagnetButtonText: "Tombol penawaran pendaftaran",
      skills: "Skill",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Akses ditolak",
        description: "Tidak memiliki izin",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Kreator tidak ditemukan",
        detail: "Tidak ada profil kreator untuk {{userId}}",
      },
      conflict: { title: "Konflik", description: "Konflik permintaan" },
      network: {
        title: "Kesalahan jaringan",
        description: "Kesalahan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Kesalahan internal",
        detail: "Gagal memuat profil kreator ({{error}})",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Kesalahan tidak dikenal",
      },
    },
    success: {
      title: "Profil kreator",
      description: "Profil kreator berhasil dimuat",
    },
  },
  widget: {
    notFound: {
      title: "Kreator tidak ditemukan",
      description: "Profil ini tidak tersedia atau sudah dihapus.",
      back: "Kembali ke beranda",
    },
    skills: {
      title: "Skill",
    },
    referral: {
      label: "Kode rujukan",
    },
    nav: {
      backArrow: "\u2190",
      copyright: "\u00a9",
    },
  },
  meta: {
    title: "Profil {{publicName}}",
    description:
      "{{publicName}} merancang skill AI khusus di {{appName}}. Lihat skill publiknya, bandingkan model, lalu mulai ngobrol lewat browser.",
    notFound: "Kreator tidak ditemukan di {{appName}}",
  },
};
