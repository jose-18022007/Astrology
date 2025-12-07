/**
 * Test script for Sadhesati (Sade Sati) Life Details API
 * Tests the sadhesati_life_details endpoint from AstrologyAPI.com
 */

// Load environment variables
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const { fetchSadhesatiCurrentStatus } = require('../services/astrologyApiService');

// Test birth details
const birthDetails = {
  name: 'Test User',
  dob: '2000-01-06', // YYYY-MM-DD format
  tob: '07:45',
  lat: 19.132,
  lon: 72.342,
  tz: 5.5
};

async function testSadhesatiAPI() {
  try {
    console.log('======================================================================');
    console.log('SADHESATI (SADE SATI) CURRENT STATUS API TEST');
    console.log('======================================================================\n');
    
    console.log('Test Birth Details:');
    console.log(JSON.stringify(birthDetails, null, 2));
    console.log('\n----------------------------------------------------------------------\n');
    
    console.log('Calling Sadhesati Current Status API...\n');
    const sadhesatiData = await fetchSadhesatiCurrentStatus(birthDetails);
    
    console.log('======================================================================');
    console.log('SADHESATI API RESPONSE');
    console.log('======================================================================\n');
    
    console.log('Full Response:');
    console.log(JSON.stringify(sadhesatiData, null, 2));
    
    console.log('\n----------------------------------------------------------------------');
    console.log('RESPONSE STRUCTURE ANALYSIS');
    console.log('----------------------------------------------------------------------\n');
    
    console.log('Top-level keys:', Object.keys(sadhesatiData));
    console.log('');
    
    // Analyze each field
    for (const [key, value] of Object.entries(sadhesatiData)) {
      console.log(`${key}:`);
      console.log(`  Type: ${Array.isArray(value) ? 'array' : typeof value}`);
      if (typeof value === 'string') {
        console.log(`  Value: ${value.substring(0, 100)}${value.length > 100 ? '...' : ''}`);
      } else if (typeof value === 'boolean' || typeof value === 'number') {
        console.log(`  Value: ${value}`);
      } else if (Array.isArray(value)) {
        console.log(`  Length: ${value.length}`);
        if (value.length > 0) {
          console.log(`  First item: ${JSON.stringify(value[0]).substring(0, 80)}...`);
        }
      } else if (typeof value === 'object' && value !== null) {
        console.log(`  Keys: ${Object.keys(value).join(', ')}`);
      }
      console.log('');
    }
    
    console.log('======================================================================');
    console.log('✓ TEST COMPLETED SUCCESSFULLY');
    console.log('======================================================================\n');
    
  } catch (error) {
    console.log('======================================================================');
    console.log('✗ ERROR');
    console.log('======================================================================\n');
    console.log('Error message:', error.message);
    console.log('Stack trace:', error.stack);
    process.exit(1);
  }
}

console.log('Test script started...\n');
testSadhesatiAPI();
