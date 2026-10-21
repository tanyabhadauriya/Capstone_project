const { Router } = require("express");
const multer = require("multer");
const { authenticate, authorize } = require("../middleware/auth.js");
const { httpError } = require("../middleware/errors.js");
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

router.post("/", authenticate, authorize("provider"), upload.single("image"), uploadImage);
module.exports = router;