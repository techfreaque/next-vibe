import type { Metadata } from "next";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Strong } from "next-vibe/ui/components/strong";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { contactClientRepository } from "@/contact/repository-client";
import { configScopedTranslation } from "@/env/i18n";

import {
  LegalCard,
  LegalDocument,
  LegalH3,
  LegalList,
  LegalP,
  showBindingNotice,
} from "../_shared/legal";
import { PrintButton } from "../_shared/print-button";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");

  return metadataGenerator(locale, {
    path: "story/dpa",
    title: t("meta.title", { appName }),
    description: t("meta.description", { appName }),
    image: `${envClient.NEXT_PUBLIC_APP_URL}/images/privacy-hero.jpg`,
    category: t("meta.category"),
    imageAlt: t("meta.imageAlt"),
    keywords: [t("meta.keywords", { appName })],
    additionalMetadata: {
      openGraph: {
        title: t("meta.title", { appName }),
        description: t("meta.description", { appName }),
        url: `${envClient.NEXT_PUBLIC_APP_URL}/${locale}/story/dpa`,
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: t("meta.title", { appName }),
        description: t("meta.description", { appName }),
      },
    },
  });
}

export interface DpaPageData {
  locale: CountryLanguage;
  supportEmail: string;
}

export async function tanstackLoader({ params }: Props): Promise<DpaPageData> {
  const { locale } = await params;
  const supportEmail = contactClientRepository.getSupportEmail(locale);
  return { locale, supportEmail };
}

const TOM_KEYS = [
  "location",
  "serverAccess",
  "network",
  "transport",
  "passwords",
  "appAccess",
  "separation",
  "minimisation",
  "availability",
  "backups",
  "certificates",
] as const;

export function TanstackPage({
  locale,
  supportEmail,
}: DpaPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const operator = configT("group.responsiblePerson.name");
  const address = configT("group.address.addressIn1Line");
  const linkClass =
    "font-medium text-primary underline-offset-4 hover:underline";
  const mailLink = (
    <ExternalLink href={`mailto:${supportEmail}`} className={linkClass}>
      {supportEmail}
    </ExternalLink>
  );

  return (
    <LegalDocument
      eyebrow={t("meta.category")}
      eyebrowIcon={FileText}
      title={t("title")}
      lastUpdated={t("lastUpdated")}
      tocLabel={t("onThisPage")}
      actions={
        <PrintButton label={t("printButton")} ariaLabel={t("printAriaLabel")} />
      }
      intro={
        <>
          {showBindingNotice(locale) && (
            <LegalP>{t("bindingVersionNotice")}</LegalP>
          )}
          <LegalCard>
            <Strong>{t("template.title")}</Strong>
            <P className="mt-2">{t("template.body", { appName })}</P>
            <P className="mt-2">
              {t("template.howTo")} {mailLink}
            </P>
          </LegalCard>
        </>
      }
      sections={[
        {
          id: "parties",
          title: t("sections.parties.title"),
          content: (
            <>
              <LegalP>{t("sections.parties.intro")}</LegalP>
              <LegalCard>
                <Strong>{t("sections.parties.controllerLabel")}</Strong>
                <P>{t("sections.parties.controllerValue")}</P>
              </LegalCard>
              <LegalCard>
                <Strong>{t("sections.parties.processorLabel")}</Strong>
                <P>
                  {operator}, {address}
                </P>
                <P>{t("sections.parties.processorService", { appName })}</P>
              </LegalCard>
            </>
          ),
        },
        {
          id: "subject",
          title: t("sections.subject.title"),
          content: (
            <>
              <LegalP>{t("sections.subject.matter", { appName })}</LegalP>
              <LegalP>{t("sections.subject.duration")}</LegalP>
            </>
          ),
        },
        {
          id: "scope",
          title: t("sections.scope.title"),
          content: (
            <>
              <LegalH3>{t("sections.scope.purposeTitle")}</LegalH3>
              <LegalList
                items={[
                  t("sections.scope.purpose.storage"),
                  t("sections.scope.purpose.ai"),
                  t("sections.scope.purpose.media"),
                  t("sections.scope.purpose.search"),
                  t("sections.scope.purpose.email"),
                ]}
              />
              <LegalH3>{t("sections.scope.dataTitle")}</LegalH3>
              <LegalList
                items={[
                  t("sections.scope.data.account"),
                  t("sections.scope.data.content"),
                  t("sections.scope.data.files"),
                  t("sections.scope.data.voice"),
                  t("sections.scope.data.usage"),
                  t("sections.scope.data.billing"),
                ]}
              />
              <LegalP>{t("sections.scope.specialCategories")}</LegalP>
              <LegalH3>{t("sections.scope.subjectsTitle")}</LegalH3>
              <LegalList
                items={[
                  t("sections.scope.subjects.users"),
                  t("sections.scope.subjects.mentioned"),
                ]}
              />
            </>
          ),
        },
        {
          id: "instructions",
          title: t("sections.instructions.title"),
          content: (
            <>
              <LegalP>{t("sections.instructions.documented")}</LegalP>
              <LegalP>{t("sections.instructions.unlawful")}</LegalP>
              <LegalP>{t("sections.instructions.noOwnUse")}</LegalP>
            </>
          ),
        },
        {
          id: "confidentiality",
          title: t("sections.confidentiality.title"),
          content: <LegalP>{t("sections.confidentiality.content")}</LegalP>,
        },
        {
          id: "security",
          title: t("sections.security.title"),
          content: (
            <>
              <LegalP>{t("sections.security.intro")}</LegalP>
              <LegalP>{t("sections.security.changes")}</LegalP>
            </>
          ),
        },
        {
          id: "subprocessors",
          title: t("sections.subprocessors.title"),
          content: (
            <>
              <LegalP>{t("sections.subprocessors.authorisation")}</LegalP>
              <LegalP>
                <Link
                  href={`/${locale}/story/privacy-policy#third-party-services`}
                  className={linkClass}
                >
                  {t("sections.subprocessors.listLink")}
                </Link>
              </LegalP>
              <LegalP>{t("sections.subprocessors.changes")}</LegalP>
              <LegalP>{t("sections.subprocessors.obligations")}</LegalP>
              <LegalP>{t("sections.subprocessors.choice")}</LegalP>
            </>
          ),
        },
        {
          id: "transfers",
          title: t("sections.transfers.title"),
          content: <LegalP>{t("sections.transfers.content")}</LegalP>,
        },
        {
          id: "assistance",
          title: t("sections.assistance.title"),
          content: (
            <>
              <LegalP>{t("sections.assistance.rights")}</LegalP>
              <LegalP>{t("sections.assistance.breach")}</LegalP>
              <LegalP>{t("sections.assistance.dpia")}</LegalP>
            </>
          ),
        },
        {
          id: "deletion",
          title: t("sections.deletion.title"),
          content: (
            <>
              <LegalP>{t("sections.deletion.export")}</LegalP>
              <LegalP>{t("sections.deletion.erase")}</LegalP>
              <LegalP>{t("sections.deletion.retained")}</LegalP>
            </>
          ),
        },
        {
          id: "audits",
          title: t("sections.audits.title"),
          content: <LegalP>{t("sections.audits.content")}</LegalP>,
        },
        {
          id: "final",
          title: t("sections.final.title"),
          content: (
            <>
              <LegalP>{t("sections.final.liability")}</LegalP>
              <LegalP>{t("sections.final.precedence")}</LegalP>
              <LegalP>{t("sections.final.law")}</LegalP>
            </>
          ),
        },
        {
          id: "annex-toms",
          title: t("sections.toms.title"),
          content: (
            <>
              <LegalP>{t("sections.toms.intro")}</LegalP>
              <LegalList
                items={TOM_KEYS.map((key) => t(`sections.toms.items.${key}`))}
              />
            </>
          ),
        },
        {
          id: "signatures",
          title: t("sections.signatures.title"),
          content: (
            <>
              <LegalP>{t("sections.signatures.intro")}</LegalP>
              <Div className="grid gap-4 sm:grid-cols-2">
                <LegalCard>
                  <Strong>{t("sections.parties.controllerLabel")}</Strong>
                  <P className="mt-3">{t("sections.signatures.place")}</P>
                  <P className="mt-3">{t("sections.signatures.name")}</P>
                  <P className="mt-3">{t("sections.signatures.signature")}</P>
                </LegalCard>
                <LegalCard>
                  <Strong>{t("sections.parties.processorLabel")}</Strong>
                  <P className="mt-3">{t("sections.signatures.place")}</P>
                  <P className="mt-3">{operator}</P>
                  <P className="mt-3">{t("sections.signatures.signature")}</P>
                </LegalCard>
              </Div>
            </>
          ),
        },
      ]}
    />
  );
}

export default async function DpaPage({ params }: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
