export const translations = {
  figureNames: {
    experimentPrimary: "Experiment result by variant",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "All experiments",
      modelStarterV1: "Model starter prompts (v1)",
      pricingGuestSignupV1: "Pricing guest card (v1)",
      lowCreditPackNudgeV1: "Low-credit pack nudge (v1)",
      guestCreditWallV1: "Guest credit wall help (v1)",
    },
    gateStatus: {
      underpowered: "Insufficient sample",
      instrumentationAlert: "Instrumentation alert",
      winner: "Winner",
      retire: "Retire",
      keepRunning: "Keep running",
    },
  },
  get: {
    title: "Growth experiments",
    titleShort: "Experiments",
    description:
      "Daily and cumulative readout for active growth experiments: human exposures, CTA clicks, mature outcomes, sample-ratio checks, and 95% lift intervals.",
    fields: {
      experiment: {
        label: "Experiment",
        description: "View all experiments or select one.",
      },
      startedAt: {
        label: "Report start (UTC)",
        description: "Enter a UTC date and time in ISO 8601 format.",
      },
    },
    response: {
      startedAt: "Launch time (UTC)",
      queriedAt: "Queried at (UTC)",
      experiments: "Experiment summaries",
      daily: "Daily UTC rollup",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Sign in as an admin to view experiment metrics.",
      },
      validation: {
        title: "Invalid parameters",
        description:
          "Enter a valid ISO 8601 date and time, for example 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Report failed",
        description: "Could not compute the growth experiments report.",
      },
      unknown: {
        title: "Unknown error",
        description: "Unexpected error while loading experiment results.",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      forbidden: {
        title: "Forbidden",
        description: "Admin access is required.",
      },
      notFound: {
        title: "Not found",
        description: "No experiment data matched the query.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Apply or discard filter changes.",
      },
      conflict: {
        title: "Conflict",
        description: "Experiment data changed. Refresh the report.",
      },
    },
    success: {
      title: "Experiments loaded",
      description: "Growth experiment metrics computed.",
    },
  },
  widget: {
    loading: "Loading experiment metrics...",
    dailyTitle: "Daily UTC breakdown",
    colExperiment: "Experiment",
    colArm: "Arm",
    colDay: "UTC day",
    colCrossovers: "Crossovers",
    colModelUse24h: "Model use 24h",
    colChat24h: "First chat 24h",
    colPackRefunds: "Pack refunds",
    metric: "Metric",
    sampleSize: "Eligible sample",
    gate: "Result assessment",
    liftLabel: "Treatment minus control",
    intervalLabel: "95% confidence interval",
    noInterval: "Insufficient data",
    unavailable: "Unavailable",
    armDetails: "Group details",
    srmLabel: "Human traffic split (p-value)",
    dailySignups: "Signups within 7 days observed",
    dailyPackBuyers: "Pack buyers observed",
    colRaw: "All exposures",
    colHuman: "Human exposures",
    colClicks: "Button clicks",
    colMature24h: "Full 24h follow-up",
    colMature7d: "Full 7-day follow-up",
    colSignups7d: "Signups (full 7 days / observed)",
    colPackBuyers: "Pack buyers (full 7 days / observed)",
    colPaidObs: "Paying users observed",
    colPackNetUsd: "Net pack revenue (USD)",
    empty: "No daily exposures in this period.",
    intervalRange: "{{low}} to {{high}}",
    percentagePoints: "{{value}} pp",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Control",
      treatment: "Treatment",
    },
    lifecycle: {
      active: "Active",
      ended: "Completed",
      pending_approval: "Awaiting approval",
    },
    primaryMetric: {
      usedModel24h: "Model use within 24h",
      signedUp7d: "Signup within 7 days",
      netPackRevenue7dUsd: "7-day net pack revenue per participant (USD)",
    },
  },
};
