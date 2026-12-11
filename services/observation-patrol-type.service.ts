import { api } from "./api";

import type {
    ReferenceDataType,
    ReferenceDataTypeFormData,
    ReferenceDataTypeGetAllResult,
    ReferenceDataTypeSearchQuery,
    ReferenceDataTypeSearchResult,
} from "@/models/referenceDataType.model";

const BASE_URL = "/api/observation-type";

const observationTypeService = {
  findAll: async (page = 0, size = 10): Promise<ReferenceDataTypeGetAllResult> => {
    const response = await api.get<ReferenceDataTypeGetAllResult>(BASE_URL, {
      params: { page, size },
    });

    return response.data;
  },

  search: async (query: ReferenceDataTypeSearchQuery): Promise<ReferenceDataTypeSearchResult> => {
    const response = await api.post<ReferenceDataTypeSearchResult>(
      `${BASE_URL}/search`,
      query,
    );

    return response.data;
  },

  findById: async (id: number): Promise<ReferenceDataType> => {
    const response = await api.get<ReferenceDataType>(`${BASE_URL}/${id}`);

    return response.data;
  },

  create: async (data: ReferenceDataTypeFormData): Promise<ReferenceDataType> => {
    const response = await api.post<ReferenceDataType>(BASE_URL, data);

    return response.data;
  },

  update: async (id: number, data: ReferenceDataTypeFormData): Promise<ReferenceDataType> => {
    const response = await api.put<ReferenceDataType>(`${BASE_URL}/${id}`, data);

    return response.data;
  },

  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE_URL}/${id}`);
  },
};

export default observationTypeService;
