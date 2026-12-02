import { BANNER_CACHE_TTL, BANNER_REPO } from '@/env.server';
import type { AnnouncementResponse } from '@/types/announcements';
import { fetchLatestAnnouncement } from './fetchGithubIssue';

const isHttpUrl = (value: string): boolean => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const configError = (): string | null => {
  if (!isHttpUrl(BANNER_REPO)) return `BENTO_PUBLIC_BANNER_REPO is not a valid http(s) URL: '${BANNER_REPO}'`;
  if (!Number.isInteger(BANNER_CACHE_TTL) || BANNER_CACHE_TTL < 0)
    return 'BENTO_PUBLIC_BANNER_CACHE_TTL must be a non-negative integer';
  return null;
};

export async function GET() {
  if (!BANNER_REPO) return Response.json(null satisfies AnnouncementResponse);

  const error = configError();
  if (error) {
    console.error('Invalid announcement banner config:', error);
    return Response.json({ error }, { status: 500 });
  }

  let body: AnnouncementResponse = null;
  try {
    body = await fetchLatestAnnouncement({
      repoUrl: BANNER_REPO,
      revalidate: BANNER_CACHE_TTL,
    });
  } catch (err) {
    console.error('Error fetching announcement', err);
  }

  return Response.json(body, { headers: { 'Cache-Control': `public, max-age=${BANNER_CACHE_TTL}` } });
}
