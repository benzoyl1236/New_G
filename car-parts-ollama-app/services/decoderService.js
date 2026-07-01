const manufacturers = require("../data/manufacturers.json");
const yearCodes = require("../data/yearCodes.json");
const modelPatterns = require("../data/modelPatterns.json");
const VIN_PREFIXES = require("../config/vinRules.json");

function cleanVIN(vin) {
  return vin.toUpperCase().replace(/[IOQ]/g, (char) => {
    return { I: "1", O: "0", Q: "0" }[char];
  });
}

function getRegion(vin) {
  for (const [region, prefixes] of Object.entries(VIN_PREFIXES)) {
    if (prefixes.some((prefix) => vin.startsWith(prefix))) {
      return region;
    }
  }
  return "UNKNOWN";
}

function getManufacturer(vin) {
  const wmi = vin.substring(0, 3);
  return manufacturers[wmi] || "Unknown";
}

function getYear(vin) {
  const code = vin[10];
  return yearCodes[code] || "Unknown";
}

function getModel(vin, make) {
  const patterns = modelPatterns[make];
  if (!patterns) return { model: "Unknown" };

  let extracted = "";

  switch (make) {
    case "BMW":
      extracted = vin.substring(3, 7);
      break;

    case "Porsche":
      extracted = vin.substring(3, 8);
      break;

    default:
      extracted = vin.substring(3, 8);
  }

  const found = patterns[extracted];

  if (!found) return { model: "Unknown" };

  if (make === "Porsche") {
  if (found.modelFamily === "911") {
    const variantCode = vin.substring(8, 10);
    const variant = found.variants?.[variantCode];

    return {
      model: variant
        ? `${found.modelFamily} ${variant}`
        : found.modelFamily,
      engine: found.engine || [],
      body: found.body || "",
      transmission: found.transmission || ""
    };
  }
}

  if (typeof found === "string") {
    return { model: found };
  }

  return found;
}
module.exports = {
  cleanVIN,
  getRegion,
  getManufacturer,
  getYear,
  getModel
};