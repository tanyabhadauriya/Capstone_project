const { randomUUID } = require("node:crypto");
const _ImageKitModule = require("@imagekit/nodejs");
const ImageKit = _ImageKitModule.default || _ImageKitModule;
const { toFile } = _ImageKitModule;
const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

async function uploadImage(req, res) {
  try {
    if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
    if (!privateKey) return res.status(503).json({ message: "Image uploads are not configured. Add IMAGEKIT_PRIVATE_KEY to the project .env file." });
    const imageKit = new ImageKit({ privateKey });
    const fileName = `${randomUUID()}${extensions[req.file.mimetype]}`;
    const image = await imageKit.files.upload({
      file: await toFile(req.file.buffer, fileName),
      fileName,
      folder: "/foodshare/listings",
    });
    return res.status(201).json({ imageUrl: image.url, fileId: image.fileId });

  } catch (error) {
    console.error(error);
    const status = error.status || (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
  }
}

module.exports = { uploadImage };
