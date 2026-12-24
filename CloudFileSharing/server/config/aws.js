const { S3Client } = require('@aws-sdk/client-s3');

// Accepts "s3.region.backblazeb2.com" with or without https://
const rawEndpoint = (process.env.S3_ENDPOINT || '').trim().replace(/\/+$/, '');
const S3_ENDPOINT = rawEndpoint && !/^https?:\/\//.test(rawEndpoint) ? `https://${rawEndpoint}` : rawEndpoint;

const s3Config = {
  region: process.env.AWS_REGION || 'us-east-1',
};

if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  s3Config.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

// Optional: use an S3-compatible provider (e.g. Backblaze B2) instead of AWS S3
if (S3_ENDPOINT) {
  s3Config.endpoint = S3_ENDPOINT;
  // Newer SDK versions add checksums that some S3-compatible providers reject
  s3Config.requestChecksumCalculation = 'WHEN_REQUIRED';
  s3Config.responseChecksumValidation = 'WHEN_REQUIRED';
}

const s3Client = new S3Client(s3Config);

const S3_BUCKET = process.env.AWS_BUCKET_NAME;
const S3_REGION = process.env.AWS_REGION;

// Base URL of an object, for AWS S3 or a custom endpoint
const getObjectUrl = (key) =>
  S3_ENDPOINT
    ? `${S3_ENDPOINT}/${S3_BUCKET}/${key}`
    : `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}`;

module.exports = { s3Client, S3_BUCKET, S3_REGION, getObjectUrl };
