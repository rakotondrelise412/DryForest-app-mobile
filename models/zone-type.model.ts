
export type Locale = "FR" | "MG" | "EN";


export interface ZoneTypeTranslation {
  id?: number;
  locale: Locale;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface ZoneType {
  id: number;
  name: string;
  translations: ZoneTypeTranslation[];
  createdAt?: string;
  updatedAt?: string;
}


export interface ZoneTypeFormData {
  translations: ZoneTypeTranslation[];
}


export interface ZoneTypeGetAllResult {
  content: ZoneType[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}


export interface ZoneTypeSearchResult {
  content: ZoneType[];
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}


export interface ZoneTypeSearchQuery {
  id?: number;
  name?: string;
  translationName?: string;
  page: number;
  size: number;
}
