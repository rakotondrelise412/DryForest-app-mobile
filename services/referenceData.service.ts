
import { api } from "./api";

import type {
  ReferenceDataType,
  ReferenceDataTypeFormData,
  ReferenceDataTypeGetAllResult,
  ReferenceDataTypeSearchQuery,
  ReferenceDataTypeSearchResult,
} from "@/models/referenceDataType.model";

export const createReferenceDataService = (baseUrl: string) => ({
  findAll: async (
    page = 0,
    size = 10,
  ): Promise<ReferenceDataTypeGetAllResult> => {
    const response = await api.get<ReferenceDataTypeGetAllResult>(
      baseUrl,
      { params: { page, size } },
    );

    return response.data;
  },

  search: async (
    query: ReferenceDataTypeSearchQuery,
  ): Promise<ReferenceDataTypeSearchResult> => {
    const response = await api.post<ReferenceDataTypeSearchResult>(
      `${baseUrl}/search`,
      query,
    );

    return response.data;
  },

  findById: async (id: number): Promise<ReferenceDataType> => {
    const response = await api.get<ReferenceDataType>(
      `${baseUrl}/${id}`,
    );

    return response.data;
  },

  create: async (
    data: ReferenceDataTypeFormData,
  ): Promise<ReferenceDataType> => {
    const response = await api.post<ReferenceDataType>(
      baseUrl,
      data,
    );

    return response.data;
  },

  update: async (
    id: number,
    data: ReferenceDataTypeFormData,
  ): Promise<ReferenceDataType> => {
    const response = await api.put<ReferenceDataType>(
      `${baseUrl}/${id}`,
      data,
    );

    return response.data;
  },

  remove: async (id: number): Promise<void> => {
    await api.delete(`${baseUrl}/${id}`);
  },
});
