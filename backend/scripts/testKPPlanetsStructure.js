/**
 * Test script to check KP Planets API response structure
 */

require('dotenv').config({ path: './.env' });
const { fetchKPPlanets } = require('../services/astrologyApiService');

// Test birth details
const testBirthDetails = {
  name: 'Test User',
  dob: '1990-01-15',
  tob: '10:30',
  lat: 13.0827,
  lon: 80.2707,
  tz: 5.5
};

async function testKPPlanetsAPI() {
  try {
    console.log('Testing KP Planets API...\n');
    console.log('Birth Details:', testBirthDetails);
    console.log('\n' + '='.repeat(60) + '\n');
    
    const response = await fetchKPPlanets(testBirthDetails);
    
    console.log('Full API Response:');
    console.log(JSON.stringify(response, null, 2));
    
    console.log('\n' + '='.repeat(60) + '\n');
    console.log('Response Keys:', Object.keys(response));
    
    // Check if there's house cusps data in the response
    if (response.houses || response.cusps || response.house_cusps) {
      console.log('\n✓ Found house cusps data in response!');
      console.log('House Cusps Data:', response.houses || response.cusps || response.house_cusps);
    }
    
  } catch (error) {
    console.error('Error testing KP Planets API:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testKPPlanetsAPI();
