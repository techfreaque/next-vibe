import "server-only";

import type { EndpointLogger } from "../../logger/types";
import {
  ACCOUNT_COLLECTION_CHANGED,
  accountCollectionChannel,
} from "./account-collection";
import { publishWsEvent } from "./emitter";

/** Call after a write commits, with the owner of the affected read scope. */
export function publishAccountCollectionChange(
  accountId: string,
  collection: string,
  logger: EndpointLogger,
): void {
  publishWsEvent(
    {
      channel: accountCollectionChannel(accountId, collection),
      event: ACCOUNT_COLLECTION_CHANGED,
      data: {
        endpointPath: [],
        endpointMethod: "GET",
        eventName: ACCOUNT_COLLECTION_CHANGED,
        responseData: {},
        requestData: {},
        urlPathParams: {},
        payload: {},
      },
    },
    logger,
  );
}
