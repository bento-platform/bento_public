import { PUBLIC_URL_NO_TRAILING_SLASH } from '@/config';
import { BFF_PREFIX } from '@/constants/bff';

export const MAX_CHARTS = 3;

const katsuBaseUrl = `${PUBLIC_URL_NO_TRAILING_SLASH}${BFF_PREFIX}/metadata`;

// Katsu discovery URLs
export const katsuDiscoveryRulesUrl = `${katsuBaseUrl}/api/discovery_rules`;
export const katsuDiscoverySearchFieldsUrl = `${katsuBaseUrl}/api/discovery_search_fields`;
export const katsuDiscoveryUrl = `${katsuBaseUrl}/api/discovery`;
export const katsuDiscoveryMatchesUrl = `${katsuBaseUrl}/api/discovery_matches`;
export const katsuDiscoveryMatchesExportFieldsUrl = `${katsuBaseUrl}/api/discovery_matches_export_fields`;
export const katsuDiscoveryUIHintsUrl = `${katsuBaseUrl}/api/discovery_ui_hints`;

// Bento Public's own route: Katsu projects plus the user's permissions on them, fetched server-side.
export const projectsUrl = `${PUBLIC_URL_NO_TRAILING_SLASH}/api/projects`;
export const announcementsUrl = `${PUBLIC_URL_NO_TRAILING_SLASH}/api/announcements`;

// Bento Public's own route (PCGL only): redirects to a study's data in object storage.
export const studyDataUrl = (project: string, study: string, format: string) =>
  `${projectsUrl}/${project}/studies/${study}/${format}`;

// Katsu entity API (Django Rest Framework) base URLs
export const individualUrl = `${katsuBaseUrl}/api/individuals`;
export const individualBatchUrl = `${katsuBaseUrl}/api/batch/individuals`;
export const phenopacketUrl = `${katsuBaseUrl}/api/phenopackets`;
export const biosampleUrl = `${katsuBaseUrl}/api/biosamples`;
export const biosampleBatchUrl = `${katsuBaseUrl}/api/batch/biosamples`;
export const experimentUrl = `${katsuBaseUrl}/api/experiments`;
export const experimentBatchUrl = `${katsuBaseUrl}/api/batch/experiments`;
export const experimentResultUrl = `${katsuBaseUrl}/api/experimentresults`;
export const experimentResultBatchUrl = `${katsuBaseUrl}/api/batch/experimentresults`;

export const referenceGenomesUrl = `${PUBLIC_URL_NO_TRAILING_SLASH}${BFF_PREFIX}/reference/genomes`;

export const igvGenomesUrl = 'https://igv.org/genomes/genomes3.json';

export const CUSTOMIZABLE_TRANSLATION = 'translation';

export const SUPPORTED_LNGS = {
  ENGLISH: 'en',
  FRENCH: 'fr',
};

// Language change from eng to fr, and vice-versa
export const LNG_CHANGE = {
  [SUPPORTED_LNGS.ENGLISH]: SUPPORTED_LNGS.FRENCH,
  [SUPPORTED_LNGS.FRENCH]: SUPPORTED_LNGS.ENGLISH,
};

export const LNGS_FULL_NAMES = {
  [SUPPORTED_LNGS.ENGLISH]: 'English',
  [SUPPORTED_LNGS.FRENCH]: 'Français',
};
