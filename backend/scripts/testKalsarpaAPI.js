/**
 * Test script to directly call Kalsarpa API and see what data it returns
 */

require('dotenv').config({ path: './backend/.env' });
const { fetchKalsarpaDetails } = require('../services/astrologyApiService');

// Test birth details
const testBirthDetails = {
  name: 'Test User',
  dob: '1990-01-15',  // YYYY-MM-DD format for API
  tob: '10:30',       // HH:MM format
  lat: 13.0827,
  lon: 80.2707,
  tz: 5.5
};

async function testKalsarpaAPI() {
  console.log('='.repeat(70));
  console.log('KALSARPA DOSHA API TEST');
  console.log('='.repeat(70));
  console.log('\nTest Birth Details:');
  console.log(JSON.stringify(testBirthDetails, null, 2));
  console.log('\n' + '-'.repeat(70));
  
  try {
    console.log('\nCalling Kalsarpa API...\n');
    
    const kalsarpaData = await fetchKalsarpaDetails(testBirthDetails);
    
    console.log('\n' + '='.repeat(70));
    console.log('KALSARPA API RESPONSE');
    console.log('='.repeat(70));
    console.log('\nFull Response:');
    console.log(JSON.stringify(kalsarpaData, null, 2));
    
    console.log('\n' + '-'.repeat(70));
    console.log('RESPONSE STRUCTURE ANALYSIS');
    console.log('-'.repeat(70));
    console.log('\nTop-level keys:', Object.keys(kalsarpaData));
    
    // Analyze each field
    for (const [key, value] of Object.entries(kalsarpaData)) {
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
testKalsarpaAPI()
  .then(() => {
    console.log('\nTest completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nTest failed:', error);
    process.exit(1);
  });
