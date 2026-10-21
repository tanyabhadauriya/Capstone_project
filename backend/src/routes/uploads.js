import { Router } from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import ImageKit, { toFile } from "@imagekit/nodejs";
import { authenticate, authorize } from "../middleware/auth.js";
import { httpError } from "../middleware/errors.js";

const router = Router();
const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    if (!extensions[file.mimetype]) return done(httpError(400, "Choose a JPG, PNG, or WebP image under 4 MB."));
    return done(null, true);
  },
});

router.post("/", authenticate, authorize("provider"), upload.single("image"), async (req, res) => {
  if (!req.file) throw httpError(400, "Choose an image to upload.");
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  if (!privateKey) throw httpError(503, "Image uploads are not configured. Add IMAGEKIT_PRIVATE_KEY to the project .env file.");

  const imageKit = new ImageKit({ privateKey });
  const fileName = `${randomUUID()}${extensions[req.file.mimetype]}`;
  const image = await imageKit.files.upload({
    file: await toFile(req.file.buffer, fileName),
    fileName,
    folder: "/foodshare/listings",
  });
  return res.status(201).json({ imageUrl: image.url, fileId: image.fileId });
});

export default router;
