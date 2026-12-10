// routes/groupRoutes.js
const express = require("express");
const router = express.Router();
const {
  getGroupPage,
  createGroup,
  joinGroup,
} = require("../controllers/groupController");

// @route GET /groups
router.get("/", getGroupPage);

// @route POST /groups
router.post("/", createGroup);

// @route POST /groups/join
router.post("/join", joinGroup);

module.exports = router;
