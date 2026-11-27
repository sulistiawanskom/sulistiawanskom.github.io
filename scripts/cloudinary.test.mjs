import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import {
  getCloudinaryClient,
  getImageDeliveryUrl,
  uploadImage,
} from '../server/features/cloudinary/cloudinary.js';

const credentialKeys = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];
const previousCredentials = Object.fromEntries(
  credentialKeys.map((key) => [key, process.env[key]]),
);

function setTestCredentials() {
  process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
  process.env.CLOUDINARY_API_KEY = 'test-api-key';
  process.env.CLOUDINARY_API_SECRET = 'test-api-secret';
}

after(() => {
  for (const [key, value] of Object.entries(previousCredentials)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('requires all server credentials before configuring the SDK', () => {
  for (const key of credentialKeys) delete process.env[key];

  assert.throws(
    () => getCloudinaryClient(),
    /CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET/,
  );
});

test('configures the SDK only with server environment values', () => {
  setTestCredentials();

  const client = getCloudinaryClient();
  assert.equal(client.config().cloud_name, 'test-cloud');
  assert.equal(client.config().api_key, 'test-api-key');
});

test('creates an optimized HTTPS delivery URL with requested transformations', () => {
  setTestCredentials();

  const url = getImageDeliveryUrl('portfolio/sample', {
    width: 500,
    height: 500,
    crop: 'auto',
  });

  assert.match(url, /^https:\/\/res\.cloudinary\.com\/test-cloud\/image\/upload\//);
  assert.match(url, /f_auto/);
  assert.match(url, /q_auto/);
  assert.match(url, /w_500/);
  assert.match(url, /h_500/);
  assert.match(url, /portfolio\/sample/);
});

test('rejects empty image sources before calling Cloudinary', async () => {
  setTestCredentials();

  await assert.rejects(
    () => uploadImage('  '),
    { name: 'TypeError', message: 'Image source must be a non-empty string.' },
  );
});
