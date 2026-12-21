import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchResponseDto, SearchResultItem } from './dto/search-response.dto';

function relevanceRank(name: string, q: string): number {
  const lowerName = name.toLowerCase();
  const lowerQ = q.toLowerCase();
  if (lowerName === lowerQ) return 0;
  if (lowerName.startsWith(lowerQ)) return 1;
  return 2;
}

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(q: string, limit: number): Promise<SearchResponseDto> {
    const [medicines, generics, manufacturers] = await Promise.all([
      this.prisma.medicine.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: 'insensitive' } },
            { generic: { name: { contains: q, mode: 'insensitive' } } },
          ],
        },
        include: { generic: true },
        take: 50,
      }),
      this.prisma.generic.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        include: { _count: { select: { medicines: true } } },
        take: 50,
      }),
      this.prisma.manufacturer.findMany({
        where: { name: { contains: q, mode: 'insensitive' } },
        take: 50,
      }),
    ]);

    const results: SearchResultItem[] = [
      ...medicines.map((m) => ({
        type: 'medicine' as const,
        id: m.id,
        name: m.name,
        extra: {
          genericName: m.generic.name,
          strength: m.strength,
          form: m.dosageForm,
          verified: m.verified,
        },
      })),
      ...generics.map((g) => ({
        type: 'generic' as const,
        id: g.id,
        name: g.name,
        extra: { medicineCount: g._count.medicines },
      })),
      ...manufacturers.map((m) => ({
        type: 'manufacturer' as const,
        id: m.id,
        name: m.name,
        extra: { country: m.country },
      })),
    ];

    results.sort((a, b) => {
      const rankDiff = relevanceRank(a.name, q) - relevanceRank(b.name, q);
      if (rankDiff !== 0) return rankDiff;
      return a.name.localeCompare(b.name);
    });

    const limited = results.slice(0, limit);

    return { q, results: limited, total: limited.length };
  }
}
