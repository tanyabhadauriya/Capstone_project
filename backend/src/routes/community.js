const { Router } = require("express");
const { authenticate, authorize } = require("../middleware/auth.js");
const { getAdminOverview, getMessages, getStats, markMessageRead } = require("../controllers/community.controller.js");
const router = Router();
router.get("/stats", getStats);
router.get("/messages", authenticate, getMessages);
router.patch("/messages/:id/read", authenticate, markMessageRead);
router.get("/admin/overview", authenticate, authorize("admin"), getAdminOverview);
module.exports = router;