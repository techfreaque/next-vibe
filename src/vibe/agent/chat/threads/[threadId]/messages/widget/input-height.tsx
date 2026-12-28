/**
 * Chat UI Configuration Constants
 * Local constants for chat UI layout and behavior
 */

import type { JSX, ReactNode } from "react";
import { createContext, useContext } from "react";

/**
 * Context for the current input overlay height, set by the chat layout and
 * read by ChatMessages to add bottom padding behind the floating input.
 * Supports nesting: each chat layout wraps its own subtree with a provider.
 */
// Default is 0: no provider = no overlay input = no bottom padding needed.
const InputHeightContext = createContext<number>(0);

export function InputHeightProvider({
  height,
  children,
}: {
  height: number;
  children: ReactNode;
}): JSX.Element {
  return (
    <InputHeightContext.Provider value={height}>
      {children}
    </InputHeightContext.Provider>
  );
}

export const useInputHeight = (): number => useContext(InputHeightContext);
