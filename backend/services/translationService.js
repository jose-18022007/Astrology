/**
 * Translation service for converting English astrological data to Tamil
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */

// Planet name mappings (English to Tamil)
const PLANETS_TAMIL = {
  'Sun': 'சூரியன்',
  'Moon': 'சந்திரன்',
  'Mars': 'செவ்வாய்',
  'Mercury': 'புதன்',
  'Jupiter': 'குரு',
  'Venus': 'சுக்ரன்',
  'Saturn': 'சனி',
  'Rahu': 'ராகு',
  'Ketu': 'கேது'
};

// Zodiac sign mappings (English to Tamil)
const SIGNS_TAMIL = {
  'Aries': 'மேஷம்',
  'Taurus': 'ரிஷபம்',
  'Gemini': 'மிதுனம்',
  'Cancer': 'கடகம்',
  'Leo': 'சிம்மம்',
  'Virgo': 'கன்னி',
  'Libra': 'துலாம்',
  'Scorpio': 'விருச்சிகம்',
  'Sagittarius': 'தனுசு',
  'Capricorn': 'மகரம்',
  'Aquarius': 'கும்பம்',
  'Pisces': 'மீனம்'
};

// House name mappings (English to Tamil)
const HOUSES_TAMIL = {
  'First House': 'முதல் வீடு',
  'Second House': 'இரண்டாம் வீடு',
  'Third House': 'மூன்றாம் வீடு',
  'Fourth House': 'நான்காம் வீடு',
  'Fifth House': 'ஐந்தாம் வீடு',
  'Sixth House': 'ஆறாம் வீடு',
  'Seventh House': 'ஏழாம் வீடு',
  'Eighth House': 'எட்டாம் வீடு',
  'Ninth House': 'ஒன்பதாம் வீடு',
  'Tenth House': 'பத்தாம் வீடு',
  'Eleventh House': 'பதினொன்றாம் வீடு',
  'Twelfth House': 'பன்னிரண்டாம் வீடு',
  'House 1': 'வீடு 1',
  'House 2': 'வீடு 2',
  'House 3': 'வீடு 3',
  'House 4': 'வீடு 4',
  'House 5': 'வீடு 5',
  'House 6': 'வீடு 6',
  'House 7': 'வீடு 7',
  'House 8': 'வீடு 8',
  'House 9': 'வீடு 9',
  'House 10': 'வீடு 10',
  'House 11': 'வீடு 11',
  'House 12': 'வீடு 12'
};

// Section header translations
const SECTION_HEADERS_TAMIL = {
  'Birth Details': 'பிறப்புத் தகவல்கள்',
  'Planetary Positions': 'கிரக நிலைகள்',
  'Chart Data': 'ஜாதக அட்டவணைகள்',
  'Friendship Table': 'நட்பு பட்டியல்',
  'Vimshottari Dasha Details': 'விம்ஷோத்தரி தசை விவரங்கள்',
  'Ascendant Report': 'லக்ன விளக்கம்',
  'Final Page': 'இறுதி பக்கம்',
  'Name': 'பெயர்',
  'Date of Birth': 'பிறந்த தேதி',
  'Time of Birth': 'பிறந்த நேரம்',
  'Latitude': 'அட்சரேகை',
  'Longitude': 'தீர்க்கரேகை',
  'Timezone': 'நேர மண்டலம்',
  'Planet': 'கிரகம்',
  'Sign': 'ராசி',
  'Degree': 'பாகை',
  'House': 'வீடு',
  'Retrograde': 'வக்கிரம்',
  'Nakshatra': 'நட்சத்திரம்',
  'Pada': 'பாதம்',
  'Start Date': 'தொடக்க தேதி',
  'End Date': 'முடிவு தேதி',
  'Period': 'காலம்',
  'Dasha': 'தசை',
  'Antardasha': 'புக்தி',
  'Pratyantardasha': 'பிரத்யந்தர தசை'
};

/**
 * Translates a planet name from English to Tamil
 * @param {string} planetName - English planet name
 * @returns {string} Tamil planet name or original if not found
 */
function translatePlanetName(planetName) {
  try {
    if (typeof planetName !== 'string') {
      return planetName;
    }

    // Try exact match first
    if (PLANETS_TAMIL[planetName]) {
      return PLANETS_TAMIL[planetName];
    }

    // Try case-insensitive match
    const normalizedName = planetName.trim();
    const key = Object.keys(PLANETS_TAMIL).find(
      k => k.toLowerCase() === normalizedName.toLowerCase()
    );

    if (key) {
      return PLANETS_TAMIL[key];
    }

    // Return original if no match found (fallback)
    console.warn(`Planet name not found in translation map: ${planetName}`);
    return planetName;
  } catch (error) {
    console.error(`Error translating planet name "${planetName}":`, error.message);
    return planetName; // Fallback to English
  }
}

/**
 * Translates a zodiac sign name from English to Tamil
 * @param {string} signName - English sign name
 * @returns {string} Tamil sign name or original if not found
 */
function translateSignName(signName) {
  try {
    if (typeof signName !== 'string') {
      return signName;
    }

    // Try exact match first
    if (SIGNS_TAMIL[signName]) {
      return SIGNS_TAMIL[signName];
    }

    // Try case-insensitive match
    const normalizedName = signName.trim();
    const key = Object.keys(SIGNS_TAMIL).find(
      k => k.toLowerCase() === normalizedName.toLowerCase()
    );

    if (key) {
      return SIGNS_TAMIL[key];
    }

    // Return original if no match found (fallback)
    console.warn(`Sign name not found in translation map: ${signName}`);
    return signName;
  } catch (error) {
    console.error(`Error translating sign name "${signName}":`, error.message);
    return signName; // Fallback to English
  }
}

/**
 * Translates a house name from English to Tamil
 * @param {string} houseName - English house name
 * @returns {string} Tamil house name or original if not found
 */
function translateHouseName(houseName) {
  try {
    if (typeof houseName !== 'string') {
      return houseName;
    }

    // Try exact match first
    if (HOUSES_TAMIL[houseName]) {
      return HOUSES_TAMIL[houseName];
    }

    // Try case-insensitive match
    const normalizedName = houseName.trim();
    const key = Object.keys(HOUSES_TAMIL).find(
      k => k.toLowerCase() === normalizedName.toLowerCase()
    );

    if (key) {
      return HOUSES_TAMIL[key];
    }

    // Return original if no match found (fallback)
    return houseName;
  } catch (error) {
    console.error(`Error translating house name "${houseName}":`, error.message);
    return houseName; // Fallback to English
  }
}

/**
 * Translates a section header from English to Tamil
 * @param {string} headerName - English header name
 * @returns {string} Tamil header name or original if not found
 */
function translateSectionHeader(headerName) {
  try {
    if (typeof headerName !== 'string') {
      return headerName;
    }

    // Try exact match first
    if (SECTION_HEADERS_TAMIL[headerName]) {
      return SECTION_HEADERS_TAMIL[headerName];
    }

    // Try case-insensitive match
    const normalizedName = headerName.trim();
    const key = Object.keys(SECTION_HEADERS_TAMIL).find(
      k => k.toLowerCase() === normalizedName.toLowerCase()
    );

    if (key) {
      return SECTION_HEADERS_TAMIL[key];
    }

    // Return original if no match found (fallback)
    return headerName;
  } catch (error) {
    console.error(`Error translating section header "${headerName}":`, error.message);
    return headerName; // Fallback to English
  }
}

/**
 * Recursively translates all text content in astrological data to Tamil
 * Preserves data structure and numerical values
 * @param {any} data - Data to translate (can be object, array, string, or primitive)
 * @returns {any} Translated data with same structure
 */
function translateAstroData(data) {
  try {
    // Handle null and undefined
    if (data === null || data === undefined) {
      return data;
    }

    // Handle primitives (numbers, booleans)
    if (typeof data === 'number' || typeof data === 'boolean') {
      return data;
    }

    // Handle strings - attempt translation
    if (typeof data === 'string') {
      // Try translating as planet name
      let translated = translatePlanetName(data);
      if (translated !== data) {
        return translated;
      }

      // Try translating as sign name
      translated = translateSignName(data);
      if (translated !== data) {
        return translated;
      }

      // Try translating as house name
      translated = translateHouseName(data);
      if (translated !== data) {
        return translated;
      }

      // Try translating as section header
      translated = translateSectionHeader(data);
      if (translated !== data) {
        return translated;
      }

      // Return original string if no translation found
      return data;
    }

    // Handle arrays - recursively translate each element
    if (Array.isArray(data)) {
      return data.map(item => translateAstroData(item));
    }

    // Handle objects - recursively translate each value
    if (typeof data === 'object') {
      const translatedObj = {};
      for (const key in data) {
        if (data.hasOwnProperty(key)) {
          translatedObj[key] = translateAstroData(data[key]);
        }
      }
      return translatedObj;
    }

    // Fallback - return original data
    return data;
  } catch (error) {
    console.error('Error in translateAstroData:', error.message);
    // Return original data on error (fallback)
    return data;
  }
}

module.exports = {
  PLANETS_TAMIL,
  SIGNS_TAMIL,
  HOUSES_TAMIL,
  SECTION_HEADERS_TAMIL,
  translatePlanetName,
  translateSignName,
  translateHouseName,
  translateSectionHeader,
  translateAstroData
};
