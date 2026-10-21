const { randomUUID } = require("node:crypto");
const _ImageKitModule = require("@imagekit/nodejs");
const ImageKit = _ImageKitModule.default || _ImageKitModule;
const { toFile } = _ImageKitModule;
const { httpError } = require("../middleware/errors.js");
const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

async function uploadImage(req, res) {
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
}

module.exports = { uploadImage };
