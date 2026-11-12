const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const { authenticate, authorize } = require("../middleware/auth.js");
const { createListing, getListing, getListings, getMyListings, removeListing, updateListing } = require("../controllers/listings.controller.js");
const router = Router();
const imageImportLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => !String(req.body.imageUrl || "").trim(),
  message: { message: "Too many image imports. Please try again in 15 minutes." },
});
router.get("/mine", authenticate, authorize("provider"), getMyListings);
router.get("/", getListings);
router.get("/:id", getListing);
router.post("/", authenticate, authorize("provider"), imageImportLimiter, createListing);
router.patch("/:id", authenticate, imageImportLimiter, updateListing);
router.delete("/:id", authenticate, removeListing);
module.exports = router;