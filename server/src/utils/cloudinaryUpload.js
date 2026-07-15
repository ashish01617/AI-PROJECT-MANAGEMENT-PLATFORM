import { Readable } from "stream";
import cloudinary from "../config/cloudinary.js";

/**
 * Streams an in-memory buffer (from multer's memoryStorage) straight to
 * Cloudinary without writing a temp file to disk — keeps the request
 * handler stateless, which matters once this app runs on more than one
 * server instance behind a load balancer.
 */
export const uploadToCloudinary = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    Readable.from(buffer).pipe(uploadStream);
  });

export const deleteFromCloudinary = (publicId, options = {}) => {
  if (!publicId) return Promise.resolve();
  return cloudinary.uploader.destroy(publicId, options);
};
