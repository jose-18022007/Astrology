/**
 * Test script to check KP House Cusps data structure
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { fetchKPHouseCusps } = require('../services/astrologyApiService');

const testBirthDetails = {
  name: 'Test',
  dob: '2000-01-06',
  tob: '07:45',
  lat: 19.132,
  lon: 72.342,
  tz: 5.5
};

async function testKPHouseCusps() {
  console.log('='.repeat(60));
  console.log('Testing KP House Cusps Data Structure');
  console.log('='.repeat(60));
  
  try {
    const data = await fetchKPHouseCusps(testBirthDetails);
    
    console.log('\nFull Response:');
    console.log(JSON.stringify(data, null, 2));
    
    if (Array.isArray(data)) {
      console.log(`\n✓ Data is an array with ${data.length} items`);
      
      if (data.length > 0) {
        console.log('\nFirst House Cusp Structure:');
        console.log(JSON.stringify(data[0], null, 2));
        
        console.log('\nAvailable Fields in First Item:');
        Object.keys(data[0]).forEach(key => {
          console.log(`  - ${key}: ${data[0][key]}`);
        });
      }
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

testKPHouseCusps();
