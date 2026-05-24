const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
    createPolicy,
    getAllPolicies,
    getPolicy,
    updatePolicy,
    deletePolicy,
} = require("../controllers/financePolicyController");

// FINANCE ONLY ROUTES
// Make sure all controller methods exist and are properly exported
router.post("/create", protect, authorize("finance"), createPolicy);
router.get("/", protect, authorize("finance"), getAllPolicies);
router.get("/:id", protect, authorize("finance"), getPolicy);
router.put("/:id", protect, authorize("finance"), updatePolicy);
router.delete("/:id", protect, authorize("finance"), deletePolicy);

module.exports = router;