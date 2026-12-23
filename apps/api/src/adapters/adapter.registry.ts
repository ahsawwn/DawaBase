import { SourceAdapter } from './types';

const adapters = new Map<string, SourceAdapter>();

export function registerAdapter(adapter: SourceAdapter): void {
  if (adapters.has(adapter.sourceCode)) {
    throw new Error(`An adapter for ${adapter.sourceCode} is already registered`);
  }
  adapters.set(adapter.sourceCode, adapter);
}

export function getAdapter(code: string): SourceAdapter | undefined {
  return adapters.get(code);
}

export function listAdapters(): SourceAdapter[] {
  return [...adapters.values()].sort((a, b) => a.sourceCode.localeCompare(b.sourceCode));
}

/** Source codes with an adapter, for the `automated` flag on /v1/sources. */
export function automatedSourceCodes(): Set<string> {
  return new Set(adapters.keys());
}
