"use client";

import type { JSX } from "react";

import { NotFoundBackButton } from "./[...notFound]/not-found-client";
import { useNotFoundLocale } from "./[...notFound]/not-found-locale";

export default function NotFound(): JSX.Element {
  return <NotFoundBackButton locale={useNotFoundLocale()} />;
}
