import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";

import { scopedTranslation as industriesTranslation } from "../../industries/i18n";
import type { Field } from "../fields";
import {
  officeContracts,
  officeNews,
  openJobs,
  townHallAbsences,
  townHallBills,
} from "../sample-data";
import { appSamples } from "./app-samples";
import { scopedTranslation as samplesTranslation } from "./i18n";

/** Everything one invented company has in its books. */
export function companySamples(
  field: Field,
  locale: CountryLanguage,
  /** Shows shorter lists, where the place is short. */
  rows?: number,
): AppSamples {
  const { t: samplesT } = samplesTranslation.scopedT(locale);
  const all = appSamples(samplesT, locale, undefined, rows);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  switch (field) {
    case "townHall":
      return {
        ...all,
        projects: openJobs(industriesT, samplesT, field),
        bills: townHallBills(samplesT, all.bills),
        timeOff: all.timeOff && townHallAbsences(samplesT, all.timeOff),
      };
    case "security":
      return { ...all, projects: openJobs(industriesT, samplesT, field) };
    case "office": {
      // The messages name contracts a short list leaves out.
      const contracts = officeContracts(
        industriesT,
        appSamples(samplesT, locale).contracts,
      );
      return {
        ...all,
        contracts,
        notifications: officeNews(
          industriesT,
          locale,
          contracts.contracts,
          all.notifications,
        ),
      };
    }
    // The trade is the company of all other samples.
    default:
      return all;
  }
}
