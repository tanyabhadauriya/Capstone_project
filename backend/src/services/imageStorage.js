const { randomUUID } = require("node:crypto");
const _ImageKitModule = require("@imagekit/nodejs");
const ImageKit = _ImageKitModule.default || _ImageKitModule;
const { httpError } = require("../lib/httpError.js");

async function storeRemoteImage(imageUrl) {
  if (!imageUrl) return "";

  const source = new URL(imageUrl);
  if (source.hostname === "ik.imagekit.io" || source.hostname.endsWith(".ik.imagekit.io")) {
    return imageUrl;
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  if (!privateKey) {
    throw httpError(503, "ImageKit is not configured, so image URLs cannot be copied into permanent storage yet.");
  }

  const extension = /\.(png|webp|jpe?g|gif|avif)$/i.exec(source.pathname)?.[0]?.toLowerCase() || ".jpg";
  const imageKit = new ImageKit({ privateKey });
  try {
    const image = await imageKit.files.upload({
      file: imageUrl,
      fileName: randomUUID() + extension,
      folder: "/foodshare/listings",
    });
    if (image.fileType && image.fileType !== "image") {
      if (image.fileId) await imageKit.files.delete(image.fileId).catch(() => {});
      throw new Error("The URL did not return an image.");
    }
    if (!image.url) throw new Error("ImageKit did not return an image URL.");
    return image.url;
  } catch (error) {
    console.error("ImageKit URL import failed:", error.status || error.name || "unknown error");
    throw httpError(422, "ImageKit could not import this image. Use a public HTTPS image URL or upload the photo file.");
  }
}

module.exports = { storeRemoteImage };
