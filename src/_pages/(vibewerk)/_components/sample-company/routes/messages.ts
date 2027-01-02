import list from "@/notifications/list/definition";
import read from "@/notifications/read/definition";

import { found, sampleAnswer } from "./answer";

export const messageAnswers = [
  sampleAnswer(list.GET, ({ records }, { data }) => {
    const notifications = records.notifications.notifications.filter(
      (row) =>
        found(data.search, row.title, row.body) &&
        (!data.status || row.read === (data.status === "read")),
    );
    return {
      ...records.notifications,
      notifications,
      paginationInfo: { totalCount: notifications.length, pageCount: 1 },
    };
  }),

  sampleAnswer(read.POST, ({ records, change }, { data }) => {
    const { notifications } = records.notifications;
    const isMeant = (row: (typeof notifications)[number]): boolean =>
      !row.read && (data.all === true || row.id === data.id);
    const updatedCount = notifications.filter(isMeant).length;
    change({
      notifications: {
        ...records.notifications,
        notifications: notifications.map((row) =>
          isMeant(row) ? { ...row, read: true } : row,
        ),
        unreadCount: records.notifications.unreadCount - updatedCount,
      },
    });
    return { updatedCount };
  }),
];
