// Server-side environment values, read, checked and normalized in one place. Route handlers import these instead of
// process.env.
// server-only fails the build if a Client Component imports this module; browser code uses @/config instead.
import 'server-only';

import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { z } from 'zod';

import type { PublicConfig } from '@/types/publicConfig';
import { stripTrailingSlash } from '@/utils/env';

// Read at server start, not inlined at build time (no NEXT_PUBLIC_ prefix, no next.config `env` mapping), so the same
// built image can be reconfigured per deployment. src/instrumentation.ts imports this module when the server starts,
// so an invalid environment stops the server before it handles any request.

// `next build` runs without deployment env (e.g. in the Docker build stage), so missing required values are allowed
// there. Malformed values still fail the build.
const isBuild = process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;

const missing = (issue: { input?: unknown }) => (issue.input === undefined ? 'Missing required value' : undefined);

const optionalUrl = z.url({ protocol: /^https?$/ }).optional();
const requiredUrl = isBuild ? optionalUrl : z.url({ protocol: /^https?$/, error: missing });
const requiredString = isBuild ? z.string().optional() : z.string({ error: missing });
const bool = (defaultValue: boolean) =>
  z.stringbool({ truthy: ['true', 't', '1', 'yes'], falsy: ['false', 'f', '0', 'no'] }).default(defaultValue);
const wholeNumber = (defaultValue: number) =>
  z.string().regex(/^\d+$/, 'Expected a whole number, e.g. 32').transform(Number).default(defaultValue);

const schema = z.object({
  // Service URLs
  BENTO_PUBLIC_URL: requiredUrl,
  BENTO_PUBLIC_ADMIN_URL: optionalUrl,
  KATSU_URL: requiredUrl,
  BENTO_AUTHZ_SERVICE_URL: requiredUrl,
  BEACON_URL: optionalUrl,
  BENTO_PUBLIC_APPLY_FOR_ACCESS_URL: optionalUrl,

  // GA4GH service-info ID override
  SERVICE_ID: z.string().optional(),

  // OIDC client and session
  CLIENT_ID: requiredString,
  CLIENT_SECRET: requiredString,
  OPENID_CONFIG_URL: requiredUrl,
  AUTH_SECRET: requiredString,

  // Bento Public display flags
  BENTO_PUBLIC_CLIENT_NAME: z.string().optional(),
  BENTO_PUBLIC_TRANSLATED: bool(false),
  BENTO_PUBLIC_TRANSLATED_LOGO: bool(false),
  BENTO_PUBLIC_LOGO_HEIGHT: wholeNumber(32),
  BENTO_PUBLIC_SHOW_LOGO: bool(true),
  BENTO_PUBLIC_SHOW_HEADER_TITLE: bool(true),
  BENTO_PUBLIC_SHOW_ADMIN_LINK: bool(false),
  BENTO_PUBLIC_SHOW_SIGN_IN: bool(false),
  BENTO_PUBLIC_FORCE_CATALOGUE: bool(false),
  BENTO_PUBLIC_PCGL_MODE: bool(false),
  BENTO_PUBLIC_SHOW_DEV_SETTINGS: bool(false),

  // Theme variables (any CSS color)
  BENTO_PUBLIC_CATALOGUE_HEADER_BACKGROUND: z.string().optional(),
  BENTO_PUBLIC_CATALOGUE_HEADER_TEXT_COLOR: z.string().optional(),

  // Beacon flags
  BENTO_BEACON_UI_ENABLED: bool(false),
  BENTO_BEACON_NETWORK_ENABLED: bool(false),

  // Authentication
  BENTO_PUBLIC_SESSION_REFETCH_INTERVAL_SECONDS: wholeNumber(120),

  // Announcement banner
  BENTO_PUBLIC_BANNER_FEED_SOURCE: optionalUrl,
  BENTO_PUBLIC_BANNER_CACHE_TTL: wholeNumber(3600),
  BENTO_PUBLIC_BANNER_FEED_TOKEN: z.string().optional(),
});

// An empty value counts as unset.
const result = schema.safeParse(Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== '')));
if (!result.success) {
  // prettifyError lists every bad variable with zod's message only, never the value, so secrets stay out of logs.
  throw new Error(`Invalid server environment:\n${z.prettifyError(result.error)}`);
}
const env = result.data;

const url = (value: string | undefined): string => stripTrailingSlash(value ?? '');

// All URLs below have no trailing slash, or are '' when unset.
export const PUBLIC_URL = url(env.BENTO_PUBLIC_URL);
export const ADMIN_URL = url(env.BENTO_PUBLIC_ADMIN_URL);
export const KATSU_URL = url(env.KATSU_URL);
export const AUTHZ_URL = url(env.BENTO_AUTHZ_SERVICE_URL);
export const BEACON_URL = url(env.BEACON_URL);
export const APPLY_FOR_ACCESS_URL = url(env.BENTO_PUBLIC_APPLY_FOR_ACCESS_URL);

export const SERVICE_ID = env.SERVICE_ID;

// OIDC client
export const CLIENT_ID = env.CLIENT_ID ?? '';
// Confidential client secret. Never expose to the browser.
export const CLIENT_SECRET = env.CLIENT_SECRET ?? '';
// Full discovery document URL (…/.well-known/openid-configuration), so it is not slash-normalized.
export const OPENID_CONFIG_URL = env.OPENID_CONFIG_URL ?? '';
// Session cookie encryption key. Required at server start; undefined only during `next build`.
export const AUTH_SECRET = env.AUTH_SECRET;

// GitHub API issues URL for announcement, e.g. 'https://api.github.com/repos/owner/repo/issues'; '' when unset.
export const BANNER_FEED_SOURCE = url(env.BENTO_PUBLIC_BANNER_FEED_SOURCE);
// Seconds the GitHub response stays in Next's data cache.
export const BANNER_CACHE_TTL = env.BENTO_PUBLIC_BANNER_CACHE_TTL;
// GitHub token for the banner feed; Never expose to the browser.
export const BANNER_FEED_TOKEN = env.BENTO_PUBLIC_BANNER_FEED_TOKEN ?? '';

// Browser config, served as JSON by /public/config.json, fetched before the app loads and read in @/config.
// Everything here is public: never add a secret.
export const PUBLIC_CONFIG: PublicConfig = {
  // General branding and configuration
  CLIENT_NAME: env.BENTO_PUBLIC_CLIENT_NAME ?? null,
  ADMIN_URL: ADMIN_URL || null,
  PUBLIC_URL: PUBLIC_URL || null,

  // Bento Public display flags
  TRANSLATED: env.BENTO_PUBLIC_TRANSLATED,
  TRANSLATED_LOGO: env.BENTO_PUBLIC_TRANSLATED_LOGO,
  LOGO_HEIGHT: env.BENTO_PUBLIC_LOGO_HEIGHT,
  SHOW_LOGO: env.BENTO_PUBLIC_SHOW_LOGO,
  SHOW_HEADER_TITLE: env.BENTO_PUBLIC_SHOW_HEADER_TITLE,
  SHOW_ADMIN_LINK: env.BENTO_PUBLIC_SHOW_ADMIN_LINK,
  SHOW_SIGN_IN: env.BENTO_PUBLIC_SHOW_SIGN_IN,
  FORCE_CATALOGUE: env.BENTO_PUBLIC_FORCE_CATALOGUE, // Show data catalogue even with 1 project
  PCGL_MODE: env.BENTO_PUBLIC_PCGL_MODE,
  SHOW_DEV_SETTINGS: env.BENTO_PUBLIC_SHOW_DEV_SETTINGS, // Dev/staging testing only

  // Theme variables
  CATALOGUE_HEADER_BACKGROUND: env.BENTO_PUBLIC_CATALOGUE_HEADER_BACKGROUND,
  CATALOGUE_HEADER_TEXT_COLOR: env.BENTO_PUBLIC_CATALOGUE_HEADER_TEXT_COLOR,

  // Apply-for-access configuration
  APPLY_FOR_ACCESS_URL: APPLY_FOR_ACCESS_URL || null,

  // Beacon configuration and flags
  BEACON_URL: BEACON_URL || null,
  BEACON_UI_ENABLED: env.BENTO_BEACON_UI_ENABLED,
  BEACON_NETWORK_ENABLED: env.BENTO_BEACON_NETWORK_ENABLED,

  // Authentication
  SESSION_REFETCH_INTERVAL_SECONDS: env.BENTO_PUBLIC_SESSION_REFETCH_INTERVAL_SECONDS,
};
