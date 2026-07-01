const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "data");

function ensureFile(filePath, defaultValue) {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }
}

function readJson(fileName, defaultValue = []) {
  const filePath = path.join(dataDir, fileName);
  ensureFile(filePath, defaultValue);

  const raw = fs.readFileSync(filePath, "utf-8").trim();

  if (!raw) {
    writeJson(fileName, defaultValue);
    return defaultValue;
  }

  try {
    return JSON.parse(raw);
  } catch (err) {
    writeJson(fileName, defaultValue);
    return defaultValue;
  }
}

function writeJson(fileName, data) {
  const filePath = path.join(dataDir, fileName);
  ensureFile(filePath, []);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

module.exports = { readJson, writeJson };
