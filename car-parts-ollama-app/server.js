const express = require("express");
const path = require("path");

const vinRoutes = require("./routes/vinRoutes");
const partsRoutes = require("./routes/partsRoutes");

const app = express();
const PORT = process.env.PORT || 3005;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/favicon.ico", (req, res) => res.status(204));

app.use("/api/decode-vin", vinRoutes);
app.use("/api/parts", partsRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Running at http://localhost:${PORT}`);
});