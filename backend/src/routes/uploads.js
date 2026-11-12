const { Router } = require("express");
const multer = require("multer");
const { authenticate, authorize } = require("../middleware/auth.js");
const { httpError } = require("../lib/httpError.js");
const { uploadImage } = require("../controllers/uploads.controller.js");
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

const handleUpload = (req, res, next) => {
  upload.single("image")(req, res, (error) => {
    if (error) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "Choose an image under 4 MB."
        : error.message || "The image could not be uploaded.";
      return res.status(400).json({ message });
    }
    return next();
  });
};

router.post("/", authenticate, authorize("provider"), handleUpload, uploadImage);
module.exports = router;