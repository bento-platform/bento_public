import type { Announcement } from '@/types/announcements';
import { issueToAnnouncement, type GithubIssue } from './parseGithubIssue';

export interface AnnouncementSource {
  repoUrl: string;
  revalidate: number; // Seconds Next keeps the GitHub response in its data cache
  token: string;
}

const label = 'announcement';
const apiVersion = '2026-03-10';
const versionLogTag = '[github-api-version]';
let deprecationWarned = false;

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
    const { message, errors } = JSON.parse(text) as { message?: string; errors?: unknown };
    if (!message) return text.slice(0, 200);
    if (errors === undefined) return message;
    return `${message}: ${typeof errors === 'string' ? errors : JSON.stringify(errors)}`;
  } catch {
    return text.slice(0, 200);
  }
};

const warnIfDeprecated = (response: Response) => {
  const deprecation = response.headers.get('deprecation');
  if (!deprecation || deprecationWarned) return;
  deprecationWarned = true;
  const sunset = response.headers.get('sunset') ?? 'unknown';
  console.warn(
    `${versionLogTag} API version ${apiVersion} will be closing down, ${deprecation}, and will be gone, ${sunset}`
  );
};

export const fetchLatestAnnouncement = async ({
  repoUrl,
  revalidate,
  token,
}: AnnouncementSource): Promise<Announcement | null> => {
  const response = await fetch(latestIssuesUrl(repoUrl), {
    headers: {
      'X-GitHub-Api-Version': apiVersion,
      Accept: 'application/vnd.github+json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    next: { revalidate },
  });
  warnIfDeprecated(response);
  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining') ?? 'unknown';
    const detail = await errorMessage(response);
    const tag = response.status === 400 && detail.includes('X-GitHub-API-Version') ? `${versionLogTag} ` : '';
    throw new Error(`${tag}GitHub responded ${response.status} (rate limit remaining: ${remaining}): ${detail}`);
  }

  const issues = (await response.json()) as GithubIssue[];
  for (const issue of issues) {
    const announcement = issueToAnnouncement(issue);
    if (announcement) return announcement;
  }
  return null;
};
