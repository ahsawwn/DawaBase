// Every source adapter, registered once. Import this module (not the
// registry) wherever adapters are needed, so the list is always complete.
import { automatedSourceCodes, getAdapter, listAdapters, registerAdapter } from './adapter.registry';
import { SourceAdapter } from './types';

const ADAPTERS: SourceAdapter[] = [];

for (const adapter of ADAPTERS) registerAdapter(adapter);

export { automatedSourceCodes, getAdapter, listAdapters };
