const express = require("express");
const path = require("path");

const app = express();
const PORT = 3005;

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Complete decoder configuration
const DECODERS = {
  DB_VIN: {
    name: "DB.VIN API",
    url: (vin) => `https://db.vin/api/v1/vin/${vin}`,
    parse: (data) => ({
      VIN: data.vin || "",
      Make: data.brand || "",
      Model: data.model || "",
      ModelYear: data.year || "",
      Manufacturer: data.brand || "",
      PlantCountry: data.registrationCountry || "",
      BodyClass: data.bodyType || "",
      EngineModel: data.engine || "",
      FuelType: data.fuelType || "",
      Color: data.color || "",
      Version: data.version || "",
      Mileage: data.mileage || "",
      Price: data.price || "",
      Currency: data.currency || "",
      Doors: data.doors || "",
      DriveType: data.driveType || "",
      Transmission: data.transmission || "",
      EngineCylinders: data.cylinders || "",
      EngineDisplacement: data.displacement || "",
      DriveType: data.driveType || ""
    })
  },
  
  NHTSA: {
    name: "NHTSA API",
    url: (vin) => `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${vin}?format=json`,
    parse: (data) => {
      const d = data.Results && data.Results.length > 0 ? data.Results[0] : null;
      return d ? {
        VIN: d.VIN || "",
        Make: d.Make || "",
        Model: d.Model || "",
        ModelYear: d.ModelYear || "",
        Manufacturer: d.Manufacturer || "",
        PlantCountry: d.PlantCountry || "",
        BodyClass: d.BodyClass || "",
        EngineModel: d.EngineModel || "",
        FuelType: d.FuelType || "",
        Color: "",
        Version: "",
        Mileage: "",
        Price: "",
        Currency: "",
        Doors: "",
        DriveType: d.DriveType || "",
        Transmission: d.TransmissionStyle || "",
        EngineCylinders: d.EngineCylinders || "",
        EngineDisplacement: d.DisplacementL || ""
      } : null;
    }
  },

  VINDECODER_EU: {
    name: "Vindecoder.eu",
    url: (vin) => `https://api.vindecoder.eu/api/v1/vin/${vin}`,
    parse: (data) => {
      const d = data.data || data;
      return {
        VIN: d.vin || "",
        Make: d.make || d.brand || "",
        Model: d.model || "",
        ModelYear: d.year || d.modelYear || "",
        Manufacturer: d.manufacturer || d.make || "",
        PlantCountry: d.plantCountry || d.country || "",
        BodyClass: d.bodyType || d.body || "",
        EngineModel: d.engine || d.engineModel || "",
        FuelType: d.fuelType || d.fuel || "",
        Color: d.color || "",
        Version: d.version || d.trim || "",
        Mileage: d.mileage || "",
        Price: d.price || "",
        Currency: d.currency || "",
        Doors: d.doors || "",
        DriveType: d.driveType || "",
        Transmission: d.transmission || d.transmissionStyle || "",
        EngineCylinders: d.cylinders || "",
        EngineDisplacement: d.displacement || ""
      };
    }
  },

  // Additional free decoders
  CARFLAKE: {
    name: "CarFlake API",
    url: (vin) => `https://api.carflake.com/vin/${vin}`,
    parse: (data) => {
      const d = data.data || data;
      return {
        VIN: d.vin || "",
        Make: d.make || d.brand || "",
        Model: d.model || "",
        ModelYear: d.year || d.modelYear || "",
        Manufacturer: d.manufacturer || d.make || "",
        PlantCountry: d.country || "",
        BodyClass: d.bodyType || d.body || "",
        EngineModel: d.engine || "",
        FuelType: d.fuelType || "",
        Color: d.color || "",
        Version: d.version || d.trim || "",
        Mileage: d.mileage || "",
        Price: d.price || "",
        Currency: d.currency || "",
        Doors: d.doors || "",
        DriveType: d.driveType || "",
        Transmission: d.transmission || "",
        EngineCylinders: d.cylinders || "",
        EngineDisplacement: d.displacement || ""
      };
    }
  }
};

// Complete VIN prefix database - ALL manufacturers
const VIN_PREFIXES = {
  // 🇺🇸 USA Manufacturers
  US: [
    '1FA', '1FB', '1FC', '1FD', '1FM', '1FT', '1FU', '1FV', // Ford
    '1GC', '1GD', '1GE', '1GG', '1GH', '1GJ', '1GK', '1GM', '1GN', '1GT', '1G1', '1G2', '1G3', // Chevrolet/GMC
    '1HG', '1HH', '1HJ', '1HK', '1HL', '1HM', '1HN', // Honda
    '1J4', '1J8', // Jeep
    '1ME', // Mercury
    '1N4', '1N6', // Nissan
    '1NX', // Toyota (US)
    '1P3', // Plymouth
    '1YV', // Mazda
    '1ZV', // Ford Mustang
    '2FA', '2FB', '2FC', '2FD', '2FM', '2FT', // Ford (Canada)
    '2G1', '2G2', '2GC', '2GD', // Chevrolet (Canada)
    '2HG', // Honda (Canada)
    '2HK', // Honda (Canada)
    '2HM', // Hyundai (Canada)
    '2M', // Mercury
    '2T', // Toyota (Canada)
    '3FA', '3FB', '3FC', '3FD', '3FM', '3FT', // Ford (Mexico)
    '3G1', '3G2', '3GC', '3GD', // Chevrolet (Mexico)
    '3HG', // Honda (Mexico)
    '3N', // Nissan (Mexico)
    '3VW', // VW (Mexico)
    '4F', '4M', '4T', '4S', // Various
    '5J', '5L', '5N', '5T', '5YJ', // Tesla
    '5UX', // BMW (US)
    '5YJ' // Tesla
  ],
  
  // 🇯🇵 Japan Manufacturers
  JAPAN: [
    'JF1', 'JF2', // Subaru
    'JHA', 'JHB', 'JHC', 'JHD', 'JHE', 'JHF', // Hino
    'JHG', 'JHH', 'JHJ', 'JHK', 'JHL', 'JHM', 'JHN', 'JHR', // Honda
    'JK', // Kawasaki
    'JL', // Mitsubishi Fuso
    'JM1', 'JM6', // Mazda
    'JN1', 'JN6', 'JN8', // Nissan
    'JS', // Suzuki
    'JT', 'JTB', 'JTD', 'JTE', 'JTF', 'JTG', 'JTH', 'JTJ', 'JTK', 'JTL', 'JTM', 'JTN', // Toyota/Lexus
    'JY', // Yamaha
    'JA', // Isuzu
    'JC', // Mitsubishi
    'JH', // Honda
    'JK', // Kawasaki
    'JL', // Mitsubishi Fuso
    'JM', // Mazda
    'JN', // Nissan
    'JS', // Suzuki
    'JT', // Toyota
    'JY' // Yamaha
  ],
  
  // 🇩🇪 Germany Manufacturers
  GERMANY: [
    'WBA', 'WBS', // BMW
    'WDB', 'WDC', 'WDD', 'WDF', 'WDG', 'WDH', 'WDJ', 'WDK', // Mercedes-Benz
    'WAU', 'WUA', // Audi
    'WVG', 'WVW', // VW
    'WMW', // MINI
    'WOL', // Opel
    'WP0', 'WP1', // Porsche
    'W09', // Smart
    'W04', // Alpina
    'W12', // Maybach
    'W1K', // Mercedes
    'W1N', // Mercedes
    'W1T', // Mercedes
    'W1V' // Mercedes
  ],
  
  // 🇬🇧 UK Manufacturers
  UK: [
    'SAJ', // Jaguar
    'SAL', // Land Rover
    'SCA', // Rolls-Royce
    'SCB', // Bentley
    'SCF', // Aston Martin
    'SDB', // Lotus
    'SHS', // Honda UK
    'SJ', // Jaguar
    'SK', // Land Rover
    'SL', // Land Rover
    'SM', // Land Rover
    'SN', // Land Rover
    'SP', // Land Rover
    'SS' // Land Rover
  ],
  
  // 🇫🇷 France Manufacturers
  FRANCE: [
    'VF1', // Renault
    'VF3', // Peugeot
    'VF7', // Citroen
    'VSA', // Peugeot
    'VSB', // Peugeot
    'VSC', // Citroen
    'VSD', // Citroen
    'VSE', // Renault
    'VSF', // Renault
    'VSG', // Renault
    'VSH', // Renault
    'VSJ', // Renault
    'VSK', // Renault
    'VSL', // Renault
    'VSM', // Renault
    'VSN', // Renault
    'VSP', // Renault
    'VSQ', // Renault
    'VSR', // Renault
    'VSS' // Renault
  ],
  
  // 🇮🇹 Italy Manufacturers
  ITALY: [
    'ZAM', // Maserati
    'ZAR', // Alfa Romeo
    'ZAA', // Maserati
    'ZAP', // Maserati
    'ZFA', // Fiat
    'ZFF', // Ferrari
    'ZLA', // Lancia
    'ZPA', // Pagani
    'ZPT', // Piaggio
    'ZDM', // Ducati
    'ZD0', // Ducati
    'ZD4', // Ducati
    'ZAG', // Zagato
    'ZAL', // Alfa Romeo
    'ZAP', // Maserati
    'ZAR', // Alfa Romeo
    'ZAS', // Alfa Romeo
    'ZAT' // Alfa Romeo
  ],
  
  // 🇸🇪 Sweden Manufacturers
  SWEDEN: [
    'YV1', 'YV4', // Volvo
    'YS3', // Saab
    'YS4', // Saab
    'YV2', // Volvo
    'YV3' // Volvo
  ],
  
  // 🇰🇷 South Korea Manufacturers
  KOREA: [
    'KLA', // Hyundai
    'KMC', // Hyundai
    'KMH', // Hyundai
    'KMJ', // Hyundai
    'KMT', // Hyundai
    'KNA', // Kia
    'KNC', // Kia
    'KND', // Kia
    'KNH', // Kia
    'KNJ', // Kia
    'KNT', // Kia
    'KPA', // Kia
    'KPB', // Kia
    'KPH', // Kia
    'KPJ', // Kia
    'KPT', // Kia
    'KPU', // Kia
    'KPV', // Kia
    'KPW', // Kia
    'KPX' // Kia
  ],
  
  // 🇨🇳 China Manufacturers
  CHINA: [
    'LAV', // Haima
    'LBE', // BAIC
    'LBM', // BAIC
    'LBS', // BAIC
    'LBV', // BMW Brilliance
    'LCA', // Geely
    'LDC', // Dongfeng
    'LDD', // Dongfeng
    'LDN', // Dongfeng
    'LDY', // Dongfeng
    'LE4', // Beijing Benz
    'LEF', // Jiangling
    'LFB', // FAW
    'LFM', // FAW
    'LFP', // FAW
    'LFT', // FAW
    'LFV', // FAW-VW
    'LGB', // Dongfeng Nissan
    'LGG', // Wuling
    'LGH', // SAIC
    'LGJ', // SAIC
    'LGK', // SAIC
    'LGM', // SAIC
    'LGN', // SAIC
    'LGW', // Great Wall
    'LHG', // Guangqi Honda
    'LJ1', // JAC
    'LJB', // JAC
    'LJC', // JAC
    'LJD', // JAC
    'LJE', // JAC
    'LJF', // JAC
    'LJG', // JAC
    'LJH', // JAC
    'LJJ', // JAC
    'LJK', // JAC
    'LJL', // JAC
    'LJM', // JAC
    'LJN', // JAC
    'LJP', // JAC
    'LJQ', // JAC
    'LJR', // JAC
    'LJS', // JAC
    'LJT', // JAC
    'LJU', // JAC
    'LJV', // JAC
    'LJW', // JAC
    'LJX', // JAC
    'LJY', // JAC
    'LJZ', // JAC
    'LL6', // Changfeng
    'LLV', // Lifan
    'LNB', // Beijing Auto
    'LNY', // Nanjing Auto
    'LPA', // Golden Dragon
    'LPR', // Golden Dragon
    'LPS', // Golden Dragon
    'LPT', // Golden Dragon
    'LPU', // Golden Dragon
    'LPV', // Golden Dragon
    'LPW', // Golden Dragon
    'LPX', // Golden Dragon
    'LPY', // Golden Dragon
    'LPZ', // Golden Dragon
    'LSA', // Shanghai Auto
    'LSF', // Shanghai Auto
    'LSG', // SAIC-GM
    'LSH', // SAIC
    'LSJ', // SAIC
    'LSK', // SAIC
    'LSL', // SAIC
    'LSM', // SAIC
    'LSN', // SAIC
    'LSO', // SAIC
    'LSP', // SAIC
    'LSQ', // SAIC
    'LSR', // SAIC
    'LSS', // SAIC
    'LST', // SAIC
    'LSU', // SAIC
    'LSV', // SAIC-VW
    'LSW', // SAIC
    'LSX', // SAIC
    'LSY', // SAIC
    'LSZ', // SAIC
    'LTV', // Toyota China
    'LUC', // Hafei
    'LUD', // Hafei
    'LUE', // Hafei
    'LUF', // Hafei
    'LUG', // Hafei
    'LUH', // Hafei
    'LUJ', // Hafei
    'LUK', // Hafei
    'LUL', // Hafei
    'LUM', // Hafei
    'LUN', // Hafei
    'LUP', // Hafei
    'LUQ', // Hafei
    'LUR', // Hafei
    'LUS', // Hafei
    'LUT', // Hafei
    'LUU', // Hafei
    'LUV', // Hafei
    'LUW', // Hafei
    'LUX', // Hafei
    'LUY', // Hafei
    'LUZ', // Hafei
    'LVC', // Landwind
    'LVV', // Chery
    'LVX', // Chery
    'LVY', // Chery
    'LVZ', // Chery
    'LWA', // Chang'an
    'LWB', // Chang'an
    'LWC', // Chang'an
    'LWD', // Chang'an
    'LWE', // Chang'an
    'LWF', // Chang'an
    'LWG', // Chang'an
    'LWH', // Chang'an
    'LWJ', // Chang'an
    'LWK', // Chang'an
    'LWL', // Chang'an
    'LWM', // Chang'an
    'LWN', // Chang'an
    'LWP', // Chang'an
    'LWQ', // Chang'an
    'LWR', // Chang'an
    'LWS', // Chang'an
    'LWT', // Chang'an
    'LWU', // Chang'an
    'LWV', // Chang'an
    'LWW', // Chang'an
    'LWX', // Chang'an
    'LWY', // Chang'an
    'LWZ', // Chang'an
    'LXM', // Xiamen King Long
    'LZE', // Zotye
    'LZF', // Zotye
    'LZG', // Zotye
    'LZH', // Zotye
    'LZJ', // Zotye
    'LZK', // Zotye
    'LZL', // Zotye
    'LZM', // Zotye
    'LZN', // Zotye
    'LZP', // Zotye
    'LZQ', // Zotye
    'LZR', // Zotye
    'LZS', // Zotye
    'LZT', // Zotye
    'LZU', // Zotye
    'LZV', // Zotye
    'LZW', // Wuling
    'LZX', // Zotye
    'LZY', // Zotye
    'LZZ' // Zotye
  ],
  
  // 🇮🇳 India Manufacturers
  INDIA: [
    'MAA', // Maruti Suzuki
    'MAB', // Maruti Suzuki
    'MAC', // Maruti Suzuki
    'MAD', // Maruti Suzuki
    'MAE', // Maruti Suzuki
    'MAF', // Maruti Suzuki
    'MAG', // Maruti Suzuki
    'MAH', // Maruti Suzuki
    'MAJ', // Maruti Suzuki
    'MAK', // Maruti Suzuki
    'MAL', // Maruti Suzuki
    'MAM', // Maruti Suzuki
    'MAN', // Maruti Suzuki
    'MAP', // Maruti Suzuki
    'MAQ', // Maruti Suzuki
    'MAR', // Maruti Suzuki
    'MAS', // Maruti Suzuki
    'MAT', // Maruti Suzuki
    'MAU', // Maruti Suzuki
    'MAV', // Maruti Suzuki
    'MAW', // Maruti Suzuki
    'MAX', // Maruti Suzuki
    'MAY', // Maruti Suzuki
    'MAZ', // Maruti Suzuki
    'MBA', // Tata
    'MBB', // Tata
    'MBC', // Tata
    'MBD', // Tata
    'MBE', // Tata
    'MBF', // Tata
    'MBG', // Tata
    'MBH', // Tata
    'MBJ', // Tata
    'MBK', // Tata
    'MBL', // Tata
    'MBM', // Tata
    'MBN', // Tata
    'MBP', // Tata
    'MBQ', // Tata
    'MBR', // Tata
    'MBS', // Tata
    'MBT', // Tata
    'MBU', // Tata
    'MBV', // Tata
    'MBW', // Tata
    'MBX', // Tata
    'MBY', // Tata
    'MBZ' // Tata
  ],
  
  // 🇦🇺 Australia Manufacturers
  AUSTRALIA: [
    '6F', // Ford Australia
    '6G', // GM Holden
    '6H', // Holden
    '6MM', // Mitsubishi Australia
    '6T1', // Toyota Australia
    '6U9', // Ford Australia
    '6UY' // Ford Australia
  ]
};

// Get all prefixes from all regions
const ALL_PREFIXES = [
  ...VIN_PREFIXES.US,
  ...VIN_PREFIXES.JAPAN,
  ...VIN_PREFIXES.GERMANY,
  ...VIN_PREFIXES.UK,
  ...VIN_PREFIXES.FRANCE,
  ...VIN_PREFIXES.ITALY,
  ...VIN_PREFIXES.SWEDEN,
  ...VIN_PREFIXES.KOREA,
  ...VIN_PREFIXES.CHINA,
  ...VIN_PREFIXES.INDIA,
  ...VIN_PREFIXES.AUSTRALIA
];

// Get region from VIN prefix
function getRegion(vin) {
  for (const [region, prefixes] of Object.entries(VIN_PREFIXES)) {
    for (const prefix of prefixes) {
      if (vin.startsWith(prefix)) {
        return region;
      }
    }
  }
  return 'UNKNOWN';
}

// Determine which decoder to use
function selectDecoder(vin, region) {
  // Special cases
  const vinPrefix = vin.substring(0, 3);
  
  // Porsche always uses DB.VIN
  if (vin.startsWith('WP0') || vin.startsWith('WP1')) {
    console.log(`🏎️ Porsche detected - using DB.VIN`);
    return 'DB_VIN';
  }
  
  // Tesla uses NHTSA or DB.VIN
  if (vin.startsWith('5YJ') || vin.startsWith('7SA')) {
    console.log(`⚡ Tesla detected - using NHTSA`);
    return 'NHTSA';
  }
  
  // European vehicles - Vindecoder.eu
  if (region === 'GERMANY' || region === 'UK' || region === 'FRANCE' || 
      region === 'ITALY' || region === 'SWEDEN') {
    console.log(`🇪🇺 European vehicle detected - using Vindecoder.eu`);
    return 'VINDECODER_EU';
  }
  
  // Asian vehicles - DB.VIN
  if (region === 'JAPAN' || region === 'KOREA' || region === 'CHINA' || 
      region === 'INDIA') {
    console.log(`🌏 Asian vehicle detected - using DB.VIN`);
    return 'DB_VIN';
  }
  
  // US vehicles - NHTSA
  if (region === 'US' || region === 'AUSTRALIA') {
    console.log(`🇺🇸 US/Australian vehicle detected - using NHTSA`);
    return 'NHTSA';
  }
  
  // Default to DB.VIN
  console.log(`🌐 Unknown region - using DB.VIN as default`);
  return 'DB_VIN';
}

// Clean VIN (replace invalid characters)
function cleanVIN(vin) {
  let cleaned = vin.toUpperCase();
  let wasCleaned = false;
  
  const replacements = {
    'I': '1',
    'O': '0',
    'Q': '0'
  };
  
  let result = '';
  for (let i = 0; i < cleaned.length; i++) {
    const char = cleaned[i];
    if (char in replacements) {
      result += replacements[char];
      wasCleaned = true;
    } else {
      result += char;
    }
  }
  
  if (wasCleaned) {
    console.log(`📝 VIN cleaned: ${vin} → ${result}`);
  }
  
  return { cleaned: result, wasCleaned };
}

app.get("/api/decode-vin/:vin", async (req, res) => {
  try {
    let vin = req.params.vin.toUpperCase();
    let wasCleaned = false;
    let originalVin = vin;
    
    // Auto-clean invalid characters
    const cleanResult = cleanVIN(vin);
    if (cleanResult.wasCleaned) {
      vin = cleanResult.cleaned;
      wasCleaned = true;
    }
    
    // Validate VIN length
    if (vin.length !== 17) {
      return res.status(400).json({ 
        error: "VIN must be exactly 17 characters long" 
      });
    }
    
    // Detect region and select decoder
    const region = getRegion(vin);
    const decoderKey = selectDecoder(vin, region);
    const decoder = DECODERS[decoderKey];
    
    // If decoder not found, use DB.VIN
    if (!decoder) {
      console.log(`⚠️ Decoder ${decoderKey} not found, using DB.VIN`);
      return res.json({
        ok: false,
        vin: originalVin,
        decoded: null,
        error: "No suitable decoder found"
      });
    }
    
    const url = decoder.url(vin);
    console.log(`📡 Region: ${region}, Decoder: ${decoderKey}`);
    console.log(`📡 Calling URL: ${url}`);

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Parse the data
    let decodedData = decoder.parse(data);
    
    // If no data, try fallback decoders
    if (!decodedData || !decodedData.Make) {
      console.log(`⚠️ Primary decoder (${decoderKey}) returned no data, trying fallbacks...`);
      
      const fallbackOrder = ['DB_VIN', 'NHTSA', 'VINDECODER_EU', 'CARFLAKE'].filter(key => key !== decoderKey);
      
      for (const fallbackKey of fallbackOrder) {
        try {
          const fallbackDecoder = DECODERS[fallbackKey];
          if (!fallbackDecoder) continue;
          
          console.log(`📡 Trying fallback: ${fallbackKey}`);
          const fallbackUrl = fallbackDecoder.url(vin);
          const fallbackResponse = await fetch(fallbackUrl);
          
          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            const fallbackDecoded = fallbackDecoder.parse(fallbackData);
            if (fallbackDecoded && fallbackDecoded.Make) {
              decodedData = fallbackDecoded;
              console.log(`✅ Fallback decoder (${fallbackKey}) succeeded`);
              break;
            }
          }
        } catch (fallbackErr) {
          console.log(`❌ Fallback decoder ${fallbackKey} failed: ${fallbackErr.message}`);
        }
      }
    }

    if (!decodedData || !decodedData.Make) {
      return res.json({
        ok: false,
        vin: originalVin,
        decoded: null,
        error: "No data found for this VIN",
        region: region,
        decoders_attempted: [decoderKey, ...fallbackOrder]
      });
    }

    // Return success response
    res.json({
      ok: true,
      vin: originalVin,
      decoded: decodedData,
      decoder_used: decoderKey,
      region: region,
      vin_cleaned: wasCleaned ? vin : null
    });
  } catch (err) {
    console.error("❌ VIN decode error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📊 VIN Decoder ready with ${Object.keys(DECODERS).length} decoders`);
  console.log(`🌍 Supports ${Object.keys(VIN_PREFIXES).length} regions`);
});