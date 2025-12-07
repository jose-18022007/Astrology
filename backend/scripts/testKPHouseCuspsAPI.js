/**
 * Test script to check KP House Cusps API response structure
 */

require('dotenv').config({ path: './.env' });
const { fetchKPHouseCusps } = require('../services/astrologyApiService');

// Test birth details
const testBirthDetails = {
  name: 'Test User',
  dob: '1990-01-15',
  tob: '10:30',
  lat: 13.0827,
  lon: 80.2707,
  tz: 5.5
};

async function testKPHouseCuspsAPI() {
  try {
    console.log('Testing KP House Cusps API...\n');
    console.log('Birth Details:', testBirthDetails);
    console.log('\n' + '='.repeat(60) + '\n');
    
    const response = await fetchKPHouseCusps(testBirthDetails);
    
    console.log('API Response Structure:');
    console.log(JSON.stringify(response, null, 2));
    
    console.log('\n' + '='.repeat(60) + '\n');
    
    if (Array.isArray(response)) {
      console.log(`✓ Response is an array with ${response.length} items`);
      
      if (response.length > 0) {
        console.log('\nFirst House Cusp Structure:');
        console.log(JSON.stringify(response[0], null, 2));
        
        console.log('\nAvailable Fields in First Cusp:');
        console.log(Object.keys(response[0]));
      }
    } else {
      console.log('Response is not an array');
      console.log('Response type:', typeof response);
    }
    
  } catch (error) {
    console.error('Error testing KP House Cusps API:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testKPHouseCuspsAPI();
