const { Router } = require("express");
const { authenticate, authorize } = require("../middleware/auth.js");
const { createRequest, getRequests, updateRequestStatus } = require("../controllers/requests.controller.js");
const router = Router();
router.use(authenticate);
router.get("/", getRequests);
router.post("/", authorize("receiver"), createRequest);
router.patch("/:id/status", updateRequestStatus);
module.exports = router;