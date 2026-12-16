const componentStacks = new WeakMap<Error, string>();

export function recordRecoverableComponentStack(
  error: Error,
  componentStack: string | null | undefined,
): void {
  if (error instanceof Error && componentStack) {
    componentStacks.set(error, componentStack.slice(0, 2000));
  }
}

export function recoverableComponentStack(error: Error): string | undefined {
  return componentStacks.get(error);
}
