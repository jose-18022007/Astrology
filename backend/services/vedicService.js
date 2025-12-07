// Import all functions from AstrologyAPI.com service
const { 
  fetchBirthDetails, 
  fetchBasicPanchang, 
  fetchGhatChakra, 
  fetchPlanets, 
  fetchChartImage, 
  fetchFriendship,
  fetchCurrentVDasha,
  fetchAscendantReport,
  fetchPlanetDetails,
  fetchD1Chart,
  fetchD9Chart,
  fetchMoonSign
} = require('./astrologyApiService');

/**
 * Fetches all astrological data from AstrologyAPI.com in parallel
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Aggregated astrological data
 */
async function fetchAllData(birthDetails) {
  try {
    console.log('Fetching all astrological data from AstrologyAPI.com for:', birthDetails.name);
    
    // Make all API calls in parallel for efficiency using AstrologyAPI.com
    const results = await Promise.allSettled([
      fetchBirthDetails(birthDetails),
      fetchBasicPanchang(birthDetails),
      fetchGhatChakra(birthDetails),
      fetchPlanets(birthDetails),
      fetchAscendantReport(birthDetails),
      fetchD1Chart(birthDetails),
      fetchMoonSign(birthDetails),
      fetchD9Chart(birthDetails),
      fetchFriendship(birthDetails),
      fetchCurrentVDasha(birthDetails),
      fetchChartImage(birthDetails, 'D1'),
      fetchChartImage(birthDetails, 'D9'),
      fetchChartImage(birthDetails, 'chalit')
    ]);

    // Extract successful results
    const [
      birthDetailsData,
      panchangData,
      ghatChakraData,
      planetDetails,
      ascendantReport,
      d1Chart,
      moonSign,
      d9Chart,
      friendship,
      vdasha,
      d1ChartImage,
      d9ChartImage,
      chalitChartImage
    ] = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        // Log warning for optional endpoints
        const endpointNames = ['birth-details', 'panchang', 'ghat-chakra', 'planets', 'ascendant-report', 'd1-chart', 'moon-sign', 'd9-chart', 'friendship', 'vdasha', 'd1-chart-image', 'd9-chart-image', 'chalit-chart-image'];
        console.warn(`Warning: ${endpointNames[index]} endpoint failed: ${result.reason.message}`);
        
        // For friendship (index 8), vdasha (index 9) and chart images (10-12), return null as they're optional
        if (index === 8 || index === 9 || index >= 10) {
          console.warn(`Continuing without ${endpointNames[index]} data (optional endpoint)`);
          return null;
        }
        
        // For other endpoints, throw error as they are required
        throw result.reason;
      }
    });

    console.log('Successfully fetched astrological data from AstrologyAPI.com');

    return {
      birthDetails,
      birthDetailsData,
      panchangData,
      ghatChakraData,
      planetDetails,
      ascendantReport,
      d1Chart,
      moonSign,
      d9Chart,
      friendship,
      vdasha,
      d1ChartImage,
      d9ChartImage,
      chalitChartImage
    };
  } catch (error) {
    console.error('Error fetching all data:', error.message);
    throw new Error(`Failed to fetch astrological data: ${error.message}`);
  }
}

/**
 * Fetches all data for Medium PDF (includes Small PDF data + additional sections)
 * All data fetched from AstrologyAPI.com Premium Plan
 * @param {object} birthDetails - Birth details object
 * @returns {Promise<object>} Complete astrological data for medium PDF
 */
async function fetchMediumPdfData(birthDetails) {
  try {
    console.log('Fetching all astrological data for Medium PDF from AstrologyAPI.com:', birthDetails.name);
    
    // Import KP functions, Kalsarpa, Manglik, and Sadhesati from AstrologyAPI.com
    const { 
      fetchKPPlanets,
      fetchKPHouseCusps,
      fetchKPHouseSignificator,
      fetchKalsarpaDetails,
      fetchManglikDetails,
      fetchSadhesatiCurrentStatus
    } = require('./astrologyApiService');
    
    // First fetch all Small PDF data from AstrologyAPI.com
    const smallPdfData = await fetchAllData(birthDetails);
    
    // Then fetch KP Astrology data, Kalsarpa Dosha, Manglik Dosha, and Sadhesati from AstrologyAPI.com
    // Use Promise.allSettled to ensure PDF generation continues even if some endpoints fail
    const kpResults = await Promise.allSettled([
      fetchKPPlanets(birthDetails),
      fetchKPHouseCusps(birthDetails),
      fetchKPHouseSignificator(birthDetails),
      fetchKalsarpaDetails(birthDetails),
      fetchManglikDetails(birthDetails),
      fetchSadhesatiCurrentStatus(birthDetails)
    ]);
    
    // Extract results with proper error handling
    const [
      kpPlanetsData,
      kpHouseCuspsData,
      kpHouseSignificatorData,
      kalsarpaData,
      manglikData,
      sadhesatiData
    ] = kpResults.map((result, index) => {
      const endpointNames = ['kp-planets', 'kp-house-cusps', 'kp-house-significator', 'kalsarpa-details', 'manglik', 'sadhesati-life-details'];
      
      if (result.status === 'fulfilled') {
        // Check if result is null (endpoint not available)
        if (result.value === null) {
          console.warn(`${endpointNames[index]} endpoint returned null (not available in API plan)`);
          return null;
        }
        return result.value;
      } else {
        // Log detailed error information
        console.error(`Error fetching ${endpointNames[index]}:`, result.reason.message);
        console.warn(`Continuing Medium PDF generation without ${endpointNames[index]} data`);
        return null;
      }
    });
    
    console.log('Successfully fetched all Medium PDF data from AstrologyAPI.com including KP Astrology, Kalsarpa Dosha, Manglik Dosha, and Sadhesati');
    
    // Return combined data (Small PDF + KP Astrology + Kalsarpa + Manglik + Sadhesati)
    return {
      ...smallPdfData,
      kpPlanetsData,
      kpHouseCuspsData,
      kpHouseSignificatorData,
      kalsarpaData,
      manglikData,
      sadhesatiData
    };
  } catch (error) {
    console.error('Critical error fetching Medium PDF data:', error.message);
    console.error('Stack trace:', error.stack);
    throw new Error(`Failed to fetch Medium PDF data: ${error.message}`);
  }
}

module.exports = {
  fetchAllData,
  fetchMediumPdfData
};
