const DECODERS = {
  NHTSA: {
    name: "NHTSA",
    url: (vin) =>
      `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${vin}?format=json`,
    parse: (data) => {
      const d = data?.Results?.[0];

      if (!d) return null;

      return {
        VIN: d.VIN || "",
        Make: d.Make || "",
        Model: d.Model || "",
        ModelYear: d.ModelYear || "",
        EngineModel: d.EngineModel || "",
        BodyClass: d.BodyClass || "",
        Transmission: d.TransmissionStyle || ""
      };
    }
  }
};

module.exports = DECODERS;