const axios = require('axios');
const cacheService = require('./cacheService');

const BASE_URL = 'https://json.astrologyapi.com/v1';
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache TTL

/**
 * Creates Basic Auth header for AstrologyAPI.com
 * @returns {string} Basic auth string
 */
function createAuthHeader() {
  const userId = process.env.ASTROLOGY_USER_ID;
  const apiKey = process.env.ASTROLOGY_API_KEY;
  return 'Basic ' + Buffer.from(userId + ':' + apiKey).toString('base64');
}

/**
 * Converts birth details to AstrologyAPI.com format
 * @param {object} birthDetails - Birth details object
 * @returns {object} Data in AstrologyAPI.com format
 */
function convertBirthDetails(birthDetails) {
  // Parse date from YYYY-MM-DD format
  const [year, month, day] = birthDetails.dob.split('-').map(Number);
  
  // Parse time from HH:MM format
  const [hour, min] = birthDetails.tob.split(':').map(Number);
  
  return {
    day,
    month,
    year,
    hour,
    min,
    lat: parseFloat(birthDetails.lat),
    lon: parseFloat(birthDetails.lon),
    tzone: parseFloat(birthDetails.tz)
  };
}

/**
 * Wrapper for cached API calls
 * @param {string} endpoint - API endpoint name
 * @param {object} birthDetails - Birth details object
 * @param {Function} apiCall - Function that makes the actual API call
 * @param {number} ttl - Cache TTL in milliseconds
 * @returns {Promise<any>} API response data
 */
async function cachedApiCall(endpoint, birthDetails, apiCall, ttl = CACHE_TTL) {
  const data = convertBirthDetails(birthDetails);
  const cacheKey = cacheService.generateKey(endpoint, data);
  
  // Try to get from cache first
  const cached = cacheService.get(cacheKey);
  if (cached !== null) {
    return cached;
  }
  
  // If not in cache, make API call
  const result = await apiCall();
  
  // Store in cache
  cacheService.set(cacheKey, result, ttl);
  
  return result;
}

/**
 * Fetches birth details from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Birth details data
 */
async function fetchBirthDetails(birthDetails) {
  return cachedApiCall('birth_details', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/birth_details`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error fetching birth details:', error.message);
      throw new Error(`Failed to fetch birth details: ${error.message}`);
    }
  });
}

/**
 * Fetches basic panchang from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Basic panchang data
 */
async function fetchBasicPanchang(birthDetails) {
  return cachedApiCall('basic_panchang', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/basic_panchang`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error fetching basic panchang:', error.message);
      throw new Error(`Failed to fetch basic panchang: ${error.message}`);
    }
  });
}

/**
 * Fetches ghat chakra from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Ghat chakra data
 */
async function fetchGhatChakra(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/ghat_chakra`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error fetching ghat chakra:', error.message);
    throw new Error(`Failed to fetch ghat chakra: ${error.message}`);
  }
}

/**
 * Fetches planets from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<Array>} Planets data array
 */
async function fetchPlanets(birthDetails) {
  return cachedApiCall('planets', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/planets`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error fetching planets:', error.message);
      throw new Error(`Failed to fetch planets: ${error.message}`);
    }
  });
}

/**
 * Fetches chart image (SVG) from AstrologyAPI.com with Tamil language support
 * @param {object} birthDetails - Birth details object
 * @param {string} chartType - Chart type (D1, D9, chalit, etc.)
 * @returns {Promise<string>} SVG string
 */
async function fetchChartImage(birthDetails, chartType = 'D1') {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/horo_chart_image/${chartType}`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        },
        params: {
          chart_style: 'south-indian' // Use South Indian chart style
        }
      }
    );
    
    // Extract SVG string from response
    return response.data.svg || '';
  } catch (error) {
    console.error(`Error fetching ${chartType} chart image:`, error.message);
    return ''; // Return empty string on error
  }
}

/**
 * Fetches current Vimshottari Dasha from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Current Vimshottari Dasha data
 */
async function fetchCurrentVDasha(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/current_vdasha`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    // Check if API returned an error response
    if (response.data && response.data.status === false) {
      console.error('Current vdasha API returned error:', response.data.msg);
      throw new Error(`API Error: ${response.data.msg}`);
    }
    
    return response.data;
  } catch (error) {
    console.error('Error fetching current vdasha:', error.message);
    throw new Error(`Failed to fetch current vdasha: ${error.message}`);
  }
}

/**
 * Fetches friendship table (placeholder - not available in current plan)
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<null>} Returns null as endpoint not available
 */
async function fetchFriendship(birthDetails) {
  console.warn('Friendship endpoint not available in current API plan');
  return null;
}

/**
 * Fetches House Cusps Report from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} House cusps report data
 */
async function fetchHouseCuspsReport(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/house_cusps_report/tropical`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    console.log('✓ Successfully fetched House Cusps Report from API');
    return response.data;
  } catch (error) {
    console.error('✗ Error fetching house cusps report:', error.message);
    if (error.response) {
      console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch House Cusps Report: ${error.message}`);
  }
}

/**
 * Fetches Bhav Madhya (House Midpoints) from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Bhav madhya data from API
 * @throws {Error} If API call fails
 */
async function fetchBhavMadhya(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/bhav_madhya`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    console.log('✓ Successfully fetched Bhav Madhya data from API');
    return response.data;
  } catch (error) {
    console.error('✗ Error fetching bhav madhya:', error.message);
    if (error.response) {
      console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch Bhav Madhya: ${error.message}`);
  }
}

/**
 * Fetches KP Planets data from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} KP planets data from API
 * @throws {Error} If API call fails
 */
async function fetchKPPlanets(birthDetails) {
  return cachedApiCall('kp_planets', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/kp_planets`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched KP Planets data from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching KP planets:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch KP Planets: ${error.message}`);
    }
  });
}

/**
 * Fetches KP House Cusps data from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} KP house cusps data from API
 * @throws {Error} If API call fails
 */
async function fetchKPHouseCusps(birthDetails) {
  return cachedApiCall('kp_house_cusps', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/kp_house_cusps`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched KP House Cusps data from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching KP house cusps:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch KP House Cusps: ${error.message}`);
    }
  });
}

/**
 * Fetches KP House Significator data from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} KP house significator data from API
 * @throws {Error} If API call fails
 */
async function fetchKPHouseSignificator(birthDetails) {
  return cachedApiCall('kp_house_significator', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/kp_house_significator`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched KP House Significator data from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching KP house significator:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch KP House Significator: ${error.message}`);
    }
  });
}

/**
 * Fetches Kalsarpa Dosha details from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Kalsarpa dosha data from API
 * @throws {Error} If API call fails
 */
async function fetchKalsarpaDetails(birthDetails) {
  return cachedApiCall('kalsarpa_details', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/kalsarpa_details`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched Kalsarpa Dosha data from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching Kalsarpa details:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch Kalsarpa Dosha: ${error.message}`);
    }
  });
}

/**
 * Fetches Manglik Dosha details from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Manglik dosha data from API
 * @throws {Error} If API call fails
 */
async function fetchManglikDetails(birthDetails) {
  return cachedApiCall('manglik', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/manglik`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched Manglik Dosha data from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching Manglik details:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch Manglik Dosha: ${error.message}`);
    }
  });
}

/**
 * Fetch Sadhesati (Sade Sati) Current Status from AstrologyAPI.com
 * Returns current Sade Sati status and details in Tamil
 * @param {Object} birthDetails - Birth details object
 * @returns {Promise<Object>} Sadhesati status data
 */
async function fetchSadhesatiCurrentStatus(birthDetails) {
  return cachedApiCall('sadhesati_life_details', birthDetails, async () => {
    try {
      const auth = createAuthHeader();
      const data = convertBirthDetails(birthDetails);
      
      const response = await axios.post(
        `${BASE_URL}/sadhesati_life_details`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched Sadhesati Current Status from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching Sadhesati Current Status:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch Sadhesati Current Status: ${error.message}`);
    }
  });
}

/**
 * Fetches ascendant report from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Ascendant report data
 */
async function fetchAscendantReport(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/general_ascendant_report`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    console.log('✓ Successfully fetched Ascendant Report from API');
    return response.data;
  } catch (error) {
    console.error('✗ Error fetching ascendant report:', error.message);
    if (error.response) {
      console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch Ascendant Report: ${error.message}`);
  }
}

/**
 * Fetches planet details (extended) from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Planet details data
 */
async function fetchPlanetDetails(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    const response = await axios.post(
      `${BASE_URL}/planets/extended`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    console.log('✓ Successfully fetched Planet Details from API');
    return response.data;
  } catch (error) {
    console.error('✗ Error fetching planet details:', error.message);
    if (error.response) {
      console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch Planet Details: ${error.message}`);
  }
}

/**
 * Fetches D1 (Rasi) chart data from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} D1 chart data
 */
async function fetchD1Chart(birthDetails) {
  return cachedApiCall('horo_chart_D1', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/horo_chart/D1`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched D1 Chart from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching D1 chart:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch D1 Chart: ${error.message}`);
    }
  });
}

/**
 * Fetches D9 (Navamsa) chart data from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} D9 chart data
 */
async function fetchD9Chart(birthDetails) {
  return cachedApiCall('horo_chart_D9', birthDetails, async () => {
    try {
      const data = convertBirthDetails(birthDetails);
      const auth = createAuthHeader();
      
      const response = await axios.post(
        `${BASE_URL}/horo_chart/D9`,
        data,
        {
          headers: {
            'authorization': auth,
            'Content-Type': 'application/json',
            'Accept-Language': 'ta' // Tamil language
          }
        }
      );
      
      console.log('✓ Successfully fetched D9 Chart from API');
      return response.data;
    } catch (error) {
      console.error('✗ Error fetching D9 chart:', error.message);
      if (error.response) {
        console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
      }
      throw new Error(`Failed to fetch D9 Chart: ${error.message}`);
    }
  });
}

/**
 * Fetches moon sign from AstrologyAPI.com
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Moon sign data
 */
async function fetchMoonSign(birthDetails) {
  try {
    const data = convertBirthDetails(birthDetails);
    const auth = createAuthHeader();
    
    // Moon sign is part of birth_details response
    const response = await axios.post(
      `${BASE_URL}/birth_details`,
      data,
      {
        headers: {
          'authorization': auth,
          'Content-Type': 'application/json',
          'Accept-Language': 'ta' // Tamil language
        }
      }
    );
    
    console.log('✓ Successfully fetched Moon Sign from API');
    // Extract moon sign from birth details
    return {
      moon_sign: response.data.moon_sign,
      moon_sign_name: response.data.moon_sign_name || response.data.moon_sign
    };
  } catch (error) {
    console.error('✗ Error fetching moon sign:', error.message);
    if (error.response) {
      console.error(`  Status: ${error.response.status} - ${error.response.statusText}`);
    }
    throw new Error(`Failed to fetch Moon Sign: ${error.message}`);
  }
}

module.exports = {
  createAuthHeader,
  convertBirthDetails,
  fetchBirthDetails,
  fetchBasicPanchang,
  fetchGhatChakra,
  fetchPlanets,
  fetchChartImage,
  fetchCurrentVDasha,
  fetchFriendship,
  fetchHouseCuspsReport,
  fetchBhavMadhya,
  fetchKPPlanets,
  fetchKPHouseCusps,
  fetchKPHouseSignificator,
  fetchKalsarpaDetails,
  fetchManglikDetails,
  fetchSadhesatiCurrentStatus,
  fetchAscendantReport,
  fetchPlanetDetails,
  fetchD1Chart,
  fetchD9Chart,
  fetchMoonSign
};
