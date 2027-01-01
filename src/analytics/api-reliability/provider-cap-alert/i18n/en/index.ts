export const translations = {
  cases: {
    empty: {
      subject: "{{provider}} refuses our requests: no credits left",
      summary:
        "{{provider}} refuses our requests because our credits there are used up. We cannot read this balance ourselves.",
    },
    outage: {
      subject: "{{model}} does not answer through {{provider}}",
      summary:
        "{{count}} requests failed in {{hours}}, and not one got through. {{others}}",
    },
    near: {
      subject: "{{provider}}: {{percent}} of the daily limit used",
      summary:
        "{{spent}} of {{cap}} are spent today. At the limit, {{provider}} refuses every request until midnight UTC.",
    },
    cap: {
      subject: "{{provider}} stops at its daily limit",
      summary:
        "{{provider}} refuses our requests until midnight UTC, because the daily limit of our key is reached. Spent today: {{spent}}.",
    },
  },
  others: {
    some: "Other providers have it too: {{names}}.",
    none: "No other provider has it, so nobody can use it.",
  },
  cause: {
    empty:
      "{{provider}} itself says that our credits do not cover the request.",
    concurrency:
      "{{provider}} accepts no more requests at the same time (429).",
    context: "The requests are longer than {{provider}} accepts (400).",
    worker: "{{provider}} has no free machine for it (546).",
    stream: "{{provider}} breaks off its answers.",
    http: "{{provider}} answers with error {{status}}.",
    cap: "The limit is set in our account at {{provider}}, not in our app.",
  },
  ifNothing: {
    empty: "Models that only {{provider}} has keep failing.",
    some: "Every request first loses time at {{provider}}.",
    none: "Everyone who picks {{model}} gets an error.",
    cap: "Models that only {{provider}} has fail until midnight UTC.",
  },
  steps: {
    topUp: {
      title: "Top up {{provider}}",
      effect: "The models answer again a few minutes after the payment.",
    },
    errors: {
      title: "Read the error messages",
      effect: "Shows the errors of this model. Changes nothing.",
      link: "Open the errors",
    },
    provider: {
      title: "Check our account at {{provider}}",
      effect: "Look for an outage, a limit or a new model name.",
      link: "Open {{provider}}",
    },
    off: {
      title: "Take the model off {{provider}}",
      effect: "Switch this route off in the model list and release it.",
      undo: "Switch the route on again.",
    },
    raise: {
      title: "Raise or remove the daily limit",
      effect:
        "Set it in our account at {{provider}}. The models answer again at once.",
    },
  },
  figures: {
    failed: "Failed requests",
    spent: "Spent today",
    cap: "Daily limit",
    route: "Route",
  },
  over: {
    empty:
      "{{provider}} has refused no request for lack of credits in {{hours}}.",
    unused:
      "Nothing went through {{provider}} to {{model}} in {{hours}}, so nobody knows whether it answers again.",
    subject: "Solved: {{subject}}",
    outage: "{{model}} answers again through {{provider}}.",
    cap: "The limit counts from zero again since midnight UTC.",
  },
};
