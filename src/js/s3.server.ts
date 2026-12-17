// S3 client for the object storage holding study data. server-only keeps the credentials out of the browser bundle.
import 'server-only';

import { S3Client } from '@aws-sdk/client-s3';
import { S3_ACCESS_KEY_ID, S3_ENDPOINT, S3_SECRET_ACCESS_KEY } from '@/env.server';

export const s3 = new S3Client({
  endpoint: S3_ENDPOINT,
  region: 'us-east-1', // Required by the SDK
  forcePathStyle: true,
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
  credentials: {
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
  },
});
