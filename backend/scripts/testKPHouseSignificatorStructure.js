/**
 * Test script to check KP House Significator data structure
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { fetchKPHouseSignificator } = require('../services/astrologyApiService');

const testBirthDetails = {
  name: 'Test',
  dob: '2000-01-06',
  tob: '07:45',
  lat: 19.132,
  lon: 72.342,
  tz: 5.5
};

async function testKPHouseSignificator() {
  console.log('='.repeat(60));
  console.log('Testing KP House Significator Data Structure');
  console.log('='.repeat(60));
  
  try {
    const data = await fetchKPHouseSignificator(testBirthDetails);
    
    console.log('\nFull Response:');
    console.log(JSON.stringify(data, null, 2));
    
    if (typeof data === 'object' && data !== null) {
      console.log('\n✓ Data is an object');
      
      console.log('\nTop-level keys:');
      Object.keys(data).forEach(key => {
        console.log(`  - ${key}`);
      });
      
      // Check if it has house data
      if (data.house_significator || data.houses || data.significators) {
        const houseData = data.house_significator || data.houses || data.significators;
        console.log('\nHouse Significator Structure:');
        console.log(JSON.stringify(houseData, null, 2));
      }
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
  }
}

testKPHouseSignificator();
