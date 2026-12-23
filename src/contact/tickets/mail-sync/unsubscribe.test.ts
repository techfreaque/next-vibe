import { describe, expect, it } from "vitest";

import { isInboundUnsubscribeRequest } from "./unsubscribe";

describe("isInboundUnsubscribeRequest", () => {
  it("matches explicit short unsubscribe replies", () => {
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: You're in. unbottled.ai is ready for you",
        body: "Unsubscribe",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: New models on unbottled.ai",
        body: "Please unsubscribe me from this mailing list.",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Welcome",
        body: "Unsubscribe\n\nSent from my iPhone",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Newsletter",
        body: "Opt out, thanks",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Newsletter",
        body: "Stop emailing me please",
      }),
    ).toBe(true);
  });

  it("matches multilingual opt-outs and subject-only mailto unsubscribes", () => {
    expect(
      isInboundUnsubscribeRequest({
        subject: "AW: Neuigkeiten",
        body: "Bitte abmelden",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Bienvenue",
        body: "Me désabonner merci",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Bienvenido",
        body: "Cancelar suscripción",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Witamy",
        body: "Wypisz mnie",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "unsubscribe",
        body: "",
      }),
    ).toBe(true);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Abmelden",
        body: "",
      }),
    ).toBe(true);
  });

  it("does not swallow billing, support, question or long inquiries", () => {
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Your subscription",
        body: "Please unsubscribe me from my Pro plan, I was charged twice.",
      }),
    ).toBe(false);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Welcome",
        body: "How do I unsubscribe?",
      }),
    ).toBe(false);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Welcome",
        body: "Unsubscribe from my account and refund my payment please.",
      }),
    ).toBe(false);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Help",
        body: "Hi, I clicked the unsubscribe link in the footer and got an error page. Can you look into why it is broken on mobile?",
      }),
    ).toBe(false);
    expect(
      isInboundUnsubscribeRequest({
        subject: "Re: Welcome",
        body: "Thanks for the invite, I love the platform!",
      }),
    ).toBe(false);
  });
});
