/**
 * Pre-call context-window refusals: the prompt cannot fit the chosen model,
 * so nothing was sent to it and nothing was charged.
 */
export const translations = {
  switchModel:
    "Your message plus room for the answer needs about {{needed}} tokens. {{model}} reads at most {{window}}, so it was not sent and you were not charged. {{models}} can read all of it: switch to one of them and send again, or shorten the message.",
  splitText:
    "This message is about {{needed}} tokens. The largest model you can use reads {{maxWindow}}, so it was not sent and you were not charged. Split the text into smaller parts and send them one at a time.",
  removeAttachment:
    "This message and its attachments come to about {{needed}} tokens. The largest model you can use reads {{maxWindow}}, so it was not sent and you were not charged. Remove the attachment or send only the part you need.",
  switchModelFile:
    "{{file}} alone is about {{fileTokens}} tokens ({{fileChars}} characters). {{model}} reads at most {{window}}, so your message was not sent and you were not charged. {{models}} can read all of it: switch to one of them and send again, or attach only the part you need.",
  removeAttachmentFile:
    "{{file}} alone is about {{fileTokens}} tokens ({{fileChars}} characters). The largest model you can use reads {{maxWindow}}, so your message was not sent and you were not charged. Attach only the part you need, for example one chapter, one sheet or a range of rows.",
};
