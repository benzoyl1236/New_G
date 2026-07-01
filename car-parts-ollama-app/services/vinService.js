const fetch = require("node-fetch");
const DECODERS = require("../config/decoders");

const {
  cleanVIN,
  getRegion,
  getManufacturer,
  getYear,
  getModel
} = require("./decoderService");

function localDecode(vin) {
  const make = getManufacturer(vin);
  const modelData = getModel(vin, make);
  const year = getYear(vin);

  return {
    VIN: vin,
    Make: make,
    Model: modelData.model || "Unknown",
    ModelYear: year,
    EngineModel: modelData.engine?.[0] || "Unknown",
    BodyClass: modelData.body || "Unknown",
    Transmission: modelData.transmission || "Unknown"
  };
}

async function decodeVIN(vin) {
  const cleaned = cleanVIN(vin);

  const region = getRegion(cleaned);

  try {
    const response = await fetch(
      DECODERS.NHTSA.url(cleaned)
    );

    const data = await response.json();
    const decoded = DECODERS.NHTSA.parse(data);

    if (
      decoded?.Make &&
      decoded?.Model &&
      decoded?.ModelYear
    ) {
      return {
        vin: cleaned,
        region,
        decoder_used: "NHTSA",
        decoded
      };
    }
  } catch {}

  return {
    vin: cleaned,
    region,
    decoder_used: "LOCAL_DYNAMIC",
    decoded: localDecode(cleaned)
  };
}

module.exports = { decodeVIN };