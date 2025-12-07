/**
 * Data Mapper Service
 * Maps VedicAstro API response format to PDF service format
 * Since API returns Tamil data directly (lang=ta), no translation needed
 */

/**
 * Map planet details from API response to PDF format
 * @param {Object} apiResponse - API response object
 * @returns {Array} - Array of planet objects in PDF format
 */
function mapPlanetDetails(apiResponse) {
  // AstrologyAPI.com returns an array directly
  if (!apiResponse || !Array.isArray(apiResponse)) {
    return [];
  }

  return apiResponse.map(planet => ({
    name: planet.name || '',
    sign: planet.sign || '',
    degree: planet.normDegree ? planet.normDegree.toFixed(2) : '',
    nakshatra: planet.nakshatra || '',
    house: planet.house || '',
    isRetrograde: planet.isRetro === 'true' || planet.isRetro === true,
    signLord: planet.signLord || '',
    nakshatraLord: planet.nakshatraLord || ''
  }));
}

/**
 * Map ascendant report from API response or planets data
 * @param {Object} apiResponse - API response object from VedicAstro
 * @param {Array} planetsData - Planets array from AstrologyAPI.com (fallback)
 * @returns {Object} - Ascendant report object
 */
function mapAscendantReport(apiResponse, planetsData = null) {
  // Try to get from VedicAstro API first
  if (apiResponse && apiResponse.response && typeof apiResponse.response === 'object' && apiResponse.response.ascendant_name) {
    const data = apiResponse.response;
    return {
      ascendant: data.ascendant_name || data.ascendant || '',
      report: data.report || data.bot_response || ''
    };
  }
  
  // Fallback: Extract ascendant from planets data
  if (planetsData && Array.isArray(planetsData)) {
    const ascendant = planetsData.find(p => 
      p.name && (
        p.name.includes('களத்திரஸ்தானம்') || 
        p.name.includes('லக்னம்')
      )
    );
    
    if (ascendant) {
      // Generate a basic report in Tamil
      const sign = ascendant.sign || '';
      const report = sign ? `${sign} லக்னம் உடையவர்கள் தனித்துவமான குணாதிசயங்களைக் கொண்டவர்கள். இந்த லக்னம் ஒருவரின் ஆளுமை மற்றும் வாழ்க்கை அணுகுமுறையை பிரதிபலிக்கிறது.` : '';
      
      return {
        ascendant: sign,
        report: report
      };
    }
  }
  
  return { ascendant: '', report: '' };
}

/**
 * Map chart data from API response
 * @param {Object} apiResponse - API response object
 * @returns {Object} - Chart data with houses
 */
function mapChartData(apiResponse) {
  if (!apiResponse || !apiResponse.response) {
    return { houses: {} };
  }

  const data = apiResponse.response;
  const houses = {};

  // API returns chart data with numbered keys for planets
  // We need to organize by houses
  for (let key in data) {
    if (!isNaN(key) && data[key].house) {
      const planet = data[key];
      const houseNum = planet.house;
      
      if (!houses[houseNum]) {
        houses[houseNum] = { planets: [] };
      }
      
      houses[houseNum].planets.push(planet.name || planet.full_name);
    }
  }

  return { houses };
}

/**
 * Map moon sign data from planets API response
 * Extracts moon sign from the planets array
 * @param {Array} planetsData - Planets array from AstrologyAPI.com
 * @returns {Object} - Moon sign object
 */
function mapMoonSign(planetsData) {
  // If planetsData is from VedicAstro API (old format)
  if (planetsData && planetsData.response) {
    const data = planetsData.response;
    return {
      sign: data.rasi || data.moon_sign || '',
      nakshatra: data.nakshatra || '',
      pada: data.nakshatra_pada || ''
    };
  }
  
  // Extract from AstrologyAPI.com planets array (new format)
  if (!planetsData || !Array.isArray(planetsData)) {
    return { sign: '', nakshatra: '', pada: '' };
  }

  // Find Moon in the planets array
  const moon = planetsData.find(planet => 
    planet.name === 'சந்திரன் ' || 
    planet.name === 'சந்திரன்' ||
    planet.name.includes('சந்திரன்')
  );
  
  if (!moon) {
    return { sign: '', nakshatra: '', pada: '' };
  }
  
  return {
    sign: moon.sign || '',
    nakshatra: moon.nakshatra || '',
    pada: moon.nakshatra_pad || moon.nakshatra_pada || ''
  };
}

/**
 * Map friendship table from API response - Returns all three friendship tables
 * Falls back to static data if API is not available
 * @param {Object} apiResponse - API response object
 * @returns {Object} - Object containing all three friendship tables
 */
function mapFriendshipTable(apiResponse) {
  // If API is not available, return null (friendship data is optional)
  if (!apiResponse || !apiResponse.response || apiResponse.status === false) {
    console.log('Friendship data not available (API endpoint not accessible)');
    return null;
  }

  const data = apiResponse.response;
  const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const planetNamesTamil = {
    'Sun': 'சூரியன்',
    'Moon': 'சந்திரன்',
    'Mars': 'செவ்வாய்',
    'Mercury': 'புதன்',
    'Jupiter': 'குரு',
    'Venus': 'சுக்கிரன்',
    'Saturn': 'சனி',
    'Rahu': 'ராகு',
    'Ketu': 'கேது'
  };

  // Map Permanent Friendship Table (நிரந்தர நட்பு)
  const permanentTable = [];
  if (data.permanent_table) {
    planets.forEach(planet => {
      if (data.permanent_table[planet]) {
        const planetData = data.permanent_table[planet];
        // The API already returns Tamil names in the arrays
        permanentTable.push({
          planet: planetNamesTamil[planet] || planet,
          friends: planetData.Friends || [],
          neutral: planetData.Neutral || [],
          enemies: planetData.Enemies || []
        });
      }
    });
  }

  // Map Temporary Friendship Table (தற்காலிக நட்பு)
  const temporaryTable = [];
  if (data.temporary_friendship) {
    planets.forEach(planet => {
      if (data.temporary_friendship[planet]) {
        const planetData = data.temporary_friendship[planet];
        // The API already returns Tamil names in the arrays
        temporaryTable.push({
          planet: planetNamesTamil[planet] || planet,
          friends: planetData.Friends || [],
          enemies: planetData.Enemies || []
        });
      }
    });
  }

  // Map Five-Fold Friendship Table (கூட்டு நட்பு)
  const fiveFoldTable = [];
  if (data.five_fold_friendship) {
    planets.forEach(planet => {
      if (data.five_fold_friendship[planet]) {
        const planetData = data.five_fold_friendship[planet];
        // The API already returns Tamil names in the arrays
        fiveFoldTable.push({
          planet: planetNamesTamil[planet] || planet,
          intimateFriend: planetData.IntimateFriend || [],
          friends: planetData.Friends || [],
          neutral: planetData.Neutral || [],
          bitterEnemy: planetData.BitterEnemy || [],
          enemies: planetData.Enemies || []
        });
      }
    });
  }

  return {
    permanentTable,
    temporaryTable,
    fiveFoldTable
  };
}

/**
 * Map dasha data from API response
 * @param {Object} apiResponse - API response object (can be null if endpoint failed)
 * @returns {Array} - Array of dasha period objects
 */
function mapDashaData(apiResponse) {
  if (!apiResponse) {
    return [];
  }

  // Handle new current_vdasha format from AstrologyAPI.com
  if (apiResponse.major) {
    const dashaLevels = [];
    
    // Major Dasha (Mahadasha)
    if (apiResponse.major) {
      dashaLevels.push({
        level: 'மகா தசை',
        planet: apiResponse.major.planet || '',
        startDate: apiResponse.major.start || '',
        endDate: apiResponse.major.end || ''
      });
    }
    
    // Minor Dasha (Antardasha)
    if (apiResponse.minor) {
      dashaLevels.push({
        level: 'அந்தர தசை',
        planet: apiResponse.minor.planet || '',
        startDate: apiResponse.minor.start || '',
        endDate: apiResponse.minor.end || ''
      });
    }
    
    // Sub Minor Dasha (Pratyantardasha)
    if (apiResponse.sub_minor) {
      dashaLevels.push({
        level: 'பிரத்யந்தர தசை',
        planet: apiResponse.sub_minor.planet || '',
        startDate: apiResponse.sub_minor.start || '',
        endDate: apiResponse.sub_minor.end || ''
      });
    }
    
    // Sub Sub Minor Dasha (Sookshma)
    if (apiResponse.sub_sub_minor) {
      dashaLevels.push({
        level: 'சூக்ஷ்ம தசை',
        planet: apiResponse.sub_sub_minor.planet || '',
        startDate: apiResponse.sub_sub_minor.start || '',
        endDate: apiResponse.sub_sub_minor.end || ''
      });
    }
    
    // Sub Sub Sub Minor Dasha (Prana)
    if (apiResponse.sub_sub_sub_minor) {
      dashaLevels.push({
        level: 'பிராண தசை',
        planet: apiResponse.sub_sub_sub_minor.planet || '',
        startDate: apiResponse.sub_sub_sub_minor.start || '',
        endDate: apiResponse.sub_sub_sub_minor.end || ''
      });
    }
    
    return dashaLevels;
  }

  // Handle old format (fallback)
  const data = apiResponse.response || apiResponse;
  
  // If response is an array, map it
  if (Array.isArray(data)) {
    return data.map(period => ({
      planet: period.planet || period.dasha_name || '',
      startDate: period.start_date || period.start || '',
      endDate: period.end_date || period.end || ''
    }));
  }

  // If response has dasha periods in a different structure
  if (data.periods && Array.isArray(data.periods)) {
    return data.periods.map(period => ({
      planet: period.planet || period.dasha_name || '',
      startDate: period.start_date || period.start || '',
      endDate: period.end_date || period.end || ''
    }));
  }

  return [];
}

/**
 * Map birth details from AstrologyAPI.com response
 * @param {Object} birthDetailsData - Birth details API response
 * @returns {Object} - Formatted birth details
 */
function mapBirthDetailsData(birthDetailsData) {
  if (!birthDetailsData) {
    return {};
  }

  return {
    date: `${birthDetailsData.day}/${birthDetailsData.month}/${birthDetailsData.year}`,
    time: `${birthDetailsData.hour}:${String(birthDetailsData.minute).padStart(2, '0')}`,
    latitude: birthDetailsData.latitude,
    longitude: birthDetailsData.longitude,
    timezone: birthDetailsData.timezone,
    ayanamsha: birthDetailsData.ayanamsha ? birthDetailsData.ayanamsha.toFixed(2) : '',
    sunrise: birthDetailsData.sunrise || '',
    sunset: birthDetailsData.sunset || ''
  };
}

/**
 * Map panchang data from AstrologyAPI.com response
 * @param {Object} panchangData - Panchang API response
 * @returns {Object} - Formatted panchang data
 */
function mapPanchangData(panchangData) {
  if (!panchangData) {
    return {};
  }

  return {
    day: panchangData.day || '',
    tithi: panchangData.tithi || '',
    nakshatra: panchangData.nakshatra || '',
    yog: panchangData.yog || '',
    karan: panchangData.karan || '',
    sunrise: panchangData.sunrise || '',
    sunset: panchangData.sunset || '',
    vedicSunrise: panchangData.vedic_sunrise || '',
    vedicSunset: panchangData.vedic_sunset || ''
  };
}

/**
 * Map ghat chakra data from AstrologyAPI.com response
 * @param {Object} ghatChakraData - Ghat chakra API response
 * @returns {Object} - Formatted ghat chakra data
 */
function mapGhatChakraData(ghatChakraData) {
  if (!ghatChakraData) {
    return {};
  }

  return {
    month: ghatChakraData.month || '',
    tithi: ghatChakraData.tithi || '',
    day: ghatChakraData.day || '',
    nakshatra: ghatChakraData.nakshatra || '',
    yog: ghatChakraData.yog || '',
    karan: ghatChakraData.karan || '',
    pahar: ghatChakraData.pahar || '',
    moon: ghatChakraData.moon || ''
  };
}

/**
 * Map all API responses to PDF service format
 * @param {Object} apiData - Object containing all API responses
 * @returns {Object} - Mapped data ready for PDF generation
 */
function mapAllData(apiData) {
  return {
    birthDetails: apiData.birthDetails,
    birthDetailsData: mapBirthDetailsData(apiData.birthDetailsData),
    panchangData: mapPanchangData(apiData.panchangData),
    ghatChakraData: mapGhatChakraData(apiData.ghatChakraData),
    planetDetails: mapPlanetDetails(apiData.planetDetails),
    ascendantReport: mapAscendantReport(apiData.ascendantReport, apiData.planetDetails), // Pass planets as fallback
    d1Chart: mapChartData(apiData.d1Chart),
    moonSign: mapMoonSign(apiData.planetDetails), // Extract moon sign from planets data
    d9Chart: mapChartData(apiData.d9Chart),
    friendship: mapFriendshipTable(apiData.friendship),
    vdasha: mapDashaData(apiData.vdasha),
    d1ChartImage: apiData.d1ChartImage || '',
    d9ChartImage: apiData.d9ChartImage || '',
    chalitChartImage: apiData.chalitChartImage || ''
  };
}

/**
 * Map House Cusps Report data
 * @param {Object} houseCuspsData - House cusps data from API
 * @returns {Array} - Mapped house cusps array
 */
function mapHouseCuspsData(houseCuspsData) {
  if (!houseCuspsData || !houseCuspsData.houses) {
    return [];
  }

  return houseCuspsData.houses.map((house, index) => ({
    houseNumber: index + 1,
    degree: house.degree || '',
    sign: house.sign || '',
    nakshatra: house.nakshatra || '',
    sandhi: house.sandhi || '',
    interpretation: house.interpretation || ''
  }));
}

/**
 * Map Bhav Madhya data
 * @param {Object} bhavMadhyaData - Bhav madhya data from API
 * @returns {Array} - Mapped bhav madhya array
 */
function mapBhavMadhyaData(bhavMadhyaData) {
  if (!bhavMadhyaData || !bhavMadhyaData.houses) {
    return [];
  }

  return bhavMadhyaData.houses.map((house, index) => ({
    houseNumber: index + 1,
    degree: house.degree || '',
    sign: house.sign || '',
    nakshatra: house.nakshatra || '',
    pada: house.pada || ''
  }));
}

/**
 * Map KP Planets data
 * @param {Object} kpPlanetsData - KP planets data from API
 * @returns {Array} - Mapped KP planets array
 */
function mapKPPlanetsData(kpPlanetsData) {
  try {
    // Helper function to get trimmed value or empty string
    const getTrimmedValue = (value) => {
      if (value === null || value === undefined) return '';
      const trimmed = String(value).trim();
      return trimmed;
    };

    // Helper function to prefer standard field over alternative
    const getPreferredValue = (standardValue, alternativeValue) => {
      if (standardValue !== undefined) {
        return getTrimmedValue(standardValue);
      }
      return getTrimmedValue(alternativeValue);
    };

    // Helper function to check if a planet object is valid
    const isValidPlanet = (planet) => {
      return planet && 
             typeof planet === 'object' && 
             (planet.name || planet.signLord || planet.nakshatraLord || planet.star_lord);
    };

    // Validate API response structure
    if (!kpPlanetsData) {
      console.warn('KP Planets data is null or undefined, using mock data');
      // Mock data removed - returning empty array
      return []  // planet => ({
        name: getTrimmedValue(planet.name),
        signLord: getTrimmedValue(planet.signLord),
        nakshatraLord: getPreferredValue(planet.nakshatraLord, planet.star_lord),
        subLord: getPreferredValue(planet.subLord, planet.sub_lord),
        subSubLord: getPreferredValue(planet.subSubLord, planet.sub_sub_lord),
        house: getTrimmedValue(planet.house),
        significator: getTrimmedValue(planet.significator)
      }));
    }

    if (!Array.isArray(kpPlanetsData)) {
      console.warn('KP Planets data is not an array, using mock data');
      // Mock data removed - returning empty array
      return []  // planet => ({
        name: getTrimmedValue(planet.name),
        signLord: getTrimmedValue(planet.signLord),
        nakshatraLord: getPreferredValue(planet.nakshatraLord, planet.star_lord),
        subLord: getPreferredValue(planet.subLord, planet.sub_lord),
        subSubLord: getPreferredValue(planet.subSubLord, planet.sub_sub_lord),
        house: getTrimmedValue(planet.house),
        significator: getTrimmedValue(planet.significator)
      }));
    }

    if (kpPlanetsData.length === 0) {
      console.warn('KP Planets data array is empty, using mock data');
      // Mock data removed - returning empty array
      return []  // planet => ({
        name: getTrimmedValue(planet.name),
        signLord: getTrimmedValue(planet.signLord),
        nakshatraLord: getPreferredValue(planet.nakshatraLord, planet.star_lord),
        subLord: getPreferredValue(planet.subLord, planet.sub_lord),
        subSubLord: getPreferredValue(planet.subSubLord, planet.sub_sub_lord),
        house: getTrimmedValue(planet.house),
        significator: getTrimmedValue(planet.significator)
      }));
    }

    if (!kpPlanetsData.some(isValidPlanet)) {
      console.warn('KP Planets data contains no valid planet objects, using mock data');
      // Mock data removed - returning empty array
      return []  // planet => ({
        name: getTrimmedValue(planet.name),
        signLord: getTrimmedValue(planet.signLord),
        nakshatraLord: getPreferredValue(planet.nakshatraLord, planet.star_lord),
        subLord: getPreferredValue(planet.subLord, planet.sub_lord),
        subSubLord: getPreferredValue(planet.subSubLord, planet.sub_sub_lord),
        house: getTrimmedValue(planet.house),
        significator: getTrimmedValue(planet.significator)
      }));
    }

    // Map valid API data
    return kpPlanetsData.map((planet, index) => {
      try {
        return {
          name: getTrimmedValue(planet.name),
          signLord: getTrimmedValue(planet.signLord),
          nakshatraLord: getPreferredValue(planet.nakshatraLord, planet.star_lord),
          subLord: getPreferredValue(planet.subLord, planet.sub_lord),
          subSubLord: getPreferredValue(planet.subSubLord, planet.sub_sub_lord),
          house: getTrimmedValue(planet.house),
          significator: getTrimmedValue(planet.significator)
        };
      } catch (planetError) {
        console.error(`Error mapping KP planet at index ${index}:`, planetError.message);
        // Return empty planet object to maintain array structure
        return {
          name: '',
          signLord: '',
          nakshatraLord: '',
          subLord: '',
          subSubLord: '',
          house: '',
          significator: ''
        };
      }
    });
  } catch (error) {
    console.error('Critical error in mapKPPlanetsData:', error.message);
    console.error('Stack trace:', error.stack);
    // Return mock data as ultimate fallback
    // Mock data removed - returning empty array
    console.warn('Using mock KP Planets data due to critical error');
    return []  // planet => ({
      name: planet.name || '',
      signLord: planet.signLord || '',
      nakshatraLord: planet.nakshatraLord || '',
      subLord: planet.subLord || '',
      subSubLord: planet.subSubLord || '',
      house: planet.house || '',
      significator: planet.significator || ''
    }));
  }
}

/**
 * Map KP House Cusps data
 * @param {Object} kpHouseCuspsData - KP house cusps data from API
 * @returns {Array} - Mapped KP house cusps array
 */
function mapKPHouseCuspsData(kpHouseCuspsData) {
  try {
    // Helper function to get trimmed value or empty string
    const getTrimmedValue = (value) => {
      if (value === null || value === undefined) return '';
      const trimmed = String(value).trim();
      return trimmed;
    };

    // Helper function to prefer standard field over alternative
    const getPreferredValue = (standardValue, alternativeValue) => {
      if (standardValue !== undefined) {
        return getTrimmedValue(standardValue);
      }
      return getTrimmedValue(alternativeValue);
    };

    // Helper function to check if a cusp object is valid
    const isValidCusp = (cusp) => {
      return cusp && 
             typeof cusp === 'object' && 
             (cusp.degree || cusp.sign || cusp.nakshatra || cusp.star);
    };

    // Validate API response structure
    if (!kpHouseCuspsData) {
      console.warn('KP House Cusps data is null or undefined, using mock data');
      // Mock data removed - returning empty array
      return []  // (cusp, index) => ({
        house: index + 1,
        degree: getTrimmedValue(cusp.degree),
        sign: getTrimmedValue(cusp.sign),
        nakshatra: getPreferredValue(cusp.nakshatra, cusp.star),
        subLord: getPreferredValue(cusp.subLord, cusp.sub_lord)
      }));
    }

    if (!Array.isArray(kpHouseCuspsData)) {
      console.warn('KP House Cusps data is not an array, using mock data');
      // Mock data removed - returning empty array
      return []  // (cusp, index) => ({
        house: index + 1,
        degree: getTrimmedValue(cusp.degree),
        sign: getTrimmedValue(cusp.sign),
        nakshatra: getPreferredValue(cusp.nakshatra, cusp.star),
        subLord: getPreferredValue(cusp.subLord, cusp.sub_lord)
      }));
    }

    if (kpHouseCuspsData.length === 0) {
      console.warn('KP House Cusps data array is empty, using mock data');
      // Mock data removed - returning empty array
      return []  // (cusp, index) => ({
        house: index + 1,
        degree: getTrimmedValue(cusp.degree),
        sign: getTrimmedValue(cusp.sign),
        nakshatra: getPreferredValue(cusp.nakshatra, cusp.star),
        subLord: getPreferredValue(cusp.subLord, cusp.sub_lord)
      }));
    }

    if (kpHouseCuspsData.length !== 12) {
      console.warn(`KP House Cusps data has ${kpHouseCuspsData.length} houses instead of 12, using mock data`);
      // Mock data removed - returning empty array
      return []  // (cusp, index) => ({
        house: index + 1,
        degree: getTrimmedValue(cusp.degree),
        sign: getTrimmedValue(cusp.sign),
        nakshatra: getPreferredValue(cusp.nakshatra, cusp.star),
        subLord: getPreferredValue(cusp.subLord, cusp.sub_lord)
      }));
    }

    if (!kpHouseCuspsData.some(isValidCusp)) {
      console.warn('KP House Cusps data contains no valid cusp objects, using mock data');
      // Mock data removed - returning empty array
      return []  // (cusp, index) => ({
        house: index + 1,
        degree: getTrimmedValue(cusp.degree),
        sign: getTrimmedValue(cusp.sign),
        nakshatra: getPreferredValue(cusp.nakshatra, cusp.star),
        subLord: getPreferredValue(cusp.subLord, cusp.sub_lord)
      }));
    }

    // Map valid API data
    return kpHouseCuspsData.map((cusp, index) => {
      try {
        return {
          house: index + 1,
          degree: getTrimmedValue(cusp.degree),
          sign: getTrimmedValue(cusp.sign),
          nakshatra: getPreferredValue(cusp.nakshatra, cusp.star),
          subLord: getPreferredValue(cusp.subLord, cusp.sub_lord)
        };
      } catch (cuspError) {
        console.error(`Error mapping KP house cusp at index ${index}:`, cuspError.message);
        // Return empty cusp object to maintain array structure
        return {
          house: index + 1,
          degree: '',
          sign: '',
          nakshatra: '',
          subLord: ''
        };
      }
    });
  } catch (error) {
    console.error('Critical error in mapKPHouseCuspsData:', error.message);
    console.error('Stack trace:', error.stack);
    // Return mock data as ultimate fallback
    // Mock data removed - returning empty array
    console.warn('Using mock KP House Cusps data due to critical error');
    return []  // (cusp, index) => ({
      house: index + 1,
      degree: cusp.degree || '',
      sign: cusp.sign || '',
      nakshatra: cusp.nakshatra || '',
      subLord: cusp.subLord || ''
    }));
  }
}

/**
 * Map KP House Significator data
 * @param {Object} kpHouseSignificatorData - KP house significator data from API
 * @returns {Array} - Mapped KP house significator array
 */
function mapKPHouseSignificatorData(kpHouseSignificatorData) {
  try {
    // Helper function to check if a house significator object is valid
    const isValidHouseSignificator = (house) => {
      return house && 
             typeof house === 'object' && 
             (house.significators || house.planets || 
              house.strongSignificators || house.strong_planets ||
              house.weakSignificators || house.weak_planets);
    };

    // Helper function to safely get array value
    const getArrayValue = (value) => {
      if (Array.isArray(value)) return value;
      return [];
    };

    // Validate API response structure
    if (!kpHouseSignificatorData) {
      console.warn('KP House Significator data is null or undefined, using mock data');
      // Mock data removed - returning empty array
      return []  // (house, index) => ({
        house: index + 1,
        significators: getArrayValue(house.significators || house.planets),
        strongSignificators: getArrayValue(house.strongSignificators || house.strong_planets),
        weakSignificators: getArrayValue(house.weakSignificators || house.weak_planets)
      }));
    }

    if (!Array.isArray(kpHouseSignificatorData)) {
      console.warn('KP House Significator data is not an array, using mock data');
      // Mock data removed - returning empty array
      return []  // (house, index) => ({
        house: index + 1,
        significators: getArrayValue(house.significators || house.planets),
        strongSignificators: getArrayValue(house.strongSignificators || house.strong_planets),
        weakSignificators: getArrayValue(house.weakSignificators || house.weak_planets)
      }));
    }

    if (kpHouseSignificatorData.length === 0) {
      console.warn('KP House Significator data array is empty, using mock data');
      // Mock data removed - returning empty array
      return []  // (house, index) => ({
        house: index + 1,
        significators: getArrayValue(house.significators || house.planets),
        strongSignificators: getArrayValue(house.strongSignificators || house.strong_planets),
        weakSignificators: getArrayValue(house.weakSignificators || house.weak_planets)
      }));
    }

    if (kpHouseSignificatorData.length !== 12) {
      console.warn(`KP House Significator data has ${kpHouseSignificatorData.length} houses instead of 12, using mock data`);
      // Mock data removed - returning empty array
      return []  // (house, index) => ({
        house: index + 1,
        significators: getArrayValue(house.significators || house.planets),
        strongSignificators: getArrayValue(house.strongSignificators || house.strong_planets),
        weakSignificators: getArrayValue(house.weakSignificators || house.weak_planets)
      }));
    }

    if (!kpHouseSignificatorData.some(isValidHouseSignificator)) {
      console.warn('KP House Significator data contains no valid house objects, using mock data');
      // Mock data removed - returning empty array
      return []  // (house, index) => ({
        house: index + 1,
        significators: getArrayValue(house.significators || house.planets),
        strongSignificators: getArrayValue(house.strongSignificators || house.strong_planets),
        weakSignificators: getArrayValue(house.weakSignificators || house.weak_planets)
      }));
    }

    // Map valid API data
    return kpHouseSignificatorData.map((house, index) => {
      try {
        return {
          house: index + 1,
          significators: getArrayValue(house.significators || house.planets),
          strongSignificators: getArrayValue(house.strongSignificators || house.strong_planets),
          weakSignificators: getArrayValue(house.weakSignificators || house.weak_planets)
        };
      } catch (houseError) {
        console.error(`Error mapping KP house significator at index ${index}:`, houseError.message);
        // Return empty house object to maintain array structure
        return {
          house: index + 1,
          significators: [],
          strongSignificators: [],
          weakSignificators: []
        };
      }
    });
  } catch (error) {
    console.error('Critical error in mapKPHouseSignificatorData:', error.message);
    console.error('Stack trace:', error.stack);
    // Return mock data as ultimate fallback
    // Mock data removed - returning empty array
    console.warn('Using mock KP House Significator data due to critical error');
    return []  // (house, index) => ({
      house: index + 1,
      significators: Array.isArray(house.significators) ? house.significators : [],
      strongSignificators: Array.isArray(house.strongSignificators) ? house.strongSignificators : [],
      weakSignificators: Array.isArray(house.weakSignificators) ? house.weakSignificators : []
    }));
  }
}

/**
 * Map all data for Medium PDF
 * @param {Object} apiData - Complete API response data
 * @returns {Object} - Mapped data for Medium PDF generation
 */
function mapMediumPdfData(apiData) {
  // Map all Small PDF data first
  const smallPdfMappedData = mapAllData(apiData);
  
  // Then add Medium PDF specific data (including KP Astrology)
  return {
    ...smallPdfMappedData,
    houseCuspsData: mapHouseCuspsData(apiData.houseCuspsData),
    bhavMadhyaData: mapBhavMadhyaData(apiData.bhavMadhyaData),
    kpPlanetsData: mapKPPlanetsData(apiData.kpPlanetsData),
    kpHouseCuspsData: mapKPHouseCuspsData(apiData.kpHouseCuspsData),
    kpHouseSignificatorData: mapKPHouseSignificatorData(apiData.kpHouseSignificatorData)
  };
}

module.exports = {
  mapAllData,
  mapBirthDetailsData,
  mapPanchangData,
  mapGhatChakraData,
  mapPlanetDetails,
  mapAscendantReport,
  mapChartData,
  mapMoonSign,
  mapFriendshipTable,
  mapDashaData,
  mapHouseCuspsData,
  mapBhavMadhyaData,
  mapKPPlanetsData,
  mapKPHouseCuspsData,
  mapKPHouseSignificatorData,
  mapMediumPdfData
};
