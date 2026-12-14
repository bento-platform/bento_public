// Server-side environment values, read and normalized in one place. Route handlers import these instead of process.env.
// server-only fails the build if a Client Component imports this module; browser code uses @/config instead.
import 'server-only';

import type { PublicConfig } from '@/types/publicConfig';
import { stringToBoolean, stripTrailingSlash } from '@/utils/env';

// Read at server start, not inlined at build time (no NEXT_PUBLIC_ prefix, no next.config `env` mapping), so the same
// built image can be reconfigured per deployment.
const env = (...names: string[]): string | undefined => names.map((n) => process.env[n]).find(Boolean);
const url = (...names: string[]): string => stripTrailingSlash(env(...names) ?? '');
// Takes several names (the current one first, then deprecated aliases) as an array, so the default stays separate.
const bool = (names: string | string[], defaultValue = ''): boolean =>
  stringToBoolean(env(...[names].flat()), defaultValue);

// All URLs below have no trailing slash, or are '' when unset.
export const PUBLIC_URL = url('BENTO_PUBLIC_URL');
export const ADMIN_URL = url('BENTO_PUBLIC_ADMIN_URL');
export const KATSU_URL = url('KATSU_URL');
export const AUTHZ_URL = url('BENTO_AUTHZ_SERVICE_URL');
export const BEACON_URL = url('BEACON_URL');
export const APPLY_FOR_ACCESS_URL = url('BENTO_PUBLIC_APPLY_FOR_ACCESS_URL');

// GA4GH service-info ID override
export const SERVICE_ID = env('SERVICE_ID');

// OIDC client
export const CLIENT_ID = env('CLIENT_ID') ?? '';
// Confidential client secret. Never expose to the browser.
export const CLIENT_SECRET = env('CLIENT_SECRET') ?? '';
// Full discovery document URL (…/.well-known/openid-configuration), so it is not slash-normalized.
export const OPENID_CONFIG_URL = env('OPENID_CONFIG_URL') ?? '';
// Session cookie encryption key. Left undefined when unset, so next-auth reports the missing secret itself.
export const AUTH_SECRET = env('AUTH_SECRET');

// S3-compatible object storage, for study data downloads
export const S3_ENDPOINT = url('S3_ENDPOINT');
export const S3_BUCKET = env('S3_BUCKET') ?? '';
// Object storage credentials. Never expose to the browser.
export const S3_ACCESS_KEY_ID = env('S3_ACCESS_KEY_ID') ?? '';
export const S3_SECRET_ACCESS_KEY = env('S3_SECRET_ACCESS_KEY') ?? '';
// Key prefix for the combined submission snapshots. Not slash-normalized: the trailing slash is part of the prefix.
export const S3_COMBINED_PREFIX = env('S3_COMBINED_PREFIX') ?? '';

// GitHub API issues URL for announcement, e.g. 'https://api.github.com/repos/owner/repo/issues'; '' when unset.
export const BANNER_FEED_SOURCE = url('BENTO_PUBLIC_BANNER_FEED_SOURCE');
// Seconds the GitHub response stays in Next's data cache; validated in api/announcements/route.ts.
export const BANNER_CACHE_TTL = env('BENTO_PUBLIC_BANNER_CACHE_TTL') ?? '3600';
// GitHub token for the banner feed; Never expose to the browser.
export const BANNER_FEED_TOKEN = env('BENTO_PUBLIC_BANNER_FEED_TOKEN') ?? '';

// Browser config, served as JSON by /public/config.json, fetched before the app loads and read in @/config.
// Everything here is public: never add a secret.
export const PUBLIC_CONFIG: PublicConfig = {
  // General branding and configuration
  CLIENT_NAME: env('BENTO_PUBLIC_CLIENT_NAME') || null,
  ADMIN_URL: ADMIN_URL || null,
  PUBLIC_URL: PUBLIC_URL || null,

  // Bento Public display flags
  TRANSLATED: bool('BENTO_PUBLIC_TRANSLATED'),
  TRANSLATED_LOGO: bool('BENTO_PUBLIC_TRANSLATED_LOGO'),
  LOGO_HEIGHT: env('BENTO_PUBLIC_LOGO_HEIGHT') || '32',
  SHOW_LOGO: bool('BENTO_PUBLIC_SHOW_LOGO', 'true'),
  SHOW_HEADER_TITLE: bool('BENTO_PUBLIC_SHOW_HEADER_TITLE', 'true'),
  SHOW_ADMIN_LINK: bool('BENTO_PUBLIC_SHOW_ADMIN_LINK'),
  SHOW_SIGN_IN: bool('BENTO_PUBLIC_SHOW_SIGN_IN'),
  FORCE_CATALOGUE: bool('BENTO_PUBLIC_FORCE_CATALOGUE'), // Show data catalogue even with 1 project
  PCGL_MODE: bool('BENTO_PUBLIC_PCGL_MODE'),
  SHOW_DEV_SETTINGS: bool('BENTO_PUBLIC_SHOW_DEV_SETTINGS'), // Dev/staging testing only

  // Theme variables
  CATALOGUE_HEADER_BACKGROUND: env('BENTO_PUBLIC_CATALOGUE_HEADER_BACKGROUND'),
  CATALOGUE_HEADER_TEXT_COLOR: env('BENTO_PUBLIC_CATALOGUE_HEADER_TEXT_COLOR'),

  // Apply-for-access configuration
  APPLY_FOR_ACCESS_URL: APPLY_FOR_ACCESS_URL || null,

  // Beacon configuration and flags
  BEACON_URL: BEACON_URL || null,
  BEACON_UI_ENABLED: bool('BENTO_BEACON_UI_ENABLED'),
  BEACON_NETWORK_ENABLED: bool('BENTO_BEACON_NETWORK_ENABLED'),

  // Authentication
  SESSION_REFETCH_INTERVAL_SECONDS: env('BENTO_PUBLIC_SESSION_REFETCH_INTERVAL_SECONDS') || '120',
};
