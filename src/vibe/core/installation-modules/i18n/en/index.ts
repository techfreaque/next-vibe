export const translations = {
  title: "Modules",
  change: "Change module",
  description: "Choose which modules are available on this installation.",
  loading: "Loading modules…",
  enabled: "On",
  disabled: "Off",
  locked: "All modules are available on this installation.",
  requiredBy: "Used by {{names}}",
  requires: "Requires {{names}}",
  background:
    "Payments, automatic bookkeeping and essential tasks keep running when modules are off.",
  changeOn: "Turning this on also turns on {{names}}.",
  changeOff: "Turning this off also turns off {{names}}.",
  apply: "Apply change",
  cancel: "Cancel",
  reviewFirst: "Review the affected modules and confirm the change.",
  changed: "The module settings changed. Review them and try again.",
  unavailable: "Module settings are unavailable.",
  denied:
    "The module {{module}} is switched off. An admin can switch it on under Settings > Modules.",
  signInRequired: "Sign in to use this.",
  preview: "Preview change",
  back: "Back",
  continue: "Continue",
  skip: "Skip for now",
  retry: "Retry",
  modules: {
    website: {
      name: "Website",
      description:
        "The public pages, sign-up and use without an account. Off: every address leads to sign-in, and you create the users.",
    },
    creditSales: {
      name: "Selling credits",
      description:
        "People see prices and plans and buy credits. Off: everybody works within the limits you set and asks you for more.",
    },
    invoicing: {
      name: "Customers and invoices",
      description: "Recurring billing and payment reminders continue.",
    },
    purchasing: {
      name: "Purchasing and expenses",
      description: "Track purchases, supplier bills and expenses.",
    },
    accounting: {
      name: "Accounting and tax",
      description: "Keep books and prepare tax returns.",
    },
    bank: {
      name: "Bank",
      description: "Import and reconcile bank transactions.",
    },
    stock: {
      name: "Stock and products",
      description: "Manage products and track stock.",
    },
    pointOfSale: {
      name: "Point of sale",
      description: "Take payments and record counter sales.",
    },
    projects: {
      name: "Projects",
      description: "Plan projects and track time.",
    },
    people: {
      name: "Employees",
      description: "Manage staff, time off and schedules.",
    },
    assets: {
      name: "Assets",
      description: "Track assets and depreciation.",
    },
    sales: {
      name: "Sales and contracts",
      description: "Track sales leads and contracts.",
    },
    marketing: {
      name: "Leads and referrals",
      description: "Follow up with leads and run your referral programme.",
    },
    newsletter: {
      name: "Newsletter",
      description: "Newsletters and mail series, with sign-up and unsubscribe.",
    },
    support: {
      name: "Support and mail",
      description: "Handle support tickets and shared mail.",
    },
    documents: {
      name: "Documents",
      description: "Store and find business files.",
    },
    ai: {
      name: "AI chat",
      description: "Chat with AI and create media.",
    },
    reports: {
      name: "Reports",
      description: "Review budgets and business performance.",
    },
    browser: {
      name: "Browser control",
      description:
        "The AI opens pages in a real browser, clicks and fills in forms.",
      danger:
        "It acts with every login saved in that browser. Only administrators can use it.",
    },
    desktop: {
      name: "Desktop control",
      description:
        "The AI sees the screen of this computer and uses its mouse and keyboard.",
      danger:
        "It can open, read and change everything on this computer, and needs one with a screen. Only administrators can use it.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Orders and instances of Vibewerk Cloud. Only on the Vibewerk site.",
    },
  },
};
