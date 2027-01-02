interface ServerRegistry {
  file: string;
  exports: string;
}

export const registries: Record<string, ServerRegistry>;
export const ENTRY_QUERY: string;
