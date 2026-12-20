export type SearchResultType = 'medicine' | 'generic' | 'manufacturer';

export interface SearchResultItem {
  type: SearchResultType;
  id: number;
  name: string;
  extra: Record<string, unknown>;
}

export interface SearchResponseDto {
  q: string;
  results: SearchResultItem[];
  total: number;
}
