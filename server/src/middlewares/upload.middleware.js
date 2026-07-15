import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

// Memory storage → we stream the buffer straight to Cloudinary, never touch disk
const storage = multer.memoryStorage();

const ALLOWED_MIME_PREFIXES = ["image/", "application/pdf", "text/", "application/msword",
  "application/vnd.openxmlformats-officedocument", "application/zip", "application/vnd.ms-excel"];

const fileFilter = (req, file, cb) => {
  const allowed = ALLOWED_MIME_PREFIXES.some((prefix) => file.mimetype.startsWith(prefix));
  if (!allowed) {
    return cb(ApiError.badRequest(`File type not allowed: ${file.mimetype}`));
  }
  cb(null, true);
};

export const uploadSingleFile = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
}).single("file");
