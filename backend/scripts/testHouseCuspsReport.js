/**
 * Test script to check House Cusps Report API response structure
 */

require('dotenv').config({ path: './.env' });
const { fetchHouseCuspsReport } = require('../services/astrologyApiService');

// Test birth details
const testBirthDetails = {
  name: 'Test User',
  dob: '1990-01-15',
  tob: '10:30',
  lat: 13.0827,
  lon: 80.2707,
  tz: 5.5
};

async function testHouseCuspsReportAPI() {
  try {
    console.log('Testing House Cusps Report API...\n');
    console.log('Birth Details:', testBirthDetails);
    console.log('\n' + '='.repeat(60) + '\n');
    
    const response = await fetchHouseCuspsReport(testBirthDetails);
    
    console.log('Full API Response:');
    console.log(JSON.stringify(response, null, 2));
    
    console.log('\n' + '='.repeat(60) + '\n');
    console.log('Response Keys:', Object.keys(response));
    
  } catch (error) {
    console.error('Error testing House Cusps Report API:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

testHouseCuspsReportAPI();
