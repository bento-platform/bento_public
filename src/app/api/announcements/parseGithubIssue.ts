/**
 * taken from: https://github.com/Pan-Canadian-Genome-Library/pcgl-common-react-components/blob/main/packages/announcements/README.md
 */

import type { Announcement, AnnouncementType } from '@/types/announcements';

export interface GithubIssue {
  number: number;
  title: string;
  body: string | null;
  author_association: string;
  pull_request?: unknown;
}

const fields = {
  type: 'Announcement type',
  enDescription: 'Description (EN)',
  frTitle: 'Title (FR)',
  frDescription: 'Description (FR)',
} as const;

const trustedAuthors = new Set(['OWNER', 'COLLABORATOR']);

const announcementTypes = new Set<string>(['success', 'info', 'warning', 'error']);

const titlePrefix = /^\[Announcement\]:\s*/i;

const readSections = (body: string): Map<string, string> => {
  const sections = new Map<string, string>();
  const parts = body.replace(/\r\n/g, '\n').split(/^### /m).slice(1);
  for (const part of parts) {
    const newline = part.indexOf('\n');
    const label = (newline === -1 ? part : part.slice(0, newline)).trim();
    const value = newline === -1 ? '' : part.slice(newline + 1).trim();
    sections.set(label, value === '_No response_' ? '' : value);
  }
  return sections;
};

/**
 * Parses issues created from the PCGL banner issue form; `fields` and `titlePrefix` must match its labels and title.
 * @see https://github.com/Pan-Canadian-Genome-Library/pcgl-common-react-components/blob/main/.github/ISSUE_TEMPLATE/banner.yml
 */
export const issueToAnnouncement = (issue: GithubIssue): Announcement | null => {
  const reject = (reason: string): null => {
    console.warn(`Issue #${issue.number} is not a valid announcement: ${reason}`);
    return null;
  };

  if (issue.pull_request) return reject('it is a pull request');
  if (!trustedAuthors.has(issue.author_association)) {
    return reject(`author association '${issue.author_association}' is not trusted`);
  }

  const sections = readSections(issue.body ?? '');
  const type = sections.get(fields.type) ?? '';
  const enTitle = issue.title.replace(titlePrefix, '').trim();
  const enDescription = sections.get(fields.enDescription) ?? '';
  const frTitle = sections.get(fields.frTitle) ?? '';
  const frDescription = sections.get(fields.frDescription) ?? '';

  const missing = Object.entries({
    'Title (EN)': enTitle,
    [fields.type]: type,
    [fields.enDescription]: enDescription,
    [fields.frTitle]: frTitle,
    [fields.frDescription]: frDescription,
  })
    .filter(([, value]) => !value)
    .map(([label]) => label);
  if (missing.length) console.warn(`Issue #${issue.number} is missing fields: ${missing.join(', ')}`);

  if (!enTitle || !enDescription) return reject('English title and description are required');
  if (!announcementTypes.has(type)) {
    return reject(`'${type}' is not one of: ${[...announcementTypes].join(', ')}`);
  }

  const translations: Announcement['translations'] = {
    en: { title: enTitle, description: enDescription },
  };
  if (frTitle && frDescription) translations.fr = { title: frTitle, description: frDescription };

  return {
    id: String(issue.number),
    type: type as AnnouncementType,
    defaultLocale: 'en',
    translations,
  };
};
