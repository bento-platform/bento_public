import type { Announcement } from '@/types/announcements';
import { issueToAnnouncement, type GithubIssue } from './parseGithubIssue';

export interface AnnouncementSource {
  repoUrl: string;
  revalidate: number; // Seconds Next keeps the GitHub response in its data cache
  token: string;
}

const label = 'announcement';

const latestIssuesUrl = (repoUrl: string) => {
  const query = new URLSearchParams({
    labels: label,
    state: 'open',
    sort: 'created',
    direction: 'desc',
    per_page: '1',
  });
  return `${encodeURI(repoUrl)}?${query}`;
};

const errorMessage = async (response: Response): Promise<string> => {
  const text = await response.text();
  try {
    return (JSON.parse(text) as { message?: string }).message ?? text.slice(0, 200);
  } catch {
    return text.slice(0, 200);
  }
};

export const fetchLatestAnnouncement = async ({
  repoUrl,
  revalidate,
  token,
}: AnnouncementSource): Promise<Announcement | null> => {
  const response = await fetch(latestIssuesUrl(repoUrl), {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    next: { revalidate },
  });
  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining') ?? 'unknown';
    throw new Error(
      `GitHub responded ${response.status} (rate limit remaining: ${remaining}): ${await errorMessage(response)}`
    );
  }

  const issues = (await response.json()) as GithubIssue[];
  for (const issue of issues) {
    const announcement = issueToAnnouncement(issue);
    if (announcement) return announcement;
  }
  return null;
};
