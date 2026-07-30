const streamifier = require('streamifier');
const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

/**
 * Uploads a single file buffer (from multer memoryStorage) to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder
 * @returns {Promise<{url: string, publicId: string}>}
 */
const uploadBuffer = (buffer, folder = 'lost-and-found') =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', transformation: [{ width: 1200, crop: 'limit' }] },
      (error, result) => {
        if (error) return reject(ApiError.internal(`Image upload failed: ${error.message}`));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });

/**
 * Uploads multiple files in parallel.
 * @param {Array<Express.Multer.File>} files
 * @param {string} folder
 */
const uploadMultiple = async (files = [], folder = 'lost-and-found') => {
  if (!files.length) return [];
  const uploads = files.map((file) => uploadBuffer(file.buffer, folder));
  return Promise.all(uploads);
};

/**
 * Deletes an image from Cloudinary by its publicId. Failures are logged
 * but not thrown, so a failed cleanup never blocks the primary operation.
 */
const deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Failed to delete Cloudinary image ${publicId}:`, error.message);
  }
};

const deleteMultiple = async (publicIds = []) => {
  await Promise.all(publicIds.map((id) => deleteImage(id)));
};

module.exports = { uploadBuffer, uploadMultiple, deleteImage, deleteMultiple };
