// Every source adapter, registered once. Import this module (not the
// registry) wherever adapters are needed, so the list is always complete.
import { automatedSourceCodes, getAdapter, listAdapters, registerAdapter } from './adapter.registry';
import { ManufacturerGetzAdapter } from './manufacturer-getz.adapter';
import { ManufacturerGskPkAdapter } from './manufacturer-gsk-pk.adapter';
import { ManufacturerHighnoonAdapter } from './manufacturer-highnoon.adapter';
import { SourceAdapter } from './types';

const ADAPTERS: SourceAdapter[] = [
  new ManufacturerGetzAdapter(),
  new ManufacturerGskPkAdapter(),
  new ManufacturerHighnoonAdapter(),
];

for (const adapter of ADAPTERS) registerAdapter(adapter);

export { automatedSourceCodes, getAdapter, listAdapters };
