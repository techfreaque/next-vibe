import "server-only";

import type { EndpointLogger } from "../../logger/types";
import {
  ACCOUNT_COLLECTION_CHANGED,
  accountCollectionChannel,
  leadCollectionChannel,
  type LeadCollectionValue,
  sharedCollectionChannel,
  type SharedCollectionValue,
} from "./account-collection";
import { publishWsEvent } from "./emitter";

/** Call after a write commits, with the owner of the affected read scope. */
export function publishAccountCollectionChange(
  accountId: string,
  collection: string,
  logger: EndpointLogger,
): void {
  publishCollectionChange(
    accountCollectionChannel(accountId, collection),
    logger,
  );
}

export function publishSharedCollectionChange(
  collection: SharedCollectionValue,
  logger: EndpointLogger,
): void {
  publishCollectionChange(sharedCollectionChannel(collection), logger);
}

export function publishLeadCollectionChange(
  leadId: string,
  collection: LeadCollectionValue,
  logger: EndpointLogger,
): void {
  publishCollectionChange(leadCollectionChannel(leadId, collection), logger);
}

export function publishCollectionChange(
  channel: string,
  logger: EndpointLogger,
): void {
  publishWsEvent(
    {
      channel,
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
