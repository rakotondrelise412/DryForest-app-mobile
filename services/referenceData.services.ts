
import { createReferenceDataService } from "./referenceData.service";
import { REFERENCE_DATA_URLS } from "./referenceData.config";

export const categoryService = createReferenceDataService(
  REFERENCE_DATA_URLS.categories,
);

export const incidentTypeService = createReferenceDataService(
  REFERENCE_DATA_URLS.incidentTypes,
);

export const observationTypeService = createReferenceDataService(
  REFERENCE_DATA_URLS.observationTypes,
);

export const speciesTypesService = createReferenceDataService(
  REFERENCE_DATA_URLS.speciesTypes,
);

export const zoneTypeService = createReferenceDataService(
  REFERENCE_DATA_URLS.zoneTypes,
);

export const severityService = createReferenceDataService(
  REFERENCE_DATA_URLS.severities,
);
