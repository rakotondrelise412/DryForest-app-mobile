
import { api } from "./api";

import type {
  ZoneType,
  ZoneTypeFormData,
  ZoneTypeGetAllResult,
  ZoneTypeSearchQuery,
  ZoneTypeSearchResult,
} from "@/models/zone-type.model";

const BASE_URL = "/api/zone-types";

const zoneTypeService = {
  
  findAll: async (
    page = 0,
    size = 10,
  ): Promise<ZoneTypeGetAllResult> => {
    const response = await api.get<ZoneTypeGetAllResult>(
      BASE_URL,
      {
        params: { page, size },
      },
    );

    return response.data;
  },

  
  search: async (
    query: ZoneTypeSearchQuery,
  ): Promise<ZoneTypeSearchResult> => {
    const response = await api.post<ZoneTypeSearchResult>(
      `${BASE_URL}/search`,
      query,
    );

    return response.data;
  },

  findById: async (id: number): Promise<ZoneType> => {
    const response = await api.get<ZoneType>(
      `${BASE_URL}/${id}`,
    );

    return response.data;
  },

 
  create: async (
    data: ZoneTypeFormData,
  ): Promise<ZoneType> => {
    const response = await api.post<ZoneType>(
      BASE_URL,
      data,
    );

    return response.data;
  },

  
  update: async (
    id: number,
    data: ZoneTypeFormData,
  ): Promise<ZoneType> => {
    const response = await api.put<ZoneType>(
      `${BASE_URL}/${id}`,
      data,
    );

    return response.data;
  },

  
  remove: async (id: number): Promise<void> => {
    await api.delete(`${BASE_URL}/${id}`);
  },
};

export default zoneTypeService;
