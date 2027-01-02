import list from "@/documents/attachment/list/definition";

import { found, sampleAnswer } from "./answer";

export const documentAnswers = [
  sampleAnswer(list.GET, ({ records: { documents } }, { data }) => {
    const attachments = documents.attachments.filter(
      (row) =>
        found(data.search, row.filename, row.recordLabel, row.note) &&
        (!data.recordType || row.recordType === data.recordType) &&
        (!data.recordId || row.recordId === data.recordId),
    );
    return { ...documents, total: attachments.length, attachments };
  }),
];
