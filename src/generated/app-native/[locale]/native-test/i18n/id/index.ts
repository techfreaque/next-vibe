import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  page: {
    welcome: "Selamat datang di {{appName}}",
    description: "Setelan bahasa dan wilayah:",
    locale: {
      title: "Setelan bahasa dan wilayah saat ini",
      description: "Halaman ini memperagakan dukungan bahasa dan wilayah",
    },
    features: {
      title: "Fitur platform",
      description: "Platform ini mendukung berbagai antarmuka",
      unified: {
        title: "Lintas platform",
        description:
          "Satu basis kode untuk web, aplikasi native, CLI, dan alat yang dapat dipanggil AI",
      },
      types: {
        title: "Keamanan tipe",
        description:
          "Dukungan penuh TypeScript dengan pemeriksaan tipe yang ketat di semua platform",
      },
      async: {
        title: "Dukungan asinkron",
        description: "Komponen server dengan pemuatan data asinkron",
      },
    },
    links: {
      chat: "Buka chat",
      help: "Bantuan",
      about: "Tentang kami",
      story: "Kisah kami",
      designTest: "Uji desain",
    },
    status: {
      title: "Status platform",
      platform: "Platform",
      universal: "Universal",
      routing: "Rute",
      filebased: "Berbasis file",
      styling: "Tampilan",
      nativewind: "NativeWind",
    },
  },
};
