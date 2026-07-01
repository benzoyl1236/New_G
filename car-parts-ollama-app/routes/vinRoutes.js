const express = require("express");
const router = express.Router();
const { decodeVIN } = require("../services/vinService");

router.get("/:vin", async (req, res) => {
  try {
    const result = await decodeVIN(req.params.vin);
    res.json(result);
  } catch (error) {
    console.error("VIN Decode Error:", error);

    res.status(500).json({
      error: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;