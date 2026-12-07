import { GetObjectCommand, HeadObjectCommand, S3ServiceException } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { downloadMetadata, makeProjectDatasetDataTypeResource, makeResourceKey } from 'bento-auth-js';
import type { NextRequest } from 'next/server';
import {
  AUTHZ_URL,
  KATSU_URL,
  PUBLIC_CONFIG,
  S3_ACCESS_KEY_ID,
  S3_BUCKET,
  S3_COMBINED_PREFIX,
  S3_ENDPOINT,
  S3_SECRET_ACCESS_KEY,
} from '@/env.server';
import { s3 } from '@/s3.server';
import type { ProjectsResponse } from '@/types/metadata';
import { fetchPermissions, makeUpstreamHeaders } from '@/utils/upstream';

const FORMATS = ['zip', 'xlsx'];
const ID_PATTERN = /^[\w.-]+$/;
const URL_LIFETIME_SECONDS = 60;

// Every response depends on the user's session, so shared caches must never store it.
const NO_STORE = { 'Cache-Control': 'no-store' };
const error = (message: string, status: number) => Response.json({ message }, { status, headers: NO_STORE });

/**
 * Whether the study (a Katsu dataset) belongs to the project. Both IDs come from the URL, but the object key has only
 * the study ID: without this, access to one project would allow downloading another project's study.
 */
const isStudyInProject = async (projectId: string, studyId: string, headers: Headers): Promise<boolean> => {
  const res = await fetch(`${KATSU_URL}/api/projects`, { headers });
  if (!res.ok) throw new Error(`Katsu responded with ${res.status}`);
  const { results } = (await res.json()) as ProjectsResponse;
  return results.some((p) => p.identifier === projectId && p.datasets.some((d) => d.identifier === studyId));
};

/**
 * Same check as useDatasetAccess in PCGL mode: download:metadata on the study's experiment data type, which PCGL grants
 * on DACO approval.
 */
const canDownload = async (project: string, studyId: string, headers: Headers): Promise<boolean> => {
  const resource = makeProjectDatasetDataTypeResource(project, studyId, 'experiment');
  const permissions = await fetchPermissions([resource], headers);
  return permissions[makeResourceKey(resource)].includes(downloadMetadata);
};

/** PCGL only: redirects to a short-lived URL for a study's combined submission snapshot in object storage. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string; studyId: string; format: string }> }
) {
  if (!PUBLIC_CONFIG.PCGL_MODE) return error('Not found', 404);

  const { projectId, studyId, format } = await params;
  if (![projectId, studyId].every((id) => ID_PATTERN.test(id)) || !FORMATS.includes(format)) {
    return error('Bad request', 400);
  }

  if (!KATSU_URL || !AUTHZ_URL || !S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    console.error('KATSU_URL, BENTO_AUTHZ_SERVICE_URL and the S3_* variables must be set to download study data');
    return error('Study downloads are not configured', 500);
  }

  // Any failure to check access denies the download.
  try {
    const headers = await makeUpstreamHeaders(request);
    if (!(await isStudyInProject(projectId, studyId, headers))) return error('Not found', 404);
    if (!(await canDownload(projectId, studyId, headers))) return error('Forbidden', 403);
  } catch (err) {
    console.error(`Error checking access to study ${studyId}`, err);
    return error('Could not check access', 502);
  }

  const object = { Bucket: S3_BUCKET, Key: `${S3_COMBINED_PREFIX}${studyId}.${format}` };
  try {
    await s3.send(new HeadObjectCommand(object));
  } catch (err) {
    if (err instanceof S3ServiceException && err.$metadata.httpStatusCode === 404) return error('Not found', 404);
    throw err;
  }

  // As an attachment, the browser saves the file instead of leaving the page to show it.
  const download = new GetObjectCommand({
    ...object,
    ResponseContentDisposition: `attachment; filename="${studyId}.${format}"`,
  });
  const url = await getSignedUrl(s3, download, { expiresIn: URL_LIFETIME_SECONDS });
  return new Response(null, { status: 302, headers: { ...NO_STORE, Location: url } });
}
