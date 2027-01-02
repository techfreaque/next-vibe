"use client";

import type { JSX } from "react";

import { useNotFoundLocale } from "@/_pages/[...notFound]/not-found-locale";

import { MissingPage } from "./_components/missing-page";

export default function NotFound(): JSX.Element {
  return <MissingPage locale={useNotFoundLocale()} />;
}
