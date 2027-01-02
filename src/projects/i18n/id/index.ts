import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Ditagih untuk proyek",
    margin: "Margin proyek",
    cost: "Biaya karyawan untuk proyek",
    amountToInvoice: "Pekerjaan proyek yang belum ditagih",
  },
  category: "Proyek",
  tags: {
    projects: "Proyek",
    project: "Proyek",
    task: "Tugas",
    timesheet: "Timesheet",
    invoicing: "Penagihan",
  },
  enums: {
    planClash: {
      off: "Tidak masuk",
      holiday: "Hari libur",
      notScheduled: "Tidak dijadwalkan",
      trip: "Perjalanan dinas",
      doubleBooked: "Terjadwal ganda",
    },
    projectStatus: {
      active: "Aktif",
      onHold: "Ditunda",
      done: "Selesai",
      cancelled: "Dibatalkan",
    },
    billingMode: {
      nonBillable: "Tidak ditagih",
      timeAndMaterials: "Ditagih per jam",
      fixedPrice: "Harga tetap",
    },
    taskStatus: {
      backlog: "Nanti",
      todo: "Akan dikerjakan",
      inProgress: "Sedang dikerjakan",
      review: "Sedang diperiksa",
      waitingDeploy: "Menunggu serah terima",
      waitingDecision: "Menunggu keputusan",
      done: "Selesai",
      cancelled: "Dibatalkan",
    },
    activityKind: {
      created: "Dibuat",
      comment: "Komentar",
      status: "Pindah tahap",
      updated: "Perubahan",
    },
    inbox: {
      overdue: "Lewat tenggat",
      all: "Semua tugas",
      newFromPeople: "Baru dari tim",
      open: "Tugas terbuka",
    },
    taskPriority: {
      normal: "Biasa",
      high: "Tinggi",
      urgent: "Mendesak",
    },
    scope: {
      all: "Semua orang",
      mine: "Milik saya",
    },
    period: {
      all: "Semua waktu",
      thisWeek: "Minggu ini",
      lastWeek: "Minggu lalu",
      thisMonth: "Bulan ini",
    },
    billingState: {
      toInvoice: "Belum ditagih",
      invoiced: "Sudah ditagih",
      nonBillable: "Tidak ditagih",
    },
    invoiceGrouping: {
      perTask: "Satu baris per tugas",
      perEmployee: "Satu baris per karyawan",
    },
    invoiceMode: {
      hours: "Jam yang dicatat",
      milestone: "Termin harga tetap",
    },
  },
  plan: {
    week: {
      title: "Rencana mingguan",
      description: "Siapa bekerja di mana, hari demi hari.",
      success: {
        title: "Dimuat",
        description: "Rencana sudah terbaru.",
      },
    },
    add: {
      title: "Jadwalkan pekerjaan",
      description:
        "Tempatkan satu atau beberapa orang di proyek, untuk satu hari atau lebih.",
      submit: "Jadwalkan",
      success: {
        title: "Pekerjaan dijadwalkan",
        description: "Sudah ada di rencana mingguan.",
      },
    },
    update: {
      title: "Ubah pekerjaan",
      description: "Pindahkan ke hari, jam, atau orang lain.",
      success: {
        title: "Pekerjaan diubah",
        description: "Rencana mingguan menampilkan data baru.",
      },
    },
    delete: {
      title: "Hapus pekerjaan",
      description:
        "Mengeluarkan orang ini dari pekerjaan pada hari itu. Jam yang dicatat tetap ada.",
      success: {
        title: "Pekerjaan dihapus",
        description: "Tidak ada lagi di rencana mingguan.",
      },
    },
    copy: {
      title: "Salin minggu",
      description:
        "Salin pekerjaan satu minggu ke minggu lain, hari demi hari.",
      submit: "Salin minggu",
      submitMove: "Pindahkan minggu",
      success: {
        title: "Minggu selesai",
        description: "Pekerjaan kini ada di minggu lain.",
      },
    },
    fields: {
      startTime:
        "Kapan pekerjaan dimulai. Kosong: jam terakhir proyek ini, atau jam biasa orang tersebut.",
      endTime: "Kapan selesai. Kosong: sama seperti jam mulai.",
      project: "Untuk proyek mana pekerjaannya.",
      task: "Satu tugas dari proyek itu, bila perlu.",
      person: "Siapa yang mengerjakan.",
      assignmentId: "Pekerjaan terjadwal",
      week: {
        label: "Minggu",
        description: "Hari apa saja di minggu itu. Tanpa pilihan: minggu ini.",
      },
      date: {
        label: "Hari",
        description: "Hari pekerjaan.",
      },
      fromDate: {
        label: "Dari",
        description: "Hari pertama pekerjaan.",
      },
      toDate: {
        label: "Sampai",
        description:
          "Hari terakhir. Kosong: satu hari saja. Hari tidak kerja dan hari libur di antaranya dilewati.",
      },
      note: {
        label: "Catatan",
        description:
          "Yang perlu diketahui orang itu, misalnya soal kunci atau bahan.",
      },
      people: {
        label: "Siapa",
        description: "Pilih setidaknya satu orang.",
      },
      fromWeek: {
        label: "Dari minggu",
        description: "Hari apa saja di minggu asal.",
      },
      toWeek: {
        label: "Ke minggu",
        description: "Hari apa saja di minggu tujuan.",
      },
      move: {
        label: "Pindahkan, bukan salin",
        description: "Pekerjaan keluar dari minggu lama.",
      },
    },
    response: {
      skipped: "Dilewati",
      clashCount: "Pekerjaan yang bentrok",
      people: "Orang",
      assignments: "Pekerjaan",
      alreadyPlanned: "Sudah dijadwalkan",
      copied: "Pekerjaan disalin",
    },
    widget: {
      timesHint:
        "Jam dikosongkan: dipakai jam terakhir proyek ini, atau jam biasa orang tersebut.",
      nothingPlanned: "Tidak ada yang dijadwalkan",
      planFor: "Jadwalkan pekerjaan untuk {{name}} pada {{day}}",
      jobs: "Pekerjaan: {{count}}",
      clashes: "Bentrok: {{count}}",
      myWeek: "Minggu saya",
      team: "Semua",
      noEmployeeRecord:
        "Akun Anda tidak terhubung ke data karyawan, jadi tidak ada minggu Anda sendiri.",
      noEmployees: "Belum ada karyawan.",
      loading: "Memuat minggu",
      projectFirst: "Pilih proyek terlebih dahulu.",
      alreadyPlanned: "Sudah dijadwalkan sebelumnya: {{count}}",
      moved: "Dipindahkan: {{count}}",
      copied: "Disalin: {{count}}",
      showWeek: "Lihat minggu itu",
    },
    errors: {
      range: "Hari terakhir lebih awal dari hari pertama.",
      rangeTooLong: "Paling banyak {{days}} hari sekaligus.",
      projectCancelled: "Proyek ini dibatalkan.",
      taskOfProject: "Tugas itu milik proyek lain.",
      employee: "Orang itu bukan karyawan aktif perusahaan ini.",
      alreadyPlanned: "Orang itu sudah punya pekerjaan itu pada jam tersebut.",
      sameWeek: "Pilih dua minggu yang berbeda.",
    },
  },
  fields: {
    startTime: {
      label: "Mulai",
      description:
        "Kapan pekerjaan dimulai. Dengan jam mulai dan selesai, jumlah jam dihitung otomatis.",
    },
    endTime: {
      label: "Selesai",
      description:
        "Kapan pekerjaan selesai. Jam selesai sebelum jam mulai berarti hari berikutnya.",
    },
    breakMinutes: {
      label: "Istirahat (menit)",
      description: "Istirahat tidak dibayar antara mulai dan selesai.",
    },
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan pemilik data ini.",
    },
    search: {
      label: "Cari",
      description: "Cari berdasarkan nama, kode, pelanggan atau deskripsi.",
      placeholder: "Cari",
    },
    scope: {
      label: "Milik",
      description: "Data semua orang, atau hanya milik Anda.",
    },
    page: { label: "Halaman", description: "Nomor halaman." },
    pageSize: {
      label: "Per halaman",
      description: "Jumlah baris per halaman.",
    },
    projectId: {
      label: "Proyek",
      description: "Proyeknya.",
    },
    projectFilter: {
      description: "Tampilkan hanya proyek ini.",
    },
    employeeId: {
      label: "Karyawan",
    },
    employeeFilter: {
      description: "Tampilkan hanya karyawan ini.",
    },
    partnerFilter: {
      description: "Tampilkan hanya proyek pelanggan ini.",
    },
    managerFilter: {
      description: "Tampilkan hanya proyek yang dikelola orang ini.",
    },
    name: {
      label: "Nama",
      description: "Nama proyek.",
      placeholder: "Pembaruan situs web",
    },
    code: {
      label: "Kode",
      description: "Referensi singkat, unik di dalam perusahaan.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Pelanggan",
      description: "Pihak yang ditagih untuk jam kerja.",
    },
    managerEmployeeId: {
      label: "Manajer proyek",
      description: "Karyawan yang bertanggung jawab atas proyek.",
    },
    billingMode: {
      label: "Penagihan",
      description:
        "Per jam: waktu yang dicatat ditagih sesuai tarif. Harga tetap: yang ditagih adalah termin. Tidak ditagih: waktu hanya dicatat untuk internal.",
    },
    hourlyRate: {
      label: "Tarif per jam",
      description: "Harga jual per jam, sebelum pajak.",
      placeholder: "90",
    },
    currency: {
      label: "Mata uang",
      description: "Mata uang tarif dan faktur.",
      placeholder: "Mata uang perusahaan",
    },
    fixedPrice: {
      label: "Harga tetap",
      description: "Harga yang disepakati untuk seluruh proyek, sebelum pajak.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Anggaran (jam)",
      description: "Jam yang direncanakan untuk proyek.",
      placeholder: "120",
    },
    startDate: {
      label: "Mulai",
      description: "Hari pertama proyek.",
    },
    endDate: {
      label: "Selesai",
      description: "Rencana hari terakhir.",
    },
    description: {
      label: "Deskripsi",
      description: "Lingkup kerja dan catatan untuk tim.",
      placeholder: "Apa yang termasuk dan tidak termasuk dalam lingkup kerja",
    },
    createDimension: {
      label: "Laporkan pendapatan dan biaya proyek ini",
      description:
        "Membuat dimensi proyek yang sesuai di akuntansi, agar pendapatan dan biaya bisa dilaporkan per proyek.",
    },
    status: {
      label: "Status",
      description: "Posisi proyek saat ini.",
    },
    statusFilter: {
      description: "Tampilkan hanya proyek dengan status ini.",
    },
    closeStatus: {
      description:
        "Selesai jika pekerjaan sudah diserahkan, dibatalkan jika berhenti di tengah jalan.",
    },
    title: {
      label: "Tugas",
      description: "Apa yang harus dikerjakan.",
      placeholder: "Desain halaman beranda",
    },
    taskId: {
      label: "Tugas",
      description: "Tugasnya.",
    },
    taskDescription: {
      label: "Detail",
      description: "Semua yang perlu diketahui oleh penanggung jawab.",
      placeholder: "Kriteria penerimaan, tautan, catatan",
    },
    parentId: {
      label: "Tugas induk",
      description: "Jadikan ini subtugas dari tugas lain di proyek yang sama.",
    },
    assigneeEmployeeId: {
      label: "Penanggung jawab",
      description: "Siapa yang mengerjakan.",
    },
    priority: {
      label: "Prioritas",
      description: "Seberapa mendesak tugas ini.",
    },
    deadline: {
      label: "Tenggat",
      description: "Hari tugas harus selesai.",
    },
    plannedHours: {
      label: "Jam yang direncanakan",
      description: "Perkiraan jam untuk tugas ini.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Tahap",
      description: "Kolom kanban tempat tugas berada.",
    },
    assigneeLabel: {
      label: "Ditugaskan ke (nama)",
      description: "Orang tanpa data karyawan, atau agen seperti asisten AI.",
      placeholder: "mis. Release bot",
    },
    tags: {
      label: "Tag",
      description: "Mengelompokkan tugas lintas proyek: ERP, SEO, dukungan.",
      placeholder: "Tambah tag",
    },
    links: {
      label: "Tautan",
      description:
        'Satu per baris: URL, commit, atau nomor tiket. Beri nama dengan "Nama | tautan".',
      placeholder: "https://",
    },
    agent: {
      label: "Agen",
      description:
        "Nama agen AI atau skrip yang membuat perubahan. Kosongkan bila orang yang bertindak: hanya perubahan dari orang yang muncul di Baru dari orang.",
      placeholder: "mis. Release bot",
    },
    comment: {
      label: "Komentar",
      description:
        "Markdown bisa dipakai. Semua orang di tugas ini melihatnya di riwayat.",
      placeholder: "Tulis komentar",
    },
    inbox: {
      label: "Tampilkan",
      description:
        "Tugas terbuka, atau tugas yang dibuat, diubah, atau dikomentari orang sejak balasan terakhir agen.",
    },
    tagFilter: {
      label: "Tag",
      description: "Hanya tugas dengan tag ini.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Diubah sejak",
      description:
        "Hanya tugas yang dibuat, diubah, atau dikomentari setelah waktu ini.",
    },
    taskStatusFilter: {
      description: "Tampilkan hanya tugas di tahap ini.",
    },
    moveStatus: {
      description: "Kolom tujuan tugas. Selesai mencatat waktu tugas rampung.",
    },
    sortOrder: {
      label: "Posisi",
      description:
        "Posisi di kolom, 0 paling atas. Kosongkan untuk menaruhnya paling bawah.",
    },
    entryId: {
      label: "Catatan waktu",
      description: "Jam yang dicatat.",
    },
    entryProject: {
      description: "Proyek tempat jam kerja dihabiskan.",
    },
    entryTask: {
      description: "Tugas tempat jam kerja dihabiskan, jika ada.",
    },
    entryEmployee: {
      empty: "Saya sendiri",
      description:
        "Siapa yang bekerja. Kosong berarti Anda. Pemilik dan admin bisa mencatat untuk siapa saja.",
    },
    entryDate: {
      label: "Tanggal",
      updateDescription:
        "Kosongkan kolom ini untuk mempertahankan tanggal yang tercatat.",
      description: "Hari pekerjaan dilakukan. Kosong berarti hari ini.",
    },
    hours: {
      label: "Jam",
      description:
        "Waktu yang dipakai, misalnya 1,5 untuk 90 menit. Maksimal 24 per hari.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Pekerjaan",
      description:
        "Jika dikelompokkan menurut tugas, aktivitas untuk catatan tanpa tugas akan muncul di faktur.",
      placeholder: "Wireframe halaman beranda",
    },
    billable: {
      label: "Ditagihkan",
      description: "Tagihkan jam ini ke pelanggan.",
    },
    entryRate: {
      label: "Tarif khusus",
      description:
        "Tarif per jam khusus untuk jam ini. Kosong berarti memakai tarif proyek.",
      placeholder: "110",
    },
    period: {
      label: "Periode",
      description: "Tampilkan jam dari periode ini.",
    },
    billingState: {
      label: "Penagihan",
      description: "Belum ditagih, sudah ditagih, atau tidak ditagih.",
    },
    invoiceMode: {
      label: "Yang ditagih",
      description:
        "Jam yang dicatat untuk proyek per jam, termin untuk proyek harga tetap.",
    },
    fromDate: { label: "Jam mulai tanggal" },
    upToDate: {
      label: "Jam sampai",
      description: "Mencakup catatan hingga tanggal ini.",
    },
    entryIds: {
      label: "Jam yang dipilih",
      description: "Tagih hanya catatan waktu ini.",
    },
    grouping: {
      label: "Baris faktur",
      description: "Satu baris per tugas atau satu baris per karyawan.",
    },
    taxRate: {
      label: "Tarif PPN",
      description:
        "Masukkan tarif dalam persen, misalnya 19 untuk 19%. Jika kosong, tarif baku perusahaan akan dipakai.",
      placeholder: "mis. 19",
    },
    milestoneAmount: {
      label: "Jumlah",
      description: "Nilai termin ini, sebelum pajak.",
    },
    milestoneDescription: {
      label: "Termin",
      description: "Apa yang dibayar pelanggan lewat faktur ini.",
      placeholder: "Desain disetujui",
    },
  },
  figures: {
    title: "Angka proyek",
    description:
      "Tugas, jam, jumlah yang belum ditagih, dan hasil tiap proyek.",
    range: "Periode",
    overdueTasks: "Tugas terlambat",
    invoicedHoursAmount: "Ditagih dari jam",
    invoicedHoursHint:
      "Nilai neto baris faktur untuk jam yang dicatat, termasuk draf.",
    revenueHint:
      "Faktur terbuka dan lunas dikurangi nota kredit, dalam mata uang perusahaan.",
    marginHint:
      "Ditagih neto dikurangi biaya karyawan, dalam mata uang perusahaan.",
    byProject: "Proyek dalam angka",
    hoursWithoutCost:
      "{{hours}} jam belum punya biaya dan tidak ikut dihitung.",
    documentsWithoutRate:
      "{{count}} dokumen tidak punya kurs dan tidak ikut dihitung.",
  },
  response: {
    workingTimeNotes: "Periksa waktu kerja",
    customFilters: "Filter kolom khusus",
    custom: "Kolom khusus",
    customFields: "Definisi kolom khusus",
    id: "ID",
    total: "Total",
    currentPage: "Halaman",
    pageSizeApplied: "Per halaman",
    pageCount: "Halaman",
    selectedCompanyId: "Perusahaan",
    canWrite: "Bisa mengedit",
    canInvoice: "Bisa menagih",
    canChange: "Bisa mengubah",
    project: "Proyek",
    task: "Tugas",
    entry: "Catatan waktu",
    invoice: "Faktur",
    dimensionId: "Dimensi biaya",
    hoursLogged: "Jam tercatat",
    billableHours: "Jam yang ditagihkan",
    toInvoiceHours: "Jam belum ditagih",
    toInvoiceAmount: "Belum ditagih",
    invoicedHours: "Jam sudah ditagih",
    invoicedAmount: "Sudah ditagih",
    tasksOpen: "Tugas terbuka",
    tasksTotal: "Tugas",
    loggedHours: "Tercatat",
    completedAt: "Selesai pada",
    profitability: "Profitabilitas",
    revenue: "Ditagih (neto)",
    cost: "Biaya karyawan",
    margin: "Margin",
    costUnknownHours: "Jam tanpa biaya",
    invoiceId: "Faktur",
    invoiceNumber: "No. faktur",
    invoiceStatus: "Status faktur",
    invoiceTotal: "Total",
    createdAt: "Dibuat",
    entryCount: "Catatan waktu",
    lineCount: "Baris faktur",
    netAmount: "Neto",
    taxAmount: "PPN",
    totalHours: "Total jam",
    periodStart: "Awal periode",
    periodEnd: "Akhir periode",
    billedPeriod: "Periode yang ditagihkan",
    activityId: "Komentar",
    statusCounts: "Tugas per tahap",
    newFromPeople: "Baru dari tim",
    lastActivityAt: "Perubahan terakhir",
    linkTarget: "Tautan",
    linkLabel: "Nama",
    createdBy: "Dibuat oleh",
    updatedAt: "Diubah",
    activityKind: "Jenis",
    fromStatus: "Dari",
    toStatus: "Ke",
    changedFields: "Kolom yang diubah",
    author: "Penulis",
    deletedId: "Dihapus",
  },
  errors: {
    hoursOrTimes: "Isi jumlah jam, atau jam mulai dan selesai.",
    breakWithoutTimes: "Istirahat memerlukan jam mulai dan selesai.",
    startAndEnd: "Isi jam mulai dan selesai, atau kosongkan keduanya.",
    noTimeWorked: "Setelah dikurangi istirahat, tidak ada waktu kerja tersisa.",
    hoursDiffer:
      "Mulai, selesai, dan istirahat menjadi {{hours}} jam, bukan {{given}}. Ubah waktunya atau kosongkan jumlah jam.",
    timesOverlap:
      "Ini bertabrakan dengan pekerjaan pada {{date}} dari {{start}} sampai {{end}}.",
    validation: {
      title: "Periksa isian",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Server tidak bisa dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Masuk untuk mengelola proyek.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description:
        "Peran Anda di perusahaan ini tidak mengizinkan tindakan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Data ini tidak ada atau milik perusahaan lain.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada yang gagal di sisi kami. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Belum bisa sekarang",
      description: "Data sudah berubah atau bentrok dengan data lain.",
    },
    nameRequired: "Beri nama proyekmu.",
    titleRequired: "Isi judul.",
    invalidDates: "Tanggal selesai lebih awal dari tanggal mulai.",
    unknownPartner: "Pilih kontak dari perusahaan ini.",
    unknownEmployee: "Pilih karyawan dari perusahaan ini.",
    unknownProject: "Pilih proyek dari perusahaan ini.",
    unknownTask: "Pilih tugas dari proyek ini.",
    unknownParentTask: "Tugas induk harus berada di proyek yang sama.",
    taskCycle:
      "Tugas tidak bisa berada di bawah dirinya sendiri atau salah satu subtugasnya.",
    duplicateCode: "Kode {{code}} sudah dipakai oleh {{name}}.",
    hoursToInvoice:
      "Ada {{hours}} jam yang bisa ditagih tetapi belum dibuatkan faktur. Tagih jam tersebut atau tandai sebagai tidak ditagih dulu.",
    noLinkedEmployee:
      "Akun Anda belum terhubung ke data karyawan. Minta admin menghubungkannya di Karyawan, atau pilih karyawannya.",
    employeeInactive: "{{name}} sudah diarsipkan.",
    rateManagersOnly:
      "Hanya pemilik, admin, dan manajer proyek yang boleh mengisi tarif per jam pada catatan jam. Biarkan kosong agar tarif proyek yang dipakai.",
    projectClosed: "{{name}} sudah ditutup. Buka kembali untuk mencatat jam.",
    dayFull:
      "{{date}} sudah berisi {{logged}} jam. Hari itu hanya muat paling banyak {{left}} jam lagi.",
    entryInvoiced:
      "Jam ini sudah ditagih di faktur {{invoice}}. Batalkan faktur itu untuk mengubahnya.",
    noPartner: "Tentukan pelanggan di proyek dulu.",
    notBillable: "Proyek ini tidak ditagih.",
    fixedPriceUseMilestone: "Ini proyek harga tetap. Tagih termin, bukan jam.",
    milestoneNeedsFixedPrice:
      "Termin hanya untuk proyek harga tetap. Tagih jam yang dicatat saja.",
    milestoneRequired: "Isi termin dan nilainya.",
    nothingToInvoice: "Tidak ada lagi jam yang bisa ditagih.",
    selectionNotBillable:
      "Sebagian jam yang dipilih sudah ditagih, tidak ditagih, atau dari proyek lain.",
    noRate: "Tentukan tarif per jam di proyek atau di catatan jam dulu.",
    alreadyInvoiced:
      "Ada orang lain yang menagih sebagian jam ini di saat bersamaan. Draf Anda dibatalkan. Muat ulang lalu coba lagi.",
  },
  projectCreate: {
    title: "Proyek baru",
    titleShort: "Proyek baru",
    description: "Beri nama proyekmu dan isi tanggal selesai kalau sudah tahu.",
    success: {
      title: "Proyek dibuat",
      description: "Sekarang kamu bisa menambahkan tugas untuk proyek ini.",
    },
  },
  projectList: {
    title: "Proyek",
    titleShort: "Proyek",
    description:
      "Semua proyek beserta pelanggan, manajer, jam dibanding anggaran, dan nilai yang belum ditagih.",
    success: {
      title: "Proyek dimuat",
      description: "Daftar proyek sudah terbaru.",
    },
  },
  projectGet: {
    title: "Proyek",
    titleShort: "Proyek",
    description:
      "Satu proyek: tugas terbuka, jam dibanding anggaran, sisa yang belum ditagih dan, untuk pemilik, admin dan akuntan, marginnya.",
    success: {
      title: "Proyek dimuat",
      description: "Proyek sudah terbaru.",
    },
  },
  projectUpdate: {
    title: "Edit proyek",
    titleShort: "Edit proyek",
    description: "Ubah pelanggan, manajer, penagihan, anggaran atau tanggal.",
    success: {
      title: "Proyek disimpan",
      description: "Perubahan sudah disimpan.",
    },
  },
  projectArchive: {
    title: "Tutup proyek",
    titleShort: "Tutup proyek",
    description:
      "Tandai proyek selesai atau dibatalkan. Jam yang belum ditagih harus ditagih dulu.",
    success: {
      title: "Proyek ditutup",
      description: "Jam tidak bisa lagi dicatat di proyek ini.",
    },
    widget: {
      consequence:
        "Tidak ada yang bisa mencatat jam di proyek yang ditutup. Anda bisa membukanya kembali dengan mengubah statusnya.",
    },
  },
  projectInvoice: {
    title: "Buat draf faktur",
    titleShort: "Draf faktur",
    description:
      "Siapkan satu draf untuk pelanggan dari jam proyek atau termin harga tetap.",
    success: {
      title: "Draf faktur dibuat",
      description:
        "Draf sudah disimpan. Buka untuk memeriksa jumlah dan rincian faktur. Jamnya dicadangkan sampai faktur diterbitkan atau dibatalkan.",
    },
    widget: {
      openDraft: "Buka draf",
      eligibleHours: "Jam yang dapat dimasukkan ke draf ini",
      sample:
        "Menampilkan {{entries}} catatan pertama. Total mencakup semua catatan yang dapat ditagih.",
      previewError:
        "Jam tidak dapat dimuat. Buka ulang formulir ini untuk mencoba lagi.",
      invalidPeriod:
        "Tanggal akhir harus sama dengan atau setelah tanggal mulai.",
      hoursHint:
        "Hanya jam yang masih dapat ditagih yang dimasukkan. Kosongkan tanggal untuk menghapus batas tersebut.",
      milestoneHint:
        "Membuat draf faktur dengan satu baris untuk termin. Jam yang dicatat tetap seperti semula.",
    },
  },
  taskComment: {
    title: "Komentari tugas",
    titleShort: "Komentar",
    description:
      "Menambahkan komentar ke riwayat tugas. Pilih tahap untuk memindahkan tugas sekaligus.",
    success: {
      title: "Komentar terkirim",
      description: "Komentar ada di riwayat tugas.",
    },
  },
  taskCreate: {
    title: "Tugas baru",
    titleShort: "Tugas baru",
    description: "Tambahkan tugas ke proyek.",
    success: {
      title: "Tugas dibuat",
      description:
        "Buka tugas yang tersimpan atau tambahkan tugas berikutnya dari daftar.",
    },
  },
  taskList: {
    title: "Tugas",
    titleShort: "Tugas",
    description:
      "Tugas per tahap di papan, di kalender menurut tenggat, atau hanya milik Anda.",
    success: {
      title: "Tugas dimuat",
      description: "Daftar tugas sudah terbaru.",
    },
  },
  taskGet: {
    title: "Tugas",
    titleShort: "Tugas",
    description:
      "Satu tugas dengan penanggung jawab, tenggat, jam dan subtugasnya.",
    success: {
      title: "Tugas dimuat",
      description: "Tugas sudah terbaru.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Gunakan waktu pembaruan terakhir tugas agar perubahan berdasarkan versi lama ditolak.",
    title: "Edit tugas",
    titleShort: "Edit tugas",
    description:
      "Ubah judul, penanggung jawab, tenggat atau jam yang direncanakan.",
    success: {
      title: "Tugas disimpan",
      description: "Perubahan sudah disimpan.",
    },
  },
  taskMove: {
    title: "Pindahkan tugas",
    titleShort: "Pindahkan",
    description:
      "Pindahkan tugas ke tahap lain di papan. Selesai mencatat kapan tugas rampung.",
    success: {
      title: "Tugas dipindahkan",
      description: "Papan sudah diperbarui.",
    },
  },
  timesheetCreate: {
    title: "Catat waktu",
    titleShort: "Catat waktu",
    description: "Catat jam kerja di sebuah proyek.",
    success: {
      title: "Jam dicatat",
      description: "Jam ini dihitung ke anggaran dan penagihan proyek.",
    },
  },
  timesheetList: {
    title: "Timesheet",
    titleShort: "Timesheet",
    description:
      "Jam tercatat per proyek dan karyawan: minggu ini, milik Anda, atau yang belum ditagih.",
    success: {
      title: "Jam dimuat",
      description: "Timesheet sudah terbaru.",
    },
  },
  timesheetUpdate: {
    title: "Koreksi jam",
    titleShort: "Koreksi jam",
    description:
      "Perbaiki tanggal, jam atau deskripsi. Jam yang sudah ditagih terkunci.",
    success: {
      title: "Jam dikoreksi",
      description: "Perubahan sudah disimpan.",
    },
  },
  timesheetDelete: {
    title: "Hapus jam",
    titleShort: "Hapus jam",
    description:
      "Hapus jam yang salah dicatat. Jam yang sudah ditagih terkunci.",
    success: {
      title: "Jam dihapus",
      description: "Jam ini tidak lagi dihitung di proyek.",
    },
    widget: {
      consequence: "Jam ini akan dihapus permanen.",
    },
  },
  workingTime: {
    breakShort:
      "Istirahat {{taken}} menit. Kerja lebih dari {{over}} jam memerlukan {{required}} menit.",
    dayLong: "{{worked}} jam kerja, lebih dari {{max}} jam sehari.",
    restShort:
      "Jeda {{rested}} jam sejak hari sebelumnya, kurang dari {{required}} jam.",
  },
  widget: {
    timesColumn: "Jam",
    times: "{{start}}–{{end}}, istirahat {{minutes}} menit",
    overdueProjects: "Proyek lewat tenggat",
    projectDeadline: "Mengikuti tenggat proyek",
    overdueWork: "Tugas lewat tenggat",
    minutesLabel: "Menit",
    minutesHelp: "Masukkan jumlah menit yang kamu kerjakan, misalnya 45.",
    minutes: "{{minutes}} menit",
    useHours: "Masukkan dalam jam",
    useMinutes: "Masukkan dalam menit",
    finishTask: "Tandai selesai",
    taskFinished: "Tugas “{{title}}” sudah selesai.",
    taskAdded:
      "“{{title}}” sudah ditambahkan. Kamu bisa memasukkan tugas berikutnya.",
    timeSaved:
      "Waktumu sudah tersimpan. Kamu bisa kembali ke tugas atau melihat catatan waktumu.",
    back: "Kembali",
    save: "Simpan",
    edit: "Edit",
    delete: "Hapus",
    move: "Pindahkan",
    retry: "Coba lagi",
    loading: "Memuat",
    count: "{{shown}} dari {{total}}",
    hours: "{{hours}} jam",
    hoursOfBudget: "{{logged}} dari {{budget}}",
    amountForHours: "{{amount}} untuk {{hours}}",
    openOfTotal: "{{open}} dari {{total}}",
    hoursInEntries: "{{hours}} dalam {{entries}} catatan",
    totalHoursIn: "{{hours}} dalam {{entries}} catatan",
    loggedOn: "{{hours}} pada {{date}}",
    billedOn: "Ditagih di faktur {{invoice}}",
    costUnknown: "{{hours}} tanpa biaya per jam pada data karyawan",
    movedTo: "Tugas sekarang ada di {{status}}.",
    moveTo: "Pindahkan ke {{status}}",
    newProject: "Proyek baru",
    newTask: "Tugas baru",
    logTime: "Catat waktu",
    createInvoice: "Buat draf faktur",
    preparePeriodDraft: "Draf untuk periode ini",
    inInvoiceDraft: "Dalam draf faktur",
    includedAmount: "Dalam draf dan faktur",
    includedHours: "Jam dalam draf atau faktur",
    closeProject: "Tutup proyek",
    cancelTask: "Batalkan tugas",
    reopen: "Buka kembali",
    openProject: "Buka proyek",
    openTask: "Buka tugas",
    openTasks: "Buka tugas",
    openTimesheets: "Buka timesheet",
    openInvoice: "Buka faktur",
    tasks: "Tugas",
    timesheets: "Timesheet",
    subtasks: "Subtugas",
    noTask: "Pekerjaan umum",
    noInvoices: "Belum ada faktur.",
    myProjects: "Proyek saya",
    myTasks: "Tugas saya",
    myTime: "Waktu saya",
    weekGrid: "Tabel mingguan",
    employeeAndProject: "Karyawan dan proyek",
    sectionProject: "Proyek",
    sectionBilling: "Penagihan",
    notInvoicedYet: "{{amount}} belum ditagihkan, jadi belum dihitung di sini.",
    moreTaskActions: "Tindakan lain",
    sectionMore: "Detail lainnya",
    sectionPlanning: "Perencanaan",
    sectionInvoices: "Faktur",
    sectionInvoice: "Faktur",
    sectionTask: "Tugas",
    sectionTime: "Waktu",
    postComment: "Kirim komentar",
    quickAdd: "Tambah tugas",
    quickAddPlaceholder: "Nama tugas",
    quickAddHint:
      "Kata dengan # menjadi tag. Tugas masuk ke proyek dan tahap yang difilter, kalau tidak ke Akan dikerjakan.",
    addSubtask: "Tambah subtugas",
    agentAuthor: "{{name}} (agen)",
    someone: "Seseorang",
    activityComment: "{{author}} berkomentar",
    activityStatus: "{{author}} memindahkannya dari {{from}} ke {{to}}",
    activityUpdated: "{{author}} mengubah: {{fields}}",
    activityCreated: "{{author}} membuat tugas ini",
    activityLog: "Riwayat",
    noActivity: "Belum ada aktivitas.",
    commentPlaceholder:
      "Tulis komentar. Markdown bisa dipakai, Ctrl+Enter mengirim.",
    sectionHistory: "Riwayat",
    noValue: "Belum diisi",
    emptyProjects: "Belum ada proyek",
    emptyProjectsHint:
      "Buat proyek untuk pelanggan agar bisa merencanakan tugas dan mencatat jam.",
    emptyTasks: "Tidak ada tugas di sini",
    emptyTasksHint:
      "Beri nama tugas pertamamu. Kamu bisa menetapkan tenggat tersendiri di rincian tambahan.",
    emptyTimesheets: "Belum ada jam yang dicatat",
    emptyTimesheetsHint: "Catat waktu di sebuah proyek, atau ubah periodenya.",
  },
};
