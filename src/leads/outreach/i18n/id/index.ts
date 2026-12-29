import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran kemitraan",
  tags: {
    outreach: "kemitraan",
    crm: "crm",
    deals: "kesepakatan",
    import: "impor",
  },
  enums: {
    currency: { eur: "EUR", usd: "USD", pln: "PLN" },
    contactStatus: {
      sent: "Terkirim",
      replied: "Dibalas",
      interested: "Tertarik",
      deal: "Sepakat",
      declined: "Ditolak",
      optOut: "Berhenti menerima email",
      bounced: "Gagal terkirim",
    },
    contactKind: {
      creator: "Kreator",
      newsletter: "Buletin",
      directory: "Direktori",
      other: "Lainnya",
    },
    direction: {
      out: "Dikirim oleh kami",
      in: "Balasan dari kontak",
    },
    dealStatus: {
      proposed: "Diajukan",
      committed: "Disepakati",
      paid: "Dibayar",
      canceled: "Dibatalkan",
    },
    angleGroup: {
      affiliate: "A · Afiliasi",
      audienceFit: "B · Kesesuaian audiens",
      mission: "C · Kebebasan berpendapat / privasi",
      tryIt: "D · Coba produk / masuk direktori",
      video: "Penawaran video",
      infoFirst: "Tanya tarif dulu",
      negotiation: "Negosiasi",
      other: "Lainnya",
    },
    attributionBasis: {
      tracked: "Tautan terlacak / kode referral",
      channel: "Seluruh kanal",
      none: "Tidak dilacak",
    },
  },
  crm: {
    get: {
      title: "CRM kemitraan",
      titleShort: "Penawaran kemitraan",
      description:
        "Lihat semua kontak yang menerima penawaran, statusnya, serta pendaftaran dan pendapatan dari setiap kemitraan berbayar.",
      fields: {
        status: {
          label: "Status",
          description: "Tampilkan kontak dengan status ini saja",
        },
        kind: {
          label: "Jenis",
          description: "Kreator, buletin, direktori, atau lainnya",
        },
        angle: {
          label: "Pendekatan",
          description:
            "Awalan kode pendekatan penawaran, misalnya A, B-audience-fit, VIDEO",
          placeholder: "B-audience-fit",
        },
        search: {
          label: "Cari",
          description: "Nama, email, subjek, atau catatan",
          placeholder: "Cari nama, email, subjek…",
        },
        page: { label: "Halaman", description: "Nomor halaman" },
        limit: {
          label: "Per halaman",
          description: "Jumlah kontak per halaman",
        },
      },
      response: {
        summary: "Ringkasan",
        angles: "Pendekatan",
        contacts: "Kontak",
        deals: "Kesepakatan",
        dealTotals: "Total kesepakatan",
      },
      widget: {
        title: "Penawaran kemitraan",
        subtitle:
          "Siapa yang dihubungi, siapa yang membalas, dan apa hasil setiap pengeluaran.",
        refresh: "Muat ulang",
        back: "Kembali",
        previousPage: "Halaman sebelumnya",
        nextPage: "Halaman berikutnya",
        addContact: "Catat kontak",
        addDeal: "Tambah kesepakatan",
        import: "Impor log",
        loading: "Memuat data kemitraan…",
        allStatuses: "Semua",
        clearFilters: "Hapus filter",
        kpi: {
          contacts: "Kontak",
          replyRate: "Tingkat balasan",
          replyRateHint: "{{replied}} dari {{total}} membalas",
          deals: "Kesepakatan berbayar",
          spent: "Pengeluaran",
          spentHint: "{{committed}} sudah disepakati dan belum dibayar",
        },
        angles: {
          title: "Pendekatan",
          hint: "Lihat tingkat balasan tiap pendekatan. Utamakan yang paling sering mendapat balasan.",
          row: "{{contacts}} dihubungi · {{replied}} membalas",
        },
        contacts: {
          title: "Kontak",
          columns: {
            contact: "Kontak",
            status: "Status",
            angle: "Pendekatan",
            last: "Kontak terakhir",
            touches: "Email",
          },
          showing: "{{start}}–{{end}} dari {{total}}",
          never: "belum pernah",
          replied: "dibalas {{date}}",
        },
        deals: {
          prepareBill: "Siapkan tagihan pemasok",
          title: "Kesepakatan berbayar",
          hint: "Bandingkan biaya dengan kunjungan, pendaftaran, dan pendapatan dari tautan terlacak atau kode referral setiap kesepakatan.",
          columns: {
            deal: "Kesepakatan",
            status: "Status",
            spend: "Pengeluaran",
            visits: "Kunjungan",
            signups: "Pendaftaran",
            paying: "Pelanggan berbayar",
            revenue: "Pendapatan",
            costPerSignup: "Biaya per pendaftaran",
          },
          live: "tayang {{date}}",
          basisChannel: "dihitung untuk seluruh kanal",
          basisNone:
            "tidak ada tautan, kampanye, atau kode referral yang cocok",
          empty: {
            title: "Belum ada kesepakatan berbayar",
            hint: "Catat kesepakatan begitu kreator menyetujui harga. Sertakan tautan terlacak atau kode referral agar hasilnya muncul di sini.",
          },
        },
        empty: {
          title: "Belum ada penawaran yang dicatat",
          hint: "Impor log pengiriman, atau catat setiap email saat dikirim.",
          cta: "Impor log pengiriman",
          filtered: "Tidak ada kontak yang cocok dengan filter ini",
        },
        text: {
          header:
            "{{total}} kontak · {{replied}} membalas ({{rate}}) · {{deals}} kesepakatan berbayar",
          statusLine: "Status: {{counts}}",
          anglesTitle: "Pendekatan (dihubungi / membalas):",
          contactsTitle: "Kontak {{start}}-{{end}} dari {{total}}:",
          dealsTitle: "Kesepakatan berbayar:",
          dealLine:
            "{{name}} · {{deliverable}} · {{amount}} {{status}} · kunjungan {{visits}} · pendaftaran {{signups}} · pelanggan berbayar {{paying}} · pendapatan {{revenue}} · biaya/pendaftaran {{cps}}",
          pageHint:
            "Halaman {{page}}/{{pages}}. Gunakan --page={{next}} untuk melihat lebih banyak.",
          noContacts: "Tidak ada kontak yang cocok.",
          noDeals: "Belum ada kesepakatan berbayar yang dicatat.",
        },
      },
    },
  },
  contact: {
    post: {
      title: "Catat kontak kemitraan",
      titleShort: "Catat kontak",
      description:
        "Buat atau perbarui kontak berdasarkan alamat email. Isi subjek untuk mencatat email yang baru dikirim atau diterima.",
      fields: {
        email: {
          label: "Email",
          description:
            "Alamat email kontak. Huruf besar dan kecil dianggap sama.",
          placeholder: "hello@creator.com",
        },
        name: {
          label: "Nama",
          description: "Kreator, media, atau individu",
          placeholder: "AI Anytime (Sonu)",
        },
        kind: {
          label: "Jenis",
          description: "Kreator, buletin, direktori, atau lainnya",
        },
        url: {
          label: "URL",
          description: "Halaman kanal, situs, atau buletin",
          placeholder: "https://youtube.com/@creator",
        },
        angle: {
          label: "Pendekatan",
          description:
            "Pendekatan penawaran, misalnya A-affiliate, B-audience-fit",
          placeholder: "B-audience-fit",
        },
        status: {
          label: "Status",
          description:
            "Status hanya bisa maju (sent → replied → interested → deal). Status keluar selalu bisa ditetapkan.",
        },
        forceStatus: {
          label: "Tetapkan status langsung",
          description:
            "Tetapkan status yang dipilih, termasuk jika kembali ke tahap sebelumnya",
        },
        notes: {
          label: "Catatan",
          description: "Ganti catatan kontak",
          placeholder: "Daftar tarif: integrasi $550, 20-150K penayangan",
        },
        refCode: {
          label: "Kode referral",
          description: "Kode referral yang diberikan kepada kontak ini",
          placeholder: "moemoe",
        },
        channel: {
          label: "Kanal",
          description: "Kunci kanal pertumbuhan, misalnya youtube, newsletter",
          placeholder: "youtube",
        },
        campaignLinkId: {
          label: "Tautan kampanye",
          description: "Pilih tautan yang dibagikan kepada kontak ini.",
        },
        subject: {
          label: "Subjek email",
          description: "Isi untuk mencatat interaksi lewat email ini",
          placeholder: "Penonton Anda sudah menantikan ini",
        },
        direction: {
          label: "Arah",
          description: "Email dari kami (bawaan) atau balasan dari kontak",
        },
        at: {
          label: "Waktu pengiriman",
          description:
            "Waktu email dikirim. Nilai bawaan adalah waktu saat ini.",
        },
        touchNote: {
          label: "Catatan email",
          description: "Isi atau pertanyaan dalam email",
          placeholder: "Meminta daftar tarif",
        },
      },
      response: {
        id: "ID kontak",
        created: "Dibuat",
        status: "Status",
        previousStatus: "Status sebelumnya",
        touchLogged: "Email tercatat",
        contactCount: "Email terkirim",
        warning: "Peringatan",
      },
      widget: {
        back: "Kembali",
        hint: "Simpan kontak dan tautan kampanyenya. Isi detail email untuk mencatat percakapan sebelumnya.",
        touchSection: "Email ini",
        contactSection: "Kontak",
        submit: "Simpan kontak",
        warnOptOut:
          "Kontak ini berhenti menerima email. Jangan kirim email lagi.",
        warnBounced:
          "Email ke alamat ini pernah gagal terkirim. Periksa alamat sebelum mengirim lagi.",
        saved: "{{status}} · email terkirim: {{count}}",
      },
    },
  },
  deal: {
    post: {
      title: "Simpan kesepakatan kemitraan",
      titleShort: "Simpan kesepakatan",
      description:
        "Buat kesepakatan berbayar untuk kontak atau perbarui berdasarkan ID. Sertakan tautan kampanye, utm_campaign, atau kode referral untuk mengukur hasilnya.",
      fields: {
        id: {
          label: "ID kesepakatan",
          description: "Isi untuk memperbarui kesepakatan yang ada",
        },
        contactEmail: {
          label: "Email kontak",
          description:
            "Wajib diisi untuk kesepakatan baru. Kontak akan dibuat jika belum ada.",
          placeholder: "youtube@creator.com",
        },
        contactName: {
          label: "Nama kontak",
          description: "Hanya digunakan jika kontak belum ada",
          placeholder: "MoeMoe",
        },
        deliverable: {
          label: "Hasil yang dijanjikan",
          description: "Apa saja yang termasuk dalam harga",
          placeholder: "Integrasi YouTube",
        },
        amount: {
          label: "Jumlah",
          description: "Harga total dalam satuan mata uang",
        },
        currency: {
          label: "Mata uang",
          description: "Mata uang yang digunakan",
        },
        status: {
          label: "Status",
          description: "Diajukan, disepakati, dibayar, atau dibatalkan",
        },
        channel: {
          label: "Kanal",
          description:
            "Kunci kanal pertumbuhan yang sama dengan yang dipakai untuk mencatat pengeluaran kanal",
          placeholder: "youtube",
        },
        campaignLinkId: {
          label: "Tautan kampanye",
          description: "Pilih tautan yang digunakan untuk kesepakatan ini.",
        },
        utmCampaign: {
          label: "Tag kampanye (UTM)",
          description: "Nilai kampanye pada tautan terlacak",
          placeholder: "moemoe-2026-11-14",
        },
        refCode: {
          label: "Kode referral",
          description: "Kode referral yang dibagikan oleh kreator",
          placeholder: "moemoe",
        },
        liveAt: {
          label: "Tanggal tayang",
          description:
            "Tanggal publikasi. Pendapatan dihitung sejak tanggal ini.",
        },
        paidAt: {
          label: "Tanggal pembayaran",
          description:
            "Nilai bawaan adalah waktu saat ini ketika status menjadi Dibayar",
        },
        notes: {
          label: "Catatan",
          description: "Metode pembayaran, faktur, dan ketentuan",
          placeholder: "Payoneer, ref 1059964703",
        },
      },
      response: {
        id: "ID kesepakatan",
        created: "Dibuat",
        status: "Status",
        linkFound: "Tautan kampanye ditemukan",
      },
      widget: {
        back: "Kembali",
        hint: "Pilih tautan kampanye untuk melacak kunjungan, pendaftaran, dan pendapatan dari kerja sama ini.",
        submit: "Simpan kesepakatan",
      },
    },
  },
  import: {
    post: {
      title: "Impor log kemitraan",
      titleShort: "Impor log",
      description:
        "Baca log pengiriman berupa baris yang dipisahkan tab atau tabel Markdown untuk mencatat kontak dan interaksi. Boleh dijalankan lagi karena email yang sudah tersimpan akan dilewati.",
      fields: {
        content: {
          label: "Isi log",
          description:
            "Tempel baris log pengiriman atau tabel sent-log.md. Mendukung instans jarak jauh.",
          placeholder:
            "2026-11-10\tModelFit\tpartnerships@modelfit.io\tA-affiliate\tA recurring cut\tSENT",
        },
        filePaths: {
          label: "Berkas server",
          description:
            "Daftar jalur di bawah .tmp/ pada server, dipisahkan koma. Contoh: .tmp/outreach/sent-log",
          placeholder: ".tmp/outreach/sent-log.md,.tmp/outreach/sent-log",
        },
        ignoreEmails: {
          label: "Abaikan alamat email",
          description:
            "Daftar alamat yang tidak terkait penawaran, dipisahkan koma",
          placeholder: "max@example.com",
        },
        dryRun: {
          label: "Simulasi",
          description: "Baca dan hitung tanpa menyimpan data",
        },
      },
      response: {
        rowsParsed: "Baris yang dibaca",
        contactsCreated: "Kontak dibuat",
        contactsUpdated: "Kontak diperbarui",
        touchesAdded: "Email ditambahkan",
        touchesDuplicate: "Sudah tercatat",
        statusChanges: "Perubahan status",
        skipped: "Baris yang dilewati",
        skippedLines: "Rincian baris yang dilewati",
      },
      widget: {
        back: "Kembali",
        hint: "Tempel log atau pilih berkas di server. Setiap email disimpan sekali meski diimpor berulang kali.",
        submit: "Impor",
        line: "{{source}}:{{line}} {{reason}}",
      },
    },
  },
  skip: {
    noEmail: "tidak ada email yang valid",
    noDate: "tidak ada tanggal yang valid",
    skippedStatus: "ditandai SKIPPED",
    ignored: "alamat diabaikan",
    columns: "kolom terlalu sedikit",
    unreadable: "berkas tidak dapat dibaca",
    outsideTmp: "jalur di luar .tmp/",
  },
  errors: {
    campaignLinkNotFound:
      "Tautan kampanye ini sudah tidak tersedia. Pilih tautan lain.",
    validation: {
      title: "Isian tidak valid",
      description: "Periksa kolom yang ditandai",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Alat kemitraan memerlukan peran admin",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Entri tersebut tidak ada",
    },
    conflict: {
      title: "Konflik",
      description: "Entri sudah berubah. Muat ulang, lalu coba lagi.",
    },
    server: {
      title: "Gangguan server",
      description: "Gagal menyelesaikan permintaan",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
    dealNotFound: "Tidak ada kesepakatan dengan ID {{id}}",
    dealNeedsContact: "Kesepakatan baru memerlukan email kontak",
    dealNeedsFields:
      "Kesepakatan baru memerlukan rincian hasil dan jumlah pembayaran",
    importEmpty: "Masukkan isi log atau sertakan minimal satu berkas server",
  },
  success: {
    title: "Selesai",
    description: "Tersimpan",
  },
};
