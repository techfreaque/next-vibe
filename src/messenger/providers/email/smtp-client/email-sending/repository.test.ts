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
