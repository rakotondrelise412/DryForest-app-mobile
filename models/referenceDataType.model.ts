
export type Locale = "FR" | "MG" | "EN";

export interface ReferenceDataTypeTranslation {
  id?: number;
  locale: Locale;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReferenceDataType {
  id: number;
  translations: ReferenceDataTypeTranslation[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ReferenceDataTypeFormData {
  translations: ReferenceDataTypeTranslation[];
}


export interface ReferenceDataTypeGetAllResult {
  content: ReferenceDataType[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}


export interface ReferenceDataTypeSearchResult {
  content: ReferenceDataType[];
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  hasNext: boolean;
  hasPrevious: boolean;
}


export interface ReferenceDataTypeSearchQuery {
   id?: number;
  name?: string;
  translationName?: string;
  page: number;
  size: number;
}
