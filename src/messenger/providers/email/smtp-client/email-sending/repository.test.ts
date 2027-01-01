import { expect, it, spyOn } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTransport } from "nodemailer";
import { createElement } from "react";

import { EmailSendingRepository } from "./repository";

it("validates the recipient before transport and records one structured permanent rejection", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const transport = createTransport({ host: "smtp.fixture.test" });
  const reply = "550 5.1.1 <fixture@sample.example> Recipient address rejected";
  const sendMail = spyOn(transport, "sendMail").mockImplementationOnce(
    async () =>
      Promise.reject(
        Object.assign(new Error(reply), {
          response: reply,
          responseCode: 550,
          command: "RCPT TO",
        }),
      ),
  );
  const data = {
    toName: "Fixture",
    subject: "private-fixture-subject",
    templateId: "fixture",
    locale: "en-US",
    jsx: createElement("p", null, "Test email"),
    accountOverride: {
      name: "test",
      fromName: null,
      fromEmail: "sender@example.test",
      transport,
    },
  } satisfies Omit<
    Parameters<typeof EmailSendingRepository.sendEmail>[0],
    "toEmail"
  >;
  try {
    expect(
      await EmailSendingRepository.sendEmail(
        { ...data, toEmail: "invalid-address" },
        logger,
        "en-US",
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(sendMail).not.toHaveBeenCalled();
    error.mockClear();
    const result = await EmailSendingRepository.sendEmail(
      { ...data, toEmail: "fixture@sample.example" },
      logger,
      "en-US",
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EMAIL_ERROR,
    });
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "[SMTP] Recipient mailbox does not exist",
      expect.objectContaining({
        smtpStatus: 550,
        enhancedStatus: "5.1.1",
        command: "RCPT TO",
      }),
    );
    expect(JSON.stringify({ result, logs: error.mock.calls })).not.toMatch(
      /fixture@sample\.example|private-fixture-subject/,
    );
  } finally {
    sendMail.mockRestore();
    error.mockRestore();
    transport.close();
  }
});

it("validates the CC address and submits one email with both recipients", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const transport = createTransport({ host: "smtp.fixture.test" });
  const sendMail = spyOn(transport, "sendMail").mockImplementationOnce(
    async () => ({
      messageId: "fixture-message-id",
      accepted: ["ops@example.test", "bot@example.test"],
      rejected: [],
      pending: [],
      response: "250 OK",
      envelope: {
        from: "sender@example.test",
        to: ["ops@example.test", "bot@example.test"],
      },
      envelopeTime: 0,
      messageTime: 0,
      messageSize: 0,
    }),
  );
  const data = {
    toEmail: "ops@example.test",
    toName: "",
    subject: "Quota alert fixture",
    templateId: "fixture",
    locale: "en-US",
    jsx: createElement("p", null, "Test email"),
    accountOverride: {
      name: "test",
      fromName: null,
      fromEmail: "sender@example.test",
      transport,
    },
  } satisfies Parameters<typeof EmailSendingRepository.sendEmail>[0];

  try {
    expect(
      await EmailSendingRepository.sendEmail(
        { ...data, ccEmail: "not-an-address" },
        logger,
        "en-US",
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(sendMail).toHaveBeenCalledTimes(0);

    expect(
      await EmailSendingRepository.sendEmail(
        { ...data, ccEmail: "bot@example.test" },
        logger,
        "en-US",
      ),
    ).toMatchObject({ success: true });
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail.mock.calls[0]?.[0]).toMatchObject({
      to: "ops@example.test",
      cc: "bot@example.test",
    });
  } finally {
    sendMail.mockRestore();
    transport.close();
  }
});

it.each([
  {
    reply:
      "450 4.4.1 <fixture@sample.example>: Recipient address rejected: held until the new route is live",
    responseCode: 450,
    errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
    logged: "[SMTP] Temporary rejection, mail deferred",
  },
  {
    reply: "554 5.7.1 <fixture@sample.example>: Relay access denied",
    responseCode: 554,
    errorType: ErrorResponseTypes.EMAIL_ERROR,
    logged: "Critical error in email sending",
  },
  {
    reply: '451 4.7.1 Ratelimit "mailcow" exceeded',
    responseCode: 451,
    errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
    logged: "[SMTP] Temporary rejection, mail deferred",
  },
])(
  "a $responseCode reply is one error row: 4xx defers the mail, 5xx fails it (prod 2026-12-19 15:28, 5 rows for one signup code)",
  async ({ reply, responseCode, errorType, logged }) => {
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const transport = createTransport({ host: "smtp.fixture.test" });
    const sendMail = spyOn(transport, "sendMail").mockImplementation(
      async () =>
        Promise.reject(
          Object.assign(new Error(reply), {
            response: reply,
            responseCode,
            command: "RCPT TO",
          }),
        ),
    );
    try {
      const result = await EmailSendingRepository.sendEmail(
        {
          toEmail: `defer-${String(responseCode)}-${crypto.randomUUID()}@sample.example`,
          toName: "Fixture",
          subject: "private-fixture-subject",
    templateId: "fixture",
          locale: "en-US",
          jsx: createElement("p", null, "Test email"),
          accountOverride: {
            name: "test",
            fromName: null,
            fromEmail: "sender@example.test",
            transport,
          },
        },
        logger,
        "en-US",
      );
      expect(result).toMatchObject({ success: false, errorType });
      expect(sendMail).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0]?.[0]).toBe(logged);
    } finally {
      sendMail.mockRestore();
      error.mockRestore();
      transport.close();
    }
  },
);
