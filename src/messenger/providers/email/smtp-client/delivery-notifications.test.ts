import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";
import { createInterface } from "node:readline";

import { expect, test } from "bun:test";
import { createTransport } from "nodemailer";

import { CampaignType } from "../../../accounts/enum";
import { SmtpRepository } from "./repository";

test("platform SMTP requests only failure and delay notifications on the wire", async () => {
  const commands: string[] = [];
  const server = createServer((socket) => {
    socket.write("220 test.example.invalid ESMTP\r\n");
    createInterface({ input: socket }).on("line", (line) => {
      commands.push(line);
      if (line.startsWith("EHLO ")) {
        socket.write("250-test.example.invalid\r\n250 DSN\r\n");
      } else if (line.startsWith("MAIL FROM:")) {
        socket.write("250 Sender accepted\r\n");
      } else {
        socket.end("550 Test recipient rejected\r\n");
      }
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  const transport = createTransport({
    host: "127.0.0.1",
    port: address.port,
    socketTimeout: 2000,
  });
  try {
    const options = SmtpRepository.buildMailOptions(
      {
        to: "recipient@example.invalid",
        subject: "Delivery notification test",
        html: "<p>Test</p>",
        senderName: "Platform",
        selectionCriteria: {
          campaignType: CampaignType.SYSTEM,
          emailJourneyVariant: null,
          emailCampaignStage: null,
          country: "DE",
          language: "de",
        },
      },
      { fromEmail: "sender@example.invalid", fromName: null },
    );
    await expect(transport.sendMail(options)).rejects.toThrow(
      "Test recipient rejected",
    );
    expect(commands.find((line) => line.startsWith("MAIL FROM:"))).toMatch(
      /^MAIL FROM:<sender@example\.invalid> RET=HDRS ENVID=delivery-[\da-f-]+@example\.invalid~[\da-f]{32}$/u,
    );
    expect(commands.find((line) => line.startsWith("RCPT TO:"))).toBe(
      "RCPT TO:<recipient@example.invalid> NOTIFY=FAILURE,DELAY",
    );
  } finally {
    transport.close();
    server.close();
    await once(server, "close");
  }
});
