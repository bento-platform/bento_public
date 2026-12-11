import { BANNER_CACHE_TTL, BANNER_FEED_SOURCE, BANNER_FEED_TOKEN } from '@/env.server';
import type { AnnouncementResponse } from '@/types/announcements';
import { fetchLatestAnnouncement, type AnnouncementSource } from './fetchGithubIssue';

const toSource = (): AnnouncementSource | null => {
  if (!BANNER_FEED_SOURCE) {
    console.info('Announcement banner off: BENTO_PUBLIC_BANNER_FEED_SOURCE not set');
    return null;
  }

  const revalidate = Number(BANNER_CACHE_TTL);
  if (!Number.isInteger(revalidate) || revalidate < 0) {
    console.warn(
      `Announcement banner off: BENTO_PUBLIC_BANNER_CACHE_TTL must be a non-negative integer, got '${BANNER_CACHE_TTL}'`
    );
    return null;
  }

  return { repoUrl: BANNER_FEED_SOURCE, revalidate, token: BANNER_FEED_TOKEN };
};

const bannerSource = toSource();

export async function GET() {
  // Config is checked once at load, so a bad config is logged once and never reaches GitHub.
  if (!bannerSource) return Response.json(null satisfies AnnouncementResponse);

  try {
    return Response.json((await fetchLatestAnnouncement(bannerSource)) satisfies AnnouncementResponse);
  } catch (err) {
    console.error('Error fetching announcement', err);
    return Response.json(null satisfies AnnouncementResponse);
  }
}
