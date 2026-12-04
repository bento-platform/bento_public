import { BANNER_CACHE_TTL, BANNER_REPO } from '@/env.server';
import type { AnnouncementResponse } from '@/types/announcements';
import { fetchLatestAnnouncement, type AnnouncementSource } from './fetchGithubIssue';

const isHttpUrl = (value: string): boolean => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const disabled = (reason: string): null => {
  console.warn(`Announcement banner disabled: ${reason}`);
  return null;
};

const toSource = (): AnnouncementSource | null => {
  if (!BANNER_REPO) return null;
  if (!isHttpUrl(BANNER_REPO)) {
    return disabled(`BENTO_PUBLIC_BANNER_REPO is not a valid http(s) URL: '${BANNER_REPO}'`);
  }

  const revalidate = Number(BANNER_CACHE_TTL);
  if (!Number.isInteger(revalidate) || revalidate < 0) {
    return disabled(`BENTO_PUBLIC_BANNER_CACHE_TTL must be a non-negative integer: '${BANNER_CACHE_TTL}'`);
  }

  return { repoUrl: BANNER_REPO, revalidate };
};

const bannerSource = toSource();

export async function GET() {
  // Catching here so a bad config is logged once and never reaches GitHub.
  if (!bannerSource) return Response.json(null satisfies AnnouncementResponse);

  try {
    return Response.json((await fetchLatestAnnouncement(bannerSource)) satisfies AnnouncementResponse);
  } catch (err) {
    console.error('Error fetching announcement', err);
    return Response.json(null satisfies AnnouncementResponse);
  }
}
