import { v2 as cloudinary } from 'cloudinary';

const CLOUDINARY_ENV_KEYS = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

/**
 * Validates Cloudinary credentials and configures the server-side SDK.
 * @returns {typeof cloudinary} Configured Cloudinary SDK instance.
 */
export function getCloudinaryClient() {
  const missing = CLOUDINARY_ENV_KEYS.filter((key) => !process.env[key]?.trim());
  if (missing.length) {
    throw new Error(`Missing Cloudinary configuration: ${missing.join(', ')}`);
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME.trim(),
    api_key: process.env.CLOUDINARY_API_KEY.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET.trim(),
    secure: true,
  });

  return cloudinary;
}

/**
 * Uploads a server-accessible image source using the configured Cloudinary account.
 * @param {string} source Local path, data URI, or trusted remote image URL.
 * @param {Record<string, unknown>} options Cloudinary upload options.
 * @returns {Promise<import('cloudinary').UploadApiResponse>} Cloudinary upload result.
 */
export async function uploadImage(source, options = {}) {
  if (typeof source !== 'string' || !source.trim()) {
    throw new TypeError('Image source must be a non-empty string.');
  }

  const client = getCloudinaryClient();
  return client.uploader.upload(source, {
    ...options,
    resource_type: 'image',
  });
}

/**
 * Builds an optimized Cloudinary delivery URL without exposing API credentials.
 * @param {string} publicId Cloudinary public ID for an image.
 * @param {Record<string, unknown>} transformations Optional delivery transformations.
 * @returns {string} HTTPS image delivery URL.
 */
export function getImageDeliveryUrl(publicId, transformations = {}) {
  if (typeof publicId !== 'string' || !publicId.trim()) {
    throw new TypeError('Cloudinary public ID must be a non-empty string.');
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  if (!cloudName) {
    throw new Error('Missing Cloudinary configuration: CLOUDINARY_CLOUD_NAME');
  }

  return cloudinary.url(publicId, {
    cloud_name: cloudName,
    secure: true,
    fetch_format: 'auto',
    quality: 'auto',
    ...transformations,
  });
}
