// Sample data for local development and demos only.
// Prices (pricePkr) are approximate as of 2026 and must be verified
// against real sources before any production use.
import { DosageForm, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { name: 'Analgesic', description: 'Pain relief (NSAIDs and simple analgesics)' },
  { name: 'Antibiotic', description: 'Bacterial infection treatment' },
  { name: 'Antihypertensive', description: 'Blood pressure management' },
  { name: 'Antidiabetic', description: 'Blood glucose control' },
  { name: 'Respiratory', description: 'Asthma, COPD, respiratory conditions' },
  { name: 'Gastrointestinal', description: 'Acidity, ulcer, GI motility' },
  { name: 'Psychiatric', description: 'Anxiety, depression, mood disorders' },
  { name: 'Vitamin & Supplement', description: 'Vitamins, minerals, supplements' },
];

const generics = [
  'Paracetamol',
  'Ibuprofen',
  'Mefenamic Acid',
  'Aspirin',
  'Diclofenac Sodium',
  'Amoxicillin',
  'Amoxicillin + Clavulanic Acid',
  'Metronidazole',
  'Azithromycin',
  'Levofloxacin',
  'Clarithromycin',
  'Atenolol',
  'Amlodipine',
  'Losartan',
  'Captopril',
  'Metformin',
  'Gliclazide',
  'Glimepiride',
  'Salbutamol',
  'Omeprazole',
  'Esomeprazole',
  'Domperidone',
  'Alprazolam',
  'Sertraline',
  'Multivitamin',
  'Cholecalciferol',
];

// Manufacturer names in Pakistan are sometimes subsidiaries. Fine for seed
// data; real seeding in a later phase will use verified sources.
const manufacturers = [
  { name: 'GSK Pakistan', country: 'Pakistan' },
  { name: 'Abbott Laboratories', country: 'Pakistan' },
  { name: 'Pfizer Pakistan', country: 'Pakistan' },
  { name: 'Sanofi Pakistan', country: 'Pakistan' },
  { name: 'Getz Pharma', country: 'Pakistan' },
  { name: 'Highnoon Laboratories', country: 'Pakistan' },
  { name: 'Merck Pakistan', country: 'Pakistan' },
  { name: 'AstraZeneca Pakistan', country: 'Pakistan' },
  { name: 'Servier Pakistan', country: 'Pakistan' },
  { name: 'Novartis Pakistan', country: 'Pakistan' },
  { name: 'Reckitt Benckiser', country: 'Pakistan' },
  { name: 'Janssen', country: 'Pakistan' },
  { name: 'Bristol-Myers Squibb', country: 'Pakistan' },
];

interface MedicineSeed {
  name: string;
  generic: string;
  manufacturer: string;
  category: string;
  dosageForm: DosageForm;
  strength: string;
  packSize: string;
  pricePkr: string;
}

const medicines: MedicineSeed[] = [
  { name: 'Panadol', generic: 'Paracetamol', manufacturer: 'GSK Pakistan', category: 'Analgesic', dosageForm: DosageForm.TABLET, strength: '500 mg', packSize: '10 tablets', pricePkr: '45.00' },
  { name: 'Calpol', generic: 'Paracetamol', manufacturer: 'GSK Pakistan', category: 'Analgesic', dosageForm: DosageForm.SYRUP, strength: '120 mg/5 ml', packSize: '60 ml', pricePkr: '130.00' },
  { name: 'Brufen', generic: 'Ibuprofen', manufacturer: 'Abbott Laboratories', category: 'Analgesic', dosageForm: DosageForm.TABLET, strength: '400 mg', packSize: '10 tablets', pricePkr: '90.00' },
  { name: 'Ponstan', generic: 'Mefenamic Acid', manufacturer: 'Pfizer Pakistan', category: 'Analgesic', dosageForm: DosageForm.CAPSULE, strength: '500 mg', packSize: '10 capsules', pricePkr: '160.00' },
  { name: 'Disprin', generic: 'Aspirin', manufacturer: 'Reckitt Benckiser', category: 'Analgesic', dosageForm: DosageForm.TABLET, strength: '300 mg', packSize: '10 tablets', pricePkr: '30.00' },
  { name: 'Voltral', generic: 'Diclofenac Sodium', manufacturer: 'Novartis Pakistan', category: 'Analgesic', dosageForm: DosageForm.TABLET, strength: '50 mg', packSize: '10 tablets', pricePkr: '120.00' },
  { name: 'Augmentin', generic: 'Amoxicillin + Clavulanic Acid', manufacturer: 'GSK Pakistan', category: 'Antibiotic', dosageForm: DosageForm.TABLET, strength: '625 mg', packSize: '6 tablets', pricePkr: '480.00' },
  { name: 'Amoxil', generic: 'Amoxicillin', manufacturer: 'GSK Pakistan', category: 'Antibiotic', dosageForm: DosageForm.CAPSULE, strength: '500 mg', packSize: '10 capsules', pricePkr: '190.00' },
  { name: 'Flagyl', generic: 'Metronidazole', manufacturer: 'Sanofi Pakistan', category: 'Antibiotic', dosageForm: DosageForm.TABLET, strength: '400 mg', packSize: '10 tablets', pricePkr: '85.00' },
  { name: 'Zithromax', generic: 'Azithromycin', manufacturer: 'Pfizer Pakistan', category: 'Antibiotic', dosageForm: DosageForm.TABLET, strength: '500 mg', packSize: '3 tablets', pricePkr: '520.00' },
  { name: 'Cravit', generic: 'Levofloxacin', manufacturer: 'Sanofi Pakistan', category: 'Antibiotic', dosageForm: DosageForm.TABLET, strength: '500 mg', packSize: '5 tablets', pricePkr: '380.00' },
  { name: 'Tenormin', generic: 'Atenolol', manufacturer: 'AstraZeneca Pakistan', category: 'Antihypertensive', dosageForm: DosageForm.TABLET, strength: '50 mg', packSize: '10 tablets', pricePkr: '110.00' },
  { name: 'Norvasc', generic: 'Amlodipine', manufacturer: 'Pfizer Pakistan', category: 'Antihypertensive', dosageForm: DosageForm.TABLET, strength: '5 mg', packSize: '10 tablets', pricePkr: '140.00' },
  { name: 'Cozaar', generic: 'Losartan', manufacturer: 'Merck Pakistan', category: 'Antihypertensive', dosageForm: DosageForm.TABLET, strength: '50 mg', packSize: '10 tablets', pricePkr: '220.00' },
  { name: 'Glucophage', generic: 'Metformin', manufacturer: 'Merck Pakistan', category: 'Antidiabetic', dosageForm: DosageForm.TABLET, strength: '500 mg', packSize: '20 tablets', pricePkr: '175.00' },
  { name: 'Diamicron', generic: 'Gliclazide', manufacturer: 'Servier Pakistan', category: 'Antidiabetic', dosageForm: DosageForm.TABLET, strength: '80 mg', packSize: '10 tablets', pricePkr: '200.00' },
  { name: 'Ventolin Inhaler', generic: 'Salbutamol', manufacturer: 'GSK Pakistan', category: 'Respiratory', dosageForm: DosageForm.INHALER, strength: '100 mcg', packSize: '200 doses', pricePkr: '550.00' },
  { name: 'Ventolin Syrup', generic: 'Salbutamol', manufacturer: 'GSK Pakistan', category: 'Respiratory', dosageForm: DosageForm.SYRUP, strength: '2 mg/5 ml', packSize: '60 ml', pricePkr: '140.00' },
  { name: 'Losec', generic: 'Omeprazole', manufacturer: 'AstraZeneca Pakistan', category: 'Gastrointestinal', dosageForm: DosageForm.CAPSULE, strength: '20 mg', packSize: '14 capsules', pricePkr: '240.00' },
  { name: 'Nexum', generic: 'Esomeprazole', manufacturer: 'Getz Pharma', category: 'Gastrointestinal', dosageForm: DosageForm.TABLET, strength: '40 mg', packSize: '14 tablets', pricePkr: '320.00' },
  { name: 'Motilium', generic: 'Domperidone', manufacturer: 'Janssen', category: 'Gastrointestinal', dosageForm: DosageForm.TABLET, strength: '10 mg', packSize: '30 tablets', pricePkr: '180.00' },
  { name: 'Xanax', generic: 'Alprazolam', manufacturer: 'Pfizer Pakistan', category: 'Psychiatric', dosageForm: DosageForm.TABLET, strength: '0.5 mg', packSize: '10 tablets', pricePkr: '90.00' },
  { name: 'Zoloft', generic: 'Sertraline', manufacturer: 'Pfizer Pakistan', category: 'Psychiatric', dosageForm: DosageForm.TABLET, strength: '50 mg', packSize: '10 tablets', pricePkr: '260.00' },
  { name: 'Surbex Z', generic: 'Multivitamin', manufacturer: 'Abbott Laboratories', category: 'Vitamin & Supplement', dosageForm: DosageForm.TABLET, strength: 'N/A', packSize: '30 tablets', pricePkr: '300.00' },
  { name: 'Calcirol', generic: 'Cholecalciferol', manufacturer: 'GSK Pakistan', category: 'Vitamin & Supplement', dosageForm: DosageForm.SACHET, strength: '200,000 IU', packSize: '1 sachet', pricePkr: '70.00' },
  { name: 'Loprin', generic: 'Aspirin', manufacturer: 'Highnoon Laboratories', category: 'Analgesic', dosageForm: DosageForm.TABLET, strength: '75 mg', packSize: '30 tablets', pricePkr: '95.00' },
  { name: 'Klaricid', generic: 'Clarithromycin', manufacturer: 'Abbott Laboratories', category: 'Antibiotic', dosageForm: DosageForm.TABLET, strength: '500 mg', packSize: '7 tablets', pricePkr: '490.00' },
  { name: 'Capoten', generic: 'Captopril', manufacturer: 'Bristol-Myers Squibb', category: 'Antihypertensive', dosageForm: DosageForm.TABLET, strength: '25 mg', packSize: '20 tablets', pricePkr: '130.00' },
  { name: 'Amaryl', generic: 'Glimepiride', manufacturer: 'Sanofi Pakistan', category: 'Antidiabetic', dosageForm: DosageForm.TABLET, strength: '2 mg', packSize: '10 tablets', pricePkr: '190.00' },
];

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
    homepageUrl: 'https://www.gsk.com/en-gb/our-company/our-locations/pakistan/',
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
    homepageUrl: 'https://www.highnoon.com.pk/',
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
    homepageUrl: 'https://www.drap.gov.pk/',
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

async function main() {
  const categoryIds = new Map<string, number>();
  for (const c of categories) {
    const row = await prisma.category.upsert({
      where: { name: c.name },
      update: { description: c.description },
      create: c,
    });
    categoryIds.set(c.name, row.id);
  }

  const genericIds = new Map<string, number>();
  for (const name of generics) {
    const row = await prisma.generic.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    genericIds.set(name, row.id);
  }

  const manufacturerIds = new Map<string, number>();
  for (const m of manufacturers) {
    const row = await prisma.manufacturer.upsert({
      where: { name: m.name },
      update: { country: m.country },
      create: m,
    });
    manufacturerIds.set(m.name, row.id);
  }

  for (const med of medicines) {
    const genericId = genericIds.get(med.generic);
    const manufacturerId = manufacturerIds.get(med.manufacturer);
    const categoryId = categoryIds.get(med.category);
    if (!genericId || !manufacturerId || !categoryId) {
      throw new Error(`Seed reference not found for medicine: ${med.name}`);
    }

    await prisma.medicine.upsert({
      where: {
        name_manufacturerId_strength_dosageForm: {
          name: med.name,
          manufacturerId,
          strength: med.strength,
          dosageForm: med.dosageForm,
        },
      },
      update: {
        genericId,
        categoryId,
        packSize: med.packSize,
        pricePkr: med.pricePkr,
      },
      create: {
        name: med.name,
        genericId,
        manufacturerId,
        categoryId,
        dosageForm: med.dosageForm,
        strength: med.strength,
        packSize: med.packSize,
        pricePkr: med.pricePkr,
      },
    });
  }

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

  // eslint-disable-next-line no-console
  console.log(
    `Seeded ${categories.length} categories, ${generics.length} generics, ${manufacturers.length} manufacturers, ${medicines.length} medicines, ${dataSources.length} data sources.`,
  );
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
