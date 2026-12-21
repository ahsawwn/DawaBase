// The DataSource registry, shared by the demo seed (seed.ts) and the
// production seed (seed-sources.ts).
import { PrismaClient } from '@prisma/client';

interface DataSourceSeed {
  code: string;
  name: string;
  description: string;
  homepageUrl: string;
  licenseType: string;
  isTrusted: boolean;
}

const dataSources: DataSourceSeed[] = [
  {
    code: 'manufacturer-gsk-pk',
    name: 'GSK Pakistan',
    description: 'GSK Pakistan product catalogue',
    homepageUrl: 'https://pk.gsk.com/en-pk/',
    licenseType: 'manufacturer-published',
    isTrusted: true,
  },
  {
    code: 'manufacturer-getz',
    name: 'Getz Pharma',
    description: 'Getz Pharma product portfolio',
    homepageUrl: 'https://www.getzpharma.com/',
    licenseType: 'manufacturer-published',
    isTrusted: true,
  },
  {
    code: 'manufacturer-abbott-pk',
    name: 'Abbott Pakistan',
    description: 'Abbott Pakistan product catalogue',
    homepageUrl: 'https://www.pk.abbott/',
    licenseType: 'manufacturer-published',
    isTrusted: true,
  },
  {
    code: 'manufacturer-highnoon',
    name: 'Highnoon Laboratories',
    description: 'Highnoon Laboratories product list',
    homepageUrl: 'https://highnoon-labs.com/',
    licenseType: 'manufacturer-published',
    isTrusted: true,
  },
  {
    code: 'manufacturer-pfizer-pk',
    name: 'Pfizer Pakistan',
    description: 'Pfizer Pakistan product catalogue',
    homepageUrl: 'https://www.pfizer.com.pk/',
    licenseType: 'manufacturer-published',
    isTrusted: true,
  },
  {
    code: 'manufacturer-sanofi-pk',
    name: 'Sanofi Pakistan',
    description: 'Sanofi Pakistan product catalogue',
    homepageUrl: 'https://www.sanofi.pk/',
    licenseType: 'manufacturer-published',
    isTrusted: true,
  },
  {
    code: 'drap',
    name: 'Drug Regulatory Authority of Pakistan',
    description: 'Official DRAP registered drugs registry',
    homepageUrl: 'https://www.dra.gov.pk/',
    licenseType: 'government-published',
    isTrusted: true,
  },
  {
    code: 'ppma',
    name: 'Pakistan Pharmaceutical Manufacturers Association',
    description: 'PPMA member and product listings',
    homepageUrl: 'https://www.ppma.org.pk/',
    licenseType: 'industry-association',
    isTrusted: true,
  },
];

/** Adds missing sources and resets existing ones to the values above.
 * Safe to run repeatedly; returns the number of sources. */
export async function seedDataSources(prisma: PrismaClient): Promise<number> {
  for (const source of dataSources) {
    await prisma.dataSource.upsert({
      where: { code: source.code },
      update: {
        name: source.name,
        description: source.description,
        homepageUrl: source.homepageUrl,
        licenseType: source.licenseType,
        isTrusted: source.isTrusted,
      },
      create: source,
    });
  }
  return dataSources.length;
}
