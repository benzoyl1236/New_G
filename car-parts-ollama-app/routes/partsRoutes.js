const express = require("express");
const router = express.Router();

router.get("/:vin/:part", async (req, res) => {
  const { vin, part } = req.params;

  res.json({
    vin,
    requested_part: part,
    message: "OEM part lookup ready for next integration"
  });
});

module.exports = router;