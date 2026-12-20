import { Injectable } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';
import { DosageForm, ImportBatchStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface ImportRowError {
  row: number;
  name?: string;
  error: string;
}

export interface ImportSummary {
  batchId: number;
  status: ImportBatchStatus;
  recordsRead: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
  recordsVerified: number;
  errors: ImportRowError[];
}

interface CsvRow {
  name?: string;
  generic?: string;
  manufacturer?: string;
  dosageForm?: string;
  strength?: string;
  category?: string;
  packSize?: string;
  pricePkr?: string;
  description?: string;
  sourceCode?: string;
  sourceRecordId?: string;
  sourceUrl?: string;
}

const DOSAGE_FORMS = new Set<string>(Object.values(DosageForm));

@Injectable()
export class ImportService {
  constructor(private readonly prisma: PrismaService) {}

  async importFile(filePath: string): Promise<ImportSummary> {
    const raw = readFileSync(filePath, 'utf-8');
    const rows: CsvRow[] = parse(raw, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const batch = await this.prisma.importBatch.create({
      data: {
        filename: filePath,
        status: ImportBatchStatus.PENDING,
        recordsRead: rows.length,
      },
    });

    let recordsCreated = 0;
    let recordsUpdated = 0;
    let recordsSkipped = 0;
    let recordsVerified = 0;
    const errors: ImportRowError[] = [];

    for (let i = 0; i < rows.length; i++) {
      const rowNumber = i + 2; // header is row 1
      const row = rows[i];
      try {
        const outcome = await this.importRow(row);
        if (outcome === 'CREATE') recordsCreated++;
        else if (outcome === 'UPDATE') recordsUpdated++;
        else if (outcome === 'SKIP') recordsSkipped++;
        else if (outcome === 'SKIP_VERIFIED') recordsVerified++;
      } catch (e) {
        errors.push({
          row: rowNumber,
          name: row.name,
          error: e instanceof Error ? e.message : String(e),
        });
      }
    }

    const allFailed = rows.length > 0 && errors.length === rows.length;
    const status =
      rows.length === 0 || allFailed
        ? ImportBatchStatus.FAILED
        : errors.length > 0
          ? ImportBatchStatus.PARTIAL
          : ImportBatchStatus.SUCCEEDED;

    const updated = await this.prisma.importBatch.update({
      where: { id: batch.id },
      data: {
        status,
        completedAt: new Date(),
        recordsCreated,
        recordsUpdated,
        recordsSkipped,
        recordsVerified,
        errorLog: errors.length > 0 ? (errors as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
      },
    });

    return {
      batchId: updated.id,
      status: updated.status,
      recordsRead: rows.length,
      recordsCreated,
      recordsUpdated,
      recordsSkipped,
      recordsVerified,
      errors,
    };
  }

  private async importRow(
    row: CsvRow,
  ): Promise<'CREATE' | 'UPDATE' | 'SKIP' | 'SKIP_VERIFIED'> {
    const name = row.name?.trim();
    const genericName = row.generic?.trim();
    const manufacturerName = row.manufacturer?.trim();
    const dosageFormRaw = row.dosageForm?.trim();
    const strength = row.strength?.trim();

    if (!name) throw new Error('name is required');
    if (!genericName) throw new Error('generic is required');
    if (!manufacturerName) throw new Error('manufacturer is required');
    if (!strength) throw new Error('strength is required');
    if (!dosageFormRaw) throw new Error('dosageForm is required');

    const dosageForm = dosageFormRaw.toUpperCase() as DosageForm;
    if (!DOSAGE_FORMS.has(dosageForm)) {
      throw new Error(`invalid dosageForm: ${row.dosageForm}`);
    }

    const sourceUrl = row.sourceUrl?.trim() || undefined;
    if (sourceUrl && !sourceUrl.startsWith('https://')) {
      throw new Error(`sourceUrl must start with https://: ${sourceUrl}`);
    }

    let sourceId: number | undefined;
    const sourceCode = row.sourceCode?.trim();
    if (sourceCode) {
      const source = await this.prisma.dataSource.findUnique({
        where: { code: sourceCode },
      });
      if (!source) {
        throw new Error(`unknown sourceCode: ${sourceCode}`);
      }
      sourceId = source.id;
    }

    const pricePkrRaw = row.pricePkr?.trim();
    if (pricePkrRaw && Number.isNaN(Number(pricePkrRaw))) {
      throw new Error(`invalid pricePkr: ${pricePkrRaw}`);
    }
    const pricePkr = pricePkrRaw ? pricePkrRaw : null;

    const generic = await this.prisma.generic.upsert({
      where: { name: genericName },
      update: {},
      create: { name: genericName },
    });

    const manufacturer = await this.prisma.manufacturer.upsert({
      where: { name: manufacturerName },
      update: {},
      create: { name: manufacturerName },
    });

    let categoryId: number | null = null;
    const categoryName = row.category?.trim();
    if (categoryName) {
      const category = await this.prisma.category.upsert({
        where: { name: categoryName },
        update: {},
        create: { name: categoryName },
      });
      categoryId = category.id;
    }

    const packSize = row.packSize?.trim() || null;
    const description = row.description?.trim() || null;
    const sourceRecordId = row.sourceRecordId?.trim() || null;

    const existing = await this.prisma.medicine.findUnique({
      where: {
        name_manufacturerId_strength_dosageForm: {
          name,
          manufacturerId: manufacturer.id,
          strength,
          dosageForm,
        },
      },
    });

    if (!existing) {
      await this.prisma.medicine.create({
        data: {
          name,
          genericId: generic.id,
          manufacturerId: manufacturer.id,
          categoryId,
          dosageForm,
          strength,
          packSize,
          description,
          pricePkr,
          sourceId,
          sourceUrl,
          sourceRecordId,
          lastSyncedAt: new Date(),
        },
      });
      return 'CREATE';
    }

    if (existing.verified) {
      return 'SKIP_VERIFIED';
    }

    const changed =
      existing.genericId !== generic.id ||
      existing.categoryId !== categoryId ||
      existing.packSize !== packSize ||
      existing.description !== description ||
      (existing.pricePkr === null
        ? pricePkr !== null
        : pricePkr === null || Number(existing.pricePkr) !== Number(pricePkr)) ||
      (existing.sourceId ?? null) !== (sourceId ?? null) ||
      (existing.sourceUrl ?? null) !== (sourceUrl ?? null) ||
      (existing.sourceRecordId ?? null) !== sourceRecordId;

    if (!changed) {
      return 'SKIP';
    }

    await this.prisma.medicine.update({
      where: { id: existing.id },
      data: {
        genericId: generic.id,
        categoryId,
        packSize,
        description,
        pricePkr,
        sourceId,
        sourceUrl,
        sourceRecordId,
        lastSyncedAt: new Date(),
      },
    });
    return 'UPDATE';
  }
}
