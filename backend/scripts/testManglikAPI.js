/**
 * Test script to directly call Manglik API and see what data it returns
 */

require('dotenv').config({ path: './backend/.env' });
const { fetchManglikDetails } = require('../services/astrologyApiService');

// Test birth details
const testBirthDetails = {
  name: 'Test User',
  dob: '2000-01-06',  // YYYY-MM-DD format for API
  tob: '07:45',       // HH:MM format
  lat: 19.132,
  lon: 72.342,
  tz: 5.5
};

async function testManglikAPI() {
  console.log('='.repeat(70));
  console.log('MANGLIK DOSHA API TEST');
  console.log('='.repeat(70));
  console.log('\nTest Birth Details:');
  console.log(JSON.stringify(testBirthDetails, null, 2));
  console.log('\n' + '-'.repeat(70));
  
  try {
    console.log('\nCalling Manglik API...\n');
    
    const manglikData = await fetchManglikDetails(testBirthDetails);
    
    console.log('\n' + '='.repeat(70));
    console.log('MANGLIK API RESPONSE');
    console.log('='.repeat(70));
    console.log('\nFull Response:');
    console.log(JSON.stringify(manglikData, null, 2));
    
    console.log('\n' + '-'.repeat(70));
    console.log('RESPONSE STRUCTURE ANALYSIS');
    console.log('-'.repeat(70));
    console.log('\nTop-level keys:', Object.keys(manglikData));
    
    // Analyze each field
    for (const [key, value] of Object.entries(manglikData)) {
      const type = Array.isArray(value) ? 'array' : typeof value;
      const preview = type === 'string' && value.length > 100 
        ? value.substring(0, 100) + '...' 
        : type === 'object' && value !== null
        ? JSON.stringify(value).substring(0, 100) + '...'
        : value;
      
      console.log(`\n${key}:`);
      console.log(`  Type: ${type}`);
      console.log(`  Value: ${preview}`);
      
      if (type === 'array') {
        console.log(`  Length: ${value.length}`);
        if (value.length > 0) {
          console.log(`  First item: ${JSON.stringify(value[0])}`);
        }
      }
      
      if (type === 'object' && value !== null) {
        console.log(`  Keys: ${Object.keys(value).join(', ')}`);
      }
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('✓ TEST COMPLETED SUCCESSFULLY');
    console.log('='.repeat(70));
    
  } catch (error) {
    console.error('\n' + '='.repeat(70));
    console.error('✗ ERROR');
    console.error('='.repeat(70));
    console.error('\nError message:', error.message);
    if (error.stack) {
      console.error('\nStack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Run the test
testManglikAPI()
  .then(() => {
    console.log('\nTest completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nTest failed:', error);
    process.exit(1);
  });
