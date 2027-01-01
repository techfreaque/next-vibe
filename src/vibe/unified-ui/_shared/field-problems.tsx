"use client";

import { type Context, createContext, useContext } from "react";
import type { ControllerFieldState } from "react-hook-form";

/** What a form knows is wrong with its fields, by field name, as ready text. */
export type FieldProblems = Readonly<Record<string, string | undefined>>;

declare global {
  var __vibeFieldProblems: Context<FieldProblems> | undefined;
}

// HMR and lazy chunks can evaluate this module separately from the renderer.
const FieldProblemsContext = (globalThis.__vibeFieldProblems ??=
  createContext<FieldProblems>({}));

/**
 * Around the fields of a form whose rules need more than one field. A problem
 * stands at its field like one of the schema, in every kind of field.
 */
export const FieldProblemsProvider = FieldProblemsContext.Provider;

/** The state of a field, with what its form says about it. */
export function useProblemState<TState extends ControllerFieldState>(
  name: string,
  state: TState,
): TState {
  const message = useContext(FieldProblemsContext)[name];
  return state.error || !message
    ? state
    : { ...state, invalid: true, error: { type: "problem", message } };
}
