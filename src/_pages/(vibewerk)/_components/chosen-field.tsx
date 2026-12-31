"use client";

import type { JSX, ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

import { type Field, FIELDS } from "./sample-data";

interface ChosenField {
  field: Field;
  choose: (field: Field) => void;
}

const ChosenFieldContext = createContext<ChosenField>({
  field: FIELDS[0],
  choose: () => undefined,
});

/** The field picked at the top decides what every sample below shows. */
export function ChosenFieldProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const [field, choose] = useState<Field>(FIELDS[0]);
  const value = useMemo(() => ({ field, choose }), [field]);
  return (
    <ChosenFieldContext.Provider value={value}>
      {children}
    </ChosenFieldContext.Provider>
  );
}

export function useChosenField(): ChosenField {
  return useContext(ChosenFieldContext);
}
